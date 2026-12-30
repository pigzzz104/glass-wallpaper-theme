import { existsSync, readFileSync } from 'node:fs';
import http from 'node:http';
import { resolveDevToolsPortCandidates } from './paths.mjs';

const LOOPBACK_WS_RE = /^ws:\/\/(127\.0\.0\.1|localhost|\[::1\]):\d+\//i;
const LOOPBACK_APP_URL_RE = /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\]):\d+(?:\/|$)/i;
const IDE_WORKBENCH_RE =
  /^vscode-file:\/\/vscode-app\/.+\/workbench(?:\.esm|-jetski-agent)?\.html(?:[?#]|$)/i;

export function parseDevToolsPort(raw) {
  const first = String(raw || '').split(/\r?\n/)[0]?.trim() || '';
  if (!/^\d+$/.test(first)) return null;
  const port = Number(first);
  return Number.isInteger(port) && port > 0 && port <= 65535 ? port : null;
}

export function fetchCdpTargetsOnPort(port, timeoutMs = 1500) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const done = (err, val) => {
      if (settled) return;
      settled = true;
      if (err) reject(err);
      else resolve(val);
    };
    const req = http.get(
      {
        hostname: '127.0.0.1',
        port,
        path: '/json/list',
        agent: false,
        headers: { Connection: 'close' },
      },
      (res) => {
        res.on('error', (err) => done(err));
        if (res.statusCode !== 200) {
          res.resume();
          done(new Error(`CDP HTTP ${res.statusCode}`));
          return;
        }
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            done(null, Array.isArray(parsed) ? parsed : []);
          } catch (err) {
            done(err);
          }
        });
      }
    );
    req.setTimeout(timeoutMs, () => req.destroy(new Error('CDP list timeout')));
    req.on('error', (err) => done(err));
  });
}

export function isAntigravityThemeTarget(target) {
  if (!target || typeof target !== 'object') return false;
  const wsUrl = String(target.webSocketDebuggerUrl || '').trim();
  const url = String(target.url || '').trim();
  const type = String(target.type || '').toLowerCase();
  if (!LOOPBACK_WS_RE.test(wsUrl)) return false;

  // Antigravity Desktop 主窗口页面
  if (type === 'page') {
    if (url.startsWith('data:') || url.startsWith('devtools://') || url.startsWith('chrome://')) {
      return false;
    }
    if (String(target.parentId || '').trim()) return false;
    if (/[?&]extension(?:View|Variant)=/i.test(url)) return false;
    if (LOOPBACK_APP_URL_RE.test(url)) return true;
    return false;
  }

  // Antigravity IDE 内嵌聊天 iframe / webview
  if (type === 'iframe' || type === 'webview') {
    if (!LOOPBACK_APP_URL_RE.test(url)) return false;
    if (/[?&]extension(?:View|Variant)=/i.test(url)) return true;
    if (/\/c\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?:[/?#]|$)/i.test(url)) {
      return true;
    }
  }

  return false;
}

export async function discoverAntigravityTargets(env = process.env) {
  const ports = new Set();
  const explicitRaw = String(env?.ANTIGRAVITY_DEVTOOLS_PORT || '').trim();
  if (explicitRaw) {
    for (const part of explicitRaw.split(/[,\s]+/)) {
      const p = parseDevToolsPort(part);
      if (p) ports.add(p);
    }
  }

  const portFiles = resolveDevToolsPortCandidates(env);
  const foundPortFiles = [];
  for (const pf of portFiles) {
    try {
      if (!existsSync(pf)) continue;
      const p = parseDevToolsPort(readFileSync(pf, 'utf8'));
      if (p) {
        ports.add(p);
        foundPortFiles.push({ file: pf, port: p });
      }
    } catch {
      // 忽略不可读文件
    }
  }

  const targets = [];
  const seenWs = new Set();
  const livePorts = [];

  await Promise.all(
    Array.from(ports).map(async (port) => {
      try {
        const rawList = await fetchCdpTargetsOnPort(port);
        livePorts.push(port);
        for (const item of rawList) {
          if (!isAntigravityThemeTarget(item)) continue;
          const wsUrl = String(item.webSocketDebuggerUrl || '')
            .trim()
            .replace(/^ws:\/\/localhost:/i, 'ws://127.0.0.1:');
          if (!wsUrl || seenWs.has(wsUrl)) continue;
          seenWs.add(wsUrl);
          targets.push({
            id: String(item.id || ''),
            type: String(item.type || ''),
            title: String(item.title || ''),
            url: String(item.url || ''),
            wsUrl,
            cdpPort: port,
            isIdeFrame: item.type === 'iframe' || item.type === 'webview',
            isIdeWorkbench: IDE_WORKBENCH_RE.test(String(item.url || '')),
          });
        }
      } catch {
        // 端口失效或进程未启动时静默跳过
      }
    })
  );

  return {
    foundPortFiles,
    livePorts,
    targets,
  };
}
