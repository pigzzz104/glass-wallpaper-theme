import { spawn } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join, win32 as win32Path } from 'node:path';
import { discoverAntigravityTargets } from './cdp-targets.mjs';
import { isSameFilePath } from './paths.mjs';
import { atomicWriteFileSync, runWindowsPowerShell, spawnDetachedPowerShell } from './platform-helpers.mjs';

export const REMOTE_DEBUG_FLAG = '--remote-debugging-port=0';
export const REMOTE_DEBUG_RE = /(?:^|\s)--remote-debugging-port(?:=|\s|$)/i;
export const OWN_MAC_WRAPPER_NAME = 'Antigravity (Glass Theme).app';
export const OWN_MAC_BUNDLE_ID = 'com.antigravity.glass-wallpaper-theme.launcher';
export const OWN_MAC_PLIST_MARKER = 'com.antigravity.glassWallpaperTheme.managedLauncher';
export const OWN_WIN_SHORTCUT_NAME = 'Antigravity (Glass Theme).lnk';
export const OWN_WIN_SHORTCUT_MARKER = 'Glass Wallpaper Theme Launcher';
const WIN_HOST_EXE_NAME_RE = /^Antigravity(?: Desktop| IDE)?\.exe$/i;

export function isAntigravityWinExePath(rawPath) {
  const s = String(rawPath || '').trim();
  if (!s) return false;
  return WIN_HOST_EXE_NAME_RE.test(win32Path.basename(s));
}

function tokenizeWinArgs(rawArgs) {
  const s = String(rawArgs || '');
  const tokens = [];
  let cur = '';
  let inQuote = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '"') {
      inQuote = !inQuote;
      continue;
    }
    if (!inQuote && /\s/.test(ch)) {
      if (cur) {
        tokens.push(cur);
        cur = '';
      }
      continue;
    }
    cur += ch;
  }
  if (cur) tokens.push(cur);
  return tokens;
}

export function hasActiveRemoteDebugFlag(rawArgs) {
  const tokens = tokenizeWinArgs(rawArgs);
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok === '--') break;
    const eqMatch = /^--remote-debugging-port=(\d+)$/i.exec(tok);
    if (eqMatch) {
      const port = Number(eqMatch[1]);
      if (Number.isInteger(port) && port >= 0 && port <= 65535) return true;
    }
    if (/^--remote-debugging-port$/i.test(tok) && i + 1 < tokens.length && /^\d+$/.test(tokens[i + 1])) {
      const port = Number(tokens[i + 1]);
      if (Number.isInteger(port) && port >= 0 && port <= 65535) return true;
    }
  }
  return false;
}

function shellQuote(raw) {
  return `'${String(raw ?? '').replace(/'/g, "'\\''")}'`;
}

function escapeXml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildSanitizedRelaunchEnv(baseEnv = process.env) {
  const clean = {};
  for (const [k, v] of Object.entries(baseEnv || {})) {
    if (v === undefined || v === null) continue;
    if (
      /^(?:ANTIGRAVITY_|AGY_GWT_|USAGE_MONITOR_|CHROME_DEVTOOLS_MCP_|ELECTRON_RUN_AS_NODE$|NODE_OPTIONS$)/i.test(
        k
      )
    ) {
      continue;
    }
    clean[k] = String(v);
  }
  return clean;
}

export function resolveHostApp({ platform = process.platform, homeDir = homedir(), env = process.env } = {}) {
  if (platform === 'darwin') {
    const candidates = [
      '/Applications/Antigravity.app',
      join(homeDir, 'Applications', 'Antigravity.app'),
      '/Applications/Antigravity Desktop.app',
      join(homeDir, 'Applications', 'Antigravity Desktop.app'),
    ];
    for (const appPath of candidates) {
      if (existsSync(appPath)) {
        const binPath = join(appPath, 'Contents', 'MacOS', 'Antigravity');
        return {
          found: true,
          kind: 'desktop',
          appBundlePath: appPath,
          executablePath: existsSync(binPath) ? binPath : appPath,
        };
      }
    }
    return { found: false, kind: '', appBundlePath: '', executablePath: '' };
  }

  if (platform === 'win32') {
    const explicitExe = String(env?.ANTIGRAVITY_EXE || '').trim();
    const localAppData = String(env?.LOCALAPPDATA || '').trim() || join(homeDir, 'AppData', 'Local');
    const programFiles = String(env?.ProgramFiles || '').trim() || 'C:\\Program Files';
    const programFilesX86 = String(env?.['ProgramFiles(x86)'] || '').trim() || 'C:\\Program Files (x86)';
    const exeNames = ['Antigravity.exe', 'Antigravity Desktop.exe', 'Antigravity IDE.exe'];
    const baseDirs = [
      join(localAppData, 'Programs', 'Antigravity'),
      join(localAppData, 'Programs', 'Antigravity Desktop'),
      join(localAppData, 'Programs', 'Antigravity IDE'),
      join(localAppData, 'Antigravity'),
      join(programFiles, 'Antigravity'),
      join(programFiles, 'Antigravity Desktop'),
      join(programFiles, 'Antigravity IDE'),
      join(programFilesX86, 'Antigravity'),
      join(programFilesX86, 'Antigravity Desktop'),
      join(programFilesX86, 'Antigravity IDE'),
    ];
    const candidates = [explicitExe];
    for (const dir of baseDirs) {
      for (const name of exeNames) {
        candidates.push(join(dir, name));
      }
    }
    for (const exe of candidates.filter(Boolean)) {
      if (!/\.exe$/i.test(exe)) continue;
      if (existsSync(exe)) {
        try {
          if (statSync(exe).isFile()) {
            return { found: true, kind: 'desktop', appBundlePath: '', executablePath: exe };
          }
        } catch {
          // 忽略不可访问路径
        }
      }
    }
    return { found: false, kind: '', appBundlePath: '', executablePath: '' };
  }

  const linuxCandidates = [
    '/usr/bin/antigravity',
    '/usr/local/bin/antigravity',
    '/opt/Antigravity/antigravity',
    join(homeDir, '.local', 'bin', 'antigravity'),
  ];
  for (const exe of linuxCandidates) {
    if (existsSync(exe)) {
      return { found: true, kind: 'desktop', appBundlePath: '', executablePath: exe };
    }
  }
  return { found: false, kind: '', appBundlePath: '', executablePath: '' };
}

function hasSymlinkInside(paths) {
  for (const p of paths) {
    try {
      const st = lstatSync(p);
      if (st.isSymbolicLink()) return true;
    } catch {
      // 路径不存在时安全
    }
  }
  return false;
}

function detectMacLaunchers(homeDir = homedir()) {
  const appsDir = join(homeDir, 'Applications');
  const results = [];
  if (!existsSync(appsDir)) return results;

  let entries = [];
  try {
    entries = readdirSync(appsDir);
  } catch {
    return results;
  }

  for (const name of entries) {
    if (!name.toLowerCase().endsWith('.app')) continue;
    if (!/antigravity/i.test(name)) continue;
    const appPath = join(appsDir, name);
    const plistPath = join(appPath, 'Contents', 'Info.plist');
    const macOsDir = join(appPath, 'Contents', 'MacOS');
    if (!existsSync(macOsDir)) continue;

    let plistText = '';
    try {
      if (existsSync(plistPath)) plistText = readFileSync(plistPath, 'utf8');
    } catch {
      // 忽略
    }

    let scriptText = '';
    try {
      for (const binName of readdirSync(macOsDir)) {
        const binPath = join(macOsDir, binName);
        const st = lstatSync(binPath);
        if (!st.isFile() || st.size > 128 * 1024) continue;
        const raw = readFileSync(binPath, 'utf8');
        if (raw.startsWith('#!')) {
          scriptText += `\n${raw}`;
        }
      }
    } catch {
      // 忽略
    }

    if (plistText.includes(OWN_MAC_PLIST_MARKER)) {
      results.push({
        name,
        path: appPath,
        kind: 'own',
        provider: 'glass-wallpaper-theme',
        priority: 15,
      });
      continue;
    }

    if (/antigravity-gemini-pet|launch-pet\.cjs|AGY_PET_MAC_LAUNCHER/i.test(scriptText)) {
      results.push({
        name,
        path: appPath,
        kind: 'external',
        provider: 'antigravity-pet',
        priority: 30,
      });
      continue;
    }

    if (
      plistText.includes('com.yuhuan.usageMonitor.managedWrapper') ||
      (/Antigravity\s*\(Monitor\)\.app$/i.test(name) && REMOTE_DEBUG_RE.test(scriptText))
    ) {
      results.push({
        name,
        path: appPath,
        kind: 'external',
        provider: 'usage-monitor',
        priority: 10,
      });
      continue;
    }

    if (REMOTE_DEBUG_RE.test(scriptText) && /Antigravity/i.test(scriptText)) {
      results.push({
        name,
        path: appPath,
        kind: 'external',
        provider: 'custom',
        priority: 20,
      });
    }
  }

  return results.sort((a, b) => a.priority - b.priority);
}

function detectLinuxDesktopLaunchers(homeDir = homedir(), env = process.env) {
  const dataHome = String(env?.XDG_DATA_HOME || '').trim() || join(homeDir, '.local', 'share');
  const dirs = [join(dataHome, 'applications'), '/usr/share/applications'];
  const results = [];
  const seen = new Set();

  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    try {
      for (const name of readdirSync(dir)) {
        if (!name.toLowerCase().endsWith('.desktop') || !/antigravity/i.test(name)) continue;
        const full = join(dir, name);
        if (seen.has(full)) continue;
        seen.add(full);
        const text = readFileSync(full, 'utf8');
        if (!/^Exec\s*=.*--remote-debugging-port/im.test(text)) continue;
        const isOwn = text.includes('# glass-wallpaper-theme');
        results.push({
          name,
          path: full,
          kind: isOwn ? 'own' : 'external',
          provider: isOwn ? 'glass-wallpaper-theme' : 'xdg-desktop',
          priority: isOwn ? 40 : 20,
        });
      }
    } catch {
      // 忽略
    }
  }

  return results.sort((a, b) => a.priority - b.priority);
}

function inspectIdeArgv(homeDir = homedir(), env = process.env) {
  const portable = String(env?.VSCODE_PORTABLE || '').trim();
  const argvPath = portable ? join(portable, 'argv.json') : join(homeDir, '.antigravity-ide', 'argv.json');
  if (!existsSync(argvPath)) {
    return { exists: false, path: argvPath, configured: false };
  }
  try {
    const raw = readFileSync(argvPath, 'utf8');
    const configured = /"remote-debugging-port"\s*:/i.test(raw);
    return { exists: true, path: argvPath, configured };
  } catch {
    return { exists: true, path: argvPath, configured: false };
  }
}

const WIN_SHORTCUT_CACHE_TTL_MS = 30_000;
let winShortcutCache = { ts: 0, launchers: [], inferredExes: [] };

export function invalidateLauncherCache() {
  winShortcutCache = { ts: 0, launchers: [], inferredExes: [] };
}

async function scanWindowsShortcuts({ force = false } = {}) {
  if (process.platform !== 'win32') return { launchers: [], inferredExes: [] };
  if (!force && winShortcutCache.ts > 0 && Date.now() - winShortcutCache.ts < WIN_SHORTCUT_CACHE_TTL_MS) {
    return { launchers: winShortcutCache.launchers, inferredExes: winShortcutCache.inferredExes };
  }
  const ps = `
$ws = New-Object -ComObject WScript.Shell
$taskbar = Join-Path ([Environment]::GetFolderPath('ApplicationData')) 'Microsoft\\Internet Explorer\\Quick Launch\\User Pinned\\TaskBar'
$dirs = @(
  [Environment]::GetFolderPath('Desktop'),
  [Environment]::GetFolderPath('Programs'),
  [Environment]::GetFolderPath('CommonDesktopDirectory'),
  [Environment]::GetFolderPath('CommonPrograms'),
  $taskbar
)
$seen = @{}
$out = @()
foreach ($d in $dirs) {
  if (-not $d -or -not (Test-Path $d)) { continue }
  Get-ChildItem -Path $d -Filter '*.lnk' -Recurse -ErrorAction SilentlyContinue | ForEach-Object {
    $full = $_.FullName
    if ($seen.ContainsKey($full)) { return }
    $seen[$full] = $true
    try {
      $sc = $ws.CreateShortcut($full)
      $target = [string]$sc.TargetPath
      if (-not $target) { return }
      $leaf = [System.IO.Path]::GetFileName($target)
      if ($leaf -match '^Antigravity(?: Desktop| IDE)?\\.exe$') {
        $out += @{
          name = $_.Name
          path = $full
          targetPath = $target
          args = [string]$sc.Arguments
          description = [string]$sc.Description
        }
      }
    } catch {}
  }
}
$out | ConvertTo-Json -Compress
`;
  const res = await runWindowsPowerShell(ps, { timeout: 8000 });
  if (!res.ok || !res.stdout) return { launchers: [], inferredExes: [] };
  try {
    const parsed = JSON.parse(res.stdout);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    const launchers = [];
    const inferredExes = [];
    const seenExe = new Set();

    for (const item of arr) {
      if (!item || !item.path || !isAntigravityWinExePath(item.targetPath)) continue;
      const targetPath = String(item.targetPath || '').trim();
      const exeKey = targetPath.toLowerCase();
      if (targetPath && !seenExe.has(exeKey)) {
        seenExe.add(exeKey);
        inferredExes.push(targetPath);
      }
      if (!hasActiveRemoteDebugFlag(item.args)) continue;
      const name = String(item.name || basename(item.path));
      const desc = String(item.description || '').trim();
      const isOwn = desc === OWN_WIN_SHORTCUT_MARKER;
      const isUsageMonitor = !isOwn && /usage-monitor|monitor/i.test(`${name} ${desc}`);
      const isPet = !isOwn && /antigravity-pet|gemini-pet|\bpet\b/i.test(`${name} ${desc}`);
      launchers.push({
        name,
        path: String(item.path),
        targetPath,
        args: String(item.args || ''),
        kind: isOwn ? 'own' : 'external',
        provider: isOwn
          ? 'glass-wallpaper-theme'
          : isUsageMonitor
            ? 'usage-monitor'
            : isPet
              ? 'antigravity-pet'
              : 'windows-shortcut',
        priority: isUsageMonitor ? 10 : isOwn ? 15 : isPet ? 30 : 20,
      });
    }

    launchers.sort((a, b) => a.priority - b.priority);
    winShortcutCache = { ts: Date.now(), launchers, inferredExes };
    return { launchers, inferredExes };
  } catch {
    return { launchers: [], inferredExes: [] };
  }
}

export async function inspectLauncherStatus(options = {}) {
  const platform = options.platform || process.platform;
  const homeDir = options.homeDir || homedir();
  const env = options.env || process.env;

  const [cdp, resolvedHostApp, winScan] = await Promise.all([
    discoverAntigravityTargets(env),
    Promise.resolve(resolveHostApp({ platform, homeDir, env })),
    platform === 'win32'
      ? scanWindowsShortcuts({ force: Boolean(options.forceRefresh) })
      : Promise.resolve({ launchers: [], inferredExes: [] }),
  ]);

  let hostApp = resolvedHostApp;
  if (platform === 'win32' && !hostApp.found) {
    const inferredExe =
      winScan.inferredExes.find((p) => {
        try {
          return isAntigravityWinExePath(p) && existsSync(p) && statSync(p).isFile();
        } catch {
          return false;
        }
      }) || '';
    if (inferredExe) {
      hostApp = { found: true, kind: 'desktop', appBundlePath: '', executablePath: inferredExe };
    }
  }

  let detectedLaunchers = [];
  if (platform === 'darwin') {
    detectedLaunchers = detectMacLaunchers(homeDir);
  } else if (platform === 'linux') {
    detectedLaunchers = detectLinuxDesktopLaunchers(homeDir, env);
  } else if (platform === 'win32') {
    detectedLaunchers = winScan.launchers;
  }

  const ideArgv = inspectIdeArgv(homeDir, env);
  const cdpConnected = cdp.livePorts.length > 0 && cdp.targets.length > 0;
  const externalLaunchers = detectedLaunchers.filter((l) => l.kind === 'external');
  const ownLaunchers = detectedLaunchers.filter((l) => l.kind === 'own');
  const preferredLauncher = detectedLaunchers[0] || null;

  return {
    platform,
    cdpConnected,
    livePorts: cdp.livePorts,
    targetCount: cdp.targets.length,
    hostApp,
    ideArgv,
    detectedLaunchers,
    preferredLauncher,
    hasExternalLauncher: externalLaunchers.length > 0,
    hasOwnLauncher: ownLaunchers.length > 0,
    canRelaunch: Boolean(hostApp.found || preferredLauncher),
    needsSetup: !cdpConnected && detectedLaunchers.length === 0 && !ideArgv.configured,
  };
}

function findMacAppIcns(appBundlePath) {
  const resDir = join(appBundlePath, 'Contents', 'Resources');
  if (!existsSync(resDir)) return '';
  try {
    const files = readdirSync(resDir).filter((f) => f.toLowerCase().endsWith('.icns'));
    const preferred = files.find((f) => /icon|antigravity|electron/i.test(f)) || files[0];
    return preferred ? join(resDir, preferred) : '';
  } catch {
    return '';
  }
}

function createMacOwnLauncher(hostApp, homeDir = homedir()) {
  const wrapperPath = join(homeDir, 'Applications', OWN_MAC_WRAPPER_NAME);
  const contentsDir = join(wrapperPath, 'Contents');
  const macOsDir = join(contentsDir, 'MacOS');
  const resourcesDir = join(contentsDir, 'Resources');
  const launcherBin = join(macOsDir, 'launcher');
  const plistPath = join(contentsDir, 'Info.plist');
  const icnsDest = join(resourcesDir, 'launcher.icns');

  if (hasSymlinkInside([wrapperPath, contentsDir, macOsDir, resourcesDir, launcherBin, plistPath, icnsDest])) {
    throw new Error(`启动器路径存在符号链接，已中止写入：${wrapperPath}`);
  }

  mkdirSync(macOsDir, { recursive: true });
  mkdirSync(resourcesDir, { recursive: true });

  const sourceIcns = findMacAppIcns(hostApp.appBundlePath);
  let hasIcon = false;
  if (sourceIcns && existsSync(sourceIcns)) {
    try {
      copyFileSync(sourceIcns, icnsDest);
      hasIcon = true;
    } catch {
      hasIcon = false;
    }
  }

  const script = [
    '#!/bin/sh',
    `exec /usr/bin/open -a ${shellQuote(hostApp.appBundlePath)} --args ${REMOTE_DEBUG_FLAG} "$@"`,
    '',
  ].join('\n');
  writeFileSync(launcherBin, script, 'utf8');
  chmodSync(launcherBin, 0o755);

  const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>en</string>
  <key>CFBundleExecutable</key>
  <string>launcher</string>
  <key>CFBundleIdentifier</key>
  <string>${escapeXml(OWN_MAC_BUNDLE_ID)}</string>
  <key>CFBundleName</key>
  <string>Antigravity (Glass Theme)</string>
  <key>CFBundleDisplayName</key>
  <string>Antigravity (Glass Theme)</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0.0</string>
  <key>CFBundleVersion</key>
  <string>1.0.0</string>
  ${hasIcon ? '<key>CFBundleIconFile</key>\n  <string>launcher</string>' : ''}
  <key>LSUIElement</key>
  <true/>
  <key>${escapeXml(OWN_MAC_PLIST_MARKER)}</key>
  <true/>
</dict>
</plist>
`;
  writeFileSync(plistPath, plist, 'utf8');
  return {
    name: OWN_MAC_WRAPPER_NAME,
    path: wrapperPath,
    kind: 'own',
    provider: 'glass-wallpaper-theme',
  };
}

function installLinuxDesktopEntry(hostApp, homeDir = homedir(), env = process.env) {
  const dataHome = String(env?.XDG_DATA_HOME || '').trim() || join(homeDir, '.local', 'share');
  const appsDir = join(dataHome, 'applications');
  mkdirSync(appsDir, { recursive: true });
  const targetFile = join(appsDir, 'antigravity-glass-theme.desktop');
  const execBin = hostApp.executablePath || 'antigravity';
  const content = [
    '[Desktop Entry]',
    '# glass-wallpaper-theme',
    'Type=Application',
    'Name=Antigravity (Glass Theme)',
    `Exec=${execBin} ${REMOTE_DEBUG_FLAG} %U`,
    'Icon=antigravity',
    'Terminal=false',
    'Categories=Development;',
    '',
  ].join('\n');
  writeFileSync(targetFile, content, 'utf8');
  return {
    name: basename(targetFile),
    path: targetFile,
    kind: 'own',
    provider: 'glass-wallpaper-theme',
  };
}

async function createWindowsOwnShortcut(hostApp) {
  const exe = String(hostApp?.executablePath || '').trim();
  if (!exe || !existsSync(exe)) throw new Error('未找到 Antigravity 可执行文件');
  const ps = `
$ErrorActionPreference = 'Stop'
$ws = New-Object -ComObject WScript.Shell
$dir = [Environment]::GetFolderPath('Desktop')
if (-not $dir -or -not (Test-Path $dir)) {
  $dir = [Environment]::GetFolderPath('Programs')
}
if (-not $dir) { throw 'Cannot resolve shortcut directory' }
$lnkPath = Join-Path $dir $env:GWT_LNK_NAME
if (Test-Path -LiteralPath $lnkPath) {
  $existing = $ws.CreateShortcut($lnkPath)
  $existingDesc = ([string]$existing.Description).Trim()
  $existingTarget = ([string]$existing.TargetPath).Trim()
  if (-not ($existingDesc -eq $env:GWT_LNK_MARKER -and $existingTarget -ieq $env:GWT_TARGET_EXE)) {
    throw ('Refusing to overwrite unmanaged or mismatched shortcut: ' + $lnkPath)
  }
}
$sc = $ws.CreateShortcut($lnkPath)
$sc.TargetPath = $env:GWT_TARGET_EXE
$sc.Arguments = $env:GWT_TARGET_ARGS
$sc.WorkingDirectory = Split-Path -Parent $env:GWT_TARGET_EXE
$sc.IconLocation = ($env:GWT_TARGET_EXE + ',0')
$sc.Description = $env:GWT_LNK_MARKER
$sc.Save()
if (-not (Test-Path -LiteralPath $lnkPath)) {
  throw ('Shortcut was not created: ' + $lnkPath)
}
$verify = $ws.CreateShortcut($lnkPath)
if (
  ([string]$verify.Description).Trim() -ne $env:GWT_LNK_MARKER -or
  ([string]$verify.TargetPath).Trim() -ine $env:GWT_TARGET_EXE -or
  ([string]$verify.Arguments).Trim() -ne $env:GWT_TARGET_ARGS
) {
  throw ('Shortcut verification failed: ' + $lnkPath)
}
Write-Output $lnkPath
`;
  const res = await runWindowsPowerShell(ps, {
    env: {
      ...process.env,
      GWT_LNK_NAME: OWN_WIN_SHORTCUT_NAME,
      GWT_TARGET_EXE: exe,
      GWT_TARGET_ARGS: REMOTE_DEBUG_FLAG,
      GWT_LNK_MARKER: OWN_WIN_SHORTCUT_MARKER,
    },
    timeout: 10000,
  });
  if (!res.ok || !res.stdout) {
    throw new Error(res.stderr || res.error || '创建 Windows 启动快捷方式失败');
  }
  return {
    name: OWN_WIN_SHORTCUT_NAME,
    path: res.stdout,
    targetPath: exe,
    kind: 'own',
    provider: 'glass-wallpaper-theme',
  };
}

async function uninstallWindowsOwnShortcuts() {
  const ps = `
$ErrorActionPreference = 'Stop'
$ws = New-Object -ComObject WScript.Shell
$dirs = @(
  [Environment]::GetFolderPath('Desktop'),
  [Environment]::GetFolderPath('Programs')
)
$removed = @()
$failed = @()
foreach ($d in $dirs) {
  if (-not $d -or -not (Test-Path $d)) { continue }
  $items = Get-ChildItem -Path $d -Filter '*.lnk' -File -ErrorAction Stop
  foreach ($item in $items) {
    $full = $item.FullName
    try {
      $sc = $ws.CreateShortcut($full)
      $desc = ([string]$sc.Description).Trim()
      $leaf = if ($sc.TargetPath) { [System.IO.Path]::GetFileName([string]$sc.TargetPath) } else { '' }
      if ($desc -eq $env:GWT_LNK_MARKER -and ($leaf -match '^Antigravity(?: Desktop| IDE)?\\.exe$')) {
        Remove-Item -LiteralPath $full -Force -ErrorAction Stop
        $removed += $full
      }
    } catch {
      $failed += @{ path = $full; error = $_.Exception.Message }
    }
  }
}
@{ removed = $removed; failed = $failed } | ConvertTo-Json -Compress
`;
  const res = await runWindowsPowerShell(ps, {
    env: { ...process.env, GWT_LNK_MARKER: OWN_WIN_SHORTCUT_MARKER },
    timeout: 10000,
  });
  if (!res.ok) {
    throw new Error(res.stderr || res.error || '卸载 Windows 受管快捷方式失败');
  }
  if (!res.stdout) {
    throw new Error('卸载 Windows 受管快捷方式未返回确认结果');
  }
  const parsed = JSON.parse(res.stdout);
  const removed = Array.isArray(parsed?.removed) ? parsed.removed : parsed?.removed ? [parsed.removed] : [];
  const failed = Array.isArray(parsed?.failed) ? parsed.failed : parsed?.failed ? [parsed.failed] : [];
  return { removed: removed.filter(Boolean), failed };
}

function ensureIdeArgvIfDirExists(homeDir = homedir(), env = process.env) {
  const portable = String(env?.VSCODE_PORTABLE || '').trim();
  const ideDir = portable || join(homeDir, '.antigravity-ide');
  if (!existsSync(ideDir)) return { touched: false, path: '' };
  const argvPath = join(ideDir, 'argv.json');
  if (!existsSync(argvPath)) {
    const fresh = '{\n  "remote-debugging-port": "0" /* Added by Glass Wallpaper Theme */\n}\n';
    writeFileSync(argvPath, fresh, 'utf8');
    return { touched: true, path: argvPath };
  }
  const raw = readFileSync(argvPath, 'utf8');
  if (/"remote-debugging-port"\s*:/i.test(raw)) {
    return { touched: false, alreadyConfigured: true, path: argvPath };
  }
  const lastBrace = raw.lastIndexOf('}');
  if (lastBrace < 0) return { touched: false, path: argvPath };
  const before = raw.slice(0, lastBrace).trimEnd();
  const blockCommentRe = new RegExp('/\\*[\\s\\S]*?\\*/', 'g');
  const lineCommentRe = new RegExp('//[^\\r\\n]*', 'g');
  const trailingLineCommentRe = new RegExp('//[^\\r\\n]*$');
  const stripped = before.replace(blockCommentRe, '').replace(lineCommentRe, '').trimEnd();
  const needsComma = stripped.length > 1 && !stripped.endsWith('{') && !stripped.endsWith(',');
  const needsNewlineForComma = needsComma && trailingLineCommentRe.test(before);
  const commaInsert = needsComma ? (needsNewlineForComma ? '\n  ,' : ',') : '';
  const next = `${before}${commaInsert}\n  "remote-debugging-port": "0" /* Added by Glass Wallpaper Theme */\n}\n`;
  atomicWriteFileSync(argvPath, next, 'utf8');
  return { touched: true, path: argvPath };
}

export async function installCompatibleLauncher({ forceOwn = false } = {}) {
  const status = await inspectLauncherStatus();
  const ideRes = ensureIdeArgvIfDirExists();

  if (status.hasExternalLauncher && !forceOwn) {
    return {
      ok: true,
      reused: true,
      message: `已检测到兼容启动器 ${status.preferredLauncher.name}，直接复用，不重复生成`,
      launcher: status.preferredLauncher,
      ideArgv: ideRes,
      status: await inspectLauncherStatus(),
    };
  }

  if (!status.hostApp.found && process.platform !== 'linux') {
    return {
      ok: false,
      error: '未找到 Antigravity 主程序安装路径',
      status,
    };
  }

  let created = null;
  if (process.platform === 'darwin') {
    created = createMacOwnLauncher(status.hostApp);
  } else if (process.platform === 'linux') {
    created = installLinuxDesktopEntry(status.hostApp);
  } else if (process.platform === 'win32') {
    created = await createWindowsOwnShortcut(status.hostApp);
  }

  invalidateLauncherCache();
  return {
    ok: true,
    reused: false,
    message: created?.path ? `已生成兼容启动器：${created.path}` : '已完成启动入口配置',
    launcher: created,
    ideArgv: ideRes,
    status: await inspectLauncherStatus({ forceRefresh: true }),
  };
}

export async function uninstallOwnLauncher() {
  const removed = [];
  const failed = [];
  if (process.platform === 'darwin') {
    const wrapperPath = join(homedir(), 'Applications', OWN_MAC_WRAPPER_NAME);
    const plistPath = join(wrapperPath, 'Contents', 'Info.plist');
    if (existsSync(plistPath)) {
      const plist = readFileSync(plistPath, 'utf8');
      if (plist.includes(OWN_MAC_PLIST_MARKER)) {
        rmSync(wrapperPath, { recursive: true, force: true });
        removed.push(wrapperPath);
      }
    }
  } else if (process.platform === 'linux') {
    const dataHome = String(process.env.XDG_DATA_HOME || '').trim() || join(homedir(), '.local', 'share');
    const desktopFile = join(dataHome, 'applications', 'antigravity-glass-theme.desktop');
    if (existsSync(desktopFile) && readFileSync(desktopFile, 'utf8').includes('# glass-wallpaper-theme')) {
      rmSync(desktopFile, { force: true });
      removed.push(desktopFile);
    }
  } else if (process.platform === 'win32') {
    const winRes = await uninstallWindowsOwnShortcuts();
    removed.push(...winRes.removed);
    failed.push(...winRes.failed);
  }
  invalidateLauncherCache();
  return {
    ok: failed.length === 0,
    removed,
    ...(failed.length ? { failed } : {}),
    status: await inspectLauncherStatus({ forceRefresh: true }),
  };
}

export async function relaunchWithDebug({ useExistingLauncher = true } = {}) {
  const status = await inspectLauncherStatus({ forceRefresh: true });
  if (!status.canRelaunch) {
    return { ok: false, error: '未找到 Antigravity 主程序或可用启动器' };
  }

  const cleanEnv = buildSanitizedRelaunchEnv(process.env);

  if (process.platform === 'darwin') {
    const reuse = useExistingLauncher && status.preferredLauncher ? status.preferredLauncher : null;
    const launchCmd = reuse
      ? `/usr/bin/open -a ${shellQuote(reuse.path)}`
      : `/usr/bin/open -a ${shellQuote(status.hostApp.appBundlePath)} --args ${REMOTE_DEBUG_FLAG}`;

    const helperScript = [
      '#!/bin/sh',
      'sleep 0.5',
      `/usr/bin/osascript -e 'tell application "Antigravity" to quit' >/dev/null 2>&1 || true`,
      'i=0',
      'while [ $i -lt 24 ]; do',
      '  pgrep -x Antigravity >/dev/null 2>&1 || break',
      '  sleep 0.25',
      '  i=$((i + 1))',
      'done',
      launchCmd,
      'rm -f "$0"',
      '',
    ].join('\n');

    const tmpScript = join(tmpdir(), `agy-gwt-relaunch-${process.pid}-${Date.now()}.sh`);
    writeFileSync(tmpScript, helperScript, 'utf8');
    chmodSync(tmpScript, 0o700);
    const child = spawn('/bin/sh', [tmpScript], {
      detached: true,
      stdio: 'ignore',
      env: cleanEnv,
    });
    child.unref();

    return {
      ok: true,
      relaunchMode: reuse ? `reuse:${reuse.provider}` : 'direct-app',
      launcherName: reuse ? reuse.name : basename(status.hostApp.appBundlePath),
    };
  }

  if (process.platform === 'win32') {
    const candidateReuse = useExistingLauncher && status.preferredLauncher ? status.preferredLauncher : null;
    const reuseValid = Boolean(
      candidateReuse &&
        existsSync(candidateReuse.path) &&
        candidateReuse.targetPath &&
        existsSync(candidateReuse.targetPath) &&
        (!status.hostApp.found || isSameFilePath(candidateReuse.targetPath, status.hostApp.executablePath, 'win32'))
    );
    const reuse = reuseValid ? candidateReuse : null;
    const exe = (reuse && reuse.targetPath) || status.hostApp.executablePath;
    if (!exe || !existsSync(exe)) return { ok: false, error: '未找到有效的 Antigravity 可执行文件' };

    const ps = `
$ErrorActionPreference = 'Stop'
Start-Sleep -Milliseconds 500
$targetExe = $env:GWT_MATCH_EXE.ToLowerInvariant()
$sessionId = (Get-Process -Id $PID).SessionId
function Get-TargetProcs {
  $cim = Get-CimInstance Win32_Process -ErrorAction Stop | Where-Object {
    $_.ExecutablePath -and $_.ExecutablePath.ToLowerInvariant() -eq $targetExe -and $_.SessionId -eq $sessionId
  }
  $list = @()
  foreach ($item in $cim) {
    $p = Get-Process -Id $item.ProcessId -ErrorAction SilentlyContinue
    if ($p) { $list += $p }
  }
  return $list
}
try {
  $procs = Get-TargetProcs
} catch {
  exit 1
}
foreach ($p in $procs) {
  if ($p.MainWindowHandle -ne 0) {
    try { [void]$p.CloseMainWindow() } catch {}
  }
}
$exited = $false
for ($i = 0; $i -lt 32; $i++) {
  try {
    if (-not (Get-TargetProcs)) {
      $exited = $true
      break
    }
  } catch {
    exit 1
  }
  Start-Sleep -Milliseconds 250
}
if (-not $exited) {
  exit 1
}
if ($env:GWT_RELAUNCH_LNK -and (Test-Path -LiteralPath $env:GWT_RELAUNCH_LNK)) {
  Start-Process -FilePath $env:GWT_RELAUNCH_LNK
} else {
  Start-Process -FilePath $env:GWT_RELAUNCH_EXE -ArgumentList $env:GWT_RELAUNCH_ARGS
}
`;
    await spawnDetachedPowerShell(ps, {
      env: {
        ...cleanEnv,
        GWT_MATCH_EXE: exe,
        GWT_RELAUNCH_LNK: reuse ? reuse.path : '',
        GWT_RELAUNCH_EXE: exe,
        GWT_RELAUNCH_ARGS: REMOTE_DEBUG_FLAG,
      },
    });
    return {
      ok: true,
      relaunchMode: reuse ? `reuse:${reuse.provider}` : 'windows-direct',
      launcherName: reuse ? reuse.name : basename(exe),
    };
  }

  const exe = status.hostApp.executablePath;
  if (!exe) return { ok: false, error: '未找到 Antigravity 可执行文件' };
  const helperScript = [
    '#!/bin/sh',
    'sleep 0.6',
    'pkill -TERM -x antigravity >/dev/null 2>&1 || true',
    'sleep 1.2',
    `${shellQuote(exe)} ${REMOTE_DEBUG_FLAG} >/dev/null 2>&1 &`,
    'rm -f "$0"',
    '',
  ].join('\n');
  const tmpScript = join(tmpdir(), `agy-gwt-relaunch-${process.pid}-${Date.now()}.sh`);
  writeFileSync(tmpScript, helperScript, 'utf8');
  chmodSync(tmpScript, 0o700);
  const child = spawn('/bin/sh', [tmpScript], {
    detached: true,
    stdio: 'ignore',
    env: cleanEnv,
  });
  child.unref();
  return { ok: true, relaunchMode: 'linux-direct', launcherName: basename(exe) };
}
