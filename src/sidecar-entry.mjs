import { existsSync, readFileSync, statSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { basename, extname, join } from 'node:path';
import { Response, SidecarApp } from 'sidecar_sdk';
import {
  MIME_BY_EXT,
  adjustSvgFit,
  deleteUserWallpaperFile,
  freezeSvgAnimations,
  getSlotConfig,
  listPresets,
  listUserWallpapers,
  loadConfig,
  parseExtensionList,
  resolveActiveWallpaperAsset,
  resolvePresetPath,
  unfreezeSvgAnimations,
} from './config-store.mjs';
import {
  applyBase64Upload,
  applyConfigPatch,
  applyPickedWallpaperPath,
  buildSettingsState,
  resetSettingsConfig,
} from './settings-actions.mjs';
import { UI_PANEL_HTML, USER_WALLPAPERS_DIR } from './paths.mjs';
import {
  inspectLauncherStatus,
  installCompatibleLauncher,
  relaunchWithDebug,
  uninstallOwnLauncher,
} from './launcher.mjs';
import { createDaemonSupervisor } from './daemon-supervisor.mjs';

const app = new SidecarApp();
const isTestHarnessEnv = String(process.env.ANTIGRAVITY_LS_ADDRESS || '').trim() === 'test.invalid';
const daemonSupervisor = isTestHarnessEnv ? null : createDaemonSupervisor({ role: 'sidecar', forwardStderr: false });
if (daemonSupervisor) {
  daemonSupervisor.start();
  process.once('SIGTERM', () => daemonSupervisor.shutdown({ dispose: true, exitProcess: true }));
  process.once('SIGINT', () => daemonSupervisor.shutdown({ dispose: true, exitProcess: true }));
}
const NO_STORE = { 'Cache-Control': 'no-store, no-cache, must-revalidate' };
const MAX_SIDECAR_MEDIA_BYTES = 25 * 1024 * 1024;
const VIDEO_PLACEHOLDER_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e2235"/><stop offset="100%" stop-color="#111420"/></linearGradient></defs><rect width="320" height="200" fill="url(#g)"/><circle cx="160" cy="100" r="28" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/><polygon points="152,86 178,100 152,114" fill="rgba(255,255,255,0.88)"/></svg>';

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

function pickLocalApp() {
  return new Promise((resolve) => {
    if (process.platform === 'darwin') {
      const script = [
        'try',
        'set f to choose file with prompt "选择打开程序" of type {"com.apple.application-bundle"} default location (POSIX file "/Applications")',
        'POSIX path of f',
        'on error',
        '""',
        'end try',
      ].join('\n');
      execFile('osascript', ['-e', script], { timeout: 60000 }, (err, stdout) => {
        resolve(err ? '' : String(stdout || '').trim().replace(/\/+$/, ''));
      });
      return;
    }
    resolve('');
  });
}

app.page('/', async () => {
  const html = readFileSync(UI_PANEL_HTML, 'utf8')
    .replace('<!--__GWT_HEAD_EXTRA__-->', '<script src="/preload.js"></script>')
    .replace(
      '__GWT_BOOTSTRAP__',
      JSON.stringify({ apiBase: '', token: '', mode: 'sidecar' })
    );
  return new Response(html, {
    contentType: 'text/html; charset=utf-8',
    headers: NO_STORE,
  });
});

app.api(
  '/api/wallpaper',
  async (data) => {
    const cfg = loadConfig();
    const appearance = data?.mode === 'light' ? 'light' : 'dark';
    const slot = getSlotConfig(cfg, appearance);
    const motionOverride = data?.motion;
    const effectiveMotion =
      motionOverride === 'static' || motionOverride === 'dynamic' ? motionOverride : slot.motionMode;
    const presetOverride = data?.preset;
    const userFile = data?.file;
    let targetPath = '';

    if (userFile) {
      const safeName = basename(String(userFile));
      if (safeName && safeName !== '.' && safeName !== '..') {
        targetPath = join(USER_WALLPAPERS_DIR, safeName);
      }
    } else if (presetOverride) {
      const preset = listPresets().find((p) => p.id === presetOverride);
      if (preset) {
        targetPath = resolvePresetPath(preset, { mode: appearance, motion: effectiveMotion });
      }
    } else {
      const asset = resolveActiveWallpaperAsset(cfg, appearance, effectiveMotion);
      targetPath = asset.path;
    }

    if (!targetPath || !existsSync(targetPath)) {
      return new Response('Not found', { status: 404, contentType: 'text/plain; charset=utf-8' });
    }
    let st;
    try {
      st = statSync(targetPath);
      if (!st.isFile()) {
        return new Response('Not found', { status: 404, contentType: 'text/plain; charset=utf-8' });
      }
    } catch {
      return new Response('Not found', { status: 404, contentType: 'text/plain; charset=utf-8' });
    }

    const ext = extname(targetPath).toLowerCase();
    const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
    const cacheHeaders = { 'Cache-Control': 'private, max-age=3600' };

    if (ext === '.svg') {
      let text = readFileSync(targetPath, 'utf8');
      const svgFit = String(data?.fit || slot.wallpaperFit || 'cover');
      if (svgFit !== 'cover') text = adjustSvgFit(text, svgFit);
      if (effectiveMotion === 'static') text = freezeSvgAnimations(text);
      else text = unfreezeSvgAnimations(text);
      return new Response(Buffer.from(text, 'utf8'), { contentType: mime, headers: cacheHeaders });
    }

    if (st.size > MAX_SIDECAR_MEDIA_BYTES) {
      return new Response(VIDEO_PLACEHOLDER_SVG, {
        contentType: 'image/svg+xml; charset=utf-8',
        headers: cacheHeaders,
      });
    }

    return new Response(readFileSync(targetPath), {
      contentType: mime,
      headers: cacheHeaders,
    });
  },
  'GET'
);

app.api(
  '/api/state',
  async () => {
    const launcher = await inspectLauncherStatus();
    return jsonResp(buildSettingsState({ launcher }));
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
    try {
      return jsonResp(applyConfigPatch(data, { skipThemeDiskWrite: true }));
    } catch (err) {
      return jsonResp({ ok: false, error: err?.message || '保存失败' }, err?.statusCode || 400);
    }
  },
  'POST'
);

app.api(
  '/api/reset',
  async () => jsonResp(resetSettingsConfig({ skipThemeDiskWrite: true })),
  'POST'
);

app.api(
  '/api/pick-file',
  async (data) => {
    try {
      const picked = await pickLocalFile();
      return jsonResp(applyPickedWallpaperPath(picked, { targetMode: data?.targetMode, skipThemeDiskWrite: true }));
    } catch (err) {
      return jsonResp({ ok: false, error: err?.message || '选择文件失败' }, err?.statusCode || 400);
    }
  },
  'POST'
);

app.api(
  '/api/pick-app',
  async (data) => {
    try {
      const exts = parseExtensionList(data?.exts ?? data?.extInput ?? '');
      if (!exts.length) {
        return jsonResp({ ok: false, error: '请先输入文件扩展名，如 md 或 pdf' }, 400);
      }
      const picked = await pickLocalApp();
      if (!picked) {
        return jsonResp({ ok: true, cancelled: true, app: '', exts });
      }
      const cur = loadConfig();
      const nextRules = { ...(cur.fileOpenRules || {}) };
      for (const ext of exts) {
        nextRules[ext] = picked;
      }
      const out = applyConfigPatch({ fileOpenMode: 'custom', fileOpenRules: nextRules }, { skipThemeDiskWrite: true });
      return jsonResp({ ...out, cancelled: false, app: picked, exts });
    } catch (err) {
      return jsonResp({ ok: false, error: err?.message || '选择程序失败' }, err?.statusCode || 400);
    }
  },
  'POST'
);

app.api(
  '/api/upload',
  async (data) => {
    try {
      return jsonResp(applyBase64Upload({ ...data, skipThemeDiskWrite: true }));
    } catch (err) {
      return jsonResp({ ok: false, error: err?.message || '上传失败' }, err?.statusCode || 400);
    }
  },
  'POST'
);

const handleDeleteUserWallpaper = async (data) => {
  const name = String(data?.name || '').trim();
  const deleted = deleteUserWallpaperFile(name);
  return jsonResp({ ok: true, deleted, userWallpapers: listUserWallpapers() });
};

app.api('/api/user-wallpaper', handleDeleteUserWallpaper, 'DELETE');
app.api('/api/user-wallpaper', handleDeleteUserWallpaper, 'POST');

app.run();
