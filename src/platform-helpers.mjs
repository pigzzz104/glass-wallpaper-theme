import { execFile, spawn } from 'node:child_process';
import { existsSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, win32 as win32Path } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expandUserPath } from './paths.mjs';

const WIN_RETRYABLE_FS_CODES = new Set(['EPERM', 'EBUSY', 'EACCES']);

export function sleepSyncMs(ms) {
  const delay = Math.max(1, Number(ms) || 10);
  try {
    const sab = new SharedArrayBuffer(4);
    const view = new Int32Array(sab);
    Atomics.wait(view, 0, 0, delay);
  } catch {
    const end = Date.now() + delay;
    while (Date.now() < end) {
      // 同步短暂退避兜底
    }
  }
}

export function isWinRetryableFsError(err) {
  return process.platform === 'win32' && WIN_RETRYABLE_FS_CODES.has(err?.code);
}

export function spawnDetachedChecked(cmd, args, options = {}) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let child;
    try {
      child = spawn(cmd, args, {
        detached: true,
        stdio: 'ignore',
        ...options,
      });
    } catch (err) {
      reject(err);
      return;
    }
    const onError = (err) => {
      if (settled) return;
      settled = true;
      child.removeListener('spawn', onSpawn);
      reject(err);
    };
    const onSpawn = () => {
      if (settled) return;
      settled = true;
      child.removeListener('error', onError);
      child.on('error', () => {
        // 已启动后的异步错误仅兜底吸收，避免终止宿主进程
      });
      child.unref();
      resolve(child);
    };
    child.once('error', onError);
    child.once('spawn', onSpawn);
  });
}

export function quoteWin32Arg(arg) {
  const s = String(arg ?? '');
  if (!s) return '""';
  if (!/[\s"&|<>^()]/.test(s)) return s;
  return `"${s.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, '$1$1')}"`;
}

export function resolveWindowsPowerShell(env = process.env) {
  const sysRoot = String(env?.SystemRoot || env?.WINDIR || 'C:\\Windows').trim();
  const full = win32Path.join(sysRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  if (process.platform === 'win32' && existsSync(full)) return full;
  return 'powershell.exe';
}

export function encodePowerShellCommand(script) {
  const utf8Prefix =
    '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; $OutputEncoding = [System.Text.Encoding]::UTF8;\n';
  return Buffer.from(`${utf8Prefix}${String(script || '')}`, 'utf16le').toString('base64');
}

export function runWindowsPowerShell(
  script,
  { env = process.env, timeout = 15000, sta = false, windowStyleHidden = true } = {}
) {
  const exe = resolveWindowsPowerShell(env);
  const args = ['-NoProfile', '-NonInteractive'];
  if (sta) args.push('-STA');
  if (windowStyleHidden) args.push('-WindowStyle', 'Hidden');
  args.push('-EncodedCommand', encodePowerShellCommand(script));

  return new Promise((resolve) => {
    try {
      execFile(
        exe,
        args,
        {
          timeout,
          windowsHide: true,
          env,
          encoding: 'utf8',
          maxBuffer: 4 * 1024 * 1024,
        },
        (err, stdout, stderr) => {
          resolve({
            ok: !err,
            stdout: String(stdout || '').trim(),
            stderr: String(stderr || '').trim(),
            error: err ? err.message : '',
          });
        }
      );
    } catch (err) {
      resolve({ ok: false, stdout: '', stderr: '', error: err?.message || 'PowerShell exec failed' });
    }
  });
}

export async function spawnDetachedPowerShell(script, { env = process.env } = {}) {
  const exe = resolveWindowsPowerShell(env);
  const args = [
    '-NoProfile',
    '-NonInteractive',
    '-WindowStyle',
    'Hidden',
    '-EncodedCommand',
    encodePowerShellCommand(script),
  ];
  return spawnDetachedChecked(exe, args, {
    windowsHide: true,
    env,
  });
}

export function renameFileWithRetrySync(srcPath, destPath, { retries = 7, baseDelayMs = 25 } = {}) {
  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      renameSync(srcPath, destPath);
      return;
    } catch (err) {
      lastErr = err;
      if (!isWinRetryableFsError(err) || attempt === retries) {
        throw err;
      }
      sleepSyncMs(baseDelayMs * (attempt + 1));
    }
  }
  throw lastErr;
}

export async function renameFileWithRetryAsync(srcPath, destPath, { retries = 7, baseDelayMs = 35 } = {}) {
  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      renameSync(srcPath, destPath);
      return;
    } catch (err) {
      lastErr = err;
      if (!isWinRetryableFsError(err) || attempt === retries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, baseDelayMs * (attempt + 1)));
    }
  }
  throw lastErr;
}

export function atomicWriteFileSync(filePath, content, encoding = 'utf8') {
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`;
  try {
    writeFileSync(tmpPath, content, encoding);
    renameFileWithRetrySync(tmpPath, filePath);
  } catch (err) {
    try {
      if (existsSync(tmpPath)) unlinkSync(tmpPath);
    } catch {
      // 忽略临时文件清理失败
    }
    throw err;
  }
}

export function stripTrailingPathSeps(rawPath, platform = process.platform) {
  const s = String(rawPath || '').trim();
  if (!s) return '';
  if (platform === 'win32') {
    const win = s.replace(/\//g, '\\');
    if (/^[a-zA-Z]:\\+$/.test(win)) return `${win.slice(0, 2)}\\`;
    if (/^\\\\[^\\]+\\[^\\]+\\*$/.test(win)) return win.replace(/\\+$/, '');
    return win.replace(/\\+$/, '');
  }
  if (/^\/+$/.test(s)) return '/';
  return s.replace(/\/+$/, '');
}

export function resolveLocalActionPath(rawInput, { platform = process.platform, homeDir = homedir() } = {}) {
  const raw = String(rawInput || '').trim();
  if (!raw) return '';
  let candidate = '';

  if (/^file:\/\//i.test(raw)) {
    try {
      const parsed = new URL(raw);
      parsed.hash = '';
      parsed.search = '';
      if (platform === 'win32') {
        const host = parsed.hostname;
        let decodedPath = parsed.pathname;
        try {
          decodedPath = decodeURIComponent(decodedPath);
        } catch {
          // 保留原路径
        }
        if (host && host.toLowerCase() !== 'localhost') {
          candidate = `\\\\${host}${decodedPath.replace(/\//g, '\\')}`;
        } else {
          if (/^\/[a-zA-Z]:/.test(decodedPath)) decodedPath = decodedPath.slice(1);
          candidate = decodedPath.replace(/\//g, '\\');
        }
      } else {
        candidate = fileURLToPath(parsed);
      }
    } catch {
      const noQuery = raw.replace(/^file:\/\//i, '').split(/[?#]/)[0];
      let decoded = noQuery;
      try {
        decoded = decodeURIComponent(noQuery);
      } catch {
        decoded = noQuery;
      }
      if (/^localhost\//i.test(decoded)) {
        decoded = decoded.slice('localhost'.length);
      }
      if (platform === 'win32') {
        if (/^\/[a-zA-Z]:/.test(decoded)) {
          candidate = decoded.slice(1).replace(/\//g, '\\');
        } else if (decoded && !decoded.startsWith('/') && decoded.includes('/')) {
          candidate = `\\\\${decoded.replace(/\//g, '\\')}`;
        } else {
          candidate = decoded.replace(/\//g, '\\');
        }
      } else {
        candidate = decoded;
      }
    }
  } else if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw) && !/^[a-zA-Z]:[\\/]/.test(raw)) {
    return '';
  } else if (platform === 'win32' && /^\\\\[^\\]+\\[^\\]+/.test(raw)) {
    candidate = raw.replace(/\//g, '\\');
  } else if (platform === 'win32' && /^[a-zA-Z]:[\\/]/.test(raw)) {
    candidate = raw.replace(/\//g, '\\');
  } else {
    candidate = expandUserPath(raw, homeDir);
  }

  candidate = stripTrailingPathSeps(candidate, platform);
  const absCheck = platform === 'win32' ? win32Path.isAbsolute(candidate) : isAbsolute(candidate);
  if (!candidate || !absCheck) return '';

  if (platform === process.platform) {
    if (existsSync(candidate)) return candidate;
    const withoutLine = candidate.replace(/(?::\d+){1,2}$/, '');
    if (withoutLine !== candidate && existsSync(withoutLine)) return withoutLine;
  } else {
    return candidate.replace(/(?::\d+){1,2}$/, '');
  }
  return candidate;
}

export async function runSystemFileAction(action, targetPath, { openApp = '' } = {}) {
  const isReveal = action === 'reveal';
  const customApp = action === 'open' ? stripTrailingPathSeps(openApp) : '';

  if (process.platform === 'darwin') {
    const args = isReveal ? ['-R', targetPath] : customApp ? ['-a', customApp, targetPath] : [targetPath];
    await new Promise((resolve, reject) => {
      execFile('open', args, { timeout: 15000 }, (err) => {
        if (err) reject(new Error(err.message || '执行系统文件操作失败'));
        else resolve();
      });
    });
    return;
  }

  if (process.platform === 'win32') {
    const winTarget = stripTrailingPathSeps(targetPath, 'win32');
    if (isReveal) {
      if (!winTarget.includes(',')) {
        const safeArg = `/select,"${winTarget.replace(/"/g, '')}"`;
        await spawnDetachedChecked('explorer.exe', [safeArg], {
          windowsVerbatimArguments: true,
        });
        return;
      }
      const revealPs = `
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class AgyShellReveal {
  [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
  public static extern int SHParseDisplayName(string name, IntPtr pbc, out IntPtr ppidl, uint sfgaoIn, out uint psfgaoOut);
  [DllImport("shell32.dll")]
  public static extern int SHOpenFolderAndSelectItems(IntPtr pidlFolder, uint cidl, IntPtr[] apidl, uint dwFlags);
  [DllImport("ole32.dll")]
  public static extern void CoTaskMemFree(IntPtr pv);
  public static int Reveal(string path) {
    IntPtr pidl; uint attrs;
    int hr = SHParseDisplayName(path, IntPtr.Zero, out pidl, 0, out attrs);
    if (hr != 0 || pidl == IntPtr.Zero) return hr != 0 ? hr : unchecked((int)0x80004005);
    try { return SHOpenFolderAndSelectItems(pidl, 0, null, 0); }
    finally { CoTaskMemFree(pidl); }
  }
}
"@
$hr = [AgyShellReveal]::Reveal($env:GWT_TARGET)
if ($hr -ne 0) {
  throw ('SHOpenFolderAndSelectItems failed: 0x' + ($hr -band 0xFFFFFFFFL).ToString('X8'))
}
`;
      const res = await runWindowsPowerShell(revealPs, {
        env: { ...process.env, GWT_TARGET: winTarget },
        timeout: 15000,
        sta: true,
      });
      if (!res.ok) throw new Error(res.stderr || res.error || '打开文件资源管理器失败');
      return;
    }

    if (customApp) {
      if (/\.(?:cmd|bat)$/i.test(customApp) && winTarget.includes('%')) {
        throw new Error('批处理程序无法安全传递包含 % 的路径，请直接选择 .exe 程序');
      }
      if (/\.exe$/i.test(customApp) && existsSync(customApp)) {
        await spawnDetachedChecked(customApp, [winTarget], { windowsHide: false });
        return;
      }
      const ps = `
$ErrorActionPreference = 'Stop'
Start-Process -FilePath $env:GWT_APP -ArgumentList $env:GWT_TARGET_ARG
`;
      const res = await runWindowsPowerShell(ps, {
        env: {
          ...process.env,
          GWT_APP: customApp,
          GWT_TARGET_ARG: quoteWin32Arg(winTarget),
        },
        timeout: 15000,
      });
      if (!res.ok) throw new Error(res.stderr || res.error || '使用指定程序打开失败');
      return;
    }

    const ps = `
$ErrorActionPreference = 'Stop'
Start-Process -FilePath $env:GWT_TARGET
`;
    const res = await runWindowsPowerShell(ps, {
      env: { ...process.env, GWT_TARGET: winTarget },
      timeout: 15000,
    });
    if (!res.ok) throw new Error(res.stderr || res.error || '系统默认打开失败');
    return;
  }

  if (customApp) {
    await spawnDetachedChecked(customApp, [targetPath]);
    return;
  }

  let openTarget = targetPath;
  if (isReveal) {
    try {
      openTarget = statSync(targetPath).isDirectory() ? targetPath : dirname(targetPath);
    } catch {
      openTarget = dirname(targetPath);
    }
  }
  await new Promise((resolve, reject) => {
    execFile('xdg-open', [openTarget], { timeout: 15000 }, (err) => {
      if (err) reject(new Error(err.message || '执行系统文件操作失败'));
      else resolve();
    });
  });
}

function buildWinFormsOpenFileScript({ title, filter, initialDir = '', dereferenceLinks = true }) {
  const escapedTitle = String(title || '').replace(/'/g, "''");
  const escapedFilter = String(filter || 'All Files|*.*').replace(/'/g, "''");
  const escapedDir = String(initialDir || '').replace(/'/g, "''");
  return `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$owner = New-Object System.Windows.Forms.Form
$owner.TopMost = $true
$owner.ShowInTaskbar = $false
$owner.StartPosition = [System.Windows.Forms.FormStartPosition]::Manual
$owner.Location = New-Object System.Drawing.Point(-32000, -32000)
$owner.Size = New-Object System.Drawing.Size(1, 1)
$owner.Opacity = 0
$d = New-Object System.Windows.Forms.OpenFileDialog
$d.Title = '${escapedTitle}'
$d.Filter = '${escapedFilter}'
$d.DereferenceLinks = $${dereferenceLinks ? 'true' : 'false'}
$d.RestoreDirectory = $true
${escapedDir ? `if (Test-Path '${escapedDir}') { $d.InitialDirectory = '${escapedDir}' }` : ''}
try {
  $owner.Show()
  $owner.Activate()
  $result = $d.ShowDialog($owner)
  if ($result -eq [System.Windows.Forms.DialogResult]::OK) {
    Write-Output ('OK:' + $d.FileName)
  } else {
    Write-Output 'CANCELLED'
  }
} finally {
  $d.Dispose()
  $owner.Close()
  $owner.Dispose()
}
`;
}

function parseWinFormsPickerOutput(res, fallbackErr) {
  if (!res.ok) {
    throw new Error(res.stderr || res.error || fallbackErr);
  }
  const line = String(res.stdout || '').trim();
  if (line === 'CANCELLED') return '';
  if (line.startsWith('OK:')) return line.slice(3).trim();
  throw new Error(res.stderr || fallbackErr);
}

export async function pickLocalWallpaperFile() {
  if (process.platform === 'darwin') {
    const script = [
      'try',
      'set f to choose file with prompt "选择壁纸文件" of type {"public.image", "public.movie", "public.svg-image", "com.compuserve.gif", "org.webmproject.webp", "org.webmproject.webm", "public.avif"}',
      'POSIX path of f',
      'on error number -128',
      '"__CANCELLED__"',
      'end try',
    ].join('\n');
    return new Promise((resolve, reject) => {
      execFile('osascript', ['-e', script], { timeout: 120000 }, (err, stdout, stderr) => {
        if (err) {
          reject(new Error(String(stderr || err.message || '打开文件选择器失败').trim()));
          return;
        }
        const out = String(stdout || '').trim();
        resolve(out === '__CANCELLED__' ? '' : out);
      });
    });
  }

  if (process.platform === 'win32') {
    const ps = buildWinFormsOpenFileScript({
      title: '选择壁纸文件',
      filter:
        'Wallpaper Files|*.png;*.jpg;*.jpeg;*.webp;*.gif;*.apng;*.avif;*.svg;*.bmp;*.mp4;*.webm;*.mov;*.m4v;*.ogv;*.mkv|All Files|*.*',
      dereferenceLinks: true,
    });
    const res = await runWindowsPowerShell(ps, { timeout: 120000, sta: true });
    return parseWinFormsPickerOutput(res, '打开 Windows 文件选择器失败');
  }

  return '';
}

export async function pickLocalAppFile() {
  if (process.platform === 'darwin') {
    const script = [
      'try',
      'set f to choose file with prompt "选择打开程序" of type {"com.apple.application-bundle"} default location (POSIX file "/Applications")',
      'POSIX path of f',
      'on error number -128',
      '"__CANCELLED__"',
      'end try',
    ].join('\n');
    return new Promise((resolve, reject) => {
      execFile('osascript', ['-e', script], { timeout: 120000 }, (err, stdout, stderr) => {
        if (err) {
          reject(new Error(String(stderr || err.message || '打开程序选择器失败').trim()));
          return;
        }
        const out = String(stdout || '').trim();
        resolve(out === '__CANCELLED__' ? '' : stripTrailingPathSeps(out, 'darwin'));
      });
    });
  }

  if (process.platform === 'win32') {
    const defaultDir = String(process.env.ProgramFiles || '').trim() || join(homedir(), 'AppData', 'Local', 'Programs');
    const ps = buildWinFormsOpenFileScript({
      title: '选择打开程序',
      filter: 'Applications|*.exe;*.lnk;*.cmd;*.bat|All Files|*.*',
      initialDir: defaultDir,
      dereferenceLinks: false,
    });
    const res = await runWindowsPowerShell(ps, { timeout: 120000, sta: true });
    const picked = parseWinFormsPickerOutput(res, '打开 Windows 程序选择器失败');
    return picked ? stripTrailingPathSeps(picked, 'win32') : '';
  }

  return '';
}
