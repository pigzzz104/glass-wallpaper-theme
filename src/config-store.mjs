import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { basename, extname, join, relative, resolve } from 'node:path';
import {
  BUILTIN_WALLPAPERS_DIR,
  CONFIG_FILE,
  DATA_DIR,
  USER_WALLPAPERS_DIR,
  expandUserPath,
  resolveGeminiBaseDir,
} from './paths.mjs';
import {
  buildAdaptiveThemePair,
  extractPaletteFromSvgFile,
  normalizeHex6,
  writeAdaptiveThemeFiles,
} from './color-palette.mjs';

export const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm', '.mov', '.m4v', '.ogv', '.mkv']);
export const ANIMATED_IMAGE_EXTENSIONS = new Set(['.gif', '.webp', '.apng', '.avif']);
export const STATIC_IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.bmp', '.svg']);
export const ALL_WALLPAPER_EXTENSIONS = new Set([
  ...VIDEO_EXTENSIONS,
  ...ANIMATED_IMAGE_EXTENSIONS,
  ...STATIC_IMAGE_EXTENSIONS,
]);

export const MIME_BY_EXT = {
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.apng': 'image/apng',
  '.avif': 'image/avif',
  '.bmp': 'image/bmp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/x-m4v',
  '.ogv': 'video/ogg',
  '.mkv': 'video/x-matroska',
};

export const DEFAULT_CONFIG = Object.freeze({
  enabled: true,
  wallpaperMode: 'follow-native',
  presetId: 'aurora-nebula',
  customWallpaperPath: '',
  motionMode: 'static',
  wallpaperOpacity: 0.85,
  wallpaperBlur: 0,
  wallpaperDim: 0.14,
  wallpaperFit: 'cover',
  wallpaperScale: 1,
  wallpaperOffsetX: 0,
  wallpaperOffsetY: 0,
  extendSidebar: true,
  sidebarOpacity: 0.22,
  sidebarBlur: 6,
  assistantBubbleEnabled: true,
  syncUserBubble: true,
  bubbleOpacity: 0.56,
  bubbleBlur: 8,
  bubbleRadius: 20,
  specularIntensity: 0.75,
  glassSaturation: 0.45,
  autoThemeColor: true,
  accentOverride: '',
  extractedPalette: {
    primary: '#EC4899',
    secondary: '#38BDF8',
    base: '#1E2035',
    swatches: ['#EC4899', '#818CF8', '#38BDF8', '#F59E0B', '#A855F7'],
    sourceKey: '',
    tone: 'dark',
  },
  showTopbarButton: true,
  updatedAt: 0,
});

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function roundTo(val, digits = 2) {
  const p = 10 ** digits;
  return Math.round(val * p) / p;
}

function normalizePalette(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const swatches = Array.isArray(src.swatches)
    ? src.swatches
        .map((c) => (/^#?[0-9a-f]{3,6}$/i.test(String(c || '').trim()) ? normalizeHex6(c) : ''))
        .filter(Boolean)
        .slice(0, 6)
    : DEFAULT_CONFIG.extractedPalette.swatches;
  const primary = /^#?[0-9a-f]{3,6}$/i.test(String(src.primary || '').trim())
    ? normalizeHex6(src.primary)
    : swatches[0] || DEFAULT_CONFIG.extractedPalette.primary;
  const secondary = /^#?[0-9a-f]{3,6}$/i.test(String(src.secondary || '').trim())
    ? normalizeHex6(src.secondary)
    : swatches[1] || DEFAULT_CONFIG.extractedPalette.secondary;
  const base = /^#?[0-9a-f]{3,6}$/i.test(String(src.base || '').trim())
    ? normalizeHex6(src.base)
    : DEFAULT_CONFIG.extractedPalette.base;
  const tone = src.tone === 'light' ? 'light' : src.tone === 'dark' ? 'dark' : '';
  return {
    primary,
    secondary,
    base,
    swatches: swatches.length ? swatches : [primary],
    sourceKey: String(src.sourceKey || '').trim(),
    tone,
  };
}

export function normalizeConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const wallpaperMode = ['follow-native', 'preset', 'custom', 'none'].includes(src.wallpaperMode)
    ? src.wallpaperMode
    : DEFAULT_CONFIG.wallpaperMode;
  const motionMode =
    src.motionMode === 'dynamic'
      ? 'dynamic'
      : src.motionMode === 'static'
        ? 'static'
        : DEFAULT_CONFIG.motionMode;
  const wallpaperFit = ['cover', 'contain', 'fill'].includes(src.wallpaperFit)
    ? src.wallpaperFit
    : DEFAULT_CONFIG.wallpaperFit;
  const rawAccent = String(src.accentOverride || '').trim();
  const accentOverride = /^#?[0-9a-f]{3,6}$/i.test(rawAccent) ? normalizeHex6(rawAccent) : '';

  return {
    enabled: src.enabled !== false,
    wallpaperMode,
    presetId: String(src.presetId || DEFAULT_CONFIG.presetId).trim() || DEFAULT_CONFIG.presetId,
    customWallpaperPath: String(src.customWallpaperPath || '').trim(),
    motionMode,
    wallpaperOpacity: roundTo(clampNumber(src.wallpaperOpacity, 0, 1, DEFAULT_CONFIG.wallpaperOpacity), 2),
    wallpaperBlur: Math.round(clampNumber(src.wallpaperBlur, 0, 36, DEFAULT_CONFIG.wallpaperBlur)),
    wallpaperDim: roundTo(clampNumber(src.wallpaperDim, 0, 1, DEFAULT_CONFIG.wallpaperDim), 2),
    wallpaperFit,
    wallpaperScale: roundTo(clampNumber(src.wallpaperScale, 0.5, 2, DEFAULT_CONFIG.wallpaperScale), 2),
    wallpaperOffsetX: Math.round(clampNumber(src.wallpaperOffsetX, -50, 50, DEFAULT_CONFIG.wallpaperOffsetX)),
    wallpaperOffsetY: Math.round(clampNumber(src.wallpaperOffsetY, -50, 50, DEFAULT_CONFIG.wallpaperOffsetY)),
    extendSidebar: src.extendSidebar !== false,
    sidebarOpacity: roundTo(clampNumber(src.sidebarOpacity, 0, 1, DEFAULT_CONFIG.sidebarOpacity), 2),
    sidebarBlur: Math.round(clampNumber(src.sidebarBlur, 0, 36, DEFAULT_CONFIG.sidebarBlur)),
    assistantBubbleEnabled: src.assistantBubbleEnabled !== false,
    syncUserBubble: src.syncUserBubble !== false,
    bubbleOpacity: roundTo(clampNumber(src.bubbleOpacity, 0, 1, DEFAULT_CONFIG.bubbleOpacity), 2),
    bubbleBlur: Math.round(clampNumber(src.bubbleBlur, 0, 36, DEFAULT_CONFIG.bubbleBlur)),
    bubbleRadius: Math.round(clampNumber(src.bubbleRadius, 0, 32, DEFAULT_CONFIG.bubbleRadius)),
    specularIntensity: roundTo(clampNumber(src.specularIntensity, 0, 1, DEFAULT_CONFIG.specularIntensity), 2),
    glassSaturation: roundTo(clampNumber(src.glassSaturation, 0, 1, DEFAULT_CONFIG.glassSaturation), 2),
    autoThemeColor: src.autoThemeColor !== false,
    accentOverride,
    extractedPalette: normalizePalette(src.extractedPalette),
    showTopbarButton: src.showTopbarButton !== false,
    updatedAt: Number(src.updatedAt || 0) || Date.now(),
  };
}

export function loadConfig() {
  try {
    if (existsSync(CONFIG_FILE)) {
      const parsed = JSON.parse(readFileSync(CONFIG_FILE, 'utf8'));
      return normalizeConfig(parsed);
    }
  } catch {
    // 配置文件损坏时回退默认值
  }
  return normalizeConfig(DEFAULT_CONFIG);
}

export function saveConfig(partial, { replace = false, preserveUpdatedAt = false } = {}) {
  const base = replace ? DEFAULT_CONFIG : loadConfig();
  const next = normalizeConfig({
    ...base,
    ...(partial && typeof partial === 'object' ? partial : {}),
    updatedAt: preserveUpdatedAt && base.updatedAt ? base.updatedAt : Date.now(),
  });
  mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${CONFIG_FILE}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmpPath, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  renameSync(tmpPath, CONFIG_FILE);
  return next;
}

function readHeadBytes(filePath, maxBytes = 65536) {
  let fd = -1;
  try {
    fd = openSync(filePath, 'r');
    const buf = Buffer.allocUnsafe(maxBytes);
    const n = readSync(fd, buf, 0, maxBytes, 0);
    return buf.subarray(0, Math.max(0, n));
  } catch {
    return Buffer.alloc(0);
  } finally {
    if (fd >= 0) {
      try { closeSync(fd); } catch {}
    }
  }
}

export function imageFileHasAnimation(filePath) {
  if (!filePath || !existsSync(filePath)) return false;
  const ext = extname(String(filePath)).toLowerCase();
  const buf = readHeadBytes(filePath, 131072);
  if (buf.length < 12) return false;

  if (ext === '.webp') {
    if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
      return false;
    }
    let off = 12;
    while (off + 8 <= buf.length) {
      const fourcc = buf.toString('ascii', off, off + 4);
      const size = buf.readUInt32LE(off + 4);
      if (fourcc === 'ANIM') return true;
      if (fourcc === 'VP8X' && off + 9 <= buf.length) {
        if ((buf[off + 8] & 0x02) !== 0) return true;
      }
      off += 8 + size + (size & 1);
    }
    return false;
  }

  if (ext === '.png' || ext === '.apng') {
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    if (!buf.subarray(0, 8).equals(pngSig)) return false;
    let off = 8;
    while (off + 8 <= buf.length) {
      const len = buf.readUInt32BE(off);
      const type = buf.toString('ascii', off + 4, off + 8);
      if (type === 'acTL') return true;
      if (type === 'IDAT') return false;
      off += 12 + len;
    }
    return false;
  }

  if (ext === '.gif') {
    const sig = buf.toString('ascii', 0, 6);
    if (sig !== 'GIF87a' && sig !== 'GIF89a') return false;
    let frames = 0;
    for (let i = 13; i + 2 < buf.length; i++) {
      if (buf[i] === 0x21 && buf[i + 1] === 0xf9 && buf[i + 2] === 0x04) {
        frames += 1;
        if (frames >= 2) return true;
        i += 7;
      }
    }
    return false;
  }

  if (ext === '.avif') {
    if (buf.toString('ascii', 4, 8) !== 'ftyp') return false;
    const boxSize = Math.min(buf.length, buf.readUInt32BE(0));
    const headerAscii = buf.toString('ascii', 8, boxSize);
    return headerAscii.includes('avis') || headerAscii.includes('msf1');
  }

  return false;
}

export function detectMediaKind(filePath) {
  const pathStr = String(filePath || '');
  const ext = extname(pathStr).toLowerCase();
  if (VIDEO_EXTENSIONS.has(ext)) return 'video';
  if (ext === '.svg') return 'svg';
  if (ANIMATED_IMAGE_EXTENSIONS.has(ext) || ext === '.png') {
    if (existsSync(pathStr)) {
      return imageFileHasAnimation(pathStr) ? 'animated-image' : 'image';
    }
    return ANIMATED_IMAGE_EXTENSIONS.has(ext) ? 'animated-image' : 'image';
  }
  if (STATIC_IMAGE_EXTENSIONS.has(ext)) return 'image';
  return 'unknown';
}

export function listPresets() {
  const presets = [
    {
      id: 'aurora-nebula',
      label: '极光星云',
      group: 'builtin',
      supportsDynamic: true,
      dynamicPath: join(BUILTIN_WALLPAPERS_DIR, 'aurora-nebula-dynamic.svg'),
      staticPath: join(BUILTIN_WALLPAPERS_DIR, 'aurora-nebula-static.svg'),
    },
    {
      id: 'cyber-grid',
      label: '深空轨道',
      group: 'builtin',
      supportsDynamic: true,
      dynamicPath: join(BUILTIN_WALLPAPERS_DIR, 'cyber-grid-dynamic.svg'),
      staticPath: join(BUILTIN_WALLPAPERS_DIR, 'cyber-grid-static.svg'),
    },
  ];

  const geminiAssetsDir = join(resolveGeminiBaseDir(), 'config', 'plugins', 'gemini-chan-theme', 'assets');
  if (existsSync(geminiAssetsDir)) {
    const elements = [
      { id: 'gemini-neon', label: 'Gemini Neon', key: 'neon' },
      { id: 'gemini-carbon', label: 'Gemini Carbon', key: 'carbon' },
      { id: 'gemini-helium', label: 'Gemini Helium', key: 'helium' },
    ];
    for (const item of elements) {
      const dyn = join(geminiAssetsDir, `home-${item.key}.svg`);
      const sta = join(geminiAssetsDir, `home-${item.key}-static.svg`);
      if (existsSync(dyn) || existsSync(sta)) {
        presets.push({
          id: item.id,
          label: item.label,
          group: 'gemini-chan',
          supportsDynamic: existsSync(dyn),
          dynamicPath: existsSync(dyn) ? dyn : sta,
          staticPath: existsSync(sta) ? sta : dyn,
        });
      }
    }
  }

  return presets;
}

export function listUserWallpapers() {
  if (!existsSync(USER_WALLPAPERS_DIR)) return [];
  const items = [];
  try {
    for (const name of readdirSync(USER_WALLPAPERS_DIR)) {
      if (name.startsWith('.')) continue;
      const fullPath = join(USER_WALLPAPERS_DIR, name);
      const ext = extname(name).toLowerCase();
      if (!ALL_WALLPAPER_EXTENSIONS.has(ext)) continue;
      try {
        const st = statSync(fullPath);
        if (!st.isFile()) continue;
        items.push({
          name,
          path: fullPath,
          kind: detectMediaKind(fullPath),
          size: st.size,
          mtimeMs: Math.round(st.mtimeMs),
        });
      } catch {
        // 忽略不可读文件
      }
    }
  } catch {
    return [];
  }
  return items.sort((a, b) => b.mtimeMs - a.mtimeMs);
}

export function prepareUserWallpaperTarget(rawFilename) {
  const origName = basename(String(rawFilename || 'wallpaper.png')).trim();
  const ext = extname(origName).toLowerCase();
  if (!ALL_WALLPAPER_EXTENSIONS.has(ext)) {
    throw new Error(`Unsupported wallpaper format: ${ext || 'unknown'}`);
  }
  const stem =
    origName
      .slice(0, origName.length - ext.length)
      .replace(/[^a-zA-Z0-9\u4e00-\u9fa5_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'wallpaper';
  mkdirSync(USER_WALLPAPERS_DIR, { recursive: true });
  const finalName = `${stem}-${Date.now().toString(36)}${ext}`;
  const destPath = join(USER_WALLPAPERS_DIR, finalName);
  return {
    name: finalName,
    path: destPath,
    kind: detectMediaKind(destPath),
  };
}

export function saveUserWallpaperFile(rawFilename, buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('Empty wallpaper payload');
  }
  const target = prepareUserWallpaperTarget(rawFilename);
  writeFileSync(target.path, buffer);
  return {
    name: target.name,
    path: target.path,
    kind: target.kind,
    size: buffer.length,
  };
}

export function deleteUserWallpaperFile(rawName) {
  const safeName = basename(String(rawName || '').trim());
  if (!safeName) return false;
  const target = resolve(USER_WALLPAPERS_DIR, safeName);
  const rel = relative(USER_WALLPAPERS_DIR, target);
  if (rel.startsWith('..') || rel === '') return false;
  if (!existsSync(target)) return false;
  unlinkSync(target);
  return true;
}

export function svgFileHasAnimation(filePath) {
  try {
    const raw = readFileSync(filePath, 'utf8');
    const strippedMedia = raw.replace(/@media\s*\([^)]*prefers-reduced-motion[^)]*\)\s*\{[\s\S]*?\}\s*\}/gi, '');
    if (/animation\s*:\s*none\s*!important/i.test(strippedMedia)) return false;
    return /@keyframes\b|<(?:animate|animateTransform|animateMotion|animateColor|set)\b/i.test(strippedMedia);
  } catch {
    return false;
  }
}

export function mediaFileSupportsMotion(filePath) {
  const kind = detectMediaKind(filePath);
  if (kind === 'video' || kind === 'animated-image') return true;
  if (kind === 'svg') return svgFileHasAnimation(filePath);
  return false;
}

export function resolveActiveWallpaperAsset(config) {
  const cfg = normalizeConfig(config);
  const presets = listPresets();

  if (cfg.wallpaperMode === 'none') {
    return { mode: 'none', path: '', kind: 'none', mime: '', label: '关闭壁纸', supportsMotion: false };
  }

  if (cfg.wallpaperMode === 'custom' && cfg.customWallpaperPath) {
    const resolved = expandUserPath(cfg.customWallpaperPath);
    if (existsSync(resolved)) {
      try {
        if (statSync(resolved).isFile()) {
          const ext = extname(resolved).toLowerCase();
          const kind = detectMediaKind(resolved);
          const supportsMotion =
            kind === 'video' ||
            kind === 'animated-image' ||
            (kind === 'svg' && svgFileHasAnimation(resolved));
          return {
            mode: 'custom',
            path: resolved,
            kind,
            mime: MIME_BY_EXT[ext] || 'application/octet-stream',
            label: basename(resolved),
            supportsMotion,
          };
        }
      } catch {
        // 回退至预设
      }
    }
  }

  const preset = presets.find((p) => p.id === cfg.presetId) || presets[0];
  const presetPath = cfg.motionMode === 'static' ? preset.staticPath : preset.dynamicPath;
  const ext = extname(presetPath).toLowerCase();
  return {
    mode: cfg.wallpaperMode === 'follow-native' ? 'follow-native' : 'preset',
    presetId: preset.id,
    path: presetPath,
    kind: detectMediaKind(presetPath),
    mime: MIME_BY_EXT[ext] || 'image/svg+xml; charset=utf-8',
    label: preset.label,
    supportsMotion: Boolean(preset.supportsDynamic),
  };
}

export function getThemesForConfig(config) {
  const cfg = normalizeConfig(config);
  const primaryHex = cfg.accentOverride || cfg.extractedPalette?.primary || '#818CF8';
  return buildAdaptiveThemePair({
    primaryHex,
    secondaryHex: cfg.extractedPalette?.secondary || '',
    baseHex: cfg.extractedPalette?.base || primaryHex,
  });
}

export function syncAdaptiveThemesFromConfig(config, { tryExtractSvg = false } = {}) {
  let cfg = normalizeConfig(config);
  if (tryExtractSvg && cfg.wallpaperMode !== 'follow-native') {
    const asset = resolveActiveWallpaperAsset(cfg);
    if (asset.path && asset.kind === 'svg') {
      const svgPal = extractPaletteFromSvgFile(asset.path);
      if (svgPal) {
        cfg = saveConfig({
          extractedPalette: {
            ...svgPal,
            sourceKey: `svg:${asset.path}`,
          },
        });
      }
    }
  }
  const themes = writeAdaptiveThemeFiles(cfg.extractedPalette, cfg.accentOverride);
  return { config: cfg, themes };
}

export function adjustSvgFit(svgText, fit = 'cover') {
  if (typeof svgText !== 'string' || !svgText) return svgText;
  if (fit === 'contain') {
    return svgText.replace(/preserveAspectRatio="([^"]*\s)?slice"/gi, 'preserveAspectRatio="xMidYMid meet"');
  }
  if (fit === 'fill') {
    return svgText.replace(/preserveAspectRatio="[^"]*"/gi, 'preserveAspectRatio="none"');
  }
  return svgText;
}

export function freezeSvgAnimations(svgText) {
  if (typeof svgText !== 'string' || !svgText) return svgText;
  let out = svgText;
  out = out.replace(/<(animate|animateTransform|animateMotion|animateColor|set)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  out = out.replace(/<(animate|animateTransform|animateMotion|animateColor|set)\b[^>]*\/>/gi, '');
  const pauseRule =
    '<style data-gwt-freeze="1">*,*::before,*::after{animation:none !important;transition:none !important;}</style>';
  if (/<\/svg>/i.test(out)) {
    out = out.replace(/<\/svg>/i, `${pauseRule}</svg>`);
  }
  return out;
}
