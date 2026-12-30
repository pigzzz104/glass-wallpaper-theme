# Glass Wallpaper Theme

基于 CDP 实时注入的 Antigravity 全窗口液态玻璃壁纸主题插件，支持 macOS、Windows 与 Linux，当前版本 `2.4.0`。

## 核心能力

- **深浅双槽位全参数自适应**：浅色外观与深色外观分别独立存储壁纸来源、动静态、构图、自适应色板、侧边栏遮罩与磨砂模糊、回复气泡透明度、模糊、圆角、镜面高光与玻璃增艳全部参数；宿主随日夜切换外观时同步无缝切换整套参数，也支持一键共用一套参数；若槽位与壁纸明暗冲突，自动启用可读性文字兜底并给出提示。
- **全窗口壁纸与侧边栏延伸**：在 `.agy-inset-shell` 底层挂载全窗口壁纸，左右侧栏以羽化磨砂层配合 `translate3d` 位移平滑过渡，内置浏览器通过 `clip-path` 自动挖洞避让。
- **纯 CSS 液态玻璃与磨砂回复气泡**：采用 `color-mix(in oklab, ...)` 与纯 CSS 镜面高光、玻璃色泽增艳令牌，不依赖 SVG 滤镜或 WebGL；为助手回复、用户输入与后台运行状态条提供统一的半透明磨砂气泡，并覆盖全站菜单、弹窗、终端与设置页。
- **双槽独立自适应配色**：分别从深浅槽位当前静态图、SVG 或视频首帧提取主色与候选色板，生成符合 WCAG AA 对比度的 `themes/glass-adaptive-dark.json` 与 `themes/glass-adaptive-light.json`；内置 HSV 二维取色器与 `EyeDropper` 屏幕取色。
- **丰富的壁纸来源与构图调节**：支持跟随 Antigravity 当前内置主题壁纸、内置深浅双版预设壁纸、本地图片与动图、以及本地视频壁纸；支持铺满、完整显示、拉伸三种适配模式，以及缩放、位置偏移、透明度、压暗、模糊与圆角实时调节。
- **双端设置面板与自动生命周期**：同时提供顶栏右上角悬浮面板与 Antigravity 侧边栏插件面板，共用配置与主题同步逻辑；通过 0 工具 MCP Stdio 宿主托管后台守护进程，启用插件自动注入，禁用插件或关闭主程序自动清理页面样式与节点。
- **兼容式 CDP 启动器**：自动检测并复用本机已有的带远程调试参数启动器，未检测到时支持一键生成独立受管启动器或重启开启调试；Windows 下支持生成独立受管 `.lnk` 快捷方式、按标记卸载与按目标路径限定范围的优雅重启。
- **文件快捷操作**：独立开关控制产物卡片与文件链接右键菜单，支持按文件扩展名分别绑定打开程序，未匹配格式自动回退系统默认；自动为缺少目录定位入口的侧边栏产物预览补齐访达或文件资源管理器按钮与菜单项。

## 安装方式

将本仓库克隆或放置到 Antigravity 插件目录：

macOS / Linux：
```bash
git clone https://github.com/pigzzz104/glass-wallpaper-theme.git ~/.gemini/config/plugins/glass-wallpaper-theme
```

Windows PowerShell：
```powershell
git clone https://github.com/pigzzz104/glass-wallpaper-theme.git "$env:USERPROFILE\.gemini\config\plugins\glass-wallpaper-theme"
```

在 Antigravity 的插件管理中启用 `Glass Wallpaper Theme` 即可。插件运行时数据与用户上传的自定义壁纸存放在 `~/.gemini/glass-wallpaper-theme-data/` 或 `%USERPROFILE%\.gemini\glass-wallpaper-theme-data\`，不会污染插件代码目录。

## 使用方式

1. 首次在未开启 CDP 调试端口的环境使用时，打开侧边栏的 Glass Wallpaper 面板点击「重启并开启调试」或「生成启动器」，也可以在终端执行：
   ```bash
   # macOS / Linux
   node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/setup-launcher.mjs install
   node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/setup-launcher.mjs relaunch

   # Windows PowerShell
   node "$env:USERPROFILE\.gemini\config\plugins\glass-wallpaper-theme\scripts\setup-launcher.mjs" install
   node "$env:USERPROFILE\.gemini\config\plugins\glass-wallpaper-theme\scripts\setup-launcher.mjs" relaunch
   ```
2. CDP 连通后，点击 Antigravity 顶栏右侧的壁纸图标打开悬浮设置面板，或通过右侧边栏插件面板实时调整参数。
3. 也可使用 CLI 脚本控制全部配置：
   ```bash
   node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs status
   node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs wallpaper custom ~/Pictures/bg.mp4
   node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs bubble-opacity 0.55
   node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs file-open set md "/Applications/Typora.app"
   ```

## 目录结构

- `src/mcp-entry.mjs`：0 工具 MCP Stdio 宿主与守护进程托管器。
- `src/daemon.mjs`：CDP 目标发现、租约接管与配置监听守护进程。
- `src/bridge-server.mjs`：本地回环 HTTP 桥接、条件缓存媒体服务、流式上传与系统文件操作接口。
- `src/sidecar-entry.mjs`：Antigravity 侧栏面板后端服务。
- `src/platform-helpers.mjs`：macOS、Windows、Linux 跨平台文件打开、原生选择器、UTF-8 PowerShell 调用与原子写入封装。
- `src/settings-actions.mjs`：Bridge 与 Sidecar 共用的配置校验、上传与主题同步动作。
- `src/page-bundle.mjs`：注入目标窗口的液态玻璃样式、壁纸渲染器、文件右键与侧栏快捷操作以及顶栏悬浮面板。
- `ui/settings-panel.html`：侧栏与独立访问共用的设置面板页面。
- `src/color-palette.mjs`、`src/config-store.mjs`、`src/launcher.mjs`：自适应取色、配置存储与跨平台启动器管理。

## 已知平台限制

- macOS 左侧边栏对话列表右键菜单由 Electron 原生 `NSMenu` 渲染，不存在网页 DOM，CSS 无法覆盖；对话行右侧更多按钮弹出的网页菜单已适配液态玻璃样式。
- 对话区保留 Antigravity 原生滚动上下边缘渐隐遮罩，滚动进入渐隐状态时浏览器合成层会限制底层壁纸穿透模糊。

## 版本历史

完整版本演进与变更记录见 [CHANGELOG.md](./CHANGELOG.md)。
