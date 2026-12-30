#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import http from 'node:http';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALL_WALLPAPER_EXTENSIONS,
  listPresets,
  listUserWallpapers,
  loadConfig,
  parseExtensionList,
  resolveActiveWallpaperAsset,
  saveConfig,
  syncAdaptiveThemesFromConfig,
} from '../src/config-store.mjs';
import { discoverAntigravityTargets } from '../src/cdp-targets.mjs';
import { evaluateOnTarget } from '../src/cdp-client.mjs';
import { buildDisposeExpression } from '../src/page-bundle.mjs';
import { expandUserPath, resolveLeaseFilePath } from '../src/paths.mjs';
import {
  inspectLauncherStatus,
  installCompatibleLauncher,
  relaunchWithDebug,
  uninstallOwnLauncher,
} from '../src/launcher.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DAEMON_PATH = join(dirname(HERE), 'src', 'daemon.mjs');

function isPidAlive(pid) {
  const n = Number(pid);
  if (!Number.isInteger(n) || n <= 0) return false;
  try {
    process.kill(n, 0);
    return true;
  } catch (err) {
    return err?.code === 'EPERM';
  }
}

function readLease() {
  const p = resolveLeaseFilePath();
  try {
    if (!existsSync(p)) return null;
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

async function notifyOrEnsureDaemon() {
  const lease = readLease();
  if (lease && isPidAlive(lease.pid) && lease.bridgePort && lease.bridgeToken) {
    return { started: false, pid: lease.pid, port: lease.bridgePort };
  }
  const spawnArgs = /--max-semi-space-size/.test(String(process.env.NODE_OPTIONS || ''))
    ? [DAEMON_PATH]
    : ['--max-semi-space-size=4', DAEMON_PATH];
  const childEnv = { ...process.env };
  if (process.versions.electron) {
    childEnv.ELECTRON_RUN_AS_NODE = '1';
  }
  const child = spawn(process.execPath, spawnArgs, {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
    env: childEnv,
  });
  child.unref();
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 150));
    const nextLease = readLease();
    if (nextLease && isPidAlive(nextLease.pid) && nextLease.bridgePort) {
      return { started: true, pid: nextLease.pid, port: nextLease.bridgePort };
    }
  }
  return { started: true, pid: child.pid, port: 0 };
}

function parseBool(v) {
  const s = String(v || '').toLowerCase();
  if (['1', 'true', 'on', 'yes', 'enable'].includes(s)) return true;
  if (['0', 'false', 'off', 'no', 'disable'].includes(s)) return false;
  throw new Error(`无效开关值: ${v}`);
}

function printHelp() {
  console.log(`用法: node scripts/cli.mjs <command> [args]

命令:
  status                         查看当前配置、壁纸状态与守护进程状态
  presets                        列出可用内置与自动发现壁纸预设
  on | off                       总开关启用或暂停主题增强
  mode <dynamic|static>          切换动态壁纸或静态壁纸模式
  wallpaper follow               跟随 Antigravity 当前主题壁纸并扩展到侧边栏
  wallpaper preset <id>          切换至预设壁纸，如 aurora-nebula、cyber-grid、gemini-neon
  wallpaper custom <filePath>    设置为自定义本地图片或视频壁纸
  wallpaper none                 关闭壁纸渲染，仅保留磨砂气泡
  opacity <0..1>                 设置壁纸透明度
  fit <cover|contain|fill>       设置壁纸适配模式
  scale <0.5..1.6>               设置壁纸缩放比例
  offset <x> <y>                 设置壁纸水平与垂直位置偏移
  dim <0..0.85>                  设置壁纸背景压暗强度
  blur <0..36>                   设置壁纸模糊像素
  sidebar <on|off>               开关侧边栏壁纸延伸
  sidebar-opacity <0..0.95>      设置侧边栏磨砂遮罩透明度
  sidebar-blur <0..36>           设置侧边栏磨砂模糊像素
  bubble <on|off>                开关助手每次回复的磨砂气泡
  bubble-opacity <0.05..0.95>    设置回复与用户磨砂气泡透明度
  bubble-blur <0..40>            设置磨砂气泡模糊像素
  bubble-radius <6..30>          设置磨砂气泡圆角像素
  auto-color <on|off>            开关根据壁纸自动取色生成深浅双套主题
  file-actions <on|off>          开关产物卡片、文件链接右键菜单与侧栏目录定位
  file-open <system|custom|list>         切换系统默认或按格式指定并查看规则
  file-open set <extList> <app>          为指定扩展名绑定打开程序，如 md Typora 或 pdf "C:\\Program Files\\..."
  file-open remove <extList>             删除指定扩展名的自定义打开规则
  accent <auto|#rrggbb>          指定主题强调色或恢复自动取色
  sync-themes                    立即重新生成深浅双套原生主题文件
  launcher <status|install|relaunch|uninstall>  检查、生成或复用兼容调试启动器
  panel                          打开当前 Antigravity 窗口内的设置浮层
  start                          启动后台 CDP 守护进程并立即注入
  stop                           停止守护进程并清理页面注入效果
  reset                          恢复默认配置`);
}

async function main() {
  const argv = process.argv.slice(2);
  const asJson = argv.includes('--json');
  const targetMode = argv.includes('--light') ? 'light' : 'dark';
  const args = argv.filter((a) => a !== '--json' && a !== '--light' && a !== '--dark');
  const cmd = args[0] || 'status';

  if (cmd === 'help' || cmd === '--help' || cmd === '-h') {
    printHelp();
    return;
  }

  if (cmd === 'presets') {
    const data = { presets: listPresets(), userWallpapers: listUserWallpapers() };
    if (asJson) console.log(JSON.stringify(data, null, 2));
    else {
      console.log('可用预设:');
      for (const p of data.presets) {
        console.log(`  - ${p.id}: ${p.label} [${p.group}]`);
      }
      if (data.userWallpapers.length) {
        console.log('已导入自定义壁纸:');
        for (const w of data.userWallpapers) {
          console.log(`  - ${w.name} (${w.kind}) -> ${w.path}`);
        }
      }
    }
    return;
  }

  if (cmd === 'status') {
    const config = loadConfig();
    const asset = resolveActiveWallpaperAsset(config);
    const lease = readLease();
    const daemonAlive = Boolean(lease && isPidAlive(lease.pid));
    const cdp = await discoverAntigravityTargets();
    const out = {
      config,
      asset,
      daemon: {
        alive: daemonAlive,
        pid: daemonAlive ? lease.pid : null,
        bridgePort: daemonAlive ? lease.bridgePort : null,
      },
      cdp: {
        livePorts: cdp.livePorts,
        targets: cdp.targets.map((t) => ({ title: t.title, url: t.url, type: t.type })),
      },
    };
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  if (cmd === 'start') {
    const info = await notifyOrEnsureDaemon();
    console.log(JSON.stringify({ ok: true, daemon: info }, null, 2));
    return;
  }

  if (cmd === 'stop') {
    const forceKill = argv.includes('--force');
    const lease = readLease();
    let stopped = true;
    if (lease && isPidAlive(lease.pid)) {
      let yielded = false;
      if (lease.bridgePort && lease.bridgeToken) {
        const body = JSON.stringify({ dispose: true });
        yielded = await new Promise((resolveDone) => {
          let settled = false;
          const finish = (ok) => {
            if (settled) return;
            settled = true;
            resolveDone(ok);
          };
          const req = http.request(
            {
              hostname: '127.0.0.1',
              port: Number(lease.bridgePort),
              path: '/api/internal/yield',
              method: 'POST',
              headers: {
                'X-Gwt-Token': lease.bridgeToken,
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(body),
                Connection: 'close',
              },
              agent: false,
            },
            (res) => {
              res.resume();
              finish(res.statusCode >= 200 && res.statusCode < 300);
            }
          );
          req.setTimeout(1500, () => {
            req.destroy();
            finish(false);
          });
          req.on('error', () => finish(false));
          req.end(body);
        });
      }
      let exited = false;
      if (yielded) {
        for (let i = 0; i < 35; i++) {
          if (!isPidAlive(lease.pid)) {
            exited = true;
            break;
          }
          await new Promise((r) => setTimeout(r, 100));
        }
      }
      if (!exited) {
        const latestLease = readLease();
        const sameOwner = Boolean(
          latestLease &&
            Number(latestLease.pid) === Number(lease.pid) &&
            Number(latestLease.bridgePort || 0) === Number(lease.bridgePort || 0) &&
            String(latestLease.bridgeToken || '') === String(lease.bridgeToken || '')
        );
        if (sameOwner && (process.platform !== 'win32' || forceKill)) {
          try {
            process.kill(lease.pid, 'SIGTERM');
          } catch {
            // 忽略信号异常
          }
          for (let i = 0; i < 10; i++) {
            if (!isPidAlive(lease.pid)) {
              exited = true;
              break;
            }
            await new Promise((r) => setTimeout(r, 100));
          }
        }
        stopped = exited;
      }
    }
    const { targets } = await discoverAntigravityTargets();
    const disposeExpr = buildDisposeExpression();
    await Promise.all(targets.map((t) => evaluateOnTarget(t.wsUrl, disposeExpr, 2000).catch(() => null)));
    console.log(
      JSON.stringify(
        {
          ok: stopped,
          ...(stopped ? {} : { error: '守护进程未在超时内优雅退出，Windows 上可传 --force 强制终止' }),
          disposedTargets: targets.length,
        },
        null,
        2
      )
    );
    if (!stopped) process.exitCode = 1;
    return;
  }

  if (cmd === 'launcher') {
    const sub = args[1] || 'status';
    const forceOwn = argv.includes('--force');
    let out;
    if (sub === 'status') out = await inspectLauncherStatus();
    else if (sub === 'install') out = await installCompatibleLauncher({ forceOwn });
    else if (sub === 'relaunch') out = await relaunchWithDebug({ useExistingLauncher: !forceOwn });
    else if (sub === 'uninstall') out = await uninstallOwnLauncher();
    else throw new Error('launcher 用法: status | install | relaunch | uninstall');
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  if (cmd === 'panel') {
    await notifyOrEnsureDaemon();
    const { targets } = await discoverAntigravityTargets();
    let opened = 0;
    for (const t of targets) {
      const res = await evaluateOnTarget(t.wsUrl, '(() => { window.__agyGlassTheme?.openPanel?.(); return true; })()', 2000).catch(() => null);
      if (res?.result?.result?.value) opened += 1;
    }
    console.log(JSON.stringify({ ok: true, openedWindows: opened }, null, 2));
    return;
  }

  let patch = null;
  if (cmd === 'on') patch = { enabled: true };
  else if (cmd === 'off') patch = { enabled: false };
  else if (cmd === 'reset') {
    const saved = saveConfig({}, { replace: true });
    const { config: next } = syncAdaptiveThemesFromConfig(saved, { tryExtractSvg: true });
    await notifyOrEnsureDaemon();
    console.log(JSON.stringify({ ok: true, config: next }, null, 2));
    return;
  } else if (cmd === 'mode') {
    const m = args[1];
    if (m !== 'dynamic' && m !== 'static') throw new Error('mode 仅支持 dynamic 或 static');
    patch = { motionMode: m };
  } else if (cmd === 'wallpaper') {
    const sub = args[1];
    if (sub === 'follow') patch = { wallpaperMode: 'follow-native' };
    else if (sub === 'none') patch = { wallpaperMode: 'none' };
    else if (sub === 'preset') {
      const id = args[2];
      if (!id) throw new Error('请指定预设 ID');
      patch = { wallpaperMode: 'preset', presetId: id };
    } else if (sub === 'custom' || (sub && existsSync(expandUserPath(sub)))) {
      const rawPath = sub === 'custom' ? args[2] : sub;
      const resolved = expandUserPath(rawPath);
      if (!existsSync(resolved) || !statSync(resolved).isFile()) {
        throw new Error(`文件不存在: ${resolved}`);
      }
      const ext = extname(resolved).toLowerCase();
      if (!ALL_WALLPAPER_EXTENSIONS.has(ext)) {
        throw new Error(`不支持的壁纸格式: ${ext}`);
      }
      patch = { wallpaperMode: 'custom', customWallpaperPath: resolved };
    } else {
      throw new Error('wallpaper 用法: follow | preset <id> | custom <path> | none');
    }
  } else if (cmd === 'opacity') patch = { wallpaperOpacity: Number(args[1]) };
  else if (cmd === 'fit') {
    const f = args[1];
    if (!['cover', 'contain', 'fill'].includes(f)) throw new Error('fit 仅支持 cover、contain 或 fill');
    patch = { wallpaperFit: f };
  } else if (cmd === 'scale') patch = { wallpaperScale: Number(args[1]) };
  else if (cmd === 'offset') patch = { wallpaperOffsetX: Number(args[1]), wallpaperOffsetY: Number(args[2] ?? 0) };
  else if (cmd === 'dim') patch = { wallpaperDim: Number(args[1]) };
  else if (cmd === 'blur') patch = { wallpaperBlur: Number(args[1]) };
  else if (cmd === 'sidebar') patch = { extendSidebar: parseBool(args[1]) };
  else if (cmd === 'sidebar-opacity') patch = { sidebarOpacity: Number(args[1]) };
  else if (cmd === 'sidebar-blur') patch = { sidebarBlur: Number(args[1]) };
  else if (cmd === 'bubble') patch = { assistantBubbleEnabled: parseBool(args[1]) };
  else if (cmd === 'bubble-opacity') patch = { bubbleOpacity: Number(args[1]) };
  else if (cmd === 'bubble-blur') patch = { bubbleBlur: Number(args[1]) };
  else if (cmd === 'bubble-radius') patch = { bubbleRadius: Number(args[1]) };
  else if (cmd === 'auto-color') patch = { autoThemeColor: parseBool(args[1]) };
  else if (cmd === 'file-actions') patch = { fileQuickActions: parseBool(args[1]) };
  else if (cmd === 'file-open') {
    const sub = args[1] || 'list';
    if (sub === 'list') {
      const cur = loadConfig();
      console.log(JSON.stringify({ ok: true, fileOpenMode: cur.fileOpenMode, fileOpenRules: cur.fileOpenRules }, null, 2));
      return;
    }
    if (sub === 'system') patch = { fileOpenMode: 'system' };
    else if (sub === 'custom') patch = { fileOpenMode: 'custom' };
    else if (sub === 'set') {
      const exts = parseExtensionList(args[2] || '');
      const appSpec = args.slice(3).join(' ').trim();
      if (!exts.length || !appSpec) throw new Error('用法: file-open set <扩展名列表> <程序名或路径>');
      const cur = loadConfig();
      const nextRules = { ...(cur.fileOpenRules || {}) };
      for (const ext of exts) nextRules[ext] = appSpec;
      patch = { fileOpenMode: 'custom', fileOpenRules: nextRules };
    } else if (sub === 'remove' || sub === 'del') {
      const exts = parseExtensionList(args[2] || '');
      if (!exts.length) throw new Error('用法: file-open remove <扩展名列表>');
      const cur = loadConfig();
      const nextRules = { ...(cur.fileOpenRules || {}) };
      for (const ext of exts) delete nextRules[ext];
      patch = { fileOpenRules: nextRules };
    } else {
      throw new Error('file-open 用法: list | system | custom | set <extList> <app> | remove <extList>');
    }
  }
  else if (cmd === 'accent') {
    const val = String(args[1] || '').trim();
    if (!val || val === 'auto') patch = { accentOverride: '', autoThemeColor: true };
    else if (/^#?[0-9a-f]{3,6}$/i.test(val)) patch = { accentOverride: val, autoThemeColor: true };
    else throw new Error('accent 需为 auto 或十六进制色值，如 #E879F9');
  } else if (cmd === 'sync-themes') {
    const { config, themes } = syncAdaptiveThemesFromConfig(loadConfig(), { tryExtractSvg: true });
    const daemon = await notifyOrEnsureDaemon();
    console.log(JSON.stringify({ ok: true, config, darkPrimary: themes.dark.seeds.primary, lightPrimary: themes.light.seeds.primary, daemon }, null, 2));
    return;
  } else {
    throw new Error(`未知命令: ${cmd}`);
  }

  const saved = saveConfig(patch, { targetMode });
  const { config: next } = syncAdaptiveThemesFromConfig(saved, {
    tryExtractSvg: cmd === 'wallpaper',
    targetMode: saved.shareWallpaperAcrossModes ? '' : targetMode,
  });
  const daemon = await notifyOrEnsureDaemon();
  console.log(JSON.stringify({ ok: true, config: next, daemon }, null, 2));
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
