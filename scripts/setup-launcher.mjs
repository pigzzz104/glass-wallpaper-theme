#!/usr/bin/env node
import {
  inspectLauncherStatus,
  installCompatibleLauncher,
  relaunchWithDebug,
  uninstallOwnLauncher,
} from '../src/launcher.mjs';

function printHelp() {
  console.log(`用法: node scripts/setup-launcher.mjs <command> [--force]

命令:
  status       检查当前 CDP 调试状态与已安装的兼容启动器
  install      安装兼容启动器（已检测到其他插件启动器时默认直接复用；加 --force 强制额外生成）
  relaunch     退出并携带 --remote-debugging-port=0 重启 Antigravity（优先复用已有兼容启动器）
  uninstall    仅移除本插件自行生成的启动器，不影响其他插件启动器`);
}

async function main() {
  const argv = process.argv.slice(2);
  const forceOwn = argv.includes('--force');
  const cmd = argv.find((a) => !a.startsWith('-')) || 'status';

  if (cmd === 'help' || argv.includes('--help') || argv.includes('-h')) {
    printHelp();
    return;
  }

  if (cmd === 'status') {
    const status = await inspectLauncherStatus();
    console.log(JSON.stringify(status, null, 2));
    return;
  }

  if (cmd === 'install') {
    const res = await installCompatibleLauncher({ forceOwn });
    console.log(JSON.stringify(res, null, 2));
    if (!res.ok) process.exit(1);
    return;
  }

  if (cmd === 'relaunch') {
    const res = await relaunchWithDebug({ useExistingLauncher: !forceOwn });
    console.log(JSON.stringify(res, null, 2));
    if (!res.ok) process.exit(1);
    return;
  }

  if (cmd === 'uninstall') {
    const res = await uninstallOwnLauncher();
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  console.error(`未知命令: ${cmd}`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
