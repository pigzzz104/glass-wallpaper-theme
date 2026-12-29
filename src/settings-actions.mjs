import { existsSync, statSync } from 'node:fs';
import { extname } from 'node:path';
import {
  ALL_WALLPAPER_EXTENSIONS,
  detectMediaKind,
  getThemesForConfig,
  listPresets,
  listUserWallpapers,
  loadConfig,
  mediaFileSupportsMotion,
  resolveActiveWallpaperAssets,
  saveConfig,
  saveUserWallpaperFile,
  syncAdaptiveThemesFromConfig,
} from './config-store.mjs';
import { expandUserPath } from './paths.mjs';

export function buildPublicPresets() {
  return listPresets().map((p) => ({
    id: p.id,
    label: p.label,
    group: p.group,
    supportsDynamic: p.supportsDynamic,
    supportsLightVariant: Boolean(p.supportsLightVariant),
    defaultTone: p.defaultPalette?.tone || '',
    lightTone: p.lightPalette?.tone || p.defaultPalette?.tone || '',
  }));
}

export function buildSettingsState({ launcher = null, status = null } = {}) {
  const config = loadConfig();
  const assets = resolveActiveWallpaperAssets(config);
  return {
    ok: true,
    config,
    asset: assets.dark,
    assets,
    ...(launcher ? { launcher } : {}),
    themes: getThemesForConfig(config),
    presets: buildPublicPresets(),
    userWallpapers: listUserWallpapers(),
    ...(status ? { status } : {}),
  };
}

const FULL_BLEED_COMPOSITION = {
  wallpaperFit: 'cover',
  wallpaperScale: 1,
  wallpaperOffsetX: 0,
  wallpaperOffsetY: 0,
};

export function applyConfigPatch(rawBody, { skipThemeDiskWrite = false } = {}) {
  const prevCfg = loadConfig();
  const body = rawBody && typeof rawBody === 'object' ? { ...rawBody } : {};
  const targetMode = body.targetMode === 'light' ? 'light' : 'dark';
  const clientWillExtract = Boolean(body.clientWillExtract);
  delete body.clientWillExtract;
  const hasExplicitComposition =
    Object.prototype.hasOwnProperty.call(body, 'wallpaperFit') ||
    Object.prototype.hasOwnProperty.call(body, 'wallpaperScale') ||
    Object.prototype.hasOwnProperty.call(body, 'wallpaperOffsetX') ||
    Object.prototype.hasOwnProperty.call(body, 'wallpaperOffsetY');

  if (typeof body.customWallpaperPath === 'string' && body.customWallpaperPath.trim()) {
    const expanded = expandUserPath(body.customWallpaperPath);
    const ext = extname(expanded).toLowerCase();
    if (!existsSync(expanded) || !statSync(expanded).isFile()) {
      const err = new Error(`文件不存在：${expanded}`);
      err.statusCode = 400;
      throw err;
    }
    if (!ALL_WALLPAPER_EXTENSIONS.has(ext)) {
      const err = new Error(`不支持的文件格式：${ext}`);
      err.statusCode = 400;
      throw err;
    }
    body.customWallpaperPath = expanded;
    if (!Object.prototype.hasOwnProperty.call(body, 'motionMode')) {
      body.motionMode = mediaFileSupportsMotion(expanded) ? 'dynamic' : 'static';
    }
    if (!hasExplicitComposition) {
      Object.assign(body, FULL_BLEED_COMPOSITION);
    }
  } else if (
    !hasExplicitComposition &&
    (Object.prototype.hasOwnProperty.call(body, 'presetId') || body.wallpaperMode === 'preset')
  ) {
    Object.assign(body, FULL_BLEED_COMPOSITION);
  }

  const savedCfg = saveConfig(body, { targetMode });
  const slotChanged = (m) => {
    const a = prevCfg.modes[m];
    const b = savedCfg.modes[m];
    return (
      a.wallpaperMode !== b.wallpaperMode ||
      a.presetId !== b.presetId ||
      a.customWallpaperPath !== b.customWallpaperPath
    );
  };
  const wallpaperChanged =
    prevCfg.shareWallpaperAcrossModes !== savedCfg.shareWallpaperAcrossModes ||
    slotChanged('dark') ||
    slotChanged('light');
  const touchedThemeOrWallpaper =
    wallpaperChanged ||
    Object.prototype.hasOwnProperty.call(body, 'accentOverride') ||
    Object.prototype.hasOwnProperty.call(body, 'autoThemeColor');

  const { config: next, themes } = touchedThemeOrWallpaper
    ? syncAdaptiveThemesFromConfig(savedCfg, {
        tryExtractSvg: wallpaperChanged,
        targetMode: savedCfg.shareWallpaperAcrossModes ? '' : targetMode,
        clientWillExtract,
        clearUnverifiedTone: wallpaperChanged,
        deferDiskWrite: true,
        skipDiskWrite: skipThemeDiskWrite,
      })
    : { config: savedCfg, themes: getThemesForConfig(savedCfg) };

  const assets = resolveActiveWallpaperAssets(next);
  return {
    ok: true,
    config: next,
    asset: assets[targetMode],
    assets,
    themes,
    userWallpapers: listUserWallpapers(),
  };
}

export function resetSettingsConfig({ skipThemeDiskWrite = false } = {}) {
  const savedCfg = saveConfig({}, { replace: true });
  const { config: next, themes } = syncAdaptiveThemesFromConfig(savedCfg, {
    tryExtractSvg: true,
    deferDiskWrite: true,
    skipDiskWrite: skipThemeDiskWrite,
  });
  const assets = resolveActiveWallpaperAssets(next);
  return {
    ok: true,
    config: next,
    asset: assets.dark,
    assets,
    themes,
    userWallpapers: listUserWallpapers(),
  };
}

export function applySavedWallpaperAsset(saved, { targetMode = 'dark', skipThemeDiskWrite = false } = {}) {
  const mode = targetMode === 'light' ? 'light' : 'dark';
  const autoDynamic = mediaFileSupportsMotion(saved.path);
  const savedCfg = saveConfig(
    {
      wallpaperMode: 'custom',
      customWallpaperPath: saved.path,
      motionMode: autoDynamic ? 'dynamic' : 'static',
      extendSidebar: true,
      ...FULL_BLEED_COMPOSITION,
    },
    { targetMode: mode }
  );
  const { config: next, themes } = syncAdaptiveThemesFromConfig(savedCfg, {
    tryExtractSvg: true,
    targetMode: savedCfg.shareWallpaperAcrossModes ? '' : mode,
    clearUnverifiedTone: true,
    deferDiskWrite: true,
    skipDiskWrite: skipThemeDiskWrite,
  });
  const assets = resolveActiveWallpaperAssets(next);
  return {
    ok: true,
    saved: {
      ...saved,
      kind: detectMediaKind(saved.path),
    },
    config: next,
    themes,
    asset: assets[mode],
    assets,
    userWallpapers: listUserWallpapers(),
  };
}

export function applyBase64Upload({ filename = 'wallpaper.png', dataBase64 = '', targetMode = 'dark', skipThemeDiskWrite = false } = {}) {
  const b64 = String(dataBase64 || '').replace(/^data:[^;]+;base64,/, '');
  const saved = saveUserWallpaperFile(String(filename || 'wallpaper.png'), Buffer.from(b64, 'base64'));
  return applySavedWallpaperAsset(saved, { targetMode, skipThemeDiskWrite });
}

export function applyPickedWallpaperPath(picked, { targetMode = 'dark', skipThemeDiskWrite = false } = {}) {
  if (!picked) {
    return { ok: true, cancelled: true, path: '' };
  }
  const mode = targetMode === 'light' ? 'light' : 'dark';
  const ext = extname(picked).toLowerCase();
  if (!ALL_WALLPAPER_EXTENSIONS.has(ext)) {
    const err = new Error(`不支持的壁纸格式：${ext}`);
    err.statusCode = 400;
    throw err;
  }
  const pickedKind = detectMediaKind(picked);
  const autoDynamic = mediaFileSupportsMotion(picked);
  const savedCfg = saveConfig(
    {
      wallpaperMode: 'custom',
      customWallpaperPath: picked,
      motionMode: autoDynamic ? 'dynamic' : 'static',
      extendSidebar: true,
      ...FULL_BLEED_COMPOSITION,
    },
    { targetMode: mode }
  );
  const { config: next, themes } = syncAdaptiveThemesFromConfig(savedCfg, {
    tryExtractSvg: true,
    targetMode: savedCfg.shareWallpaperAcrossModes ? '' : mode,
    clearUnverifiedTone: true,
    deferDiskWrite: true,
    skipDiskWrite: skipThemeDiskWrite,
  });
  const assets = resolveActiveWallpaperAssets(next);
  return {
    ok: true,
    cancelled: false,
    path: picked,
    kind: pickedKind,
    config: next,
    themes,
    asset: assets[mode],
    assets,
    userWallpapers: listUserWallpapers(),
  };
}
