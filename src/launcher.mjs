import { execFile, spawn } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { discoverAntigravityTargets } from './cdp-targets.mjs';

export const REMOTE_DEBUG_FLAG = '--remote-debugging-port=0';
export const REMOTE_DEBUG_RE = /(?:^|\s)--remote-debugging-port(?:=|\s|$)/i;
export const OWN_MAC_WRAPPER_NAME = 'Antigravity (Glass Theme).app';
export const OWN_MAC_BUNDLE_ID = 'com.antigravity.glass-wallpaper-theme.launcher';
export const OWN_MAC_PLIST_MARKER = 'com.antigravity.glassWallpaperTheme.managedLauncher';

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

function execFileAsync(file, args, options = {}) {
  return new Promise((resolve) => {
    try {
      execFile(file, args, options, (err, stdout, stderr) => {
        resolve({
          ok: !err,
          stdout: String(stdout || '').trim(),
          stderr: String(stderr || '').trim(),
          error: err ? err.message : '',
        });
      });
    } catch (err) {
      resolve({ ok: false, stdout: '', stderr: '', error: err?.message || 'exec failed' });
    }
  });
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
    const localAppData = String(env?.LOCALAPPDATA || '').trim() || join(homeDir, 'AppData', 'Local');
    const programFiles = String(env?.ProgramFiles || '').trim() || 'C:\\Program Files';
    const candidates = [
      join(localAppData, 'Programs', 'Antigravity', 'Antigravity.exe'),
      join(localAppData, 'Antigravity', 'Antigravity.exe'),
      join(programFiles, 'Antigravity', 'Antigravity.exe'),
    ];
    for (const exe of candidates) {
      if (existsSync(exe)) {
        return { found: true, kind: 'desktop', appBundlePath: '', executablePath: exe };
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
let winShortcutCache = { ts: 0, items: [] };

export function invalidateLauncherCache() {
  winShortcutCache = { ts: 0, items: [] };
}

async function detectWindowsShortcutLaunchers({ force = false } = {}) {
  if (process.platform !== 'win32') return [];
  if (!force && winShortcutCache.ts > 0 && Date.now() - winShortcutCache.ts < WIN_SHORTCUT_CACHE_TTL_MS) {
    return winShortcutCache.items;
  }
  const ps = `
$ws = New-Object -ComObject WScript.Shell
$dirs = @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))
$out = @()
foreach ($d in $dirs) {
  if (-not $d -or -not (Test-Path $d)) { continue }
  Get-ChildItem -Path $d -Filter '*.lnk' -Recurse -ErrorAction SilentlyContinue | ForEach-Object {
    try {
      $sc = $ws.CreateShortcut($_.FullName)
      if ($sc.TargetPath -match 'Antigravity\\.exe$' -and $sc.Arguments -match '--remote-debugging-port') {
        $out += @{ name = $_.Name; path = $_.FullName; args = $sc.Arguments }
      }
    } catch {}
  }
}
$out | ConvertTo-Json -Compress
`;
  const res = await execFileAsync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-Command', ps],
    { timeout: 6000, windowsHide: true }
  );
  if (!res.ok || !res.stdout) return [];
  try {
    const parsed = JSON.parse(res.stdout);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    const items = arr
      .filter((item) => item && item.path)
      .map((item) => ({
        name: String(item.name || basename(item.path)),
        path: String(item.path),
        kind: 'external',
        provider: 'windows-shortcut',
        priority: 20,
      }));
    winShortcutCache = { ts: Date.now(), items };
    return items;
  } catch {
    return [];
  }
}

export async function inspectLauncherStatus(options = {}) {
  const platform = options.platform || process.platform;
  const homeDir = options.homeDir || homedir();
  const env = options.env || process.env;

  const [cdp, hostApp, winLaunchers] = await Promise.all([
    discoverAntigravityTargets(env),
    Promise.resolve(resolveHostApp({ platform, homeDir, env })),
    platform === 'win32'
      ? detectWindowsShortcutLaunchers({ force: Boolean(options.forceRefresh) })
      : Promise.resolve([]),
  ]);

  let detectedLaunchers = [];
  if (platform === 'darwin') {
    detectedLaunchers = detectMacLaunchers(homeDir);
  } else if (platform === 'linux') {
    detectedLaunchers = detectLinuxDesktopLaunchers(homeDir, env);
  } else if (platform === 'win32') {
    detectedLaunchers = winLaunchers;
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

async function patchWindowsShortcuts() {
  const ps = `
$ws = New-Object -ComObject WScript.Shell
$dirs = @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))
$updated = @()
foreach ($d in $dirs) {
  if (-not $d -or -not (Test-Path $d)) { continue }
  Get-ChildItem -Path $d -Filter '*.lnk' -Recurse -ErrorAction SilentlyContinue | ForEach-Object {
    try {
      $sc = $ws.CreateShortcut($_.FullName)
      if ($sc.TargetPath -match 'Antigravity\\.exe$' -and -not ($sc.Arguments -match '--remote-debugging-port')) {
        $sc.Arguments = (($sc.Arguments + ' --remote-debugging-port=0').Trim())
        $sc.Save()
        $updated += $_.FullName
      }
    } catch {}
  }
}
$updated | ConvertTo-Json -Compress
`;
  const res = await execFileAsync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-Command', ps],
    { timeout: 10000, windowsHide: true }
  );
  if (!res.ok) throw new Error(res.stderr || res.error || '更新快捷方式失败');
  let paths = [];
  try {
    const parsed = res.stdout ? JSON.parse(res.stdout) : [];
    paths = Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    paths = [];
  }
  return paths.filter(Boolean);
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
  const tmp = `${argvPath}.${process.pid}.tmp`;
  writeFileSync(tmp, next, 'utf8');
  renameSync(tmp, argvPath);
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
    const updatedPaths = await patchWindowsShortcuts();
    created = {
      name: 'Antigravity.lnk',
      path: updatedPaths[0] || '',
      updatedPaths,
      kind: 'own',
      provider: 'glass-wallpaper-theme',
    };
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
  }
  invalidateLauncherCache();
  return {
    ok: true,
    removed,
    status: await inspectLauncherStatus({ forceRefresh: true }),
  };
}

export async function relaunchWithDebug({ useExistingLauncher = true } = {}) {
  const status = await inspectLauncherStatus();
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
    const exe = status.hostApp.executablePath;
    if (!exe) return { ok: false, error: '未找到 Antigravity.exe' };
    const ps = [
      'Start-Sleep -Milliseconds 600;',
      'Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue | Stop-Process -ErrorAction SilentlyContinue;',
      'Start-Sleep -Milliseconds 1200;',
      `Start-Process -FilePath '${exe.replace(/'/g, "''")}' -ArgumentList '${REMOTE_DEBUG_FLAG}';`,
    ].join(' ');
    const child = spawn('powershell.exe', ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', ps], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
      env: cleanEnv,
    });
    child.unref();
    return { ok: true, relaunchMode: 'windows-direct', launcherName: basename(exe) };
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
