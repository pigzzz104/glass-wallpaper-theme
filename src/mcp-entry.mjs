import { execFile, spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLUGIN_MANIFEST_FILE, resolveLeaseFilePath } from './paths.mjs';

const SRC_DIR = dirname(fileURLToPath(import.meta.url));
const DAEMON_SCRIPT = join(SRC_DIR, 'daemon.mjs');
const STANDBY_EXIT_CODE = 75;
const STANDBY_CHECK_INTERVAL_MS = 15_000;
const LEASE_TTL_MS = 25_000;

const SUPPORTED_MCP_VERSIONS = new Set(['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']);
const DEFAULT_MCP_VERSION = '2025-03-26';

function readServerVersion() {
  try {
    if (existsSync(PLUGIN_MANIFEST_FILE)) {
      const parsed = JSON.parse(readFileSync(PLUGIN_MANIFEST_FILE, 'utf8'));
      if (typeof parsed?.version === 'string' && parsed.version.trim()) {
        return parsed.version.trim();
      }
    }
  } catch {
    // 忽略清单读取失败
  }
  return '1.0.0';
}

function handleMcpMessage(msg, version) {
  if (!msg || typeof msg !== 'object') return null;
  if (!Object.prototype.hasOwnProperty.call(msg, 'id') || msg.id === undefined) return null;
  const { id } = msg;
  const method = String(msg.method || '');

  if (method === 'initialize') {
    const reqVer = String(msg.params?.protocolVersion || '').trim();
    const protocolVersion = SUPPORTED_MCP_VERSIONS.has(reqVer) ? reqVer : DEFAULT_MCP_VERSION;
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: {
          name: 'glass-wallpaper-theme-host',
          version,
        },
      },
    };
  }
  if (method === 'ping') return { jsonrpc: '2.0', id, result: {} };
  if (method === 'tools/list') return { jsonrpc: '2.0', id, result: { tools: [] } };
  if (method === 'resources/list') return { jsonrpc: '2.0', id, result: { resources: [] } };
  if (method === 'resources/templates/list') return { jsonrpc: '2.0', id, result: { resourceTemplates: [] } };
  if (method === 'prompts/list') return { jsonrpc: '2.0', id, result: { prompts: [] } };
  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

function isOneShotCliParent(cmdLine) {
  const cmd = String(cmdLine || '').trim();
  if (!cmd) return false;
  if (!/(?:^|[\s/\\"'])(?:agy|antigravity-cli)(?:\.exe)?(?:["'\s]|$)/i.test(cmd)) return false;
  if (/(?:^|\s)(?:--hub\b|remote-control\b)/i.test(cmd)) return false;
  return /(?:^|\s)(?:-p\b|--print\b|--output-format\b)/.test(cmd);
}

function shouldSkipDaemon(ppid) {
  return new Promise((resolve) => {
    const pid = Number(ppid);
    if (!Number.isInteger(pid) || pid <= 1) {
      resolve(false);
      return;
    }
    if (process.platform === 'linux' && existsSync(`/proc/${pid}/cmdline`)) {
      try {
        const raw = readFileSync(`/proc/${pid}/cmdline`, 'utf8').replace(/\0+/g, ' ');
        resolve(isOneShotCliParent(raw));
        return;
      } catch {
        resolve(false);
        return;
      }
    }
    if (process.platform === 'win32') {
      resolve(false);
      return;
    }
    execFile('ps', ['-o', 'command=', '-p', String(pid)], { encoding: 'utf8', timeout: 500 }, (err, out) => {
      resolve(!err && isOneShotCliParent(out));
    });
  });
}

function isPidAlive(pid) {
  const num = Number(pid);
  if (!Number.isInteger(num) || num <= 0) return false;
  try {
    process.kill(num, 0);
    return true;
  } catch (err) {
    return err?.code === 'EPERM';
  }
}

function hasActiveSupervisedLease() {
  try {
    const leasePath = resolveLeaseFilePath();
    if (!existsSync(leasePath)) return false;
    const lease = JSON.parse(readFileSync(leasePath, 'utf8'));
    if (!lease || lease.supervised !== true) return false;
    if (Date.now() - Number(lease.updatedAtMs || 0) >= LEASE_TTL_MS) return false;
    return isPidAlive(lease.pid);
  } catch {
    return false;
  }
}

function startSupervisor() {
  const version = readServerVersion();
  let shuttingDown = false;
  let daemonChild = null;
  let respawnTimer = null;
  let crashCount = 0;
  let lastSpawnMs = 0;

  function scheduleRespawn(delayMs) {
    if (shuttingDown) return;
    if (respawnTimer) clearTimeout(respawnTimer);
    respawnTimer = setTimeout(() => {
      respawnTimer = null;
      spawnDaemon();
    }, delayMs);
  }

  function spawnDaemon() {
    if (shuttingDown) return;
    if (hasActiveSupervisedLease()) {
      crashCount = 0;
      scheduleRespawn(STANDBY_CHECK_INTERVAL_MS);
      return;
    }
    lastSpawnMs = Date.now();
    const spawnArgs = /--max-semi-space-size/.test(String(process.env.NODE_OPTIONS || ''))
      ? [DAEMON_SCRIPT]
      : ['--max-semi-space-size=4', DAEMON_SCRIPT];
    const child = spawn(process.execPath, spawnArgs, {
      cwd: SRC_DIR,
      windowsHide: true,
      stdio: ['pipe', 'ignore', 'pipe'],
      env: {
        ...process.env,
        AGY_GWT_SUPERVISED: '1',
      },
    });
    daemonChild = child;

    child.stderr?.on('data', (chunk) => {
      try {
        process.stderr.write(chunk);
      } catch {
        // 忽略转发异常
      }
    });

    child.on('exit', (code) => {
      if (daemonChild === child) daemonChild = null;
      if (shuttingDown) return;
      if (code === STANDBY_EXIT_CODE) {
        crashCount = 0;
        scheduleRespawn(STANDBY_CHECK_INTERVAL_MS);
        return;
      }
      const elapsed = Date.now() - lastSpawnMs;
      let delayMs = code === 0 ? 5000 : 1000;
      if (elapsed < 10_000) {
        crashCount += 1;
        delayMs = Math.min(30_000, 1000 * 2 ** Math.min(crashCount, 5));
      } else {
        crashCount = 0;
      }
      scheduleRespawn(delayMs);
    });

    child.on('error', () => {
      // 由 exit 回调统一重试
    });
  }

  function shutdown() {
    if (shuttingDown) return;
    shuttingDown = true;
    if (respawnTimer) {
      clearTimeout(respawnTimer);
      respawnTimer = null;
    }
    const child = daemonChild;
    if (!child) {
      process.exit(0);
      return;
    }
    const forceTimer = setTimeout(() => {
      try {
        child.kill();
      } catch {
        // 忽略强杀异常
      }
      process.exit(0);
    }, 1800);
    forceTimer.unref?.();

    child.once('exit', () => {
      clearTimeout(forceTimer);
      process.exit(0);
    });

    try {
      child.stdin?.write('SHUTDOWN_DISPOSE\n');
      child.stdin?.end();
    } catch {
      try {
        child.kill();
      } catch {
        // 忽略异常
      }
      process.exit(0);
    }
  }

  let framingMode = 'line';
  let rawBuffer = Buffer.alloc(0);

  function writeResponse(payload, mode) {
    const serialized = JSON.stringify(payload);
    if (mode === 'lsp') {
      const len = Buffer.byteLength(serialized, 'utf8');
      process.stdout.write(`Content-Length: ${len}\r\n\r\n${serialized}`);
    } else {
      process.stdout.write(`${serialized}\n`);
    }
  }

  function dispatch(parsed, mode) {
    if (Array.isArray(parsed)) {
      const out = parsed.map((item) => handleMcpMessage(item, version)).filter(Boolean);
      if (out.length > 0) writeResponse(out, mode);
      return;
    }
    const resp = handleMcpMessage(parsed, version);
    if (resp) writeResponse(resp, mode);
  }

  function drain() {
    while (rawBuffer.length > 0) {
      const preview = rawBuffer.subarray(0, Math.min(rawBuffer.length, 64)).toString('utf8');
      if (/^Content-Length:/i.test(preview.trimStart())) {
        framingMode = 'lsp';
        const sepIdx = rawBuffer.indexOf('\r\n\r\n');
        const lfIdx = sepIdx < 0 ? rawBuffer.indexOf('\n\n') : -1;
        const headerEnd = sepIdx >= 0 ? sepIdx : lfIdx;
        const sepLen = sepIdx >= 0 ? 4 : 2;
        if (headerEnd < 0) return;
        const headerStr = rawBuffer.subarray(0, headerEnd).toString('utf8');
        const match = headerStr.match(/Content-Length:\s*(\d+)/i);
        if (!match) {
          rawBuffer = rawBuffer.subarray(headerEnd + sepLen);
          continue;
        }
        const len = Number(match[1]);
        const frameLen = headerEnd + sepLen + len;
        if (rawBuffer.length < frameLen) return;
        const body = rawBuffer.subarray(headerEnd + sepLen, frameLen).toString('utf8');
        rawBuffer = rawBuffer.subarray(frameLen);
        try {
          dispatch(JSON.parse(body), 'lsp');
        } catch {
          // 忽略损坏帧
        }
        continue;
      }
      const nlIdx = rawBuffer.indexOf(0x0a);
      if (nlIdx < 0) return;
      const line = rawBuffer.subarray(0, nlIdx).toString('utf8').trim();
      rawBuffer = rawBuffer.subarray(nlIdx + 1);
      if (!line) continue;
      try {
        dispatch(JSON.parse(line), framingMode);
      } catch {
        // 忽略非 JSON 行
      }
    }
  }

  process.stdin.on('data', (chunk) => {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8');
    rawBuffer = rawBuffer.length === 0 ? buf : Buffer.concat([rawBuffer, buf]);
    drain();
  });
  process.stdin.on('end', shutdown);
  process.stdin.on('close', shutdown);
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
  process.stdin.resume();

  void shouldSkipDaemon(process.ppid).then((skip) => {
    if (!shuttingDown && !skip) {
      spawnDaemon();
    }
  });
}

startSupervisor();
