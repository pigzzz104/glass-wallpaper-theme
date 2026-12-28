import { existsSync, readFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { extname } from 'node:path';
import { Response, SidecarApp } from 'sidecar_sdk';
import {
  ALL_WALLPAPER_EXTENSIONS,
  deleteUserWallpaperFile,
  detectMediaKind,
  getThemesForConfig,
  listPresets,
  listUserWallpapers,
  loadConfig,
  resolveActiveWallpaperAsset,
  saveConfig,
  saveUserWallpaperFile,
  syncAdaptiveThemesFromConfig,
} from './config-store.mjs';
import { UI_PANEL_HTML, expandUserPath } from './paths.mjs';
import {
  inspectLauncherStatus,
  installCompatibleLauncher,
  relaunchWithDebug,
  uninstallOwnLauncher,
} from './launcher.mjs';

const app = new SidecarApp();
const NO_STORE = { 'Cache-Control': 'no-store, no-cache, must-revalidate' };

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    contentType: 'application/json; charset=utf-8',
    headers: NO_STORE,
  });
}

function pickLocalFile() {
  return new Promise((resolve) => {
    if (process.platform === 'darwin') {
      const script = [
        'try',
        'set f to choose file with prompt "选择静态图片或动态视频壁纸" of type {"public.image", "public.movie", "public.svg-image", "com.compuserve.gif", "org.webmproject.webm"}',
        'POSIX path of f',
        'on error',
        '""',
        'end try',
      ].join('\n');
      execFile('osascript', ['-e', script], { timeout: 60000 }, (err, stdout) => {
        resolve(err ? '' : String(stdout || '').trim());
      });
      return;
    }
    resolve('');
  });
}

app.page('/', async () => {
  const html = readFileSync(UI_PANEL_HTML, 'utf8').replace(
    '__GWT_BOOTSTRAP__',
    JSON.stringify({ apiBase: '', token: '' })
  );
  return new Response(html, {
    contentType: 'text/html; charset=utf-8',
    headers: NO_STORE,
  });
});

app.api(
  '/api/state',
  async () => {
    const config = loadConfig();
    const launcher = await inspectLauncherStatus();
    return jsonResp({
      ok: true,
      config,
      asset: resolveActiveWallpaperAsset(config),
      launcher,
      themes: getThemesForConfig(config),
      presets: listPresets().map((p) => ({
        id: p.id,
        label: p.label,
        group: p.group,
        supportsDynamic: p.supportsDynamic,
      })),
      userWallpapers: listUserWallpapers(),
    });
  },
  'GET'
);

app.api(
  '/api/launcher/status',
  async () => jsonResp({ ok: true, launcher: await inspectLauncherStatus() }),
  'GET'
);

app.api(
  '/api/launcher/install',
  async (data) => {
    try {
      const out = await installCompatibleLauncher({ forceOwn: Boolean(data?.forceOwn) });
      return jsonResp(out, out.ok ? 200 : 400);
    } catch (err) {
      return jsonResp({ ok: false, error: err?.message || '安装启动器失败' }, 400);
    }
  },
  'POST'
);

app.api(
  '/api/launcher/relaunch',
  async () => {
    const out = await relaunchWithDebug({ useExistingLauncher: true });
    return jsonResp(out, out.ok ? 200 : 400);
  },
  'POST'
);

app.api(
  '/api/launcher/uninstall',
  async () => jsonResp(await uninstallOwnLauncher()),
  'POST'
);

app.api(
  '/api/config',
  async (data) => {
    const body = data && typeof data === 'object' ? { ...data } : {};
    if (typeof body.customWallpaperPath === 'string' && body.customWallpaperPath.trim()) {
      const expanded = expandUserPath(body.customWallpaperPath);
      const ext = extname(expanded).toLowerCase();
      if (!existsSync(expanded)) {
        return jsonResp({ ok: false, error: `文件不存在：${expanded}` }, 400);
      }
      if (!ALL_WALLPAPER_EXTENSIONS.has(ext)) {
        return jsonResp({ ok: false, error: `不支持的格式：${ext}` }, 400);
      }
      body.customWallpaperPath = expanded;
    }
    const savedCfg = saveConfig(body);
    const { config: next, themes } = syncAdaptiveThemesFromConfig(savedCfg, { tryExtractSvg: true });
    return jsonResp({
      ok: true,
      config: next,
      asset: resolveActiveWallpaperAsset(next),
      themes,
      userWallpapers: listUserWallpapers(),
    });
  },
  'POST'
);

app.api(
  '/api/reset',
  async () => {
    const next = saveConfig({}, { replace: true });
    return jsonResp({ ok: true, config: next, asset: resolveActiveWallpaperAsset(next) });
  },
  'POST'
);

app.api(
  '/api/pick-file',
  async () => {
    const picked = await pickLocalFile();
    if (!picked) return jsonResp({ ok: true, cancelled: true, path: '' });
    const ext = extname(picked).toLowerCase();
    if (!ALL_WALLPAPER_EXTENSIONS.has(ext)) {
      return jsonResp({ ok: false, error: `不支持的格式：${ext}` }, 400);
    }
    const next = saveConfig({ wallpaperMode: 'custom', customWallpaperPath: picked });
    return jsonResp({
      ok: true,
      cancelled: false,
      path: picked,
      kind: detectMediaKind(picked),
      config: next,
      asset: resolveActiveWallpaperAsset(next),
    });
  },
  'POST'
);

app.api(
  '/api/upload',
  async (data) => {
    try {
      const filename = String(data?.filename || 'wallpaper.png');
      const b64 = String(data?.dataBase64 || '').replace(/^data:[^;]+;base64,/, '');
      const saved = saveUserWallpaperFile(filename, Buffer.from(b64, 'base64'));
      const next = saveConfig({ wallpaperMode: 'custom', customWallpaperPath: saved.path });
      return jsonResp({
        ok: true,
        saved,
        config: next,
        asset: resolveActiveWallpaperAsset(next),
        userWallpapers: listUserWallpapers(),
      });
    } catch (err) {
      return jsonResp({ ok: false, error: err?.message || '上传失败' }, 400);
    }
  },
  'POST'
);

app.api(
  '/api/user-wallpaper',
  async (data) => {
    const name = String(data?.name || '').trim();
    const deleted = deleteUserWallpaperFile(name);
    return jsonResp({ ok: true, deleted, userWallpapers: listUserWallpapers() });
  },
  'POST'
);

app.run();
