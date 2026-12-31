# 更新日志

本文件记录 Glass Wallpaper Theme 的版本演进与关键变更。`v1.0.0` 至 `v2.0.12` 阶段为本地原地开发，在 `v2.0.12` 建立首个 Git 基线并按真实开发记录归档；自 `v2.1.0` 起按提交与标签完整追踪。

## v2.4.4

### 侧边栏羽化边缘与内置浏览器磨砂边界修复
- 移除 `data-gwt-resizing="1"` 期间对 `.agy-gwt-sb-blur` 的 `mask-image: none` 覆写，动画期间仅暂停实时 `backdrop-filter` 并保留 8 段羽化渐变遮罩，避免 `72px` 羽化过渡区退化为带硬边的实心磨砂条压住主对话区。
- 当内置浏览器打开（`body[data-has-browser-hole="true"]`）时自动隐藏 `.agy-gwt-sb-right`，消除不透明内置浏览器左侧探出多余磨砂带的问题。

## v2.4.3

### 右侧边栏 GPU 抽屉滑入与平滑收起优化
- 仅在右侧边栏打开阶段将 `[data-testid="aux-pane-split"]` 右栏 `transition-duration` 置为 `1ms` 以避免流式输出与文件预览挂载期间触发 500ms 逐帧主区挤压及 TanStack Virtual 反复重排，并同步驱动抽屉内容与 `.agy-gwt-sb-right` 磨砂背景层执行 `380ms` 完整宽度（`100% → 0%`）GPU 合成层滑入动画（静态预模糊位图同步反向平移对齐底图，内置浏览器挖洞自动跳过 `transform`）。
- 关闭右侧边栏时保留 `420ms` 平滑宽度与 `visibility step-end` 收起过渡，使文件预览内容与磨砂背景层自然滑回右侧边缘，收起后回收 `.agy-gwt-sb-right` 宽度至 `384px`；分隔条拖拽调宽保持 1:1 零延迟跟随。
- 优化 `syncSidebarBackdropMetrics`：常规同步不再强制读取 `root.clientWidth` 并缓存 `lastRootW`，避免流式输出期间触发同步样式重算及无意义 `<html>` 内联样式变更。

## v2.4.2

### 侧边栏原生动画流畅度与局部磨砂降级修复
- 将分栏动画期间的 `data-gwt-resizing="1"` 标记从 `<html>` 下沉至 `[data-main-content-body="true"]` 与 `#agy-gwt-wallpaper-root` 局部节点，避免每次展开/收起侧边栏触发整页 53 KB CSS 全量重算。
- 改为在局部节点直接覆写 `--gwt-lg-bubble-backdrop` 与 `--gwt-lg-sidebar-backdrop` CSS 变量，修复 `v2.4.1` 中降级规则优先级低于助手气泡 `:has(...)` 规则导致主区气泡实时 `backdrop-filter` 未真正暂停的问题。
- 保持 Antigravity 原生 500ms 侧边栏展开/收起动画，监听左右分栏 `width` 的 `transitionend`（兜底 580ms）在动画彻底结束后再恢复磨砂，消除动画中段提前恢复引发的 GPU 重建掉帧；动态模式下动画期间同步暂停 `.agy-gwt-motion-glow` 与侧栏羽化 `mask-image`，静态模式保留预模糊位图。
- 优化右侧栏背景层 `.agy-gwt-sb-right` 宽度分配：打开首帧按抽屉子元素实际宽度一次性分配、收起后回收至 `384px`（不再长期锁死 `1280px`），并延后点击文件卡片时的侧栏定位按钮同步以避免首帧抢占布局。

## v2.4.1

### 长对话右侧文件预览流畅度优化
- 过滤右侧边栏 `MutationObserver` 回调中的编辑器与正文滚动子树变更，避免 Monaco、Markdown 与 Diff 渲染期间持续触发全栏快捷按钮扫描，并让健康巡检复用同一调度器。
- 为右侧标题栏解析增加 `WeakMap` 签名缓存，优先读取 `[data-uri]` 并在命中后提前终止 React Fiber 遍历。
- 在点击主对话文件链接、产物卡片及分栏宽度变化期间通过 `data-agy-gwt-resizing` 临时暂停主区气泡与侧栏实时 `backdrop-filter`，稳定后自动恢复；补齐离屏气泡、产物卡片与状态条观察范围，并为离屏主区消息配合动态 `contain-intrinsic-block-size` 启用 `content-visibility: auto`。
- 静态壁纸模式为左右侧栏生成低分辨率预模糊背景层并结合反向位移与羽化遮罩对齐底层壁纸，运行时关闭侧栏实时 `backdrop-filter` 与右栏 sticky 重复磨砂；同步补齐 HTTP 预设与自定义 SVG 壁纸的静态 WebP 光栅化。

## v2.4.0

### 产物卡片、文件链接右键菜单与侧栏目录定位
- 新增独立开关 `fileQuickActions`，与壁纸总开关解耦，可在顶栏悬浮面板、侧边设置面板与 CLI `file-actions on/off` 中单独启停。
- 支持在对话内产物卡片与行内文件链接上右键唤出快捷菜单，提供默认打开、在访达或文件资源管理器中显示与复制路径；仅作用于本地文件路径，不干扰网页链接与网页书签的原生右键菜单。
- 自动检测右侧边栏打开的文件与 `brain` 产物预览栏：对已有原生目录定位项的文件不重复注入，对缺失原生项的预览栏同时在标题栏与更多操作下拉菜单补齐对应入口与原生风格图标。
- 支持按文件扩展名独立绑定打开程序，在双端设置面板提供「系统默认 / 按格式指定」切换、规则增删改与快捷扩展名标签，并支持 CLI `file-open` 系列命令；命中规则时菜单动态显示对应程序名并附带「系统默认打开」，未命中格式自动回退系统默认。

### Windows 系统性兼容与稳定性加固
- 新增跨平台系统能力封装模块 `src/platform-helpers.mjs`，统一 Bridge 与 Sidecar 的原生文件与程序选择器；Windows 下 PowerShell 调用改用 UTF-16LE Base64 `-EncodedCommand` 并强制 UTF-8 输出，修复中文路径与用户名乱码；WinForms 选择器挂载置顶宿主窗体并保留 `.lnk` 快捷方式语义，异常与用户取消显式分离。
- 重构 Windows 文件打开与资源管理器定位：`.exe` 程序通过非阻塞独立参数启动，其他类型按 Win32 参数边界转义并拦截向批处理传递含 `%` 的路径；目录定位采用 `explorer.exe /select,"..."` 非阻塞启动，含逗号路径切换 `SHOpenFolderAndSelectItems` 并校验 HRESULT；所有分离式子进程均注册 `spawn` 与 `error` 监听防止宿主崩溃。
- 为配置、租约、主题与壁纸上传接入 Windows 文件锁重试原子写入，移除重命名失败时原地截断覆写降级，并为 `loadConfig` 增加读锁退避与严格读改写保护。
- 升级 `src/launcher.mjs` Windows 启动器链路：扩展 `Antigravity`、`Antigravity Desktop` 与 `Antigravity IDE` 路径及符号链接安装识别；默认生成带精确标记的独立受管 `Antigravity (Glass Theme).lnk` 而不改写用户原有快捷方式，创建后回读校验并支持精准卸载；重启改为按精确目标 EXE 路径与会话限定关闭范围，CIM 查询异常或正常退出超时均中止重启不强杀未保存窗口。
- 修复前端与后端对 `file:///c%3A/...` 编码盘符、UNC 路径、含 `#` 或 `%23` 文件名及 `:line:col` 后缀的处理；统一 Windows 下租约哈希、入口路径大小写比对、IPv4 CDP 地址、`cli.mjs stop` 优雅退出校验、侧栏面板滚动条与中文字体栈，以及顶栏按钮对 Windows 窗口控制区的避让。

## v2.2.8

### 思考与折叠滚动区右侧安全边距
- `page-bundle.mjs` 为 `[data-testid="agent-response"]` 内 `.bleed-contain.overflow-y-auto` 滚动容器补充 `16px` 右侧内边距，避让 Antigravity `12px` 悬浮滚动条轨道，消除思考过程与折叠工具列表滚动时滚动条遮挡行尾文字的问题。

## v2.2.7

### 长对话 GPU 合成层控制与全站边缘白边修复
- `page-bundle.mjs` 将 `[data-testid="agent-response"]`、`[data-testid="idle-status-text"]` 与 `[data-testid="agent-loading"]` 的磨砂背景直接应用在容器本身，移除 `::before` 负层级叠加引发的单气泡三倍 `Overlap` 合成层膨胀。
- 新增基于 `IntersectionObserver` 的离屏气泡磨砂按需释放机制，长对话中仅视口附近气泡持有 `backdrop-filter` 合成层，无论轮次数量增长多少均维持恒定层数与显存占用；右侧边栏内子智能体与支线提问气泡复用整栏 `.agy-gwt-sb-right` 磨砂底面，免除双重 `backdrop-filter` 叠加。
- 移除 `.agy-gwt-media-wrap` 静态默认态下的 `will-change: transform` 与空 `translate3d`，并将 `.agy-gwt-sb-tint` 合并至 `.agy-gwt-sb-blur` 单层羽化，大幅削减全屏 `Overlap` 冗余图层。
- 隐藏主对话、子智能体、支线提问、窄顶栏与模型列表在壁纸上呈实色白边的边缘渐变遮罩，并为未启用底部透明遮罩的滚动容器补齐 48px `mask-image` 渐隐，消除气泡在输入框圆角上方硬裁切露角。

## v2.2.6

### 单守护进程原子锁与零闪烁端口同步
- `daemon.mjs` 引入内核级 `O_CREAT | O_EXCL` 独占锁文件 `${leasePath}.lock`，在绑定桥接端口前完成单实例抢锁；每次同步与刷新租约前校验锁与租约归属，一旦检测到其余活跃守护进程立即静默退让，彻底根除 `sidecar-entry.mjs` 与 `mcp-entry.mjs` 并发拉起双守护进程引发的周期性互踢闪屏。
- `daemon-supervisor.mjs` 同步识别锁文件与租约文件，`mcp-entry.mjs` 增加 `600ms` 错峰启动，桌面端由 `sidecar-entry.mjs` 优先抢锁、IDE 环境由 `mcp-entry.mjs` 自动接管。
- `daemon.mjs` 检测到页面已注入同版本脚本且仅桥接端口变化时，改走 `applyState` 原地更新端口与令牌，不再调用 `dispose()` 清空重注，消除桥接重启时的画面闪烁。

### 切图、跟随主题与右侧边栏流畅度优化
- `color-palette.mjs`、`config-store.mjs`、`settings-actions.mjs`、`sidecar-entry.mjs` 与 `daemon.mjs` 将运行期原生主题文件 `themes/glass-adaptive-*.json` 改为内存暂存并在守护进程退出时统一落盘，启动与 CLI 保持即时同步，消除切换壁纸、预设或跟随主题后宿主文件监听热重载 74 个根样式变量引发的约 85–100ms 掉帧。
- `page-bundle.mjs` 为静态 SVG 光栅化改用离屏新建 `<img>` 解码后原子替换并匹配实际视口比例，彻底消除切回「跟随主题」时原地修改 `img.src` 导致的白帧闪烁与构图跳动；增加静态光栅化 Blob、SVG 变换结果、动效检测与原生色板缓存，以及 `sessionStorage` 同值写入去重。
- 右侧边栏背景层 `.agy-gwt-sb-right` 首次展开即按窗口比例一次到位且收起不回缩，避免展开关闭过程中反复触发全高磨砂层宽度重分配；巡检逻辑复用 `ResizeObserver` 测量结果，减少无意义强制回流；`html:has(#agy-gwt-wallpaper-root)` 收窄至 `.agy-inset-shell:has(> #agy-gwt-wallpaper-root)`。
- 侧栏设置面板 `ui/settings-panel.html` 在玻璃透明模式下关闭卡片重复 `backdrop-filter` 叠加，主题变量写入改用 `requestAnimationFrame` 合并与差分缓存，切换预设和壁纸来源时去除双重整页重建，并在窗口重新聚焦且状态未变时跳过重绘；主窗口 `applyState` 仅在结构变更时执行完整挂载同步，常规参数更新走轻量路径。

## v2.2.5

### 极速冷启、挂载自愈与路由同步
- 抽离共用进程托管模块 `src/daemon-supervisor.mjs`，`sidecar-entry.mjs` 在桌面端启动阶段即刻拉起 `daemon.mjs`，`mcp-entry.mjs` 通过共享租约自动静默候命并在无 Sidecar 的 IDE 环境中接管；`daemon.mjs` 启动前 12 秒采用 400ms 快速窗口探测，大幅缩短冷启注入耗时。
- `page-bundle.mjs` 仅在 `.agy-inset-shell` 直接包含 `#agy-gwt-wallpaper-root` 时启用底色兜底，未迁入前保持透明；`ensureWallpaperRoot` 直接迁移既有壁纸容器节点保留已解码画面；图片加载异常时自动清空失效缓存键并清理坏图节点。
- 启动后前 12 秒持续运行轻量 `MutationObserver` 与 `200ms` 挂载守护，并缓存已解码的壁纸容器与顶栏按钮引用；即使 React 首屏水合重建 `.agy-inset-shell` 卸载节点，也可在单帧内零重载复挂，同时常态巡检间隔收紧至 2 秒，消除冷启动 5 秒白屏。

### 预设高亮、工作中状态气泡与侧栏面板一致性
- 补全浅色悬浮面板 `.panel.light` 下 `.preset-btn.active`、`.btn.primary`、`.dropzone:hover`、`.wp-card.active`、`.cp-hex:focus` 与 `.cp-eye:hover` 选择器优先级，同步强化双端面板选中预设的主题色填充与内描边对比度；顶栏快捷图标改为透明无框样式，与原生顶栏图标一致。
- 将对话启动与轮次处理阶段位于 `[data-testid="agent-response"]` 之外的 `[data-testid="agent-loading"]` 与 `[data-testid="live-status-row"]` 纳入液态玻璃气泡，紧邻非空回复时无缝向下承接，空对话或空轮次启动时独立呈圆角磨砂气泡；统一外部状态条左右内边距为 `26px`，与回复正文及工作步骤文字左侧 `27px` 基准线严格对齐。
- `launcher.mjs` 调整 macOS 启动器复用优先级，轻量 CDP 启动器优先于桌面宠物启动器；侧栏面板 `ui/settings-panel.html` 以 `!important` 覆盖宿主 `/preload.js` 注入的 `body` 行内底色与零内边距，在侧栏玻璃模式下保持 `color-scheme: normal` 与透明底面透出壁纸，并将外边距迁至 `#app`、顶栏标题与卡片内容严格左右对齐，同步替换圆角拨动开关、展示实际 CDP 端口、支持预设极性预对齐与窗口聚焦状态同步。

## v2.2.4

### 全窗口 16:9 角色壁纸与动静态适配
- 内置 3K 16:9 全窗口动静态壁纸资源 `assets/wallpapers/gemini-neon.svg`、`assets/wallpapers/gemini-carbon.svg` 与 `assets/wallpapers/gemini-helium.svg`，顶部预留顶栏安全高度并将元素卡片按宽屏比例左移，无外部皮肤插件依赖即可直接选用。
- 含 `@keyframes` 或 SMIL 动画的静态冻结 SVG 统一纳入动态支持识别，切换至动态模式时自动剥离全局 `animation: none !important` 冻结规则，深浅外观在「跟随主题」与「内置预设」下均稳定提供动态效果开关。

### 预设切换稳定性、零闪烁与侧边栏磨砂
- `color-palette.mjs` 跳过内嵌 `<image>` 位图的复合 SVG 源码正则扫色；`config-store.mjs` 为全部 5 套内置预设提供经 48×48 像素校验的基准色板与极性，重复点击同一预设不覆盖色板，消除预设切换时的极性误报与配色跳变。
- 预设壁纸请求显式携带 `preset` 与版本号参数，Bridge 仅对自描述的 `preset` 或 `file` 请求启用长缓存，配置依赖请求返回 `private, no-cache`，彻底避免切换预设时的缓存串图。
- `renderWallpaper` 采用离屏解码双缓冲原子替换，并为每张 `<img>` 绑定 `dataset.gwtMediaKey` 与 `inFlightMediaKey` 竞态校验；悬浮设置面板持久化 `<style>` 与 `.panel` 外壳节点，消除切图空帧闪烁、面板磨砂重建闪烁与离屏期误取旧图色板的问题。
- 移除 `.agy-gwt-sb-backdrop` 的 `contain: strict` 与 `will-change: opacity`，解除 Chromium Backdrop Root 截断，使左右侧边栏 `.agy-gwt-sb-blur` 正常透出并实时响应磨砂模糊与玻璃增艳调节。

### 双槽位全参数独立存储
- `SLOT_KEYS` 扩展覆盖侧边栏延伸、侧边栏遮罩透明度与磨砂模糊、助手与用户磨砂气泡开关、气泡透明度、磨砂模糊、圆角、镜面高光强度与玻璃色泽增艳全部外观参数，旧配置升级自动继承原有顶层设置。
- 悬浮面板与侧栏面板将「外观槽位」置顶，支持浅色与深色外观完全独立调节所有壁纸与玻璃材质参数，或开启「深浅外观共用一套参数」同步管理；CLI 配合 `--light` / `--dark` 参数与守护进程初始注入载荷同步对齐。

## v2.2.0

### 深浅双槽位主架构与原生外观同步
- 配置模型升级为 `modes.light` 与 `modes.dark` 深浅双槽位架构，浅色与深色外观分别保存独立的壁纸来源、自定义路径、动态模式、构图缩放偏移、透明度、压暗强度、模糊半径与提取色板，并向后兼容自动迁移旧版单槽位 `config.json`。
- 深浅两套原生主题文件 `themes/glass-adaptive-dark.json` 与 `themes/glass-adaptive-light.json` 分别由对应外观槽位的壁纸色板独立生成，白天与夜晚互不干扰。
- 系统或 Antigravity 随日夜自动切换深浅外观时，插件同步切换到对应槽位的壁纸与配色，不再劫持宿主外观切换；在双端设置面板提供「深浅外观共用同一张壁纸」开关与「浅色外观 / 深色外观」槽位切换标签。
- 为 `aurora-nebula` 与 `cyber-grid` 两套内置预设补齐浅色静态与浅色动态 SVG 壁纸，浅色外观下自动加载明亮通透的浅色预设。
- 将运行时 CSS 极性覆写调整为冲突可读性兜底机制：仅当浅色槽位放入暗色壁纸或深色槽位放入高亮度浅色壁纸时临时介入保底文字对比度，并在设置面板给出明确提示。
- CLI 支持通过 `--light` / `--dark` 参数指定操作的槽位。

## v2.1.1

### 跨设备适配、明暗自适应与主题校准
- 壁纸取色与 SVG 静态分析增加整体感知亮度计算，将明暗极性 `tone` 持久化到 `extractedPalette`；开启自适应主题色后，页面与设置面板按壁纸明暗自动切换深浅全局配色，并补齐 `--muted`、`--secondary`、`--card-foreground`、`--popover`、`--popover-foreground`、`--sidebar-foreground`、`--shell-canvas`、`--glass-highlight`、`--gwt-wp-backing` 与 `color-scheme` 令牌，消除浅色宿主使用暗色壁纸时黑字叠暗底导致不可读的问题。
- 校准 `color-palette.mjs` 主色亮度搜索范围与无解回退策略，全 360° 色相包含亮黄 `#FFFF00` 在深浅两套主题下均通过 WCAG AA 对比度校验，同时将 `cardStrong` 纳入暗色文本对比度校验集合。
- 将默认 `themes/glass-adaptive-dark.json` 与 `themes/glass-adaptive-light.json` 纳入仓库追踪，新设备克隆启用插件即可在原生主题列表中直接识别 `Glass Adaptive`。

### 壁纸覆盖、动画检测与侧栏层稳定性
- 为 `.agy-sheet` 增加透明覆写并为 `[data-tiling-pane]` 清除宿主线性渐变背景，同时为内置预设 SVG 补充 `width="1920" height="1080"` 画幅属性，消除无原生壁纸主题设备在浅色模式下透出白底或白条的问题。
- 切换内置预设与导入自定义壁纸时自动重置全屏铺满构图参数 `cover / 1 / 0 / 0`，导入自定义壁纸时同步开启侧边栏延伸。
- `syncSidebarBackdropMetrics` 在 `#agy-gwt-wallpaper-root` 重建更换节点时重置宽度缓存，消除侧边栏磨砂层卡在隐藏偏移位置的问题。
- `config-store.mjs` 对 `.webp`、`.avif`、`.apng`、`.png`、`.gif` 增加二进制帧头动画检测，静态图片不再误显动态开关；自定义动态 `.svg` 上传时自动开启动态模式；`<video>` 补齐静音属性、就绪重试播放与不支持编码格式提示。

## v2.1.0

### 进程生命周期与桥接服务
- 租约文件增加 `supervised` 标记，MCP 托管守护进程启动时通过 `POST /api/internal/yield` 平滑接管非托管旧进程；存在活跃托管守护进程时以退出码 `75` 退出，由 `mcp-entry.mjs` 改为每 15 秒本地读租约文件检查，消除每 1.5 秒反复拉起 Node 进程的问题。
- 更正 `bridge-server.mjs` 端口回退回调中 `onListen` 变量名拼写错误，消除端口占用触发的未捕获异常。
- `daemon.mjs` 主入口判断改用 `pathToFileURL(resolve(process.argv[1])).href === import.meta.url`，兼容 Windows 路径及含空格、中文路径，并保持定时轮询句柄引用以防文件监听失效时静默退出。
- `bridge-server.mjs` 改为按 UTF-8 字节长度校验 Token，增加 HTTP 处理顶层异常兜底、文件流 `error` 与 `res.close` 销毁逻辑、以及后缀 `Range` 请求解析。
- 二进制壁纸上传改为流式写盘，替代整块内存缓冲区拼接；壁纸接口支持 `ETag` 与 `304` 条件缓存。
- CDP 注入前检测 Antigravity 宿主 DOM 特征，避免误注入内置浏览器打开的本地开发页面。
- `config-store.mjs` 将缺省 `motionMode` 归一化为 `'static'`；`color-palette.mjs` 为写回插件 `themes/` 目录增加只读容错与临时文件清理；`launcher.mjs` 为 Windows 快捷方式扫描增加 30 秒缓存。

### 侧栏面板与设置逻辑统一
- 抽离共用模块 `src/settings-actions.mjs`，统一 Bridge 与 Sidecar 两侧的配置保存、视频与动图自动开启动态、自适应主题同步与恢复默认逻辑。
- `sidecar-entry.mjs` 注入 `/preload.js`，补齐 `GET /api/wallpaper` 媒体路由与 `DELETE /api/user-wallpaper` 删除路由，超过 25MB 的视频缩略图返回轻量 SVG 占位。
- `ui/settings-panel.html` 接入 `window.sidecar.fetch` 与 `X-Sidecar-Token` 鉴权，侧栏模式使用 JSON Base64 上传，Bridge 模式沿用流式二进制上传，并为全部动态文本与文件名补齐 HTML 转义。

### GPU、内存优化与界面细节
- 壁纸模糊半径为 0 时输出 `filter: none`，消除 `blur(0px)` 空滤镜；左右侧栏模糊层初始宽度由 `720px` 收紧至 `384px`，保留 `translate3d` 位移动画。
- `renderWallpaper` 将缓存键判定前移到 `transformDataSvgUri` 之前，命中缓存时跳过 325KB 原生 SVG 解码；静态光栅化改为 `image/webp` 并在编码回调中释放 Canvas 缓冲。
- 清理滑块拖拽全局 `blur` 监听器累积，支持 React 替换 `[data-browser-hole="true"]` 节点后重绑 `ResizeObserver` 并在侧栏拖拽时同步刷新挖洞遮罩，路由 Hook 卸载时保护外部插件调用链，过滤无关 `body.class` 变更。
- 通过纯 CSS `:has()` 将同级 `<fieldset>` 内的 `[data-testid="idle-status-text"]` 运行状态条与上方助手回复气泡无缝拼接，正文尚未输出时由状态条独立展示圆角气泡，保留 `autoscroll-viewport` 原生滚动边缘渐隐。
- 同步更新 `plugin.json` 与 `page-bundle.mjs` 版本号至 `2.1.0`。

## v2.0.12

### 界面重构与高帧率动画
- `v2.0.12`：移除浏览器原生颜色输入框，在顶栏悬浮面板与侧栏面板提供就地展开的液态玻璃内置 HSV 取色器、色相滑条、`#HEX` 输入与 `EyeDropper` 屏幕取色。
- `v2.0.11`：关闭自适应主题色时自动收起色板区，默认高亮首位壁纸主色，自定义色块采用彩虹色环样式。
- `v2.0.10`：自定义壁纸改为一体化点击与拖放上传区配合 2 列缩略图卡片网格，按需显示动态效果开关并在导入视频或动图时自动开启，支持 `.webp`、`.apng`、`.avif`、`.m4v`、`.ogv`、`.mkv`。
- `v2.0.8`：重构侧边栏开关动画为单层固定宽度羽化层配合 GPU `translate3d` 位移与零回流 `ResizeObserver`，静态 SVG 一次性光栅化，提升选字浮层与提示条可读性，并将背景压暗层改为中性暗色 `#0a0e18`。

## v2.0.0 至 v2.0.7

### 全局纯 CSS 液态玻璃材质
- 全量迁移至 `color-mix(in oklab, ...)` 与纯 CSS 液态玻璃光学令牌，提供镜面高光强度与玻璃色泽增艳调节。
- 解除对话区 `.isolate` 截断，覆盖主对话区、侧边栏、弹窗、菜单、插件页、自动化页、设置弹窗、终端、编辑器以及内置浏览器 `clip-path` 挖洞避让。
- 将菜单与助手气泡的 `backdrop-filter` 下沉到 `::before` 伪元素，消除二级菜单穿字与进场变形闪动，并约束气泡内宽 Markdown 表格横向滚动。

## v1.0.0 至 v1.3.6

### 核心架构与自适应主题
- 建立 0 工具 MCP Stdio 宿主进程、后台 CDP 守护进程、本地回环 HTTP 桥接、Sidecar 侧栏设置页、顶栏悬浮 Shadow DOM 面板与 CLI 脚本。
- 支持兼容式 CDP 调试启动器自动探测与复用，并可在无兼容启动器时生成独立启动入口。
- 实现深浅双套自适应配色与 WCAG AA 对比度校验，切换壁纸时单次 48×48 画布取色并落盘固定；将运行时配置与自定义壁纸目录迁至 `~/.gemini/glass-wallpaper-theme-data/`。
- 统一全部透明度滑块为 0% 至 100% 透明度语义，补齐壁纸适配模式、缩放与位置偏移调节。
