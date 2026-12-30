import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { basename, extname, join, relative, resolve } from 'node:path';
import { atomicWriteFileSync, isWinRetryableFsError, sleepSyncMs } from './platform-helpers.mjs';
import {
  BUILTIN_WALLPAPERS_DIR,
  CONFIG_FILE,
  DATA_DIR,
  USER_WALLPAPERS_DIR,
  expandUserPath,
  resolveGeminiBaseDir,
} from './paths.mjs';
import {
  buildAdaptiveThemesFromSlots,
  extractPaletteFromSvgFile,
  flushPendingThemeWrites,
  normalizeHex6,
  stageAdaptiveThemePair,
  writeAdaptiveThemePair,
} from './color-palette.mjs';

export { flushPendingThemeWrites, stageAdaptiveThemePair };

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

export const SLOT_KEYS = Object.freeze([
  'wallpaperMode',
  'presetId',
  'customWallpaperPath',
  'motionMode',
  'wallpaperOpacity',
  'wallpaperBlur',
  'wallpaperDim',
  'wallpaperFit',
  'wallpaperScale',
  'wallpaperOffsetX',
  'wallpaperOffsetY',
  'accentOverride',
  'extractedPalette',
  'extendSidebar',
  'sidebarOpacity',
  'sidebarBlur',
  'assistantBubbleEnabled',
  'syncUserBubble',
  'bubbleOpacity',
  'bubbleBlur',
  'bubbleRadius',
  'specularIntensity',
  'glassSaturation',
]);

export const DEFAULT_DARK_SLOT = Object.freeze({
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
  accentOverride: '',
  extractedPalette: {
    primary: '#EC4899',
    secondary: '#38BDF8',
    base: '#1E2035',
    swatches: ['#EC4899', '#818CF8', '#38BDF8', '#F59E0B', '#A855F7'],
    sourceKey: '',
    tone: 'dark',
  },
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
});

export const DEFAULT_LIGHT_SLOT = Object.freeze({
  wallpaperMode: 'follow-native',
  presetId: 'aurora-nebula',
  customWallpaperPath: '',
  motionMode: 'static',
  wallpaperOpacity: 0.88,
  wallpaperBlur: 0,
  wallpaperDim: 0.04,
  wallpaperFit: 'cover',
  wallpaperScale: 1,
  wallpaperOffsetX: 0,
  wallpaperOffsetY: 0,
  accentOverride: '',
  extractedPalette: {
    primary: '#6366F1',
    secondary: '#0EA5E9',
    base: '#EEF2FA',
    swatches: ['#6366F1', '#EC4899', '#0EA5E9', '#8B5CF6', '#F59E0B'],
    sourceKey: '',
    tone: 'light',
  },
  extendSidebar: true,
  sidebarOpacity: 0.3,
  sidebarBlur: 8,
  assistantBubbleEnabled: true,
  syncUserBubble: true,
  bubbleOpacity: 0.62,
  bubbleBlur: 10,
  bubbleRadius: 20,
  specularIntensity: 0.75,
  glassSaturation: 0.45,
});

export const DEFAULT_CONFIG = Object.freeze({
  enabled: true,
  shareWallpaperAcrossModes: false,
  ...DEFAULT_DARK_SLOT,
  modes: {
    dark: DEFAULT_DARK_SLOT,
    light: DEFAULT_LIGHT_SLOT,
  },
  autoThemeColor: true,
  showTopbarButton: true,
  fileQuickActions: true,
  fileOpenMode: 'system',
  fileOpenRules: {},
  updatedAt: 0,
});

export function normalizeFileExtToken(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (!s) return '';
  if (s === '*' || s === '.*') return '*';
  const cleaned = s.replace(/^\*+/, '').replace(/^\.+/, '');
  if (!/^[a-z0-9][a-z0-9_-]{0,15}$/.test(cleaned)) return '';
  return `.${cleaned}`;
}

export function parseExtensionList(raw) {
  const tokens = Array.isArray(raw)
    ? raw
    : String(raw || '').split(/[,，\s;；/|]+/);
  const out = [];
  const seen = new Set();
  for (const item of tokens) {
    const norm = normalizeFileExtToken(item);
    if (norm && !seen.has(norm)) {
      seen.add(norm);
      out.push(norm);
    }
  }
  return out;
}

export function normalizeFileOpenRules(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    const ext = normalizeFileExtToken(k);
    const app = String(v || '').trim().replace(/[\\/]+$/, '');
    if (ext && app) {
      out[ext] = app;
    }
  }
  return out;
}

export function resolveOpenAppForPath(filePath, config) {
  const cfg = config && typeof config === 'object' ? config : {};
  if (cfg.fileOpenMode !== 'custom') return '';
  const rules = normalizeFileOpenRules(cfg.fileOpenRules);
  const raw = String(filePath || '').trim();
  const cleanPath = /^file:\/\//i.test(raw) ? raw.split(/[?#]/)[0] : raw;
  const ext = extname(cleanPath).toLowerCase();
  if (ext && rules[ext]) return rules[ext];
  if (rules['*']) return rules['*'];
  return '';
}

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function roundTo(val, digits = 2) {
  const p = 10 ** digits;
  return Math.round(val * p) / p;
}

function normalizePalette(raw, fallbackPalette = DEFAULT_DARK_SLOT.extractedPalette) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const swatches = Array.isArray(src.swatches)
    ? src.swatches
        .map((c) => (/^#?[0-9a-f]{3,6}$/i.test(String(c || '').trim()) ? normalizeHex6(c) : ''))
        .filter(Boolean)
        .slice(0, 6)
    : fallbackPalette.swatches;
  const primary = /^#?[0-9a-f]{3,6}$/i.test(String(src.primary || '').trim())
    ? normalizeHex6(src.primary)
    : swatches[0] || fallbackPalette.primary;
  const secondary = /^#?[0-9a-f]{3,6}$/i.test(String(src.secondary || '').trim())
    ? normalizeHex6(src.secondary)
    : swatches[1] || fallbackPalette.secondary;
  const base = /^#?[0-9a-f]{3,6}$/i.test(String(src.base || '').trim())
    ? normalizeHex6(src.base)
    : fallbackPalette.base;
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

export function normalizeSlotConfig(raw, mode = 'dark') {
  const fallback = mode === 'light' ? DEFAULT_LIGHT_SLOT : DEFAULT_DARK_SLOT;
  const src = raw && typeof raw === 'object' ? raw : {};
  const wallpaperMode = ['follow-native', 'preset', 'custom', 'none'].includes(src.wallpaperMode)
    ? src.wallpaperMode
    : fallback.wallpaperMode;
  const motionMode =
    src.motionMode === 'dynamic'
      ? 'dynamic'
      : src.motionMode === 'static'
        ? 'static'
        : fallback.motionMode;
  const wallpaperFit = ['cover', 'contain', 'fill'].includes(src.wallpaperFit)
    ? src.wallpaperFit
    : fallback.wallpaperFit;
  const rawAccent = String(src.accentOverride || '').trim();
  const accentOverride = /^#?[0-9a-f]{3,6}$/i.test(rawAccent) ? normalizeHex6(rawAccent) : '';

  return {
    wallpaperMode,
    presetId: String(src.presetId || fallback.presetId).trim() || fallback.presetId,
    customWallpaperPath: String(src.customWallpaperPath || '').trim(),
    motionMode,
    wallpaperOpacity: roundTo(clampNumber(src.wallpaperOpacity, 0, 1, fallback.wallpaperOpacity), 2),
    wallpaperBlur: Math.round(clampNumber(src.wallpaperBlur, 0, 36, fallback.wallpaperBlur)),
    wallpaperDim: roundTo(clampNumber(src.wallpaperDim, 0, 1, fallback.wallpaperDim), 2),
    wallpaperFit,
    wallpaperScale: roundTo(clampNumber(src.wallpaperScale, 0.5, 2, fallback.wallpaperScale), 2),
    wallpaperOffsetX: Math.round(clampNumber(src.wallpaperOffsetX, -50, 50, fallback.wallpaperOffsetX)),
    wallpaperOffsetY: Math.round(clampNumber(src.wallpaperOffsetY, -50, 50, fallback.wallpaperOffsetY)),
    accentOverride,
    extractedPalette: normalizePalette(src.extractedPalette, fallback.extractedPalette),
    extendSidebar: src.extendSidebar !== undefined ? src.extendSidebar !== false : fallback.extendSidebar,
    sidebarOpacity: roundTo(clampNumber(src.sidebarOpacity, 0, 1, fallback.sidebarOpacity), 2),
    sidebarBlur: Math.round(clampNumber(src.sidebarBlur, 0, 36, fallback.sidebarBlur)),
    assistantBubbleEnabled:
      src.assistantBubbleEnabled !== undefined ? src.assistantBubbleEnabled !== false : fallback.assistantBubbleEnabled,
    syncUserBubble: src.syncUserBubble !== undefined ? src.syncUserBubble !== false : fallback.syncUserBubble,
    bubbleOpacity: roundTo(clampNumber(src.bubbleOpacity, 0, 1, fallback.bubbleOpacity), 2),
    bubbleBlur: Math.round(clampNumber(src.bubbleBlur, 0, 36, fallback.bubbleBlur)),
    bubbleRadius: Math.round(clampNumber(src.bubbleRadius, 0, 32, fallback.bubbleRadius)),
    specularIntensity: roundTo(clampNumber(src.specularIntensity, 0, 1, fallback.specularIntensity), 2),
    glassSaturation: roundTo(clampNumber(src.glassSaturation, 0, 1, fallback.glassSaturation), 2),
  };
}

const STYLE_MIGRATION_KEYS = [
  'extendSidebar',
  'sidebarOpacity',
  'sidebarBlur',
  'assistantBubbleEnabled',
  'syncUserBubble',
  'bubbleOpacity',
  'bubbleBlur',
  'bubbleRadius',
  'specularIntensity',
  'glassSaturation',
];

function inheritLegacyStyleFields(rawSlot, rootSrc) {
  const out = rawSlot && typeof rawSlot === 'object' ? { ...rawSlot } : {};
  for (const key of STYLE_MIGRATION_KEYS) {
    if (out[key] === undefined && rootSrc && rootSrc[key] !== undefined) {
      out[key] = rootSrc[key];
    }
  }
  return out;
}

export function getSlotConfig(config, mode = 'dark') {
  const cfg = config && typeof config === 'object' && config.modes ? config : normalizeConfig(config);
  const key = mode === 'light' ? 'light' : 'dark';
  return cfg.modes[key] || cfg.modes.dark;
}

export function normalizeConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const hasModes = Boolean(src.modes && typeof src.modes === 'object');
  let darkSlot;
  let lightSlot;

  if (hasModes) {
    darkSlot = normalizeSlotConfig(inheritLegacyStyleFields(src.modes.dark, src), 'dark');
    lightSlot = normalizeSlotConfig(inheritLegacyStyleFields(src.modes.light, src), 'light');
  } else {
    const legacySlot = normalizeSlotConfig(src, 'dark');
    const inheritedStyle = inheritLegacyStyleFields({}, src);
    if (legacySlot.wallpaperMode === 'follow-native' || legacySlot.wallpaperMode === 'none') {
      darkSlot = legacySlot;
      lightSlot = normalizeSlotConfig(
        {
          ...DEFAULT_LIGHT_SLOT,
          ...inheritedStyle,
          wallpaperMode: legacySlot.wallpaperMode,
          presetId: legacySlot.presetId,
          motionMode: legacySlot.motionMode,
          wallpaperOpacity: legacySlot.wallpaperOpacity,
          wallpaperBlur: legacySlot.wallpaperBlur,
        },
        'light'
      );
    } else if (legacySlot.extractedPalette?.tone === 'light') {
      lightSlot = legacySlot;
      darkSlot = normalizeSlotConfig(
        {
          ...DEFAULT_DARK_SLOT,
          ...inheritedStyle,
          wallpaperMode: 'preset',
          presetId: 'aurora-nebula',
        },
        'dark'
      );
    } else {
      darkSlot = legacySlot;
      lightSlot = normalizeSlotConfig(
        {
          ...DEFAULT_LIGHT_SLOT,
          ...inheritedStyle,
          wallpaperMode: 'preset',
          presetId: legacySlot.wallpaperMode === 'preset' ? legacySlot.presetId : 'aurora-nebula',
        },
        'light'
      );
    }
  }

  return {
    enabled: src.enabled !== false,
    shareWallpaperAcrossModes: src.shareWallpaperAcrossModes === true,
    ...darkSlot,
    modes: {
      dark: darkSlot,
      light: lightSlot,
    },
    autoThemeColor: src.autoThemeColor !== false,
    showTopbarButton: src.showTopbarButton !== false,
    fileQuickActions: src.fileQuickActions !== false,
    fileOpenMode: src.fileOpenMode === 'custom' ? 'custom' : 'system',
    fileOpenRules: normalizeFileOpenRules(src.fileOpenRules),
    updatedAt: Number(src.updatedAt || 0) || Date.now(),
  };
}

let lastLoadedConfig = null;

function readConfigFileWithRetry({ strict = false } = {}) {
  let lastErr = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const parsed = JSON.parse(readFileSync(CONFIG_FILE, 'utf8'));
      const normalized = normalizeConfig(parsed);
      lastLoadedConfig = normalized;
      return normalized;
    } catch (err) {
      lastErr = err;
      if (err?.code === 'ENOENT') {
        return normalizeConfig(DEFAULT_CONFIG);
      }
      if (isWinRetryableFsError(err) && attempt < 4) {
        sleepSyncMs(25 * (attempt + 1));
        continue;
      }
      break;
    }
  }
  if (strict) {
    throw new Error(`读取配置文件失败，已中止写入以防覆盖原配置：${lastErr?.message || 'unknown error'}`);
  }
  if (lastLoadedConfig) return lastLoadedConfig;
  return normalizeConfig(DEFAULT_CONFIG);
}

export function loadConfig() {
  return readConfigFileWithRetry({ strict: false });
}

export function saveConfig(partial, { replace = false, preserveUpdatedAt = false, targetMode = '' } = {}) {
  const base = replace ? normalizeConfig(DEFAULT_CONFIG) : readConfigFileWithRetry({ strict: true });
  const input = partial && typeof partial === 'object' ? { ...partial } : {};
  const explicitTarget =
    targetMode === 'light' || targetMode === 'dark'
      ? targetMode
      : input.targetMode === 'light' || input.targetMode === 'dark'
        ? input.targetMode
        : 'dark';
  delete input.targetMode;

  const slotPatch = {};
  let hasSlotPatch = false;
  for (const key of SLOT_KEYS) {
    if (Object.prototype.hasOwnProperty.call(input, key)) {
      slotPatch[key] = input[key];
      delete input[key];
      hasSlotPatch = true;
    }
  }

  const nextShared = Object.prototype.hasOwnProperty.call(input, 'shareWallpaperAcrossModes')
    ? input.shareWallpaperAcrossModes === true
    : base.shareWallpaperAcrossModes === true;
  const justEnabledShared = nextShared && !base.shareWallpaperAcrossModes;

  const nextModes = {
    dark: { ...base.modes.dark, ...(input.modes?.dark || {}) },
    light: { ...base.modes.light, ...(input.modes?.light || {}) },
  };
  delete input.modes;

  if (hasSlotPatch) {
    if (nextShared) {
      nextModes.dark = { ...nextModes.dark, ...slotPatch };
      nextModes.light = { ...nextModes.light, ...slotPatch };
    } else {
      nextModes[explicitTarget] = { ...nextModes[explicitTarget], ...slotPatch };
    }
  }

  if (justEnabledShared) {
    const sourceSlot = { ...nextModes[explicitTarget] };
    nextModes.dark = { ...sourceSlot };
    nextModes.light = { ...sourceSlot };
  }

  const next = normalizeConfig({
    ...base,
    ...input,
    shareWallpaperAcrossModes: nextShared,
    modes: nextModes,
    updatedAt: preserveUpdatedAt && base.updatedAt ? base.updatedAt : Date.now(),
  });
  mkdirSync(DATA_DIR, { recursive: true });
  atomicWriteFileSync(CONFIG_FILE, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  lastLoadedConfig = next;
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
      supportsLightVariant: true,
      dynamicPath: join(BUILTIN_WALLPAPERS_DIR, 'aurora-nebula-dynamic.svg'),
      staticPath: join(BUILTIN_WALLPAPERS_DIR, 'aurora-nebula-static.svg'),
      lightDynamicPath: join(BUILTIN_WALLPAPERS_DIR, 'aurora-nebula-light-dynamic.svg'),
      lightStaticPath: join(BUILTIN_WALLPAPERS_DIR, 'aurora-nebula-light-static.svg'),
      defaultPalette: {
        primary: '#EC4899',
        secondary: '#38BDF8',
        base: '#1E2035',
        swatches: ['#EC4899', '#818CF8', '#38BDF8', '#F59E0B', '#A855F7'],
        tone: 'dark',
      },
      lightPalette: {
        primary: '#6366F1',
        secondary: '#0EA5E9',
        base: '#EEF2FA',
        swatches: ['#6366F1', '#EC4899', '#0EA5E9', '#8B5CF6', '#F59E0B'],
        tone: 'light',
      },
    },
    {
      id: 'cyber-grid',
      label: '深空轨道',
      group: 'builtin',
      supportsDynamic: true,
      supportsLightVariant: true,
      dynamicPath: join(BUILTIN_WALLPAPERS_DIR, 'cyber-grid-dynamic.svg'),
      staticPath: join(BUILTIN_WALLPAPERS_DIR, 'cyber-grid-static.svg'),
      lightDynamicPath: join(BUILTIN_WALLPAPERS_DIR, 'cyber-grid-light-dynamic.svg'),
      lightStaticPath: join(BUILTIN_WALLPAPERS_DIR, 'cyber-grid-light-static.svg'),
      defaultPalette: {
        primary: '#38BDF8',
        secondary: '#A855F7',
        base: '#141A2E',
        swatches: ['#38BDF8', '#A855F7', '#22D3EE', '#818CF8', '#F472B6'],
        tone: 'dark',
      },
      lightPalette: {
        primary: '#2563EB',
        secondary: '#7C3AED',
        base: '#EFF4FC',
        swatches: ['#2563EB', '#0EA5E9', '#7C3AED', '#06B6D4', '#6366F1'],
        tone: 'light',
      },
    },
  ];

  const geminiAssetsDir = join(resolveGeminiBaseDir(), 'config', 'plugins', 'gemini-chan-theme', 'assets');
  const elements = [
    {
      id: 'gemini-neon',
      label: 'Gemini Neon',
      key: 'neon',
      defaultPalette: {
        primary: '#645CAC',
        secondary: '#7C539D',
        base: '#15192C',
        swatches: ['#645CAC', '#7C539D', '#BE6B6C', '#BD849E', '#6E4469'],
        tone: 'dark',
      },
    },
    {
      id: 'gemini-carbon',
      label: 'Gemini Carbon',
      key: 'carbon',
      defaultPalette: {
        primary: '#7B82BD',
        secondary: '#D5BAB3',
        base: '#1F2128',
        swatches: ['#7B82BD', '#D5BAB3', '#8D7DB1'],
        tone: 'dark',
      },
    },
    {
      id: 'gemini-helium',
      label: 'Gemini Helium',
      key: 'helium',
      defaultPalette: {
        primary: '#9AAAF9',
        secondary: '#C4BAE2',
        base: '#E4CDFA',
        swatches: ['#9AAAF9', '#C4BAE2', '#DEC9D3'],
        tone: 'light',
      },
    },
  ];
  for (const item of elements) {
    const wideSvg = join(BUILTIN_WALLPAPERS_DIR, `gemini-${item.key}.svg`);
    if (existsSync(wideSvg)) {
      presets.push({
        id: item.id,
        label: item.label,
        group: 'gemini-chan',
        supportsDynamic: true,
        supportsLightVariant: false,
        dynamicPath: wideSvg,
        staticPath: wideSvg,
        defaultPalette: item.defaultPalette,
      });
      continue;
    }
    if (existsSync(geminiAssetsDir)) {
      const dyn = join(geminiAssetsDir, `home-${item.key}.svg`);
      const sta = join(geminiAssetsDir, `home-${item.key}-static.svg`);
      if (existsSync(dyn) || existsSync(sta)) {
        presets.push({
          id: item.id,
          label: item.label,
          group: 'gemini-chan',
          supportsDynamic: existsSync(dyn) || svgFileHasAnimation(sta),
          supportsLightVariant: false,
          dynamicPath: existsSync(dyn) ? dyn : sta,
          staticPath: existsSync(sta) ? sta : dyn,
          defaultPalette: item.defaultPalette,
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

export function resolvePresetPath(preset, { mode = 'dark', motion = 'static' } = {}) {
  if (!preset) return '';
  if (mode === 'light' && (preset.lightStaticPath || preset.lightDynamicPath)) {
    return motion === 'static'
      ? preset.lightStaticPath || preset.staticPath
      : preset.lightDynamicPath || preset.dynamicPath;
  }
  return motion === 'static' ? preset.staticPath : preset.dynamicPath;
}

export function resolveActiveWallpaperAsset(config, mode = 'dark', motionOverride = '') {
  const cfg = normalizeConfig(config);
  const appearance = mode === 'light' ? 'light' : 'dark';
  const slot = getSlotConfig(cfg, appearance);
  const effectiveMotion =
    motionOverride === 'static' || motionOverride === 'dynamic' ? motionOverride : slot.motionMode;
  const presets = listPresets();

  if (slot.wallpaperMode === 'none') {
    return { mode: 'none', appearance, path: '', kind: 'none', mime: '', label: '关闭壁纸', supportsMotion: false };
  }

  if (slot.wallpaperMode === 'custom' && slot.customWallpaperPath) {
    const resolved = expandUserPath(slot.customWallpaperPath);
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
            appearance,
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

  const preset = presets.find((p) => p.id === slot.presetId) || presets[0];
  const presetPath = resolvePresetPath(preset, { mode: appearance, motion: effectiveMotion });
  const ext = extname(presetPath).toLowerCase();
  return {
    mode: slot.wallpaperMode === 'follow-native' ? 'follow-native' : 'preset',
    appearance,
    presetId: preset.id,
    path: presetPath,
    kind: detectMediaKind(presetPath),
    mime: MIME_BY_EXT[ext] || 'image/svg+xml; charset=utf-8',
    label: preset.label,
    supportsMotion: Boolean(preset.supportsDynamic),
    supportsLightVariant: Boolean(preset.supportsLightVariant),
  };
}

export function resolveActiveWallpaperAssets(config) {
  const cfg = normalizeConfig(config);
  return {
    dark: resolveActiveWallpaperAsset(cfg, 'dark'),
    light: resolveActiveWallpaperAsset(cfg, 'light'),
  };
}

export function getThemesForConfig(config) {
  const cfg = normalizeConfig(config);
  return buildAdaptiveThemesFromSlots({
    dark: cfg.modes.dark,
    light: cfg.modes.light,
  });
}

export function syncAdaptiveThemesFromConfig(
  config,
  { tryExtractSvg = false, targetMode = '', clientWillExtract = false, clearUnverifiedTone = false, deferDiskWrite = false, skipDiskWrite = false } = {}
) {
  let cfg = normalizeConfig(config);
  if (tryExtractSvg) {
    const presets = listPresets();
    const targetModes =
      targetMode === 'light' || targetMode === 'dark' ? [targetMode] : ['dark', 'light'];
    const modePatch = {};
    let changed = false;
    for (const m of targetModes) {
      const slot = cfg.modes[m];
      if (!slot || slot.wallpaperMode === 'none') continue;
      if (slot.wallpaperMode === 'follow-native') {
        const hasVerifiedNative = String(slot.extractedPalette?.sourceKey || '').startsWith('img:native:');
        if (clearUnverifiedTone && !hasVerifiedNative && slot.extractedPalette?.tone) {
          modePatch[m] = {
            ...slot,
            extractedPalette: {
              ...slot.extractedPalette,
              sourceKey: '',
              tone: '',
            },
          };
          changed = true;
        }
        continue;
      }

      const asset = resolveActiveWallpaperAsset(cfg, m);
      if (slot.wallpaperMode === 'preset') {
        const preset = presets.find((p) => p.id === asset.presetId);
        const presetPal =
          m === 'light' && preset?.lightPalette ? preset.lightPalette : preset?.defaultPalette || null;
        const expectedPixelKey = `img:${m}|preset|${asset.presetId}|`;
        const expectedPresetKey = `preset:${m}:${asset.presetId}`;
        if (
          slot.extractedPalette?.sourceKey === expectedPixelKey ||
          slot.extractedPalette?.sourceKey === expectedPresetKey
        ) {
          continue;
        }
        if (presetPal) {
          modePatch[m] = {
            ...slot,
            extractedPalette: {
              ...presetPal,
              sourceKey: expectedPresetKey,
            },
          };
          changed = true;
          continue;
        }
        if (clientWillExtract) {
          if (clearUnverifiedTone && slot.extractedPalette?.tone) {
            modePatch[m] = {
              ...slot,
              extractedPalette: { ...slot.extractedPalette, sourceKey: '', tone: '' },
            };
            changed = true;
          }
          continue;
        }
      }

      if (asset.path && asset.kind === 'svg') {
        const svgPal = extractPaletteFromSvgFile(asset.path);
        if (svgPal) {
          modePatch[m] = {
            ...slot,
            extractedPalette: {
              ...svgPal,
              sourceKey: `svg:${m}:${asset.path}`,
            },
          };
          changed = true;
          continue;
        }
      }

      if (clearUnverifiedTone && (slot.extractedPalette?.tone || slot.extractedPalette?.sourceKey)) {
        modePatch[m] = {
          ...slot,
          extractedPalette: {
            ...slot.extractedPalette,
            sourceKey: '',
            tone: '',
          },
        };
        changed = true;
      }
    }
    if (changed) {
      cfg = saveConfig({ modes: modePatch }, { preserveUpdatedAt: true });
    }
  }
  const pair = getThemesForConfig(cfg);
  const themes = skipDiskWrite
    ? pair
    : deferDiskWrite
      ? stageAdaptiveThemePair(pair)
      : writeAdaptiveThemePair(pair);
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

export function unfreezeSvgAnimations(svgText) {
  if (typeof svgText !== 'string' || !svgText) return svgText;
  return svgText
    .replace(/<style\s+data-gwt-freeze="1"[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/\*\s*,\s*\*::before\s*,\s*\*::after\s*\{\s*animation\s*:\s*none\s*!important\s*;(?:\s*transition\s*:\s*none\s*!important\s*;)?\s*\}/gi, '');
}
