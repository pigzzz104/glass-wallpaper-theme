import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { PLUGIN_ROOT } from './paths.mjs';

export const THEMES_DIR = join(PLUGIN_ROOT, 'themes');
export const DARK_THEME_FILE = join(THEMES_DIR, 'glass-adaptive-dark.json');
export const LIGHT_THEME_FILE = join(THEMES_DIR, 'glass-adaptive-light.json');

const HEX6_RE = /^#?([0-9a-f]{6})$/i;
const HEX3_RE = /^#?([0-9a-f]{3})$/i;

export function normalizeHex6(raw, fallback = '#818CF8') {
  const s = String(raw || '').trim();
  const m6 = HEX6_RE.exec(s);
  if (m6) return `#${m6[1].toUpperCase()}`;
  const m3 = HEX3_RE.exec(s);
  if (m3) {
    const [a, b, c] = m3[1];
    return `#${a}${a}${b}${b}${c}${c}`.toUpperCase();
  }
  return fallback;
}

export function hexToRgb(hex) {
  const clean = normalizeHex6(hex, '#818CF8').slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function rgbToHex(r, g, b) {
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function withAlphaHex(hex6, alpha) {
  const base = normalizeHex6(hex6, '#818CF8');
  const a = Math.max(0, Math.min(255, Math.round(alpha * 255)))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
  return `${base}${a}`;
}

export function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s, l };
}

export function hslToRgb(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(1, s));
  const lig = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hue < 60) [r1, g1, b1] = [c, x, 0];
  else if (hue < 120) [r1, g1, b1] = [x, c, 0];
  else if (hue < 180) [r1, g1, b1] = [0, c, x];
  else if (hue < 240) [r1, g1, b1] = [0, x, c];
  else if (hue < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

export function hslToHex(h, s, l) {
  const { r, g, b } = hslToRgb(h, s, l);
  return rgbToHex(r, g, b);
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function tuneLightnessForContrast(h, s, startL, againstHexes, minRatio, direction) {
  let l = Math.max(0.05, Math.min(0.95, startL));
  const step = direction === 'lighter' ? 0.02 : -0.02;
  for (let i = 0; i < 42; i++) {
    const candidate = hslToHex(h, s, l);
    const ok = againstHexes.every((bg) => contrastRatio(candidate, bg) >= minRatio);
    if (ok) return candidate;
    l = Math.max(0.04, Math.min(0.96, l + step));
  }
  return hslToHex(h, s, l);
}

function choosePrimaryForMode(h, s, mode, bgHex, cardHex) {
  if (mode === 'dark') {
    const sat = Math.max(0.46, Math.min(0.78, s));
    let bestHex = '';
    let bestFg = '#FFFFFF';
    let bestScore = -1;
    let fallbackHex = hslToHex(h, sat, 0.62);
    let fallbackFg = '#11131C';
    let fallbackMin = -1;

    for (let l = 0.38; l <= 0.78; l += 0.02) {
      const cand = hslToHex(h, sat, l);
      const crWhite = contrastRatio(cand, '#FFFFFF');
      const crDark = contrastRatio(cand, '#11131C');
      const fg = crWhite >= crDark ? '#FFFFFF' : '#11131C';
      const fgCr = Math.max(crWhite, crDark);
      const bgCr = Math.min(contrastRatio(cand, bgHex), contrastRatio(cand, cardHex));
      const minPair = Math.min(fgCr, bgCr);
      if (minPair > fallbackMin) {
        fallbackMin = minPair;
        fallbackHex = cand;
        fallbackFg = fg;
      }
      if (fgCr >= 4.5 && bgCr >= 3.0) {
        const score = (fg === '#FFFFFF' ? 2 : 0) + Math.min(fgCr, 7) + Math.min(bgCr, 6);
        if (score > bestScore) {
          bestScore = score;
          bestHex = cand;
          bestFg = fg;
        }
      }
    }
    if (!bestHex) {
      return { primary: fallbackHex, primaryForeground: fallbackFg };
    }
    return { primary: bestHex, primaryForeground: bestFg };
  }

  const sat = Math.max(0.52, Math.min(0.82, s));
  let bestHex = '';
  let bestFg = '#FFFFFF';
  let bestScore = -1;
  let fallbackHex = hslToHex(h, sat, 0.28);
  let fallbackFg = '#FFFFFF';
  let fallbackMin = -1;

  for (let l = 0.52; l >= 0.14; l -= 0.02) {
    const cand = hslToHex(h, sat, l);
    const crWhite = contrastRatio(cand, '#FFFFFF');
    const crDark = contrastRatio(cand, '#11131C');
    const fg = crWhite >= 4.6 ? '#FFFFFF' : crWhite >= crDark ? '#FFFFFF' : '#11131C';
    const fgCr = fg === '#FFFFFF' ? crWhite : crDark;
    const bgCr = Math.min(contrastRatio(cand, bgHex), contrastRatio(cand, cardHex));
    const minPair = Math.min(fgCr, bgCr);
    if (minPair > fallbackMin) {
      fallbackMin = minPair;
      fallbackHex = cand;
      fallbackFg = fg;
    }
    if (fgCr >= 4.6 && bgCr >= 4.5) {
      const score = (fg === '#FFFFFF' ? 3 : 0) + Math.min(fgCr, 8) + Math.min(bgCr, 7) + l * 4;
      if (score > bestScore) {
        bestScore = score;
        bestHex = cand;
        bestFg = fg;
      }
    }
  }
  if (!bestHex) {
    return { primary: fallbackHex, primaryForeground: fallbackFg };
  }
  return { primary: bestHex, primaryForeground: bestFg };
}

function hueDistance(a, b) {
  const d = Math.abs(((a - b) % 360 + 360) % 360);
  return d > 180 ? 360 - d : d;
}

export function buildAdaptiveThemePair({
  primaryHex = '#818CF8',
  secondaryHex = '',
  baseHex = '',
} = {}) {
  const primaryRgb = hexToRgb(primaryHex);
  const pHsl = rgbToHsl(primaryRgb.r, primaryRgb.g, primaryRgb.b);
  const primaryH = pHsl.s < 0.08 ? 235 : pHsl.h;
  const primaryS = pHsl.s < 0.14 ? 0.58 : pHsl.s;

  let secH = (primaryH + 42) % 360;
  let secS = Math.max(0.45, Math.min(0.75, primaryS));
  if (secondaryHex && HEX6_RE.test(secondaryHex)) {
    const sRgb = hexToRgb(secondaryHex);
    const sHsl = rgbToHsl(sRgb.r, sRgb.g, sRgb.b);
    if (sHsl.s >= 0.18 && hueDistance(sHsl.h, primaryH) >= 28) {
      secH = sHsl.h;
      secS = Math.max(0.45, Math.min(0.78, sHsl.s));
    }
  }

  let baseH = primaryH;
  if (baseHex && HEX6_RE.test(baseHex)) {
    const bRgb = hexToRgb(baseHex);
    const bHsl = rgbToHsl(bRgb.r, bRgb.g, bRgb.b);
    if (bHsl.s >= 0.1) baseH = bHsl.h;
  }

  const darkBg = hslToHex(baseH, 0.18, 0.11);
  const darkSidebar = hslToHex(baseH, 0.17, 0.095);
  const darkCard = hslToHex(baseH, 0.2, 0.155);
  const darkCardStrong = hslToHex(baseH, 0.22, 0.185);
  const darkFg = hslToHex(baseH, 0.14, 0.86);
  const darkSurfaces = [darkBg, darkCard, darkCardStrong];
  const darkPrimaryPair = choosePrimaryForMode(primaryH, primaryS, 'dark', darkBg, darkCardStrong);
  const darkLink = tuneLightnessForContrast(secH, Math.max(0.55, secS), 0.68, darkSurfaces, 4.8, 'lighter');
  const darkCodeFg = tuneLightnessForContrast((primaryH + 22) % 360, 0.56, 0.74, darkSurfaces, 5.2, 'lighter');
  const darkComment = tuneLightnessForContrast(baseH, 0.16, 0.56, darkSurfaces, 3.5, 'lighter');
  const darkSuccess = tuneLightnessForContrast(152, 0.48, 0.6, darkSurfaces, 4.5, 'lighter');
  const darkWarning = tuneLightnessForContrast(40, 0.72, 0.66, darkSurfaces, 4.5, 'lighter');
  const darkError = tuneLightnessForContrast(352, 0.72, 0.68, darkSurfaces, 4.5, 'lighter');

  const darkTheme = {
    id: 'glass-adaptive-dark',
    label: 'Glass Adaptive',
    mode: 'dark',
    seeds: {
      background: darkBg,
      foreground: darkFg,
      primary: darkPrimaryPair.primary,
      primaryForeground: darkPrimaryPair.primaryForeground,
      codeForeground: darkCodeFg,
      sidebar: darkSidebar,
      card: darkCard,
      homeGlow: withAlphaHex(hslToHex(primaryH, 0.72, 0.62), 0.12),
      border: withAlphaHex(hslToHex(secH, 0.45, 0.72), 0.14),
      cardBorder: withAlphaHex(hslToHex(primaryH, 0.68, 0.68), 0.24),
      link: darkLink,
      success: darkSuccess,
      warning: darkWarning,
      error: darkError,
      sidebarStrong: hslToHex(baseH, 0.18, 0.08),
      cardStrong: darkCardStrong,
      borderStrong: withAlphaHex(hslToHex(secH, 0.5, 0.76), 0.24),
      cardBorderStrong: withAlphaHex(hslToHex(primaryH, 0.72, 0.7), 0.36),
    },
    syntax: {
      comment: darkComment,
      punctuation: tuneLightnessForContrast(baseH, 0.14, 0.68, [darkBg, darkCard], 4.5, 'lighter'),
      property: tuneLightnessForContrast((primaryH + 190) % 360, 0.58, 0.72, [darkBg, darkCard], 4.8, 'lighter'),
      deleted: darkError,
      inserted: darkSuccess,
      tag: tuneLightnessForContrast((primaryH + 10) % 360, 0.66, 0.72, [darkBg, darkCard], 4.8, 'lighter'),
      constant: tuneLightnessForContrast((primaryH + 38) % 360, 0.68, 0.72, [darkBg, darkCard], 4.8, 'lighter'),
      number: tuneLightnessForContrast((primaryH + 38) % 360, 0.68, 0.72, [darkBg, darkCard], 4.8, 'lighter'),
      string: darkSuccess,
      attrName: darkWarning,
      builtin: darkLink,
      operator: tuneLightnessForContrast(secH, 0.48, 0.74, [darkBg, darkCard], 4.8, 'lighter'),
      variable: darkFg,
      attrValue: darkSuccess,
      keyword: tuneLightnessForContrast(primaryH, 0.68, 0.73, [darkBg, darkCard], 4.8, 'lighter'),
      function: darkLink,
      className: darkWarning,
      regex: tuneLightnessForContrast((secH + 30) % 360, 0.6, 0.72, [darkBg, darkCard], 4.8, 'lighter'),
    },
  };

  const lightBg = hslToHex(baseH, 0.22, 0.965);
  const lightSidebar = hslToHex(baseH, 0.24, 0.935);
  const lightCard = hslToHex(baseH, 0.2, 0.99);
  const lightFg = hslToHex(baseH, 0.2, 0.16);
  const lightPrimaryPair = choosePrimaryForMode(primaryH, primaryS, 'light', lightBg, lightCard);
  const lightLink = tuneLightnessForContrast(secH, Math.max(0.58, secS), 0.4, [lightBg, lightCard], 4.8, 'darker');
  const lightCodeFg = tuneLightnessForContrast((primaryH + 18) % 360, 0.62, 0.36, [lightBg, lightCard], 5.0, 'darker');
  const lightComment = tuneLightnessForContrast(baseH, 0.14, 0.44, [lightBg, lightCard], 4.2, 'darker');
  const lightSuccess = tuneLightnessForContrast(152, 0.56, 0.34, [lightBg, lightCard], 4.6, 'darker');
  const lightWarning = tuneLightnessForContrast(34, 0.76, 0.34, [lightBg, lightCard], 4.6, 'darker');
  const lightError = tuneLightnessForContrast(352, 0.7, 0.42, [lightBg, lightCard], 4.6, 'darker');

  const lightTheme = {
    id: 'glass-adaptive-light',
    label: 'Glass Adaptive',
    mode: 'light',
    seeds: {
      background: lightBg,
      foreground: lightFg,
      primary: lightPrimaryPair.primary,
      primaryForeground: lightPrimaryPair.primaryForeground,
      codeForeground: lightCodeFg,
      sidebar: lightSidebar,
      card: lightCard,
      homeGlow: withAlphaHex(hslToHex(primaryH, 0.68, 0.52), 0.12),
      border: withAlphaHex(hslToHex(secH, 0.32, 0.36), 0.14),
      cardBorder: withAlphaHex(hslToHex(primaryH, 0.56, 0.42), 0.22),
      link: lightLink,
      success: lightSuccess,
      warning: lightWarning,
      error: lightError,
      sidebarStrong: hslToHex(baseH, 0.24, 0.905),
      cardStrong: '#FFFFFF',
      borderStrong: withAlphaHex(hslToHex(secH, 0.36, 0.3), 0.24),
      cardBorderStrong: withAlphaHex(hslToHex(primaryH, 0.62, 0.38), 0.34),
    },
    syntax: {
      comment: lightComment,
      punctuation: tuneLightnessForContrast(baseH, 0.18, 0.36, [lightBg, lightCard], 4.6, 'darker'),
      property: tuneLightnessForContrast((primaryH + 190) % 360, 0.62, 0.36, [lightBg, lightCard], 4.8, 'darker'),
      deleted: lightError,
      inserted: lightSuccess,
      tag: tuneLightnessForContrast((primaryH + 10) % 360, 0.64, 0.38, [lightBg, lightCard], 4.8, 'darker'),
      constant: tuneLightnessForContrast((primaryH + 38) % 360, 0.72, 0.36, [lightBg, lightCard], 4.8, 'darker'),
      number: tuneLightnessForContrast((primaryH + 38) % 360, 0.72, 0.36, [lightBg, lightCard], 4.8, 'darker'),
      string: lightSuccess,
      attrName: lightWarning,
      builtin: lightLink,
      operator: tuneLightnessForContrast(secH, 0.52, 0.38, [lightBg, lightCard], 4.8, 'darker'),
      variable: lightFg,
      attrValue: lightSuccess,
      keyword: tuneLightnessForContrast(primaryH, 0.68, 0.38, [lightBg, lightCard], 4.8, 'darker'),
      function: lightLink,
      className: lightWarning,
      regex: tuneLightnessForContrast((secH + 30) % 360, 0.6, 0.36, [lightBg, lightCard], 4.8, 'darker'),
    },
  };

  return { dark: darkTheme, light: lightTheme };
}

export function extractPaletteFromSvgFile(svgPath) {
  if (!svgPath || !existsSync(svgPath) || extname(svgPath).toLowerCase() !== '.svg') return null;
  try {
    const raw = readFileSync(svgPath, 'utf8');
    // 内嵌位图的复合 SVG 无法通过源码色值准确判断主色与明暗，交由渲染后像素或预设色板处理
    if (/<image\b/i.test(raw)) return null;
    const matches = raw.match(/#[0-9a-fA-F]{6}\b/g) || [];
    if (!matches.length) return null;
    const freq = new Map();
    for (const m of matches) {
      const hex = m.toUpperCase();
      freq.set(hex, (freq.get(hex) || 0) + 1);
    }
    const candidates = [];
    for (const [hex, count] of freq.entries()) {
      const { r, g, b } = hexToRgb(hex);
      const { h, s, l } = rgbToHsl(r, g, b);
      const isAccent = s >= 0.2 && l >= 0.18 && l <= 0.84;
      const accentScore = isAccent
        ? Math.sqrt(count) * (0.45 + s * 1.4) * (1 - Math.abs(l - 0.55) * 1.1)
        : 0.05 * Math.sqrt(count);
      candidates.push({ hex, count, h, s, l, accentScore });
    }
    candidates.sort((a, b) => b.accentScore - a.accentScore);
    const swatches = [];
    for (const c of candidates) {
      if (c.s < 0.16) continue;
      if (swatches.every((existing) => {
        const eh = rgbToHsl(...Object.values(hexToRgb(existing))).h;
        return hueDistance(eh, c.h) >= 24;
      })) {
        swatches.push(c.hex);
        if (swatches.length >= 5) break;
      }
    }
    const primary = swatches[0] || candidates[0]?.hex || '#818CF8';
    const secondary = swatches[1] || '';
    const baseCand = [...candidates].sort((a, b) => b.count - a.count).find((c) => c.s >= 0.1);
    const base = baseCand?.hex || primary;

    // 基于高不透明度背景色停靠点估算 SVG 整体明暗，避免低透明光晕误判背景亮度
    let lumSum = 0;
    let lumWeight = 0;
    const stopTagRe = /<stop\b[^>]*>/gi;
    let stopMatch;
    while ((stopMatch = stopTagRe.exec(raw)) !== null) {
      const tag = stopMatch[0];
      const colorM = /stop-color\s*=\s*["'](#[0-9a-fA-F]{6})["']/i.exec(tag);
      if (!colorM) continue;
      const opM = /stop-opacity\s*=\s*["']([\d.]+)["']/i.exec(tag);
      const op = opM ? Number(opM[1]) : 1;
      if (!Number.isFinite(op) || op < 0.45) continue;
      lumSum += relativeLuminance(colorM[1]) * op;
      lumWeight += op;
    }
    const bgRectRe = /<rect\b[^>]*fill\s*=\s*["'](#[0-9a-fA-F]{6})["'][^>]*>/gi;
    let rectMatch;
    while ((rectMatch = bgRectRe.exec(raw)) !== null) {
      lumSum += relativeLuminance(rectMatch[1]) * 3;
      lumWeight += 3;
    }
    let avgLuminance;
    if (lumWeight > 0) {
      avgLuminance = lumSum / lumWeight;
    } else {
      avgLuminance = relativeLuminance(base);
    }
    const tone = avgLuminance < 0.42 ? 'dark' : 'light';

    return {
      primary,
      secondary,
      base,
      swatches: swatches.length ? swatches : [primary],
      tone,
    };
  } catch {
    return null;
  }
}

export function buildAdaptiveThemesFromSlots({ dark = {}, light = {} } = {}) {
  const darkPrimary =
    dark.accentOverride && HEX6_RE.test(dark.accentOverride)
      ? normalizeHex6(dark.accentOverride)
      : normalizeHex6(dark.extractedPalette?.primary || '#EC4899');
  const lightPrimary =
    light.accentOverride && HEX6_RE.test(light.accentOverride)
      ? normalizeHex6(light.accentOverride)
      : normalizeHex6(light.extractedPalette?.primary || '#818CF8');

  const darkPair = buildAdaptiveThemePair({
    primaryHex: darkPrimary,
    secondaryHex: dark.extractedPalette?.secondary || '',
    baseHex: dark.extractedPalette?.base || darkPrimary,
  });
  const lightPair = buildAdaptiveThemePair({
    primaryHex: lightPrimary,
    secondaryHex: light.extractedPalette?.secondary || '',
    baseHex: light.extractedPalette?.base || lightPrimary,
  });

  return {
    dark: darkPair.dark,
    light: lightPair.light,
  };
}

let pendingThemePair = null;
let themeWriteTimer = null;

export function writeAdaptiveThemePair(pair) {
  if (!pair?.dark || !pair?.light) return pair;
  if (themeWriteTimer) {
    clearTimeout(themeWriteTimer);
    themeWriteTimer = null;
  }
  pendingThemePair = null;
  try {
    mkdirSync(THEMES_DIR, { recursive: true });
    for (const [filePath, data] of [
      [DARK_THEME_FILE, pair.dark],
      [LIGHT_THEME_FILE, pair.light],
    ]) {
      const serialized = `${JSON.stringify(data, null, 2)}\n`;
      try {
        if (existsSync(filePath) && readFileSync(filePath, 'utf8') === serialized) {
          continue;
        }
      } catch {
        // 读取失败时重写
      }
      const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
      try {
        writeFileSync(tmp, serialized, 'utf8');
        renameSync(tmp, filePath);
      } catch {
        try {
          if (existsSync(tmp)) unlinkSync(tmp);
        } catch {
          // 忽略临时文件清理失败
        }
      }
    }
  } catch {
    // 插件目录只读或不可写时仅保留运行时配色
  }

  return pair;
}

export function stageAdaptiveThemePair(pair) {
  if (!pair?.dark || !pair?.light) return pair;
  if (themeWriteTimer) {
    clearTimeout(themeWriteTimer);
    themeWriteTimer = null;
  }
  pendingThemePair = pair;
  return pair;
}

export function scheduleWriteAdaptiveThemePair(pair, delayMs = 1500) {
  if (!pair?.dark || !pair?.light) return pair;
  pendingThemePair = pair;
  if (themeWriteTimer) clearTimeout(themeWriteTimer);
  themeWriteTimer = setTimeout(() => {
    themeWriteTimer = null;
    const target = pendingThemePair;
    pendingThemePair = null;
    if (target) writeAdaptiveThemePair(target);
  }, Math.max(100, Number(delayMs) || 1500));
  themeWriteTimer.unref?.();
  return pair;
}

export function flushPendingThemeWrites() {
  if (themeWriteTimer) {
    clearTimeout(themeWriteTimer);
    themeWriteTimer = null;
  }
  if (pendingThemePair) {
    const target = pendingThemePair;
    pendingThemePair = null;
    writeAdaptiveThemePair(target);
  }
}

export function writeAdaptiveThemeFiles(extracted, accentOverride = '') {
  const effectivePrimary =
    accentOverride && HEX6_RE.test(accentOverride)
      ? normalizeHex6(accentOverride)
      : normalizeHex6(extracted?.primary || '#818CF8');
  const pair = buildAdaptiveThemePair({
    primaryHex: effectivePrimary,
    secondaryHex: extracted?.secondary || '',
    baseHex: extracted?.base || effectivePrimary,
  });
  return writeAdaptiveThemePair(pair);
}
