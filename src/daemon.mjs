import { closeSync, existsSync, mkdirSync, openSync, readFileSync, unlinkSync, watch, writeFileSync } from 'node:fs';
import http from 'node:http';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startBridgeServer } from './bridge-server.mjs';
import { evaluateOnTarget } from './cdp-client.mjs';
import { discoverAntigravityTargets } from './cdp-targets.mjs';
import {
  flushPendingThemeWrites,
  getThemesForConfig,
  listUserWallpapers,
  loadConfig,
  resolveActiveWallpaperAssets,
  stageAdaptiveThemePair,
  syncAdaptiveThemesFromConfig,
} from './config-store.mjs';
import { buildPublicPresets } from './settings-actions.mjs';
import { BUNDLE_VERSION, buildDisposeExpression, buildInjectionExpression, buildPushStateExpression } from './page-bundle.mjs';
import { CONFIG_FILE, DATA_DIR, isSameFilePath, resolveLeaseFilePath } from './paths.mjs';
import { atomicWriteFileSync } from './platform-helpers.mjs';

const SYNC_ACTIVE_INTERVAL_MS = 15_000;
const SYNC_BOOT_INTERVAL_MS = 400;
const SYNC_BOOT_WINDOW_MS = 12_000;
const SYNC_IDLE_INTERVAL_MS = 2_000;
const LEASE_TTL_MS = 25_000;
export const STANDBY_EXIT_CODE = 75;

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

function readLease(leasePath) {
  try {
    if (!existsSync(leasePath)) return null;
    const parsed = JSON.parse(readFileSync(leasePath, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeLease(leasePath, data) {
  try {
    atomicWriteFileSync(leasePath, JSON.stringify(data), 'utf8');
  } catch {
    // 忽略临时目录写入失败
  }
}

function removeOwnLease(leasePath) {
  try {
    const cur = readLease(leasePath);
    if (cur && Number(cur.pid) === process.pid) {
      unlinkSync(leasePath);
    }
  } catch {
    // 忽略清理失败
  }
}

function resolveLockPath(leasePath) {
  return `${leasePath}.lock`;
}

function readLock(lockPath) {
  try {
    if (!existsSync(lockPath)) return null;
    const parsed = JSON.parse(readFileSync(lockPath, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function tryAcquireLockExclusive(lockPath, data) {
  let fd = -1;
  try {
    fd = openSync(lockPath, 'wx', 0o600);
    writeFileSync(fd, JSON.stringify(data), 'utf8');
    return true;
  } catch (err) {
    if (err?.code === 'EEXIST') return false;
    throw err;
  } finally {
    if (fd >= 0) {
      try {
        closeSync(fd);
      } catch {
        // 忽略关闭异常
      }
    }
  }
}

function removeOwnLock(lockPath) {
  try {
    const cur = readLock(lockPath);
    if (cur && Number(cur.pid) === process.pid) {
      unlinkSync(lockPath);
    }
  } catch {
    // 忽略清理失败
  }
}

function requestBridgeYield(port, token, timeoutMs = 1200) {
  return new Promise((resolveDone) => {
    if (!port || !token) {
      resolveDone(false);
      return;
    }
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      resolveDone(ok);
    };
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: Number(port),
        path: '/api/internal/yield',
        method: 'POST',
        headers: {
          'X-Gwt-Token': token,
          'Content-Length': 0,
          Connection: 'close',
        },
        agent: false,
      },
      (res) => {
        res.resume();
        finish(res.statusCode >= 200 && res.statusCode < 300);
      }
    );
    req.setTimeout(timeoutMs, () => {
      req.destroy();
      finish(false);
    });
    req.on('error', () => finish(false));
    req.end();
  });
}

async function waitForPidExit(pid, timeoutMs = 1500) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (!isPidAlive(pid)) return true;
    await new Promise((r) => setTimeout(r, 80));
  }
  return !isPidAlive(pid);
}

export async function runThemeDaemon({ once = false, disposeOnly = false } = {}) {
  const leasePath = resolveLeaseFilePath();

  if (disposeOnly) {
    const { targets } = await discoverAntigravityTargets();
    const disposeExpr = buildDisposeExpression();
    await Promise.all(
      targets.map((t) => evaluateOnTarget(t.wsUrl, disposeExpr, 2000).catch(() => null))
    );
    return { disposed: targets.length };
  }

  const isSupervised = process.env.AGY_GWT_SUPERVISED === '1';
  const supervisorRole = String(process.env.AGY_GWT_SUPERVISOR_ROLE || '').trim();
  const lockPath = resolveLockPath(leasePath);
  let prevLease = readLease(leasePath);

  if (!once) {
    const lockPayload = {
      pid: process.pid,
      supervised: isSupervised,
      role: supervisorRole,
      startedAtMs: Date.now(),
    };
    let acquired = false;
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        if (tryAcquireLockExclusive(lockPath, lockPayload)) {
          acquired = true;
          break;
        }
      } catch {
        break;
      }
      const holder = readLock(lockPath);
      const curLease = readLease(leasePath);
      prevLease = curLease || prevLease;
      const holderPid = Number(holder?.pid || 0);
      const holderAlive = holderPid > 0 && holderPid !== process.pid && isPidAlive(holderPid);
      if (holderAlive) {
        if (isSupervised && !holder?.supervised) {
          const yielded =
            curLease && Number(curLease.pid) === holderPid
              ? await requestBridgeYield(curLease.bridgePort, curLease.bridgeToken)
              : false;
          let exited = yielded ? await waitForPidExit(holderPid, 1200) : false;
          if (!exited) {
            try {
              process.kill(holderPid, 'SIGTERM');
              exited = await waitForPidExit(holderPid, 1200);
            } catch {
              exited = !isPidAlive(holderPid);
            }
          }
          if (!exited) {
            process.exit(STANDBY_EXIT_CODE);
          }
          try {
            unlinkSync(lockPath);
          } catch {
            // 忽略并发清理
          }
          continue;
        }
        process.exit(STANDBY_EXIT_CODE);
      }
      // 锁文件持有进程已退出或内容损坏，清理后重试抢锁
      try {
        unlinkSync(lockPath);
      } catch {
        // 忽略并发清理
      }
    }
    if (!acquired) {
      process.exit(STANDBY_EXIT_CODE);
    }

    // 兼容无锁文件的旧版遗留进程租约接管
    prevLease = readLease(leasePath);
    const prevAlive =
      Boolean(prevLease) &&
      Number(prevLease.pid) !== process.pid &&
      Date.now() - Number(prevLease.updatedAtMs || 0) < LEASE_TTL_MS &&
      isPidAlive(prevLease.pid);
    if (prevAlive) {
      if (isSupervised && !prevLease.supervised) {
        const yielded = await requestBridgeYield(prevLease.bridgePort, prevLease.bridgeToken);
        let exited = yielded ? await waitForPidExit(prevLease.pid, 1200) : false;
        if (!exited) {
          try {
            process.kill(Number(prevLease.pid), 'SIGTERM');
            exited = await waitForPidExit(prevLease.pid, 1200);
          } catch {
            exited = !isPidAlive(prevLease.pid);
          }
        }
        if (!exited) {
          removeOwnLock(lockPath);
          process.exit(STANDBY_EXIT_CODE);
        }
      } else {
        removeOwnLock(lockPath);
        process.exit(STANDBY_EXIT_CODE);
      }
    }
  }

  let shuttingDown = false;
  let syncInFlight = false;
  let syncQueued = false;
  let syncTimer = null;
  let fsWatcher = null;
  let configDebounce = null;
  const injectedWsUrls = new Set();

  let lastStatus = {
    state: 'starting',
    livePorts: [],
    targetCount: 0,
    injectedCount: 0,
    updatedAt: Date.now(),
  };

  let bridge = null;
  if (!once || true) {
    bridge = await startBridgeServer({
      preferredPort: Number(prevLease?.bridgePort || 0),
      token: String(prevLease?.bridgeToken || ''),
      onConfigChanged: () => {
        void triggerSync(false);
      },
      onYield: (opts) => {
        setTimeout(() => void shutdown({ dispose: Boolean(opts?.dispose) }), 20);
      },
      getStatus: () => ({
        ...lastStatus,
        pid: process.pid,
        supervised: isSupervised,
        bridgePort: bridge?.port || 0,
        bundleVersion: BUNDLE_VERSION,
      }),
    });
  }

  function buildPayload() {
    const config = loadConfig();
    const assets = resolveActiveWallpaperAssets(config);
    return {
      bundleVersion: BUNDLE_VERSION,
      bridgePort: bridge.port,
      bridgeToken: bridge.token,
      config,
      asset: assets.dark,
      assets,
      themes: getThemesForConfig(config),
      presets: buildPublicPresets(),
      userWallpapers: listUserWallpapers(),
    };
  }

  syncAdaptiveThemesFromConfig(loadConfig());

  function hasLostOwnership() {
    if (once) return false;
    const lockHolder = readLock(lockPath);
    if (lockHolder && Number(lockHolder.pid) !== process.pid && isPidAlive(lockHolder.pid)) {
      return true;
    }
    const curLease = readLease(leasePath);
    if (
      curLease &&
      Number(curLease.pid) !== process.pid &&
      Date.now() - Number(curLease.updatedAtMs || 0) < LEASE_TTL_MS &&
      isPidAlive(curLease.pid)
    ) {
      return true;
    }
    return false;
  }

  function refreshLease() {
    if (once) return true;
    if (hasLostOwnership()) {
      void shutdown({ dispose: false, exitCode: STANDBY_EXIT_CODE });
      return false;
    }
    writeLease(leasePath, {
      pid: process.pid,
      supervised: isSupervised,
      role: supervisorRole,
      bridgePort: bridge.port,
      bridgeToken: bridge.token,
      bundleVersion: BUNDLE_VERSION,
      updatedAtMs: Date.now(),
    });
    return true;
  }

  refreshLease();

  async function syncTargets(forcePush = false) {
    if (shuttingDown) return lastStatus;
    if (syncInFlight) {
      syncQueued = true;
      return lastStatus;
    }
    syncInFlight = true;
    try {
      if (!refreshLease()) return lastStatus;
      const discovery = await discoverAntigravityTargets();
      if (shuttingDown || hasLostOwnership()) {
        if (!shuttingDown) void shutdown({ dispose: false, exitCode: STANDBY_EXIT_CODE });
        return lastStatus;
      }
      const payload = buildPayload();
      const probeExpr = `(() => {
        const isHostApp = Boolean(
          document.querySelector('.agy-shell, [data-main-content-body], [data-testid="conversation-view"], [data-tiling-pane], [data-plugin-theme-wallpaper]') ||
          /\\btheme-standalone\\b/.test(document.body?.className || '')
        );
        const api = window.__agyGlassTheme;
        if (!api) return { alive: false, isHostApp };
        return {
          alive: true,
          isHostApp,
          version: api.version || '',
          bridgePort: api.bridgePort || 0,
          updatedAt: api.updatedAt || 0,
        };
      })()`;

      const liveWsSet = new Set();
      let injectedCount = 0;

      for (const target of discovery.targets) {
        try {
          const probeRes = await evaluateOnTarget(target.wsUrl, probeExpr, 2200);
          const snap = probeRes?.result?.result?.value;
          if (!snap || snap.isHostApp !== true) {
            continue;
          }
          liveWsSet.add(target.wsUrl);
          const needsInject = snap.alive !== true || snap.version !== BUNDLE_VERSION;

          if (needsInject) {
            const injectExpr = buildInjectionExpression(payload);
            const res = await evaluateOnTarget(target.wsUrl, injectExpr, 6000);
            if (!res?.error && !res?.result?.exceptionDetails && res?.result?.result?.value?.alive) {
              injectedWsUrls.add(target.wsUrl);
              injectedCount += 1;
            }
          } else {
            injectedWsUrls.add(target.wsUrl);
            injectedCount += 1;
            if (
              forcePush ||
              Number(snap.bridgePort || 0) !== bridge.port ||
              Number(snap.updatedAt || 0) !== Number(payload.config.updatedAt || 0)
            ) {
              await evaluateOnTarget(target.wsUrl, buildPushStateExpression(payload), 3000);
            }
          }
        } catch {
          // 单窗口异常不影响其余窗口
        }
      }

      for (const oldWs of Array.from(injectedWsUrls)) {
        if (!liveWsSet.has(oldWs)) injectedWsUrls.delete(oldWs);
      }

      lastStatus = {
        state: discovery.targets.length > 0 ? 'active' : discovery.livePorts.length > 0 ? 'no_targets' : 'no_cdp',
        livePorts: discovery.livePorts,
        targetCount: discovery.targets.length,
        injectedCount,
        updatedAt: Date.now(),
      };
      return lastStatus;
    } finally {
      syncInFlight = false;
      if (syncQueued && !shuttingDown) {
        syncQueued = false;
        void syncTargets(true);
      }
    }
  }

  function triggerSync(forcePush = false) {
    return syncTargets(forcePush);
  }

  async function shutdown({ dispose = true, exitCode = 0 } = {}) {
    if (shuttingDown) return;
    shuttingDown = true;
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    if (configDebounce) {
      clearTimeout(configDebounce);
      configDebounce = null;
    }
    if (fsWatcher) {
      try {
        fsWatcher.close();
      } catch {
        // 忽略关闭异常
      }
      fsWatcher = null;
    }

    if (dispose) {
      const disposeExpr = buildDisposeExpression();
      const wsTargets = Array.from(injectedWsUrls);
      await Promise.all(
        wsTargets.map((wsUrl) => evaluateOnTarget(wsUrl, disposeExpr, 1500).catch(() => null))
      );
    }

    flushPendingThemeWrites();
    removeOwnLease(leasePath);
    removeOwnLock(lockPath);
    if (bridge) {
      await bridge.close();
    }
    process.exit(exitCode);
  }

  const startedAtMs = Date.now();

  function scheduleNextSync() {
    if (shuttingDown || once) return;
    if (syncTimer) clearTimeout(syncTimer);
    let delay = SYNC_ACTIVE_INTERVAL_MS;
    if (lastStatus.injectedCount <= 0) {
      delay = Date.now() - startedAtMs < SYNC_BOOT_WINDOW_MS ? SYNC_BOOT_INTERVAL_MS : SYNC_IDLE_INTERVAL_MS;
    }
    syncTimer = setTimeout(async () => {
      syncTimer = null;
      await syncTargets(false);
      scheduleNextSync();
    }, delay);
  }

  await syncTargets(true);
  if (once) {
    if (bridge) await bridge.close();
    return lastStatus;
  }

  scheduleNextSync();

  try {
    mkdirSync(DATA_DIR, { recursive: true });
    const configBasename = basename(CONFIG_FILE);
    fsWatcher = watch(DATA_DIR, (_eventType, filename) => {
      if (filename) {
        const changed = basename(String(filename));
        const matched =
          process.platform === 'win32'
            ? changed.toLowerCase() === configBasename.toLowerCase()
            : changed === configBasename;
        if (!matched) return;
      }
      if (configDebounce) clearTimeout(configDebounce);
      configDebounce = setTimeout(() => {
        configDebounce = null;
        stageAdaptiveThemePair(getThemesForConfig(loadConfig()));
        void triggerSync(false);
      }, 60);
    });
    fsWatcher.on('error', () => {
      // Windows 目录权限抖动或重建时静默回退轮询
    });
  } catch {
    // 目录监听失败时仍由轮询保底
  }

  if (process.stdin && typeof process.stdin.on === 'function') {
    let stdinBuf = '';
    const onSupervisedPipeClosed = () => {
      if (process.env.AGY_GWT_SUPERVISED === '1') {
        void shutdown({ dispose: true });
      }
    };
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      stdinBuf += chunk;
      const lines = stdinBuf.split(/\r?\n/);
      stdinBuf = lines.pop() || '';
      for (const line of lines) {
        const cmd = line.trim();
        if (cmd === 'SHUTDOWN_DISPOSE') {
          void shutdown({ dispose: true });
        } else if (cmd === 'SHUTDOWN_KEEP') {
          void shutdown({ dispose: false });
        } else if (cmd === 'SYNC_NOW') {
          void triggerSync(true);
        }
      }
    });
    process.stdin.on('end', onSupervisedPipeClosed);
    process.stdin.on('close', onSupervisedPipeClosed);
    process.stdin.on('error', onSupervisedPipeClosed);
  }

  process.once('SIGTERM', () => void shutdown({ dispose: true }));
  process.once('SIGINT', () => void shutdown({ dispose: true }));
  return lastStatus;
}

const isMainEntry =
  Boolean(process.argv[1]) &&
  isSameFilePath(resolve(process.argv[1]), fileURLToPath(import.meta.url));

if (isMainEntry) {
  const args = new Set(process.argv.slice(2));
  void runThemeDaemon({
    once: args.has('--once'),
    disposeOnly: args.has('--dispose'),
  });
}
