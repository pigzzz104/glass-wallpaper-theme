---
name: glass-wallpaper-theme
description: 管理 Glass Wallpaper Theme 插件的 CDP 全窗口壁纸延伸、侧边栏磨砂透明度、静态与动态壁纸切换，以及助手每次回复的半透明磨砂气泡参数。用户要求更换壁纸、切换静态/动态壁纸、调节壁纸或气泡透明度、或打开主题设置面板时使用。
---

# Glass Wallpaper Theme 控制技能

本插件采用与 `usage-monitor` 相同的 CDP 注入与 0 工具 MCP 宿主守护架构，将全窗口壁纸无缝扩展到侧边栏，并为每次助手回复套用与用户输入气泡一致的半透明磨砂气泡。

## 常用命令

```bash
# 查看当前状态、CDP 窗口连接与壁纸参数
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs status

# 打开窗口内悬浮设置面板
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs panel

# 切换动态或静态壁纸模式
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs mode dynamic
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs mode static

# 设置壁纸来源：跟随当前主题 / 内置预设 / 本地静态或动态文件
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs wallpaper follow
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs wallpaper preset aurora-nebula
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs wallpaper custom /path/to/wallpaper.mp4

# 调节壁纸、侧边栏与回复气泡透明度
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs opacity 0.85
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs sidebar-opacity 0.22
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs bubble-opacity 0.56
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs bubble-blur 18

# 开关壁纸自动取色或切换提取色板与自定义主色
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs auto-color on
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs accent auto
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs accent "#818CF8"
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs sync-themes

# 独立开关产物卡片、文件链接右键菜单与侧栏目录定位按钮
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs file-actions on
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs file-actions off
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs file-open system
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs file-open set md "/Applications/Typora.app"
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs file-open set pdf "/Applications/Preview.app"
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs file-open remove md
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs file-open list

# Windows PowerShell 将 ~/.gemini 换为 "$env:USERPROFILE\.gemini"，程序路径可填 .exe，例如
# node "$env:USERPROFILE\.gemini\config\plugins\glass-wallpaper-theme\scripts\cli.mjs" file-open set md "C:\Program Files\Typora\Typora.exe"

# 启动器检查、安装与带调试参数重启，自动兼容已有桌宠与 usage-monitor 启动器
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/setup-launcher.mjs status
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/setup-launcher.mjs install
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/setup-launcher.mjs relaunch
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/setup-launcher.mjs uninstall
```

## 原生深浅双套配色

插件会在 `themes/glass-adaptive-dark.json` 与 `themes/glass-adaptive-light.json` 维护一对同名 `Glass Adaptive` 的深浅原生主题预设，并在切换壁纸时自动根据画面主色刷新。可在 [Glass Wallpaper Theme](customization://glass-wallpaper-theme) 的 **Themes** 中点击 **Apply**，或在 **Settings > Appearance > Preset** 选择 `Glass Adaptive`。

## 配置文件

持久化配置位于 `~/.gemini/glass-wallpaper-theme-data/config.json`，修改后守护进程会通过文件监听实时热推至所有已连接的 Antigravity 窗口。
