import { execFile } from 'node:child_process';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { createReadStream, createWriteStream, existsSync, readFileSync, renameSync, statSync, unlinkSync } from 'node:fs';
import http from 'node:http';
import { basename, dirname, extname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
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
  prepareUserWallpaperTarget,
  resolveActiveWallpaperAsset,
  resolveOpenAppForPath,
  resolvePresetPath,
  saveConfig,
  syncAdaptiveThemesFromConfig,
  unfreezeSvgAnimations,
} from './config-store.mjs';
import {
  applyBase64Upload,
  applyConfigPatch,
  applyPickedWallpaperPath,
  applySavedWallpaperAsset,
  buildSettingsState,
  resetSettingsConfig,
} from './settings-actions.mjs';
import { UI_PANEL_HTML, USER_WALLPAPERS_DIR, expandUserPath } from './paths.mjs';
import {
  inspectLauncherStatus,
  installCompatibleLauncher,
  relaunchWithDebug,
  uninstallOwnLauncher,
} from './launcher.mjs';

const LOOPBACK_ORIGIN_RE = /^https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\]):\d+$/i;
const VSCODE_ORIGIN_RE = /^vscode-(?:file|webview):\/\/.+$/i;
const MAX_JSON_BODY = 128 * 1024;
const MAX_UPLOAD_BODY = 160 * 1024 * 1024;

function verifyToken(actual, expected) {
  if (typeof actual !== 'string' || typeof expected !== 'string' || !expected) return false;
  const actualBuf = Buffer.from(actual, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (actualBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(actualBuf, expectedBuf);
}

function isAllowedOrigin(origin) {
  if (!origin) return true;
  return LOOPBACK_ORIGIN_RE.test(origin) || VSCODE_ORIGIN_RE.test(origin);
}

function applyCors(res, origin) {
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Gwt-Token, X-Filename, X-Target-Mode');
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  res.setHeader('Cache-Control', 'no-store');
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBodyBuffer(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function streamRequestToUserWallpaper(req, rawFilename, maxBytes) {
  const target = prepareUserWallpaperTarget(rawFilename);
  const tmpPath = `${target.path}.${process.pid}.${Date.now()}.part`;

  return new Promise((resolve, reject) => {
    let settled = false;
    let total = 0;
    const ws = createWriteStream(tmpPath);

    const cleanup = () => {
      try {
        if (existsSync(tmpPath)) unlinkSync(tmpPath);
      } catch {
        // 忽略临时文件清理失败
      }
    };

    const fail = (err) => {
      if (settled) return;
      settled = true;
      ws.destroy();
      cleanup();
      reject(err);
    };

    ws.on('error', fail);
    req.on('error', fail);
    req.on('aborted', () => fail(Object.assign(new Error('Upload aborted'), { statusCode: 499 })));

    req.on('data', (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        req.destroy();
        fail(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        return;
      }
      if (!ws.write(chunk)) {
        req.pause();
        ws.once('drain', () => {
          if (!settled) req.resume();
        });
      }
    });

    req.on('end', () => {
      if (settled) return;
      ws.end();
    });

    ws.on('finish', () => {
      if (settled) return;
      if (total <= 0) {
        fail(Object.assign(new Error('Empty wallpaper payload'), { statusCode: 400 }));
        return;
      }
      try {
        renameSync(tmpPath, target.path);
        settled = true;
        resolve({
          name: target.name,
          path: target.path,
          kind: target.kind,
          size: total,
        });
      } catch (err) {
        fail(err);
      }
    });
  });
}

function resolveLocalActionPath(rawInput) {
  const raw = String(rawInput || '').trim();
  if (!raw) return '';
  let candidate = '';
  if (/^file:\/\//i.test(raw)) {
    try {
      const parsed = new URL(raw);
      parsed.hash = '';
      parsed.search = '';
      candidate = fileURLToPath(parsed);
    } catch {
      const stripped = raw.replace(/^file:\/\//i, '').split(/[?#]/)[0];
      try {
        candidate = decodeURIComponent(stripped);
      } catch {
        candidate = stripped;
      }
    }
  } else if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw) && !/^[a-zA-Z]:[\\/]/.test(raw)) {
    return '';
  } else {
    candidate = expandUserPath(raw);
  }
  if (!candidate || !isAbsolute(candidate)) return '';
  if (existsSync(candidate)) return candidate;
  const withoutLine = candidate.replace(/(?::\d+){1,2}$/, '');
  if (withoutLine !== candidate && existsSync(withoutLine)) return withoutLine;
  return candidate;
}

function runSystemFileAction(action, targetPath, { openApp = '' } = {}) {
  return new Promise((resolve, reject) => {
    const isReveal = action === 'reveal';
    const customApp = action === 'open' ? String(openApp || '').trim().replace(/\/+$/, '') : '';
    let cmd = '';
    let args = [];
    let opts = { timeout: 15000 };
    if (process.platform === 'darwin') {
      cmd = 'open';
      if (isReveal) {
        args = ['-R', targetPath];
      } else if (customApp) {
        args = ['-a', customApp, targetPath];
      } else {
        args = [targetPath];
      }
    } else if (process.platform === 'win32') {
      opts = { timeout: 15000, windowsHide: true };
      if (isReveal) {
        cmd = 'explorer.exe';
        args = [`/select,${targetPath}`];
      } else if (customApp) {
        cmd = customApp;
        args = [targetPath];
      } else {
        cmd = 'cmd.exe';
        args = ['/c', 'start', '', targetPath];
      }
    } else {
      let openTarget = targetPath;
      if (isReveal) {
        try {
          openTarget = statSync(targetPath).isDirectory() ? targetPath : dirname(targetPath);
        } catch {
          openTarget = dirname(targetPath);
        }
        cmd = 'xdg-open';
        args = [openTarget];
      } else if (customApp) {
        cmd = customApp;
        args = [targetPath];
      } else {
        cmd = 'xdg-open';
        args = [openTarget];
      }
    }
    execFile(cmd, args, opts, (err) => {
      if (err) {
        reject(new Error(err.message || '执行系统文件操作失败'));
        return;
      }
      resolve();
    });
  });
}

function pickLocalAppFile() {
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
        if (err) {
          resolve('');
          return;
        }
        resolve(String(stdout || '').trim().replace(/\/+$/, ''));
      });
      return;
    }
    if (process.platform === 'win32') {
      const ps = [
        'Add-Type -AssemblyName System.Windows.Forms;',
        '$d = New-Object System.Windows.Forms.OpenFileDialog;',
        '$d.Filter = "Applications|*.exe;*.cmd;*.bat;*.lnk|All Files|*.*";',
        'if ($d.ShowDialog() -eq "OK") { Write-Output $d.FileName }',
      ].join(' ');
      execFile(
        'powershell.exe',
        ['-NoProfile', '-STA', '-Command', ps],
        { timeout: 60000, windowsHide: true },
        (err, stdout) => {
          resolve(err ? '' : String(stdout || '').trim());
        }
      );
      return;
    }
    resolve('');
  });
}

function pickLocalWallpaperFile() {
  return new Promise((resolve) => {
    if (process.platform === 'darwin') {
      const script = [
        'try',
        'set f to choose file with prompt "选择壁纸文件" of type {"public.image", "public.movie", "public.svg-image", "com.compuserve.gif", "org.webmproject.webp", "org.webmproject.webm", "public.avif"}',
        'POSIX path of f',
        'on error',
        '""',
        'end try',
      ].join('\n');
      execFile('osascript', ['-e', script], { timeout: 60000 }, (err, stdout) => {
        if (err) {
          resolve('');
          return;
        }
        resolve(String(stdout || '').trim());
      });
      return;
    }
    if (process.platform === 'win32') {
      const ps = [
        'Add-Type -AssemblyName System.Windows.Forms;',
        '$d = New-Object System.Windows.Forms.OpenFileDialog;',
        '$d.Filter = "Wallpaper Files|*.png;*.jpg;*.jpeg;*.webp;*.gif;*.apng;*.avif;*.svg;*.bmp;*.mp4;*.webm;*.mov;*.m4v;*.ogv;*.mkv|All Files|*.*";',
        'if ($d.ShowDialog() -eq "OK") { Write-Output $d.FileName }',
      ].join(' ');
      execFile(
        'powershell.exe',
        ['-NoProfile', '-STA', '-Command', ps],
        { timeout: 60000, windowsHide: true },
        (err, stdout) => {
          resolve(err ? '' : String(stdout || '').trim());
        }
      );
      return;
    }
    resolve('');
  });
}

function pipeFileSafely(res, filePath, options) {
  const stream = createReadStream(filePath, options);
  const cleanup = () => {
    if (!stream.destroyed) stream.destroy();
  };
  res.once('close', cleanup);
  stream.on('error', () => {
    cleanup();
    if (!res.headersSent) {
      res.writeHead(404);
      res.end('Not found');
    } else if (!res.writableEnded) {
      res.end();
    }
  });
  stream.pipe(res);
}

function streamMediaFile(req, res, filePath, { freezeSvg = false, svgFit = 'cover', immutableHint = false } = {}) {
  if (!filePath || !existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  let st;
  try {
    st = statSync(filePath);
    if (!st.isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
  } catch {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const ext = extname(filePath).toLowerCase();
  const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
  const etag = `W/"${st.size}-${Math.round(st.mtimeMs)}-${freezeSvg ? 1 : 0}-${svgFit}"`;
  const cacheControl = immutableHint ? 'private, max-age=3600' : 'private, no-cache';
  const rangeHeader = String(req.headers.range || '').trim();

  if (!rangeHeader && req.headers['if-none-match'] === etag) {
    res.writeHead(304, {
      ETag: etag,
      'Cache-Control': cacheControl,
    });
    res.end();
    return;
  }

  if (ext === '.svg') {
    let text;
    try {
      text = readFileSync(filePath, 'utf8');
    } catch {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    if (svgFit !== 'cover') {
      text = adjustSvgFit(text, svgFit);
    }
    if (freezeSvg) {
      text = freezeSvgAnimations(text);
    } else {
      text = unfreezeSvgAnimations(text);
    }
    const buf = Buffer.from(text, 'utf8');
    res.writeHead(200, {
      'Content-Type': mime,
      'Content-Length': buf.length,
      ETag: etag,
      'Cache-Control': cacheControl,
    });
    res.end(buf);
    return;
  }

  const fileSize = st.size;
  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader);
    if (match && (match[1] || match[2])) {
      let start = 0;
      let end = fileSize - 1;
      if (!match[1] && match[2]) {
        const suffixLen = Number(match[2]);
        if (Number.isFinite(suffixLen) && suffixLen > 0) {
          start = Math.max(0, fileSize - suffixLen);
        }
      } else {
        start = Number(match[1]);
        end = match[2] ? Math.min(Number(match[2]), fileSize - 1) : fileSize - 1;
      }
      if (Number.isFinite(start) && Number.isFinite(end) && start <= end && start < fileSize) {
        res.writeHead(206, {
          'Content-Type': mime,
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          ETag: etag,
          'Cache-Control': cacheControl,
        });
        pipeFileSafely(res, filePath, { start, end });
        return;
      }
      res.writeHead(416, { 'Content-Range': `bytes */${fileSize}` });
      res.end();
      return;
    }
  }

  res.writeHead(200, {
    'Content-Type': mime,
    'Content-Length': fileSize,
    'Accept-Ranges': 'bytes',
    ETag: etag,
    'Cache-Control': cacheControl,
  });
  pipeFileSafely(res, filePath);
}

export async function startBridgeServer({
  preferredPort = 0,
  token = '',
  onConfigChanged = null,
  onYield = null,
  getStatus = null,
} = {}) {
  const bridgeToken = /^[0-9a-f]{64}$/i.test(token) ? token : randomBytes(32).toString('hex');

  let boundPort = 0;

  const handleRequest = async (req, res) => {
    const origin = String(req.headers.origin || '').trim();
    if (origin && !isAllowedOrigin(origin)) {
      sendJson(res, 403, { error: 'Forbidden origin' });
      return;
    }

    const host = String(req.headers.host || '').trim().toLowerCase();
    if (
      host &&
      host !== `127.0.0.1:${boundPort}` &&
      host !== `localhost:${boundPort}` &&
      host !== `[::1]:${boundPort}`
    ) {
      sendJson(res, 403, { error: 'Forbidden host' });
      return;
    }

    applyCors(res, origin);

    const method = String(req.method || 'GET').toUpperCase();
    if (method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    let url;
    try {
      url = new URL(req.url || '/', `http://127.0.0.1:${boundPort || 1}`);
    } catch {
      sendJson(res, 400, { error: 'Malformed URL' });
      return;
    }

    const pathname = url.pathname;
    const reqToken = String(req.headers['x-gwt-token'] || url.searchParams.get('t') || '').trim();

    if (method === 'GET' && pathname === '/panel') {
      if (!verifyToken(reqToken, bridgeToken)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }
      const html = readFileSync(UI_PANEL_HTML, 'utf8')
        .replace('<!--__GWT_HEAD_EXTRA__-->', '')
        .replace(
          '__GWT_BOOTSTRAP__',
          JSON.stringify({ apiBase: `http://127.0.0.1:${boundPort}`, token: bridgeToken, mode: 'bridge' })
        );
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(html);
      return;
    }

    if (!verifyToken(reqToken, bridgeToken)) {
      sendJson(res, 403, { error: 'Invalid token' });
      return;
    }

    if (method === 'GET' && pathname === '/api/wallpaper') {
      const cfg = loadConfig();
      const appearance = url.searchParams.get('mode') === 'light' ? 'light' : 'dark';
      const slot = getSlotConfig(cfg, appearance);
      const motionOverride = url.searchParams.get('motion');
      const effectiveMotion =
        motionOverride === 'static' || motionOverride === 'dynamic' ? motionOverride : slot.motionMode;
      const presetOverride = url.searchParams.get('preset');
      const userFile = url.searchParams.get('file');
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

      const freezeSvg = effectiveMotion === 'static' && extname(targetPath).toLowerCase() === '.svg';
      const svgFit = url.searchParams.get('fit') || slot.wallpaperFit || 'cover';
      const immutableHint = Boolean(userFile || presetOverride);
      streamMediaFile(req, res, targetPath, { freezeSvg, svgFit, immutableHint });
      return;
    }

    if (method === 'POST' && pathname === '/api/internal/yield') {
      sendJson(res, 200, { ok: true });
      if (typeof onYield === 'function') {
        onYield();
      }
      return;
    }

    if (method === 'GET' && pathname === '/api/state') {
      const launcher = await inspectLauncherStatus();
      sendJson(
        res,
        200,
        buildSettingsState({
          launcher,
          status: typeof getStatus === 'function' ? getStatus() : {},
        })
      );
      return;
    }

    if (method === 'GET' && pathname === '/api/launcher/status') {
      sendJson(res, 200, { ok: true, launcher: await inspectLauncherStatus() });
      return;
    }

    if (method === 'POST' && pathname === '/api/launcher/install') {
      try {
        const buf = await readBodyBuffer(req, MAX_JSON_BODY);
        const body = buf.length ? JSON.parse(buf.toString('utf8')) : {};
        const out = await installCompatibleLauncher({ forceOwn: Boolean(body?.forceOwn) });
        sendJson(res, out.ok ? 200 : 400, out);
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err?.message || '安装启动器失败' });
      }
      return;
    }

    if (method === 'POST' && pathname === '/api/launcher/relaunch') {
      const out = await relaunchWithDebug({ useExistingLauncher: true });
      sendJson(res, out.ok ? 200 : 400, out);
      return;
    }

    if (method === 'POST' && pathname === '/api/launcher/uninstall') {
      const out = await uninstallOwnLauncher();
      sendJson(res, 200, out);
      return;
    }

    if (method === 'POST' && pathname === '/api/palette') {
      try {
        const buf = await readBodyBuffer(req, MAX_JSON_BODY);
        const body = buf.length ? JSON.parse(buf.toString('utf8')) : {};
        const targetMode = body.mode === 'light' ? 'light' : 'dark';
        const cur = loadConfig();
        const curSlot = getSlotConfig(cur, targetMode);
        const nextPalette = {
          primary: body.primary,
          secondary: body.secondary,
          base: body.base,
          swatches: Array.isArray(body.swatches) ? body.swatches : [],
          sourceKey: String(body.sourceKey || ''),
          tone: body.tone === 'light' ? 'light' : body.tone === 'dark' ? 'dark' : '',
        };
        const sameKey =
          curSlot.extractedPalette?.sourceKey === nextPalette.sourceKey &&
          curSlot.extractedPalette?.primary === nextPalette.primary &&
          curSlot.extractedPalette?.secondary === nextPalette.secondary &&
          curSlot.extractedPalette?.tone === nextPalette.tone;
        const next = sameKey
          ? cur
          : saveConfig({ extractedPalette: nextPalette }, { preserveUpdatedAt: true, targetMode });
        const { themes } = syncAdaptiveThemesFromConfig(next, { deferDiskWrite: true });
        sendJson(res, 200, { ok: true, config: next, themes });
      } catch (err) {
        sendJson(res, err?.statusCode || 400, { ok: false, error: err?.message || 'Palette update failed' });
      }
      return;
    }

    if (method === 'POST' && pathname === '/api/config') {
      try {
        const buf = await readBodyBuffer(req, MAX_JSON_BODY);
        const body = buf.length ? JSON.parse(buf.toString('utf8')) : {};
        const out = applyConfigPatch(body);
        if (typeof onConfigChanged === 'function') {
          void onConfigChanged(out.config);
        }
        sendJson(res, 200, out);
      } catch (err) {
        sendJson(res, err?.statusCode || 400, { ok: false, error: err?.message || 'Bad request' });
      }
      return;
    }

    if (method === 'POST' && pathname === '/api/reset') {
      const out = resetSettingsConfig();
      if (typeof onConfigChanged === 'function') {
        void onConfigChanged(out.config);
      }
      sendJson(res, 200, out);
      return;
    }

    if (method === 'POST' && pathname === '/api/pick-file') {
      try {
        const buf = await readBodyBuffer(req, MAX_JSON_BODY);
        const body = buf.length ? JSON.parse(buf.toString('utf8')) : {};
        const targetMode = body.targetMode === 'light' ? 'light' : 'dark';
        const picked = await pickLocalWallpaperFile();
        const out = applyPickedWallpaperPath(picked, { targetMode });
        if (!out.cancelled && typeof onConfigChanged === 'function') {
          void onConfigChanged(out.config);
        }
        sendJson(res, 200, out);
      } catch (err) {
        sendJson(res, err?.statusCode || 400, { ok: false, error: err?.message || '选择文件失败' });
      }
      return;
    }

    if (method === 'POST' && pathname === '/api/upload') {
      try {
        const contentType = String(req.headers['content-type'] || '').toLowerCase();
        const headerTargetMode = req.headers['x-target-mode'] === 'light' ? 'light' : 'dark';
        let out = null;

        if (contentType.includes('application/json')) {
          const buf = await readBodyBuffer(req, MAX_UPLOAD_BODY);
          const body = JSON.parse(buf.toString('utf8'));
          out = applyBase64Upload({ ...body, targetMode: body.targetMode || headerTargetMode });
        } else {
          const filename = decodeURIComponent(String(req.headers['x-filename'] || 'wallpaper.png'));
          const saved = await streamRequestToUserWallpaper(req, filename, MAX_UPLOAD_BODY);
          out = applySavedWallpaperAsset(saved, { targetMode: headerTargetMode });
        }

        if (typeof onConfigChanged === 'function') {
          void onConfigChanged(out.config);
        }
        sendJson(res, 200, out);
      } catch (err) {
        sendJson(res, err?.statusCode || 400, { ok: false, error: err?.message || 'Upload failed' });
      }
      return;
    }

    if (method === 'POST' && pathname === '/api/file-action') {
      try {
        const buf = await readBodyBuffer(req, MAX_JSON_BODY);
        const body = buf.length ? JSON.parse(buf.toString('utf8')) : {};
        const action =
          body?.action === 'reveal'
            ? 'reveal'
            : body?.action === 'open'
              ? 'open'
              : body?.action === 'open-system'
                ? 'open-system'
                : '';
        if (!action) {
          sendJson(res, 400, { ok: false, error: '无效的文件操作类型' });
          return;
        }
        const resolved = resolveLocalActionPath(body?.path);
        if (!resolved) {
          sendJson(res, 400, { ok: false, error: '无效的本地文件路径' });
          return;
        }
        if (!existsSync(resolved)) {
          sendJson(res, 404, { ok: false, error: '文件不存在' });
          return;
        }
        const cfg = loadConfig();
        const openApp = action === 'open' ? resolveOpenAppForPath(resolved, cfg) : '';
        await runSystemFileAction(action, resolved, { openApp });
        sendJson(res, 200, { ok: true, action, path: resolved, openApp });
      } catch (err) {
        sendJson(res, err?.statusCode || 500, { ok: false, error: err?.message || '文件操作失败' });
      }
      return;
    }

    if (method === 'POST' && pathname === '/api/pick-app') {
      try {
        const buf = await readBodyBuffer(req, MAX_JSON_BODY);
        const body = buf.length ? JSON.parse(buf.toString('utf8')) : {};
        const exts = parseExtensionList(body?.exts ?? body?.extInput ?? '');
        if (!exts.length) {
          sendJson(res, 400, { ok: false, error: '请先输入文件扩展名，如 md 或 pdf' });
          return;
        }
        const picked = await pickLocalAppFile();
        if (!picked) {
          sendJson(res, 200, { ok: true, cancelled: true, app: '', exts });
          return;
        }
        const cur = loadConfig();
        const nextRules = { ...(cur.fileOpenRules || {}) };
        for (const ext of exts) {
          nextRules[ext] = picked;
        }
        const out = applyConfigPatch({ fileOpenMode: 'custom', fileOpenRules: nextRules });
        if (typeof onConfigChanged === 'function') {
          void onConfigChanged(out.config);
        }
        sendJson(res, 200, { ...out, cancelled: false, app: picked, exts });
      } catch (err) {
        sendJson(res, err?.statusCode || 400, { ok: false, error: err?.message || '选择程序失败' });
      }
      return;
    }

    if (method === 'DELETE' && pathname === '/api/user-wallpaper') {
      const name = String(url.searchParams.get('name') || '').trim();
      const deleted = deleteUserWallpaperFile(name);
      sendJson(res, 200, { ok: true, deleted, userWallpapers: listUserWallpapers() });
      return;
    }

    sendJson(res, 404, { error: 'Not found' });
  };

  const server = http.createServer((req, res) => {
    void handleRequest(req, res).catch((err) => {
      if (!res.headersSent) {
        sendJson(res, err?.statusCode || 500, { ok: false, error: err?.message || 'Internal error' });
      } else if (!res.writableEnded) {
        res.end();
      }
    });
  });

  const listen = (port) =>
    new Promise((resolve, reject) => {
      const onErr = (err) => {
        server.removeListener('listening', onListening);
        reject(err);
      };
      const onListening = () => {
        server.removeListener('error', onErr);
        resolve();
      };
      server.once('error', onErr);
      server.once('listening', onListening);
      server.listen(port, '127.0.0.1');
    });

  const targetPort =
    Number.isInteger(preferredPort) && preferredPort >= 1024 && preferredPort <= 65535 ? preferredPort : 0;
  if (targetPort > 0) {
    try {
      await listen(targetPort);
    } catch {
      await listen(0);
    }
  } else {
    await listen(0);
  }

  const addr = server.address();
  boundPort = typeof addr === 'object' && addr ? Number(addr.port || 0) : 0;
  server.unref?.();

  return {
    server,
    port: boundPort,
    token: bridgeToken,
    close: () =>
      new Promise((resolve) => {
        try {
          server.close(() => resolve());
        } catch {
          resolve();
        }
      }),
  };
}
