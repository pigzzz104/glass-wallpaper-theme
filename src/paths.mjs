import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC_DIR = dirname(fileURLToPath(import.meta.url));
export const PLUGIN_ROOT = dirname(SRC_DIR);
export const ASSETS_DIR = join(PLUGIN_ROOT, 'assets');
export const BUILTIN_WALLPAPERS_DIR = join(ASSETS_DIR, 'wallpapers');
export const DATA_DIR = join(resolveGeminiBaseDir(), 'glass-wallpaper-theme-data');
export const USER_WALLPAPERS_DIR = join(DATA_DIR, 'user-wallpapers');
export const CONFIG_FILE = join(DATA_DIR, 'config.json');
export const PLUGIN_MANIFEST_FILE = join(PLUGIN_ROOT, 'plugin.json');
export const UI_PANEL_HTML = join(PLUGIN_ROOT, 'ui', 'settings-panel.html');

export function resolveGeminiBaseDir(env = process.env, homeDir = homedir()) {
  const override = String(env?.ANTIGRAVITY_GEMINI_DIR || '').trim();
  return override || join(homeDir, '.gemini');
}

export function resolveLeaseFilePath(env = process.env, homeDir = homedir(), platform = process.platform) {
  const base = resolveGeminiBaseDir(env, homeDir);
  const key =
    platform === 'win32'
      ? base.replace(/\//g, '\\').replace(/\\+$/, '').toLowerCase()
      : base.replace(/\/+$/, '');
  const hash = createHash('sha256').update(key || 'default').digest('hex').slice(0, 12);
  return join(tmpdir(), `antigravity-glass-wallpaper-theme-lease-${hash}.json`);
}

export function isSameFilePath(a, b, platform = process.platform) {
  const sa = String(a || '').trim();
  const sb = String(b || '').trim();
  if (!sa || !sb) return sa === sb;
  if (platform === 'win32') {
    return (
      sa.replace(/\//g, '\\').replace(/\\+$/, '').toLowerCase() ===
      sb.replace(/\//g, '\\').replace(/\\+$/, '').toLowerCase()
    );
  }
  return sa.replace(/\/+$/, '') === sb.replace(/\/+$/, '');
}

export function expandUserPath(rawPath, homeDir = homedir()) {
  const clean = String(rawPath || '').trim();
  if (!clean) return '';
  if (clean === '~') return homeDir;
  if (clean.startsWith('~/') || clean.startsWith('~\\')) {
    return join(homeDir, clean.slice(2));
  }
  return resolve(clean);
}

export function resolveDevToolsPortCandidates(env = process.env, platform = process.platform, homeDir = homedir()) {
  const explicit = String(env?.ANTIGRAVITY_DEVTOOLS_PORT_FILE || '').trim();
  if (explicit) return [explicit];

  const out = [];
  const seen = new Set();
  const push = (p) => {
    const clean = String(p || '').trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  };

  const explicitUserData = String(env?.ANTIGRAVITY_USER_DATA_DIR || '').trim();
  if (explicitUserData) push(join(explicitUserData, 'DevToolsActivePort'));

  const portableRoot = String(env?.VSCODE_PORTABLE || '').trim();

  if (platform === 'darwin') {
    push(join(homeDir, 'Library', 'Application Support', 'Antigravity', 'DevToolsActivePort'));
    push(join(homeDir, 'Library', 'Application Support', 'Antigravity Desktop', 'DevToolsActivePort'));
    push(join(homeDir, 'Library', 'Application Support', 'Antigravity IDE', 'DevToolsActivePort'));
    push(join(homeDir, 'Library', 'Application Support', 'antigravity', 'DevToolsActivePort'));
    push(join(homeDir, '.config', 'Antigravity', 'DevToolsActivePort'));
    if (portableRoot) push(join(portableRoot, 'user-data', 'DevToolsActivePort'));
    return out;
  }

  if (platform === 'win32') {
    const appData = String(env?.APPDATA || '').trim() || join(homeDir, 'AppData', 'Roaming');
    const localAppData = String(env?.LOCALAPPDATA || '').trim() || join(homeDir, 'AppData', 'Local');
    push(join(appData, 'Antigravity', 'DevToolsActivePort'));
    push(join(localAppData, 'Antigravity', 'DevToolsActivePort'));
    push(join(appData, 'Antigravity Desktop', 'DevToolsActivePort'));
    push(join(localAppData, 'Antigravity Desktop', 'DevToolsActivePort'));
    push(join(appData, 'Antigravity IDE', 'DevToolsActivePort'));
    push(join(localAppData, 'Antigravity IDE', 'DevToolsActivePort'));
    if (portableRoot) push(join(portableRoot, 'user-data', 'DevToolsActivePort'));
    return out;
  }

  const configHome = String(env?.XDG_CONFIG_HOME || '').trim() || join(homeDir, '.config');
  push(join(configHome, 'Antigravity', 'DevToolsActivePort'));
  push(join(configHome, 'Antigravity IDE', 'DevToolsActivePort'));
  push(join(configHome, 'antigravity', 'DevToolsActivePort'));
  if (configHome !== join(homeDir, '.config')) {
    push(join(homeDir, '.config', 'Antigravity', 'DevToolsActivePort'));
    push(join(homeDir, '.config', 'Antigravity IDE', 'DevToolsActivePort'));
  }
  if (portableRoot) push(join(portableRoot, 'user-data', 'DevToolsActivePort'));

  for (const root of [join(homeDir, '.var', 'app'), join(homeDir, 'snap')]) {
    try {
      for (const entry of readdirSync(root)) {
        if (!/antigravity/i.test(entry)) continue;
        if (root.includes('.var')) {
          push(join(root, entry, 'config', 'Antigravity', 'DevToolsActivePort'));
          push(join(root, entry, 'config', 'Antigravity IDE', 'DevToolsActivePort'));
        } else {
          push(join(root, entry, 'current', '.config', 'Antigravity', 'DevToolsActivePort'));
          push(join(root, entry, 'current', '.config', 'Antigravity IDE', 'DevToolsActivePort'));
        }
      }
    } catch {
      // 忽略不可读目录
    }
  }

  return out;
}
