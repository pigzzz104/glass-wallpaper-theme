# Glass Wallpaper Theme

基于 CDP 实时注入的 Antigravity 主题增强插件，架构与 `usage-monitor` 一致。

## 核心能力

- **壁纸扩展到侧边栏**：在 `.agy-inset-shell` 底层挂载全窗口壁纸层，侧边栏变为半透明磨砂层，壁纸跨侧边栏与对话区连续显示。
- **回复磨砂气泡**：为每一次助手回复 `[data-testid="agent-response"]` 添加与用户输入气泡 `[data-testid="user-message-bubble"]` 统一的半透明磨砂玻璃气泡，自动适配深浅主题色板。
- **壁纸自适应深浅双套配色**：自动从当前静态图片、动态 SVG 或视频首帧提取主色与 5 个候选色板，实时生成符合 WCAG AA 对比度要求的深色与浅色两套完整配色与语法高亮，写入 `themes/glass-adaptive-dark.json` 与 `themes/glass-adaptive-light.json` 并实时同步到界面。
- **自定义静态与动态壁纸**：支持跟随当前内置主题壁纸、内置动态或静态 SVG 预设、本地 PNG/JPG/WebP/SVG/AVIF 静态图片，以及 MP4/WebM/MOV 视频、GIF、动态 WebP 与动态 SVG 壁纸。
- **透明度与模糊实时调节**：壁纸透明度、背景压暗、侧边栏遮罩透明度、气泡透明度、气泡模糊半径与圆角均可实时调节。
- **自动生命周期与兼容式启动器**：通过 `mcp_config.json` 注册 0 工具 MCP Stdio 宿主进程，启用插件即自动注入，禁用插件或关闭应用时自动清理全部注入样式与节点；自动检测并复用 `Antigravity Pet.app`、`Antigravity (Monitor).app` 等已有带调试参数的启动器，无其他启动器时可通过侧边栏设置面板或 `scripts/setup-launcher.mjs` 一键生成启动器或重启开启调试。

## 使用方式

1. 首次在未开启调试端口的环境使用时，打开侧边栏的 Glass Wallpaper 面板点击「重启并开启调试」或「生成启动器」，或运行安装脚本：
   ```bash
   node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/setup-launcher.mjs install
   node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/setup-launcher.mjs relaunch
   ```
2. CDP 连通后，点击 Antigravity 顶栏右侧的壁纸图标按钮，打开悬浮磨砂设置面板实时调节。
3. 也可在终端或对话中通过 CLI 控制：

```bash
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs status
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs wallpaper custom ~/Pictures/bg.mp4
node ~/.gemini/config/plugins/glass-wallpaper-theme/scripts/cli.mjs bubble-opacity 0.55
```
