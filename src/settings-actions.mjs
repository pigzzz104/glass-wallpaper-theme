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
  resolveActiveWallpaperAsset,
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
  }));
}

export function buildSettingsState({ launcher = null, status = null } = {}) {
  const config = loadConfig();
  return {
    ok: true,
    config,
    asset: resolveActiveWallpaperAsset(config),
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

export function applyConfigPatch(rawBody) {
  const body = rawBody && typeof rawBody === 'object' ? { ...rawBody } : {};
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

  const savedCfg = saveConfig(body);
  const touchedThemeOrWallpaper =
    Object.prototype.hasOwnProperty.call(body, 'wallpaperMode') ||
    Object.prototype.hasOwnProperty.call(body, 'presetId') ||
    Object.prototype.hasOwnProperty.call(body, 'customWallpaperPath') ||
    Object.prototype.hasOwnProperty.call(body, 'accentOverride') ||
    Object.prototype.hasOwnProperty.call(body, 'autoThemeColor');
  const touchedWallpaper =
    Object.prototype.hasOwnProperty.call(body, 'wallpaperMode') ||
    Object.prototype.hasOwnProperty.call(body, 'presetId') ||
    Object.prototype.hasOwnProperty.call(body, 'customWallpaperPath');

  const { config: next, themes } = touchedThemeOrWallpaper
    ? syncAdaptiveThemesFromConfig(savedCfg, { tryExtractSvg: touchedWallpaper })
    : { config: savedCfg, themes: getThemesForConfig(savedCfg) };

  return {
    ok: true,
    config: next,
    asset: resolveActiveWallpaperAsset(next),
    themes,
    userWallpapers: listUserWallpapers(),
  };
}

export function resetSettingsConfig() {
  const savedCfg = saveConfig({}, { replace: true });
  const { config: next, themes } = syncAdaptiveThemesFromConfig(savedCfg, { tryExtractSvg: true });
  return {
    ok: true,
    config: next,
    asset: resolveActiveWallpaperAsset(next),
    themes,
    userWallpapers: listUserWallpapers(),
  };
}

export function applySavedWallpaperAsset(saved) {
  const autoDynamic = mediaFileSupportsMotion(saved.path);
  const savedCfg = saveConfig({
    wallpaperMode: 'custom',
    customWallpaperPath: saved.path,
    motionMode: autoDynamic ? 'dynamic' : 'static',
    extendSidebar: true,
    ...FULL_BLEED_COMPOSITION,
  });
  const { config: next, themes } = syncAdaptiveThemesFromConfig(savedCfg, { tryExtractSvg: true });
  return {
    ok: true,
    saved: {
      ...saved,
      kind: detectMediaKind(saved.path),
    },
    config: next,
    themes,
    asset: resolveActiveWallpaperAsset(next),
    userWallpapers: listUserWallpapers(),
  };
}

export function applyBase64Upload({ filename = 'wallpaper.png', dataBase64 = '' } = {}) {
  const b64 = String(dataBase64 || '').replace(/^data:[^;]+;base64,/, '');
  const saved = saveUserWallpaperFile(String(filename || 'wallpaper.png'), Buffer.from(b64, 'base64'));
  return applySavedWallpaperAsset(saved);
}

export function applyPickedWallpaperPath(picked) {
  if (!picked) {
    return { ok: true, cancelled: true, path: '' };
  }
  const ext = extname(picked).toLowerCase();
  if (!ALL_WALLPAPER_EXTENSIONS.has(ext)) {
    const err = new Error(`不支持的壁纸格式：${ext}`);
    err.statusCode = 400;
    throw err;
  }
  const pickedKind = detectMediaKind(picked);
  const autoDynamic = mediaFileSupportsMotion(picked);
  const savedCfg = saveConfig({
    wallpaperMode: 'custom',
    customWallpaperPath: picked,
    motionMode: autoDynamic ? 'dynamic' : 'static',
    extendSidebar: true,
    ...FULL_BLEED_COMPOSITION,
  });
  const { config: next, themes } = syncAdaptiveThemesFromConfig(savedCfg, { tryExtractSvg: true });
  return {
    ok: true,
    cancelled: false,
    path: picked,
    kind: pickedKind,
    config: next,
    themes,
    asset: resolveActiveWallpaperAsset(next),
    userWallpapers: listUserWallpapers(),
  };
}
