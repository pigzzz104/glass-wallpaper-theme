export const BUNDLE_VERSION = '2.4.4';

const THEME_CSS = `
/* Glass Wallpaper Theme 核心样式 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-inset-shell:has(> #agy-gwt-wallpaper-root) {
  isolation: isolate;
  background-color: var(--gwt-wp-backing, var(--background, #14161f)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-inset-shell:not(:has(> #agy-gwt-wallpaper-root)),
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] body[data-has-browser-hole="true"] .agy-inset-shell:has(> #agy-gwt-wallpaper-root) {
  background-color: transparent !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-inset-shell > :not(#agy-gwt-wallpaper-root) {
  z-index: 1;
}

#agy-gwt-wallpaper-root {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  user-select: none;
  background-color: var(--gwt-wp-backing, var(--background, #14161f));
  contain: strict;
}

#agy-gwt-wallpaper-root[data-gwt-fixed="1"] {
  position: fixed;
}

#agy-gwt-wallpaper-root .agy-gwt-media-wrap {
  position: absolute;
  inset: 0;
  opacity: var(--gwt-wp-opacity, 0.85);
  filter: var(--gwt-wp-filter, none);
  transform: var(--gwt-wp-transform, none);
  transform-origin: center center;
  contain: strict;
}

#agy-gwt-wallpaper-root .agy-gwt-media {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: var(--gwt-wp-fit, cover);
  object-position: center center;
}

#agy-gwt-wallpaper-root .agy-gwt-dim-veil {
  position: absolute;
  inset: 0;
  background-color: color-mix(in oklab, #0a0e18 var(--gwt-wp-dim-pct, 14%), transparent);
}

#agy-gwt-wallpaper-root .agy-gwt-sb-backdrop {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 384px;
  pointer-events: none;
  visibility: hidden;
  will-change: transform;
  contain: layout style;
  --gwt-sb-base: color-mix(in oklab, var(--sidebar, #181a23) var(--gwt-sidebar-tint-pct, 22%), transparent);
}

html:not([data-agy-gwt-active="1"]) #agy-gwt-wallpaper-root .agy-gwt-sb-backdrop,
html:not([data-agy-gwt-has-wallpaper="1"]) #agy-gwt-wallpaper-root .agy-gwt-sb-backdrop,
html:not([data-agy-gwt-sidebar="1"]) #agy-gwt-wallpaper-root .agy-gwt-sb-backdrop {
  display: none !important;
}

#agy-gwt-wallpaper-root .agy-gwt-sb-left {
  left: 0;
  transform: translate3d(-384px, 0, 0);
}

#agy-gwt-wallpaper-root .agy-gwt-sb-right {
  right: 0;
  transform: translate3d(384px, 0, 0);
}

#agy-gwt-wallpaper-root .agy-gwt-sb-blur {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-color: var(--gwt-sb-base);
  overflow: hidden;
}

#agy-gwt-wallpaper-root .agy-gwt-sb-preblur,
#agy-gwt-wallpaper-root .agy-gwt-sb-tint {
  display: none;
  position: absolute;
  top: 0;
  bottom: 0;
  pointer-events: none;
}

#agy-gwt-wallpaper-root[data-gwt-sb-preblur="1"] .agy-gwt-sb-blur {
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

#agy-gwt-wallpaper-root[data-gwt-sb-preblur="1"] .agy-gwt-sb-preblur {
  display: block;
  width: var(--gwt-root-w, 100vw);
  will-change: transform;
}

#agy-gwt-wallpaper-root[data-gwt-sb-preblur="1"] .agy-gwt-sb-left .agy-gwt-sb-preblur {
  left: 0;
}

#agy-gwt-wallpaper-root[data-gwt-sb-preblur="1"] .agy-gwt-sb-right .agy-gwt-sb-preblur {
  right: 0;
}

#agy-gwt-wallpaper-root .agy-gwt-sb-preblur-img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: fill;
}

#agy-gwt-wallpaper-root[data-gwt-sb-preblur="1"] .agy-gwt-sb-tint {
  display: block;
  inset: 0;
  background-color: var(--gwt-sb-base);
}

#agy-gwt-wallpaper-root .agy-gwt-sb-left .agy-gwt-sb-blur {
  backdrop-filter: var(--gwt-lg-sidebar-backdrop, var(--gwt-sidebar-backdrop, none));
  -webkit-backdrop-filter: var(--gwt-lg-sidebar-backdrop, var(--gwt-sidebar-backdrop, none));
  -webkit-mask-image: linear-gradient(
    to right,
    #000 0px,
    #000 calc(100% - 88px),
    rgba(0, 0, 0, 0.92) calc(100% - 72px),
    rgba(0, 0, 0, 0.72) calc(100% - 54px),
    rgba(0, 0, 0, 0.44) calc(100% - 36px),
    rgba(0, 0, 0, 0.2) calc(100% - 20px),
    rgba(0, 0, 0, 0.06) calc(100% - 8px),
    transparent 100%
  );
  mask-image: linear-gradient(
    to right,
    #000 0px,
    #000 calc(100% - 88px),
    rgba(0, 0, 0, 0.92) calc(100% - 72px),
    rgba(0, 0, 0, 0.72) calc(100% - 54px),
    rgba(0, 0, 0, 0.44) calc(100% - 36px),
    rgba(0, 0, 0, 0.2) calc(100% - 20px),
    rgba(0, 0, 0, 0.06) calc(100% - 8px),
    transparent 100%
  );
}

#agy-gwt-wallpaper-root .agy-gwt-sb-right .agy-gwt-sb-blur {
  backdrop-filter: var(--gwt-lg-sidebar-backdrop, var(--gwt-sidebar-backdrop, none));
  -webkit-backdrop-filter: var(--gwt-lg-sidebar-backdrop, var(--gwt-sidebar-backdrop, none));
  -webkit-mask-image: linear-gradient(
    to left,
    #000 0px,
    #000 calc(100% - 88px),
    rgba(0, 0, 0, 0.92) calc(100% - 72px),
    rgba(0, 0, 0, 0.72) calc(100% - 54px),
    rgba(0, 0, 0, 0.44) calc(100% - 36px),
    rgba(0, 0, 0, 0.2) calc(100% - 20px),
    rgba(0, 0, 0, 0.06) calc(100% - 8px),
    transparent 100%
  );
  mask-image: linear-gradient(
    to left,
    #000 0px,
    #000 calc(100% - 88px),
    rgba(0, 0, 0, 0.92) calc(100% - 72px),
    rgba(0, 0, 0, 0.72) calc(100% - 54px),
    rgba(0, 0, 0, 0.44) calc(100% - 36px),
    rgba(0, 0, 0, 0.2) calc(100% - 20px),
    rgba(0, 0, 0, 0.06) calc(100% - 8px),
    transparent 100%
  );
}

#agy-gwt-wallpaper-root .agy-gwt-motion-glow {
  position: absolute;
  inset: -12%;
  pointer-events: none;
  opacity: 0.55;
  background:
    radial-gradient(42% 38% at 76% 30%, color-mix(in oklab, var(--primary, #818cf8) 34%, transparent), transparent 72%),
    radial-gradient(46% 42% at 24% 74%, color-mix(in oklab, var(--link, #38bdf8) 28%, transparent), transparent 74%);
  will-change: transform;
  animation: agyGwtDrift 26s ease-in-out infinite alternate;
}

@keyframes agyGwtDrift {
  0% { transform: translate3d(-2%, -1.5%, 0) scale(1); }
  100% { transform: translate3d(2.5%, 2%, 0) scale(1.04); }
}

html[data-agy-gwt-hidden="1"] #agy-gwt-wallpaper-root .agy-gwt-motion-glow {
  animation-play-state: paused !important;
}

@media (prefers-reduced-motion: reduce) {
  #agy-gwt-wallpaper-root .agy-gwt-motion-glow { animation: none; }
}

/* 隐藏原生裁剪壁纸与强对比遮罩，仅在自定义壁纸节点已挂载时生效，避免外壳重建瞬间露白 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-inset-shell:has(> #agy-gwt-wallpaper-root) [data-plugin-theme-wallpaper],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-inset-shell:has(> #agy-gwt-wallpaper-root) [data-strong-contrast-veil] {
  display: none !important;
}

/* 隐藏主对话、子智能体、支线提问、顶栏与模型列表在壁纸上呈实色白边的边缘渐变遮罩 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="autoscroll-top-fade"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="model-selector-scroll-fade"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-main-content-body="true"] .pointer-events-none.absolute.bottom-0[style*="linear-gradient"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-side-panel-body="true"] .pointer-events-none.absolute.bottom-0[style*="linear-gradient"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-main-content-header="true"] .pointer-events-none.absolute[style*="linear-gradient"] {
  display: none !important;
}

/* 为主对话、子智能体与支线提问滚动区补齐底部透明渐隐 mask-image，消除气泡在输入框圆角上方硬裁切白角 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-main-content-body="true"] [data-testid="autoscroll-viewport"]:not([style*="mask-image"]),
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-side-panel-body="true"] [data-testid="autoscroll-viewport"]:not([style*="mask-image"]) {
  -webkit-mask-image: linear-gradient(black 0px, black calc(100% - 48px), transparent) !important;
  mask-image: linear-gradient(black 0px, black calc(100% - 48px), transparent) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-main-content-body="true"] [data-testid="autoscroll-viewport"][style*="mask-image"]:not([style*="calc(100%"]),
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-side-panel-body="true"] [data-testid="autoscroll-viewport"][style*="mask-image"]:not([style*="calc(100%"]) {
  -webkit-mask-image: linear-gradient(transparent, black 28px, black calc(100% - 48px), transparent) !important;
  mask-image: linear-gradient(transparent, black 28px, black calc(100% - 48px), transparent) !important;
}

/* 将全窗口壁纸无缝透出到主内容区与侧边栏，解除对话区内部 isolate 截断以确保气泡磨砂生效 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-shell,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-sheet,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-main-content-body="true"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="conversation-view"] {
  background-color: transparent !important;
  background-image: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-main-content-body="true"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="conversation-view"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-main-content-body="true"] .isolate {
  isolation: auto !important;
}

/* 打开内置浏览器时保持主窗口壁纸透出，由壁纸层自身 clip-path 精准避让网页挖洞区 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] body[data-has-browser-hole="true"] .browser-hole-opaque:not([data-has-browser-hole="true"]),
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] body[data-has-browser-hole="true"] .browser-hole-ancestor[data-has-browser-hole="true"] > :not([data-has-browser-hole="true"], [data-browser-hole]:not([data-browser-hole="false"]), .absolute, .fixed) {
  background-color: transparent !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] body[data-has-browser-hole="true"] .agy-sheet[data-sheet-inset] :is([data-main-content-body], [data-side-panel-body]) {
  box-shadow: none !important;
  clip-path: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] body[data-has-browser-hole="true"] .agy-inset-shell .agy-sheet[data-sheet-inset] [data-side-panel-strip]:not([data-has-browser-hole="true"]) {
  box-shadow: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] body[data-has-browser-hole="true"] .agy-inset-shell > [data-split-root] > [data-split-sash] {
  background-color: transparent !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-sheet[data-sheet-inset] [data-main-content-body="true"] {
  margin: 0 !important;
  border-radius: 0 !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-sheet[data-sheet-inset] [data-main-content-body="true"]::after {
  content: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] .agy-inset-shell > .absolute.right-0 > div {
  background-color: transparent !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"].bg-sidebar {
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border-right: none !important;
  box-shadow: none !important;
  contain: layout style;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [data-testid="sidebar-split"] > [data-split-sash],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [data-testid="aux-pane-split"] > [data-split-sash] {
  background: transparent !important;
  border: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] .agy-sidebar-raised {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-sidebar-tint-pct, 22%), transparent) !important;
  background-image: var(--gwt-lg-sheen-soft, none) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border: none !important;
  box-shadow: var(--gwt-lg-rim-soft, inset 0 1px 0 rgba(255, 255, 255, 0.45)), 0 0 0 1px var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.2))) !important;
  --tw-ring-color: transparent !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"]:not([data-agy-gwt-home="1"]) [role="navigation"] .agy-sidebar-raised:hover {
  background-color: color-mix(in oklab, var(--primary, #818cf8) 10%, transparent) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] .bg-sidebar,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] button[data-testid="project-header"] {
  background-color: transparent !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] [data-sidebar-section-drop-id="main-section-header"].bg-sidebar {
  position: relative !important;
  top: auto !important;
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] .agy-sidebar-row[data-selected="true"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] .agy-sidebar-row.bg-background,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] .bg-sidebar-secondary,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"][data-agy-gwt-home="1"] [role="navigation"] [data-testid="new-conversation-button"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="settings-sidebar"] .bg-sidebar-secondary {
  background-color: color-mix(in oklab, var(--primary, #818cf8) 16%, transparent) !important;
  background-image: var(--gwt-lg-sheen-soft, none) !important;
  border-color: transparent !important;
  box-shadow: var(--gwt-lg-rim-soft, none), 0 0 0 1px color-mix(in oklab, var(--primary, #818cf8) 32%, transparent) !important;
  --tw-ring-color: transparent !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] .agy-sidebar-row:hover:not([data-selected="true"]):not(.bg-background) {
  background-color: color-mix(in oklab, var(--primary, #818cf8) 10%, transparent) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] .agy-sidebar-row .agy-row-actions:not([data-flow-actions="true"])::before,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] .agy-sidebar-row .agy-row-shortcut-badge::before {
  display: none !important;
  background: transparent !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] .agy-sidebar-row:is(:hover, :focus-within):has(.agy-row-actions) .agy-row-status {
  opacity: 0 !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] .agy-sidebar-row:is(:hover, :focus-within):has(.agy-row-actions) > div.grow.min-w-0 {
  -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 62px), transparent calc(100% - 16px));
  mask-image: linear-gradient(to right, #000 calc(100% - 62px), transparent calc(100% - 16px));
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [role="navigation"] .agy-status-overflow {
  background: color-mix(in oklab, var(--glass, var(--sidebar, #181a23)) var(--gwt-sidebar-tint-pct, 22%), transparent) !important;
  box-shadow: 0 0 0 1px color-mix(in oklab, var(--gwt-lg-border, rgba(255, 255, 255, 0.2)) 65%, transparent) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [data-side-panel-strip],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [data-side-panel-body="true"] {
  margin: 0 !important;
  border-radius: 0 !important;
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border-left: none !important;
  box-shadow: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [data-side-panel-body="true"] {
  contain: style;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [data-side-panel-body="true"]::after {
  content: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [data-testid="sidecar-iframe"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [data-testid="sidecar-iframe-slot"] {
  background: transparent !important;
  background-color: transparent !important;
  color-scheme: normal !important;
}

/* 右侧辅栏内的审查、终端、浏览器工具栏、打开文件编辑器与支线提问统一透明与液态玻璃化 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-side-panel-body="true"] .bg-background,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-side-panel-body="true"] .bg-card,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-side-panel-body="true"] .bg-sidebar,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-side-panel-body="true"] > div > div.border-b.shrink-0 {
  background-color: transparent !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-side-panel-body="true"] .sticky.bg-background {
  background-color: color-mix(in oklab, var(--sidebar, #181a23) clamp(62%, calc(var(--gwt-sidebar-tint-pct, 22%) + 40%), 88%), transparent) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="browser-omnibox-pill"] {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-sidebar-tint-pct, 22%), transparent) !important;
  background-image: var(--gwt-lg-sheen-soft, none) !important;
  backdrop-filter: var(--gwt-lg-sticky-backdrop, blur(10px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-sticky-backdrop, blur(10px)) !important;
  border-color: var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.22))) !important;
  box-shadow: var(--gwt-lg-rim-soft, none) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .xterm,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .xterm-viewport,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .xterm-screen,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .xterm-scrollable-element,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="terminals-and-tasks-sidebar"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .monaco-editor,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .monaco-editor-background,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .monaco-editor .margin,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .bg-editorWidget-background {
  background-color: transparent !important;
}

/* 终端画布就绪后隐藏底层残留的加载转圈层，避免透明化后透出死循环转圈 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-side-panel-body="true"] .relative:has(.xterm) > .pointer-events-none.absolute.inset-0,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="bottom-terminal-panel"] .relative:has(.xterm) > .pointer-events-none.absolute.inset-0 {
  display: none !important;
}

/* 概览浮层面板统一纯 CSS 液态玻璃 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .animate-overview-panel,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="overview-panel-host-sibling"] {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-sidebar-tint-pct, 22%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-panel-backdrop, blur(16px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-panel-backdrop, blur(16px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-modal-shadow, 0 20px 56px rgba(0, 0, 0, 0.2)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .animate-overview-panel .bg-background,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .animate-overview-panel .bg-card,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="overview-panel-host-sibling"] .bg-background,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="overview-panel-host-sibling"] .bg-card {
  background-color: transparent !important;
}

/* 排队消息、实时停靠槽位与 Artifact 卡片同步纯 CSS 液态玻璃气泡 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="agent-input-box"] .hidden-if-empty > *,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-live-dock-slot > *,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-live-dock-slot [data-testid="live-docked"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .artifact-card {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-bubble-opacity-pct, 56%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-card-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.35)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="agent-input-box"] .hidden-if-empty .bg-background,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="agent-input-box"] .hidden-if-empty .bg-card,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-live-dock-slot .bg-background,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-live-dock-slot .bg-card {
  background-color: transparent !important;
}

/* 插件页与自动化页背景直透壁纸，卡片与控件统一采用纯 CSS 液态玻璃 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-subpage="1"] [data-agy-gwt-main-col="1"] {
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-main-content-body="true"] [data-testid="sidecars-view"].bg-background,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-main-content-body="true"] > div > div > div > .bg-background {
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border: none !important;
  border-radius: 0 !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-main-content-body="true"] .sticky.bg-background {
  position: static !important;
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border-bottom: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-subpage="1"] [data-main-content-body="true"] .agy-spotlight-card,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-subpage="1"] [data-main-content-body="true"] .agy-card,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-subpage="1"] [data-main-content-body="true"] [data-testid="remote-automation-chat-card"] {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-bubble-opacity-pct, 52%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.22))) !important;
  box-shadow: var(--gwt-lg-card-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.35)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-subpage="1"] [data-main-content-body="true"] .agy-field,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-subpage="1"] [data-main-content-body="true"] [data-testid="plugins-tabs"] {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-bubble-opacity-pct, 52%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.22))) !important;
  box-shadow: var(--gwt-lg-rim-soft, inset 0 1px 0 rgba(255, 255, 255, 0.35)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-main-content-body="true"] .agy-spotlight-card .dark\\:hidden {
  background: transparent !important;
}

/* 设置弹窗采用纯 CSS 液态玻璃并同步侧边栏透明度与磨砂模糊 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="modal-backdrop"] {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-mode="light"] [data-testid="modal-backdrop"] {
  background-color: color-mix(in oklab, var(--background, #f4f5f8) 6%, transparent) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-mode="dark"] [data-testid="modal-backdrop"] {
  background-color: rgba(0, 0, 0, 0.2) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .settings-modal-container {
  background-color: transparent !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-sidebar-backdrop, blur(6px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-sidebar-backdrop, blur(6px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-modal-shadow, 0 24px 64px rgba(0, 0, 0, 0.22)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .settings-modal-container .bg-background {
  background-color: transparent !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .settings-modal-container [data-testid="settings-sidebar"] {
  background-color: color-mix(in oklab, var(--sidebar, #181a23) var(--gwt-sidebar-tint-pct, 22%), transparent) !important;
  border-right: 1px solid color-mix(in oklab, var(--gwt-lg-border, var(--border, rgba(255, 255, 255, 0.2))) 58%, transparent) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .settings-modal-container [data-testid="settings-sidebar"] .bg-sidebar {
  background-color: transparent !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .settings-modal-container [data-testid="settings-main-scroller"] {
  background-color: color-mix(in oklab, var(--glass, var(--background, #181a24)) var(--gwt-sidebar-tint-pct, 22%), transparent) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .settings-modal-container .agy-card {
  background-color: color-mix(in oklab, var(--card, var(--glass, #202330)) calc(var(--gwt-sidebar-tint-pct, 22%) * 0.65), transparent) !important;
  background-image: var(--gwt-lg-sheen-soft, none) !important;
  border-color: color-mix(in oklab, var(--gwt-lg-border, var(--border, rgba(255, 255, 255, 0.2))) 75%, transparent) !important;
  box-shadow: var(--gwt-lg-rim-soft, none) !important;
}

/* 取消弹窗外层淡入动画残留的 Backdrop Root，使弹窗自身的 backdrop-filter 正常模糊后方内容 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .animate-modalFadeIn,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .animate-modalScaleIn {
  animation: none !important;
}

/* 全站通用弹窗、浮层菜单、命令搜索面板、提示气泡与终端面板统一纯 CSS 液态玻璃 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-dialog:not(.settings-modal-container),
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [role="dialog"].bg-background:not(.settings-modal-container),
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [role="dialog"].bg-card:not(.settings-modal-container) {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-sidebar-tint-pct, 22%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-panel-backdrop, blur(16px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-panel-backdrop, blur(16px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-modal-shadow, 0 20px 56px rgba(0, 0, 0, 0.2)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-dialog:not(.settings-modal-container) .bg-background {
  background-color: transparent !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-overlay,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [role="menu"] {
  position: relative;
  background-color: transparent !important;
  background-image: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  transition: none !important;
  animation: none !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-popover-shadow, 0 12px 36px rgba(0, 0, 0, 0.18)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-overlay.animate-slideIn[data-starting-style],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [role="menu"].animate-slideIn[data-starting-style] {
  opacity: 1 !important;
  transform: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-overlay::before,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [role="menu"]::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-sidebar-tint-pct, 22%), transparent);
  background-image: var(--gwt-lg-sheen, none);
  backdrop-filter: var(--gwt-lg-panel-backdrop, blur(16px));
  -webkit-backdrop-filter: var(--gwt-lg-panel-backdrop, blur(16px));
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .surface-glass:not(.agy-overlay):not([role="menu"]):not(.agy-selection-pill),
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [role="listbox"].bg-card,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [role="listbox"].bg-popover,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [role="listbox"].bg-background {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-sidebar-tint-pct, 22%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-panel-backdrop, blur(16px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-panel-backdrop, blur(16px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-popover-shadow, 0 12px 36px rgba(0, 0, 0, 0.18)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-selection-pill,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-fastpick,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .quick-input-widget,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [role="tooltip"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-toast {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) clamp(76%, calc(var(--gwt-bubble-opacity-pct, 56%) + 24%), 90%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: blur(20px) saturate(1.2) !important;
  -webkit-backdrop-filter: blur(20px) saturate(1.2) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-popover-shadow, 0 12px 36px rgba(0, 0, 0, 0.18)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-tip-card,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-takeover-card,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-callout,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-scroll-bottom,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-floating-composer-pill,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-floating-composer-expanded,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-testid="bottom-terminal-panel"] {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-sidebar-tint-pct, 22%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-sticky-backdrop, blur(12px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-sticky-backdrop, blur(12px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.22))) !important;
  box-shadow: var(--gwt-lg-card-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.35)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .agy-teammate-bubble {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-bubble-opacity-pct, 56%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.22))) !important;
  box-shadow: var(--gwt-lg-card-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.35)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-tiling-pane],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] [data-tiling-pane] > [data-pane-id] {
  background-color: transparent !important;
  background-image: none !important;
}

/* 助手每次回复的纯 CSS 液态玻璃气泡，直接作用于容器本身避免 z-index:-1 伪元素触发三倍合成层 */
html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"]:has(> :not(.sr-only):not(:empty)) {
  position: relative;
  contain: layout style;
  padding: 14px 18px !important;
  margin-top: 6px !important;
  margin-bottom: 12px !important;
  border-radius: var(--gwt-bubble-radius, 20px) !important;
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-bubble-opacity-pct, 56%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-card-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.35)) !important;
}

/* 当回复下方紧跟后台运行状态条时，无缝收平底边并向下承接为同一磨砂气泡 */
html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"]:has(> :not(.sr-only):not(:empty)):has(+ fieldset [data-testid="idle-status-text"]),
html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"]:has(> :not(.sr-only):not(:empty)):has(+ [data-testid="agent-loading"]) {
  margin-bottom: -2px !important;
  padding-bottom: 8px !important;
  border-bottom: none !important;
  border-bottom-left-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
  box-shadow: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"] + fieldset:has([data-testid="idle-status-text"]) [data-testid="cascade-system-message-toolbar"] {
  padding-left: 0 !important;
  padding-right: 0 !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"] + fieldset:has([data-testid="idle-status-text"]) [data-testid="cascade-system-message-toolbar"] > :not([data-testid="idle-status-text"]) {
  padding-left: 8px !important;
  padding-right: 8px !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"]:has(> :not(.sr-only):not(:empty)) + fieldset [data-testid="idle-status-text"] {
  position: relative;
  contain: layout style;
  display: flex !important;
  align-items: center;
  width: 100% !important;
  box-sizing: border-box;
  padding: 6px 26px 12px 26px !important;
  margin: 0 0 10px 0 !important;
  border-radius: 0 0 var(--gwt-bubble-radius, 20px) var(--gwt-bubble-radius, 20px) !important;
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-bubble-opacity-pct, 56%), transparent) !important;
  background-image: none !important;
  backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  border-top: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"]:not(:has(> :not(.sr-only):not(:empty))) + fieldset [data-testid="idle-status-text"] {
  position: relative;
  contain: layout style;
  display: flex !important;
  align-items: center;
  width: 100% !important;
  box-sizing: border-box;
  padding: 12px 26px !important;
  margin: 6px 0 10px 0 !important;
  border-radius: var(--gwt-bubble-radius, 20px) !important;
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-bubble-opacity-pct, 56%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-card-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.35)) !important;
}

/* 对话启动或轮次处理中的外部状态提示统一纳入液态玻璃气泡 */
html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-loading"]:not([data-testid="agent-response"] *) {
  position: relative;
  contain: layout style;
  display: flex !important;
  align-items: center;
  width: 100% !important;
  box-sizing: border-box;
  padding: 12px 26px !important;
  margin: 6px 0 10px 0 !important;
  border-radius: var(--gwt-bubble-radius, 20px) !important;
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-bubble-opacity-pct, 56%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-card-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.35)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"]:has(> :not(.sr-only):not(:empty)) + [data-testid="agent-loading"] {
  padding: 6px 26px 12px 26px !important;
  margin: 0 0 10px 0 !important;
  border-radius: 0 0 var(--gwt-bubble-radius, 20px) var(--gwt-bubble-radius, 20px) !important;
  background-image: none !important;
  border-top: none !important;
  box-shadow: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="live-status-row"]:not([data-testid="agent-response"] *) > .bg-muted {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-bubble-opacity-pct, 56%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-card-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.35)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"] > [data-testid="turn-cards-container"]:empty {
  padding-top: 0 !important;
  padding-bottom: 0 !important;
}

/* 为回复气泡内的思考区与工具步骤折叠滚动容器预留右侧滚动条安全区，避免悬浮滚动条遮挡行尾文字 */
html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"] .bleed-contain.overflow-y-auto {
  padding-right: 16px !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"] .group\\/terminal-card.bg-background {
  background-color: color-mix(in oklab, var(--background, #1a1c25) 62%, transparent) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"] .md-table-host {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  margin-inline: 0 !important;
  left: auto !important;
  inset-inline-start: auto !important;
  transform: none !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"] .md-table-host .md-table-scroll {
  max-width: 100% !important;
  overflow-x: auto !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"] .md-table-host .agy-md-table {
  background-color: color-mix(in oklab, var(--card, var(--glass, #202330)) 24%, transparent) !important;
  border-color: color-mix(in oklab, var(--gwt-lg-border, var(--border, rgba(255, 255, 255, 0.24))) 80%, transparent) !important;
}

/* 同步用户输入气泡与底部输入框为同等纯 CSS 液态玻璃 */
html[data-agy-gwt-active="1"][data-agy-gwt-sync-user-bubble="1"] [data-testid="user-message-bubble"],
html[data-agy-gwt-active="1"][data-agy-gwt-sync-user-bubble="1"] .agy-user-bubble {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-bubble-opacity-pct, 56%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  border-radius: var(--gwt-bubble-radius, 20px) !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-card-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.35)) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-sync-user-bubble="1"] .agy-user-bubble-frame {
  background-color: transparent !important;
  border-radius: calc(var(--gwt-bubble-radius, 20px) + 1px) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-sync-user-bubble="1"] .surface-composer {
  background-color: transparent !important;
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24))) !important;
  box-shadow: var(--gwt-lg-card-shadow, none) !important;
}

html[data-agy-gwt-active="1"][data-agy-gwt-sync-user-bubble="1"] .surface-composer > .surface-composer-card {
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) var(--gwt-bubble-opacity-pct, 56%), transparent) !important;
  background-image: var(--gwt-lg-sheen, none) !important;
  backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
  -webkit-backdrop-filter: var(--gwt-lg-bubble-backdrop, blur(8px)) !important;
}

/* 离屏气泡与状态条释放 GPU backdrop-filter 合成层，并跳过离屏消息布局重排 */
html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-response"][data-gwt-offscreen="1"]:has(> :not(.sr-only):not(:empty)),
html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="idle-status-text"][data-gwt-offscreen="1"],
html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="agent-loading"][data-gwt-offscreen="1"],
html[data-agy-gwt-active="1"][data-agy-gwt-assistant-bubble="1"] [data-testid="live-status-row"] > .bg-muted[data-gwt-offscreen="1"],
html[data-agy-gwt-active="1"][data-agy-gwt-sync-user-bubble="1"] [data-testid="user-message-bubble"][data-gwt-offscreen="1"],
html[data-agy-gwt-active="1"][data-agy-gwt-sync-user-bubble="1"] .agy-user-bubble[data-gwt-offscreen="1"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"] .artifact-card[data-gwt-offscreen="1"] {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

html[data-agy-gwt-active="1"] [data-main-content-body="true"] [data-testid="agent-response"][data-gwt-offscreen="1"],
html[data-agy-gwt-active="1"] [data-main-content-body="true"] [data-testid="user-message-bubble"][data-gwt-offscreen="1"],
html[data-agy-gwt-active="1"] [data-main-content-body="true"] .agy-user-bubble[data-gwt-offscreen="1"] {
  content-visibility: auto;
}

/* 分栏展开或拖拽期间局部降级主区气泡与侧栏实时磨砂（通过 CSS 变量覆写避免 :has() 优先级失效及 <html> 全页样式重算） */
html[data-agy-gwt-active="1"] [data-main-content-body="true"][data-gwt-resizing="1"] {
  --gwt-lg-bubble-backdrop: none;
  --gwt-lg-sticky-backdrop: none;
}

#agy-gwt-wallpaper-root[data-gwt-resizing="1"] {
  --gwt-lg-sidebar-backdrop: none;
  --gwt-sidebar-backdrop: none;
}

#agy-gwt-wallpaper-root[data-gwt-resizing="1"] .agy-gwt-sb-blur {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

/* 内置浏览器为不透明原生视图，隐藏右侧栏磨砂层避免在浏览器左侧探出 72px 羽化区 */
body[data-has-browser-hole="true"] #agy-gwt-wallpaper-root .agy-gwt-sb-right {
  opacity: 0 !important;
  visibility: hidden !important;
}

#agy-gwt-wallpaper-root[data-gwt-resizing="1"] .agy-gwt-motion-glow {
  animation-play-state: paused !important;
}

/* 仅在右侧边栏打开阶段用 1ms 单次布局避开流式 + 文件挂载期逐帧 width 重排，并配合 380ms 完整宽度 GPU 抽屉滑入；关闭阶段保留平滑宽度与 visibility step-end 过渡让真实内容自然滑出 */
html[data-agy-gwt-active="1"] [data-testid="aux-pane-split"] > div:last-child:not([style*="width: 0px"]):not([style*="width:0px"]) {
  transition-duration: 1ms !important;
}

html[data-agy-gwt-active="1"] [data-testid="aux-pane-split"] > div:last-child[style*="width: 0px"],
html[data-agy-gwt-active="1"] [data-testid="aux-pane-split"] > div:last-child[style*="width:0px"] {
  transition-duration: 420ms !important;
}

@keyframes agyGwtAuxDrawerIn {
  0% {
    transform: translate3d(100%, 0, 0);
  }
  100% {
    transform: translate3d(0, 0, 0);
  }
}

html[data-agy-gwt-active="1"] body:not([data-has-browser-hole="true"]) [data-testid="aux-pane-split"] > div[data-gwt-aux-anim="1"] > div {
  animation: agyGwtAuxDrawerIn 380ms cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}

/* 右侧边栏已由 .agy-gwt-sb-right 提供整栏磨砂背景，内部子智能体与支线提问气泡免除双重 backdrop-filter 叠加 */
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"][data-agy-gwt-assistant-bubble="1"] [data-side-panel-body="true"] [data-testid="agent-response"]:has(> :not(.sr-only):not(:empty)),
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"][data-agy-gwt-assistant-bubble="1"] [data-side-panel-body="true"] [data-testid="agent-loading"]:not([data-testid="agent-response"] *),
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"][data-agy-gwt-assistant-bubble="1"] [data-side-panel-body="true"] [data-testid="agent-response"] + fieldset [data-testid="idle-status-text"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"][data-agy-gwt-assistant-bubble="1"] [data-side-panel-body="true"] [data-testid="live-status-row"]:not([data-testid="agent-response"] *) > .bg-muted,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"][data-agy-gwt-sync-user-bubble="1"] [data-side-panel-body="true"] [data-testid="user-message-bubble"],
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"][data-agy-gwt-sync-user-bubble="1"] [data-side-panel-body="true"] .agy-user-bubble,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"][data-agy-gwt-sync-user-bubble="1"] [data-side-panel-body="true"] .surface-composer > .surface-composer-card,
html[data-agy-gwt-active="1"][data-agy-gwt-has-wallpaper="1"][data-agy-gwt-sidebar="1"] [data-side-panel-body="true"] .artifact-card {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

/* 顶栏快捷设置按钮 */
#agy-gwt-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-right: 4px;
  border-radius: 8px;
  border: none;
  background: transparent;
  box-shadow: none;
  color: var(--foreground, #e2e8f0);
  opacity: 0.85;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  -webkit-app-region: no-drag;
  transition: background-color 140ms ease, opacity 140ms ease;
}

#agy-gwt-trigger:hover {
  opacity: 1;
  background-color: color-mix(in oklab, var(--foreground, #e2e8f0) 10%, transparent);
}

#agy-gwt-trigger[data-gwt-floating="1"] {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 99990;
  width: 34px;
  height: 34px;
  margin-right: 0;
  border-radius: 9999px;
  border: 1px solid var(--gwt-lg-border, rgba(255, 255, 255, 0.28));
  background-color: color-mix(in oklab, var(--glass, var(--card, #202330)) clamp(22%, var(--gwt-sidebar-tint-pct, 22%), 60%), transparent);
  background-image: var(--gwt-lg-sheen, none);
  box-shadow: var(--gwt-lg-rim-soft, inset 0 1px 0 rgba(255, 255, 255, 0.45)), 0 8px 24px rgba(0, 0, 0, 0.35);
  opacity: 1;
}

#agy-gwt-panel-host {
  position: fixed;
  top: 46px;
  left: 12px;
  z-index: 99999;
  pointer-events: auto;
  -webkit-app-region: no-drag;
}

/* 产物卡片与文件链接右键菜单 */
#agy-gwt-file-ctx-menu {
  position: fixed;
  z-index: 100002;
  min-width: 158px;
  padding: 4px;
  border-radius: 10px;
  background-color: color-mix(in oklab, var(--popover, var(--card, #1c1f2b)) 86%, transparent);
  background-image: var(--gwt-lg-sheen, none);
  backdrop-filter: blur(18px) saturate(1.3);
  -webkit-backdrop-filter: blur(18px) saturate(1.3);
  border: 1px solid var(--gwt-lg-border, var(--border, rgba(148, 163, 184, 0.24)));
  box-shadow: var(--gwt-lg-popover-shadow, 0 12px 32px rgba(0, 0, 0, 0.26));
  color: var(--popover-foreground, var(--foreground, #e8ecf4));
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, sans-serif;
  font-size: 12.5px;
  line-height: 1.35;
  user-select: none;
  -webkit-app-region: no-drag;
}

#agy-gwt-file-ctx-menu .agy-gwt-ctx-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 6px 10px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 110ms ease;
}

#agy-gwt-file-ctx-menu .agy-gwt-ctx-item:hover {
  background-color: color-mix(in oklab, var(--primary, #818cf8) 18%, transparent);
}

#agy-gwt-file-ctx-menu .agy-gwt-ctx-icon {
  width: 16px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

#agy-gwt-file-ctx-menu .agy-gwt-ctx-item svg {
  display: block;
  flex-shrink: 0;
  opacity: 0.88;
}

#agy-gwt-file-ctx-menu .agy-gwt-ctx-sep {
  height: 1px;
  margin: 4px 6px;
  background: color-mix(in oklab, var(--border, rgba(148, 163, 184, 0.24)) 80%, transparent);
}

/* 侧栏文件预览访达打开按钮 */
[data-agy-gwt-reveal-btn="1"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--secondary-foreground, var(--muted-foreground, currentColor));
  cursor: pointer;
  flex-shrink: 0;
  -webkit-app-region: no-drag;
  transition: background-color 130ms ease, color 130ms ease;
}

[data-agy-gwt-reveal-btn="1"]:hover {
  background-color: var(--secondary, rgba(148, 163, 184, 0.16));
  color: var(--foreground, inherit);
}

[data-agy-gwt-reveal-btn="1"] svg {
  pointer-events: none;
}

[data-agy-gwt-menu-item]:hover {
  background-color: var(--secondary, rgba(148, 163, 184, 0.16));
  color: var(--foreground, inherit);
}

#agy-gwt-file-toast {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 100003;
  max-width: 320px;
  padding: 8px 12px;
  border-radius: 10px;
  background-color: color-mix(in oklab, var(--popover, var(--card, #1c1f2b)) 90%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--gwt-lg-border, var(--border, rgba(148, 163, 184, 0.24)));
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.24);
  color: var(--popover-foreground, var(--foreground, #e8ecf4));
  font-size: 12px;
  line-height: 1.4;
  pointer-events: none;
}
`;

const PANEL_SHADOW_CSS = `
:host {
  all: initial;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, sans-serif;
  color: var(--foreground, #e8ecf4);
}
* { box-sizing: border-box; }
.panel {
  width: 348px;
  max-height: min(78vh, 660px);
  overflow-y: auto;
  border-radius: var(--gwt-bubble-radius, 18px);
  padding: 16px;
  background-color: color-mix(in oklab, var(--glass, var(--card, #181a24)) var(--gwt-sidebar-tint-pct, 22%), transparent);
  background-image: var(--gwt-lg-sheen, none);
  backdrop-filter: var(--gwt-lg-panel-backdrop, blur(16px));
  -webkit-backdrop-filter: var(--gwt-lg-panel-backdrop, blur(16px));
  border: 1px solid var(--gwt-lg-border, var(--glass-border, rgba(255, 255, 255, 0.24)));
  box-shadow: var(--gwt-lg-modal-shadow, 0 24px 60px rgba(0, 0, 0, 0.35));
  color: var(--foreground, #e8ecf4);
  font-size: 13px;
  line-height: 1.45;
}
.panel.light {
  box-shadow: var(--gwt-lg-modal-shadow, 0 20px 50px rgba(15, 23, 42, 0.16));
}
.panel::-webkit-scrollbar { width: 6px; }
.panel::-webkit-scrollbar-track { background: transparent; }
.panel::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.28); border-radius: 999px; }
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.title {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.01em;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.icon-btn {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}
.panel.light .icon-btn {
  border-color: rgba(15, 23, 42, 0.12);
  background: rgba(15, 23, 42, 0.05);
}
.section {
  padding: 11px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.09);
}
.panel.light .section {
  border-top-color: rgba(15, 23, 42, 0.09);
}
.section-title {
  font-size: 12px;
  font-weight: 600;
  opacity: 0.82;
  margin-bottom: 10px;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 9px;
}
.row:last-child { margin-bottom: 0; }
.seg {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 4px;
  padding: 3px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.07);
  margin-bottom: 10px;
}
.panel.light .seg {
  background: rgba(15, 23, 42, 0.07);
}
.seg button {
  border: none;
  background: transparent;
  color: inherit;
  padding: 6px 8px;
  border-radius: 7px;
  font-size: 12px;
  cursor: pointer;
  opacity: 0.76;
  transition: background-color 120ms ease, opacity 120ms ease;
}
.seg button.active {
  background: color-mix(in oklab, var(--primary, #818cf8) 32%, transparent);
  opacity: 1;
  font-weight: 600;
}
.preset-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  margin-bottom: 10px;
}
.preset-btn {
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
  color: inherit;
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
  transition: border-color 120ms ease, background-color 120ms ease, box-shadow 120ms ease;
}
.panel.light .preset-btn {
  border-color: rgba(15, 23, 42, 0.12);
  background: rgba(15, 23, 42, 0.04);
}
.preset-btn:hover:not(.active) {
  border-color: rgba(255, 255, 255, 0.24);
  background: rgba(255, 255, 255, 0.1);
}
.panel.light .preset-btn:hover:not(.active) {
  border-color: rgba(15, 23, 42, 0.22);
  background: rgba(15, 23, 42, 0.08);
}
.preset-btn.active,
.panel.light .preset-btn.active {
  border-color: var(--primary, #818cf8);
  background: color-mix(in oklab, var(--primary, #818cf8) 30%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--primary, #818cf8) 42%, transparent);
  font-weight: 600;
}
.btn-row {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
}
.btn {
  flex: 1;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
  color: inherit;
  border-radius: 9px;
  padding: 7px 10px;
  font-size: 12px;
  cursor: pointer;
}
.panel.light .btn {
  border-color: rgba(15, 23, 42, 0.14);
  background: rgba(15, 23, 42, 0.06);
}
.btn.primary,
.panel.light .btn.primary {
  background: color-mix(in oklab, var(--primary, #818cf8) 34%, transparent);
  border-color: color-mix(in oklab, var(--primary, #818cf8) 62%, transparent);
  font-weight: 600;
}
.dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 100%;
  box-sizing: border-box;
  padding: 14px 10px;
  border-radius: 10px;
  border: 1px dashed rgba(255, 255, 255, 0.24);
  background: rgba(255, 255, 255, 0.05);
  color: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;
}
.panel.light .dropzone {
  border-color: rgba(15, 23, 42, 0.22);
  background: rgba(15, 23, 42, 0.04);
}
.dropzone:hover,
.dropzone.dragover,
.panel.light .dropzone:hover,
.panel.light .dropzone.dragover {
  border-color: var(--primary, #818cf8);
  background: color-mix(in oklab, var(--primary, #818cf8) 16%, transparent);
}
.wp-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 8px;
}
.wp-card {
  position: relative;
  border-radius: 9px;
  overflow: hidden;
  aspect-ratio: 16 / 10;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(0, 0, 0, 0.24);
  cursor: pointer;
}
.panel.light .wp-card {
  border-color: rgba(15, 23, 42, 0.14);
  background: rgba(15, 23, 42, 0.08);
}
.wp-card.active,
.panel.light .wp-card.active {
  border-color: var(--primary, #818cf8);
  box-shadow: 0 0 0 1px color-mix(in oklab, var(--primary, #818cf8) 65%, transparent);
}
.wp-card img,
.wp-card video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  pointer-events: none;
}
.wp-card-badge {
  position: absolute;
  left: 5px;
  top: 5px;
  padding: 1px 5px;
  border-radius: 4px;
  font-size: 10px;
  line-height: 14px;
  background: rgba(0, 0, 0, 0.56);
  color: #f8fafc;
  pointer-events: none;
}
.wp-card-name {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 10px 6px 4px;
  font-size: 11px;
  color: #f8fafc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.68), transparent);
  pointer-events: none;
}
.wp-card-del {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.58);
  color: #ffffff;
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  opacity: 0;
  transition: opacity 120ms ease, background-color 120ms ease;
}
.wp-card:hover .wp-card-del,
.wp-card:focus-within .wp-card-del {
  opacity: 1;
}
.wp-card-del:hover {
  background: rgba(239, 68, 68, 0.88);
}
.slider-block {
  margin-bottom: 9px;
}
.slider-block:last-child { margin-bottom: 0; }
.slider-head {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  margin-bottom: 4px;
}
.slider-val {
  font-variant-numeric: tabular-nums;
  opacity: 0.82;
}
input[type="range"] {
  width: 100%;
  accent-color: var(--primary, #818cf8);
  cursor: pointer;
}
.switch {
  position: relative;
  width: 36px;
  height: 20px;
  flex-shrink: 0;
}
.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}
.switch span {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.35);
  transition: background-color 140ms ease;
  cursor: pointer;
}
.switch span::after {
  content: "";
  position: absolute;
  left: 2px;
  top: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 140ms ease;
}
.switch input:checked + span {
  background: var(--primary, #818cf8);
}
.switch input:checked + span::after {
  transform: translateX(16px);
}
.status-msg {
  font-size: 12px;
  color: #f87171;
  margin-top: 6px;
}
.conflict-tip {
  margin-top: 8px;
  padding: 7px 9px;
  border-radius: 8px;
  font-size: 11px;
  line-height: 1.45;
  color: #fbbf24;
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.28);
}
.panel.light .conflict-tip {
  color: #92400e;
  background: rgba(245, 158, 11, 0.14);
  border-color: rgba(180, 83, 9, 0.28);
}
.slot-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #34d399;
  margin-right: 5px;
  vertical-align: middle;
}
.footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.09);
  margin-top: 6px;
}
.swatch-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 8px;
}
.swatch-dot {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  border: 2px solid rgba(255, 255, 255, 0.25);
  cursor: pointer;
  padding: 0;
  transition: transform 120ms ease, border-color 120ms ease;
}
.swatch-dot:hover { transform: scale(1.12); }
.swatch-dot.active {
  border-color: #ffffff;
  box-shadow: 0 0 0 2px color-mix(in oklab, var(--primary, #818cf8) 80%, transparent);
}
.color-picker-wrap {
  position: relative;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: conic-gradient(#f43f5e, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #f43f5e);
  border: 2px solid rgba(255, 255, 255, 0.3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  box-sizing: border-box;
  transition: transform 120ms ease, border-color 120ms ease;
}
.color-picker-wrap:hover { transform: scale(1.12); }
.color-picker-wrap.active {
  border-color: #ffffff;
  box-shadow: 0 0 0 2px color-mix(in oklab, var(--primary, #818cf8) 80%, transparent);
}
.color-picker-wrap .color-picker-core {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.72);
  pointer-events: none;
}
.cp-popover {
  margin-top: 10px;
  padding: 10px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(15, 23, 42, 0.32);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
}
.panel.light .cp-popover {
  border-color: rgba(15, 23, 42, 0.12);
  background: rgba(255, 255, 255, 0.56);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7);
}
.cp-sv {
  position: relative;
  width: 100%;
  height: 126px;
  border-radius: 9px;
  overflow: hidden;
  cursor: crosshair;
  touch-action: none;
  background-image:
    linear-gradient(to top, #000000, transparent),
    linear-gradient(to right, #ffffff, transparent);
}
.cp-sv-thumb {
  position: absolute;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  border: 2px solid #ffffff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45), 0 2px 6px rgba(0, 0, 0, 0.35);
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.cp-hue {
  position: relative;
  width: 100%;
  height: 12px;
  margin-top: 10px;
  border-radius: 999px;
  cursor: pointer;
  touch-action: none;
  background: linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.16);
}
.cp-hue-thumb {
  position: absolute;
  top: 50%;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  border: 2px solid #ffffff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35), 0 2px 6px rgba(0, 0, 0, 0.3);
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.cp-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}
.cp-preview {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  flex-shrink: 0;
  border: 1.5px solid rgba(255, 255, 255, 0.38);
}
.panel.light .cp-preview {
  border-color: rgba(15, 23, 42, 0.18);
}
.cp-hex {
  flex: 1;
  min-width: 0;
  height: 26px;
  padding: 0 8px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(0, 0, 0, 0.2);
  color: inherit;
  font-family: ui-monospace, SFMono-Regular, Menlo, "Cascadia Mono", Consolas, monospace;
  font-size: 12px;
  text-transform: uppercase;
  outline: none;
  box-sizing: border-box;
}
.panel.light .cp-hex {
  border-color: rgba(15, 23, 42, 0.16);
  background: rgba(255, 255, 255, 0.72);
}
.cp-hex:focus,
.panel.light .cp-hex:focus {
  border-color: var(--primary, #818cf8);
}
.cp-eye {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.08);
  color: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
}
.panel.light .cp-eye {
  border-color: rgba(15, 23, 42, 0.16);
  background: rgba(15, 23, 42, 0.06);
}
.cp-eye:hover,
.panel.light .cp-eye:hover {
  border-color: var(--primary, #818cf8);
}
.app-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
}
.app-input {
  flex: 1;
  min-width: 0;
  height: 28px;
  padding: 0 8px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(0, 0, 0, 0.2);
  color: inherit;
  font-size: 12px;
  outline: none;
  box-sizing: border-box;
}
.panel.light .app-input {
  border-color: rgba(15, 23, 42, 0.16);
  background: rgba(255, 255, 255, 0.72);
}
.app-input:focus,
.panel.light .app-input:focus {
  border-color: var(--primary, #818cf8);
}
.ext-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}
.ext-chip {
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: inherit;
  border-radius: 6px;
  padding: 2px 7px;
  font-size: 11px;
  font-family: ui-monospace, SFMono-Regular, Menlo, "Cascadia Mono", Consolas, monospace;
  cursor: pointer;
}
.panel.light .ext-chip {
  border-color: rgba(15, 23, 42, 0.14);
  background: rgba(15, 23, 42, 0.05);
}
.ext-chip:hover,
.panel.light .ext-chip:hover {
  border-color: var(--primary, #818cf8);
}
.ext-chip.configured {
  border-color: color-mix(in oklab, var(--primary, #818cf8) 65%, transparent);
  background: color-mix(in oklab, var(--primary, #818cf8) 20%, transparent);
}
.rule-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 8px;
}
.rule-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 7px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
}
.panel.light .rule-item {
  border-color: rgba(15, 23, 42, 0.12);
  background: rgba(15, 23, 42, 0.04);
}
.rule-ext {
  font-family: ui-monospace, SFMono-Regular, Menlo, "Cascadia Mono", Consolas, monospace;
  font-size: 11px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 5px;
  background: color-mix(in oklab, var(--primary, #818cf8) 24%, transparent);
  flex-shrink: 0;
}
.rule-app {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rule-act {
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: transparent;
  color: inherit;
  border-radius: 6px;
  padding: 2px 6px;
  font-size: 11px;
  cursor: pointer;
  flex-shrink: 0;
}
.panel.light .rule-act {
  border-color: rgba(15, 23, 42, 0.16);
}
.rule-act:hover,
.panel.light .rule-act:hover {
  border-color: var(--primary, #818cf8);
}
.rule-del {
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  opacity: 0.72;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
}
.rule-del:hover {
  opacity: 1;
  background: rgba(239, 68, 68, 0.22);
  color: #f87171;
}
`;

export function buildInjectionExpression(initialPayload) {
  const payloadJson = JSON.stringify(initialPayload);
  const cssJson = JSON.stringify(THEME_CSS);
  const shadowCssJson = JSON.stringify(PANEL_SHADOW_CSS);

  return `(() => {
    const PAYLOAD = ${payloadJson};
    const THEME_CSS = ${cssJson};
    const PANEL_SHADOW_CSS = ${shadowCssJson};

    if (window.__agyGlassTheme && typeof window.__agyGlassTheme.dispose === 'function') {
      try { window.__agyGlassTheme.dispose(); } catch {}
    }

    const STYLE_ID = 'agy-gwt-style';
    const PALETTE_STYLE_ID = 'agy-gwt-palette-style';
    const WP_ROOT_ID = 'agy-gwt-wallpaper-root';
    const TRIGGER_ID = 'agy-gwt-trigger';
    const PANEL_HOST_ID = 'agy-gwt-panel-host';
    const FILE_CTX_MENU_ID = 'agy-gwt-file-ctx-menu';
    const FILE_TOAST_ID = 'agy-gwt-file-toast';
    const REVEAL_BTN_ATTR = 'data-agy-gwt-reveal-btn';

    const state = {
      version: PAYLOAD.bundleVersion,
      bridgePort: PAYLOAD.bridgePort,
      bridgeToken: PAYLOAD.bridgeToken,
      config: PAYLOAD.config,
      asset: PAYLOAD.asset,
      assets: PAYLOAD.assets || { dark: PAYLOAD.asset, light: PAYLOAD.asset },
      launcher: PAYLOAD.launcher || null,
      themes: PAYLOAD.themes || null,
      presets: PAYLOAD.presets || [],
      userWallpapers: PAYLOAD.userWallpapers || [],
      panelOpen: false,
      pickerOpen: false,
      editMode: '',
      isDragging: false,
      lastLocalCommitAt: 0,
      lastNativeSrc: '',
      cachedNativeByMode: { dark: '', light: '' },
      lastMediaKey: '',
      inFlightMediaKey: '',
      lastExtractedKeyByMode: {
        dark: PAYLOAD.config?.modes?.dark?.extractedPalette?.sourceKey || PAYLOAD.config?.extractedPalette?.sourceKey || '',
        light: PAYLOAD.config?.modes?.light?.extractedPalette?.sourceKey || '',
      },
      pendingForceExtract: false,
      errorMsg: '',
      disposed: false,
    };

    const SLOT_KEY_SET = new Set([
      'wallpaperMode',
      'presetId',
      'customWallpaperPath',
      'motionMode',
      'wallpaperOpacity',
      'wallpaperBlur',
      'wallpaperDim',
      'wallpaperFit',
      'wallpaperScale',
      'wallpaperOffsetX',
      'wallpaperOffsetY',
      'accentOverride',
      'extractedPalette',
      'extendSidebar',
      'sidebarOpacity',
      'sidebarBlur',
      'assistantBubbleEnabled',
      'syncUserBubble',
      'bubbleOpacity',
      'bubbleBlur',
      'bubbleRadius',
      'specularIntensity',
      'glassSaturation',
    ]);

    let observer = null;
    let patchDebounce = null;
    let panelShadow = null;
    let resizeRaf = 0;
    let origPushState = null;
    let origReplaceState = null;
    let cachedWallpaperRoot = null;
    let cachedTriggerBtn = null;
    const htmlVarCache = new Map();
    const nativeMotionCache = new Map();
    const transformedSvgCache = new Map();
    const nativePaletteCache = new Map();
    const rasterBlobCache = new Map();

    function makeNativeSrcKey(src) {
      return src.length + ':' + src.slice(-48);
    }

    function setBoundedCache(map, key, val, maxEntries, onEvict = null) {
      if (map.has(key)) map.delete(key);
      map.set(key, val);
      while (map.size > maxEntries) {
        const oldestKey = map.keys().next().value;
        const oldestVal = map.get(oldestKey);
        map.delete(oldestKey);
        if (typeof onEvict === 'function') onEvict(oldestVal, oldestKey);
      }
    }

    function setHtmlVar(prop, value) {
      const str = String(value);
      if (htmlVarCache.get(prop) === str) return;
      htmlVarCache.set(prop, str);
      document.documentElement.style.setProperty(prop, str);
    }

    function getHostColorMode() {
      return isLightHost() ? 'light' : 'dark';
    }

    function getSlotConfigLocal(mode) {
      const cfg = state.config || {};
      const key = mode === 'light' ? 'light' : 'dark';
      if (cfg.modes && typeof cfg.modes === 'object' && cfg.modes[key]) {
        return cfg.modes[key];
      }
      return cfg;
    }

    function getHostSlot() {
      return getSlotConfigLocal(getHostColorMode());
    }

    function getEditMode() {
      if (state.config?.shareWallpaperAcrossModes) return getHostColorMode();
      if (state.editMode === 'light' || state.editMode === 'dark') return state.editMode;
      return getHostColorMode();
    }

    function getAssetForMode(mode) {
      const key = mode === 'light' ? 'light' : 'dark';
      return (state.assets && state.assets[key]) || state.asset || {};
    }

    function applyLocalPatch(patch, targetMode) {
      if (!patch || typeof patch !== 'object') return;
      const cfg = state.config && typeof state.config === 'object' ? { ...state.config } : {};
      const modes = {
        dark: { ...(cfg.modes?.dark || {}) },
        light: { ...(cfg.modes?.light || {}) },
      };
      const mode = targetMode === 'light' ? 'light' : 'dark';
      const nextShared = Object.prototype.hasOwnProperty.call(patch, 'shareWallpaperAcrossModes')
        ? patch.shareWallpaperAcrossModes === true
        : cfg.shareWallpaperAcrossModes === true;
      const justShared = nextShared && !cfg.shareWallpaperAcrossModes;
      cfg.shareWallpaperAcrossModes = nextShared;

      for (const [k, v] of Object.entries(patch)) {
        if (k === 'targetMode' || k === 'modes' || k === 'clientWillExtract') continue;
        if (SLOT_KEY_SET.has(k)) {
          if (nextShared) {
            modes.dark[k] = v;
            modes.light[k] = v;
          } else {
            modes[mode][k] = v;
          }
          if (mode === 'dark' || nextShared) cfg[k] = v;
        } else {
          cfg[k] = v;
        }
      }
      if (justShared) {
        const srcSlot = { ...modes[mode] };
        modes.dark = { ...srcSlot };
        modes.light = { ...srcSlot };
      }
      cfg.modes = modes;
      state.config = cfg;
    }

    function readCachedNativeSrc(mode) {
      if (state.cachedNativeByMode[mode]) return state.cachedNativeByMode[mode];
      try {
        const stored = sessionStorage.getItem('agy_gwt_native_wp_' + mode) || '';
        if (stored) state.cachedNativeByMode[mode] = stored;
        return stored;
      } catch {
        return '';
      }
    }

    function writeCachedNativeSrc(mode, src) {
      if (!src || state.cachedNativeByMode[mode] === src) return;
      state.cachedNativeByMode[mode] = src;
      try {
        sessionStorage.setItem('agy_gwt_native_wp_' + mode, src);
      } catch {}
    }

    function syncRouteState() {
      const html = document.documentElement;
      const cfg = state.config || {};
      if (!cfg.enabled) {
        html.removeAttribute('data-agy-gwt-subpage');
        html.removeAttribute('data-agy-gwt-home');
        return;
      }
      const p = location.pathname || '/';
      const isChatOrHome = p === '/' || p.startsWith('/c/');
      const isSubpage =
        !isChatOrHome ||
        Boolean(document.querySelector('[data-testid="sidecars-view"]')) ||
        Boolean(document.querySelector('[data-testid="customizations-marketplace"]'));
      if (isSubpage) html.setAttribute('data-agy-gwt-subpage', '1');
      else html.removeAttribute('data-agy-gwt-subpage');

      const isHome = !isSubpage && (p === '/' || p === '');
      if (isHome) html.setAttribute('data-agy-gwt-home', '1');
      else html.removeAttribute('data-agy-gwt-home');

      const hdr = document.querySelector('[data-main-content-header="true"]');
      const col = hdr && hdr.parentElement;
      if (col && col.getAttribute('data-agy-gwt-main-col') !== '1') {
        document.querySelectorAll('[data-agy-gwt-main-col="1"]').forEach((el) => el.removeAttribute('data-agy-gwt-main-col'));
        col.setAttribute('data-agy-gwt-main-col', '1');
      }
    }

    function apiUrl(pathname, params = {}) {
      const u = new URL('http://127.0.0.1:' + state.bridgePort + pathname);
      u.searchParams.set('t', state.bridgeToken);
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '') u.searchParams.set(k, String(v));
      }
      return u.toString();
    }

    async function apiFetch(pathname, options = {}) {
      const headers = Object.assign({ 'X-Gwt-Token': state.bridgeToken }, options.headers || {});
      const resp = await fetch('http://127.0.0.1:' + state.bridgePort + pathname, {
        ...options,
        headers,
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || data.ok === false) {
        throw new Error(data.error || ('HTTP ' + resp.status));
      }
      return data;
    }

    function ensureStyleTag() {
      let style = document.getElementById(STYLE_ID);
      if (!style) {
        style = document.createElement('style');
        style.id = STYLE_ID;
        document.head.appendChild(style);
      }
      if (style.textContent !== THEME_CSS) {
        style.textContent = THEME_CSS;
      }
    }

    function transformDataSvgUri(dataUri, { freeze = false, fit = 'cover' } = {}) {
      if (typeof dataUri !== 'string' || !dataUri.startsWith('data:image/svg+xml')) return dataUri;
      const cacheKey = makeNativeSrcKey(dataUri) + ':' + (freeze ? 1 : 0) + ':' + fit;
      if (transformedSvgCache.has(cacheKey)) {
        return transformedSvgCache.get(cacheKey);
      }
      const mayHaveFreezeRule =
        !freeze &&
        (/animation(?::|%3A)(?:\s|%20)*none(?:\s|%20)*!important/i.test(dataUri) ||
          /data-gwt-freeze/i.test(dataUri) ||
          /;base64/i.test(dataUri.slice(0, 64)));
      if (!freeze && fit === 'cover' && !mayHaveFreezeRule) {
        setBoundedCache(transformedSvgCache, cacheKey, dataUri, 4);
        return dataUri;
      }
      try {
        const commaIdx = dataUri.indexOf(',');
        if (commaIdx < 0) return dataUri;
        const header = dataUri.slice(0, commaIdx);
        const body = dataUri.slice(commaIdx + 1);
        const isBase64 = /;base64/i.test(header);
        let svg = isBase64 ? atob(body) : decodeURIComponent(body);
        let modified = false;
        if (fit === 'contain') {
          svg = svg.replace(/preserveAspectRatio="([^"]*\\s)?slice"/gi, 'preserveAspectRatio="xMidYMid meet"');
          modified = true;
        } else if (fit === 'fill') {
          svg = svg.replace(/preserveAspectRatio="[^"]*"/gi, 'preserveAspectRatio="none"');
          modified = true;
        }
        if (freeze) {
          svg = svg.replace(/<(animate|animateTransform|animateMotion|animateColor|set)\\b[^>]*>[\\s\\S]*?<\\/\\1>/gi, '');
          svg = svg.replace(/<(animate|animateTransform|animateMotion|animateColor|set)\\b[^>]*\\/>/gi, '');
          const pauseRule = '<style data-gwt-freeze="1">*,*::before,*::after{animation:none !important;transition:none !important;}</style>';
          if (/<\\/svg>/i.test(svg)) {
            svg = svg.replace(/<\\/svg>/i, pauseRule + '</svg>');
          }
          modified = true;
        } else {
          const unfrozen = svg
            .replace(/<style\\s+data-gwt-freeze="1"[^>]*>[\\s\\S]*?<\\/style>/gi, '')
            .replace(/\\*\\s*,\\s*\\*::before\\s*,\\s*\\*::after\\s*\\{\\s*animation\\s*:\\s*none\\s*!important\\s*;(?:\\s*transition\\s*:\\s*none\\s*!important\\s*;)?\\s*\\}/gi, '');
          if (unfrozen !== svg) {
            svg = unfrozen;
            modified = true;
          }
        }
        const result = modified ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) : dataUri;
        setBoundedCache(transformedSvgCache, cacheKey, result, 4);
        return result;
      } catch {
        return dataUri;
      }
    }

    function findNativeWallpaperSrc() {
      const chatImg = document.querySelector('[data-plugin-theme-wallpaper="chat"] img');
      if (chatImg && chatImg.getAttribute('src')) return chatImg.getAttribute('src');
      const homeImg = document.querySelector('[data-plugin-theme-wallpaper="home"] img');
      if (homeImg && homeImg.getAttribute('src')) return homeImg.getAttribute('src');
      const anyImg = document.querySelector('[data-plugin-theme-wallpaper] img');
      return anyImg && anyImg.getAttribute('src') ? anyImg.getAttribute('src') : '';
    }

    function ensureWallpaperRoot() {
      const host = document.querySelector('.agy-inset-shell') || document.body;
      let root = document.getElementById(WP_ROOT_ID);
      if (!root && cachedWallpaperRoot && cachedWallpaperRoot.querySelector('.agy-gwt-media-wrap') && cachedWallpaperRoot.querySelector('.agy-gwt-sb-preblur')) {
        root = cachedWallpaperRoot;
      }
      if (root && (!root.querySelector('.agy-gwt-media-wrap') || !root.querySelector('.agy-gwt-sb-preblur'))) {
        root.remove();
        root = null;
        cachedWallpaperRoot = null;
        state.lastMediaKey = '';
        state.inFlightMediaKey = '';
      }
      if (!root) {
        root = document.createElement('div');
        root.id = WP_ROOT_ID;
        root.setAttribute('aria-hidden', 'true');
        const mediaWrap = document.createElement('div');
        mediaWrap.className = 'agy-gwt-media-wrap';
        const dimVeil = document.createElement('div');
        dimVeil.className = 'agy-gwt-dim-veil';
        root.appendChild(mediaWrap);
        root.appendChild(dimVeil);
        for (const side of ['left', 'right']) {
          const sb = document.createElement('div');
          sb.className = 'agy-gwt-sb-backdrop agy-gwt-sb-' + side;
          const blurEl = document.createElement('div');
          blurEl.className = 'agy-gwt-sb-blur';
          const preblurEl = document.createElement('div');
          preblurEl.className = 'agy-gwt-sb-preblur';
          const preblurImg = document.createElement('img');
          preblurImg.className = 'agy-gwt-sb-preblur-img';
          preblurImg.alt = '';
          preblurImg.decoding = 'async';
          preblurEl.appendChild(preblurImg);
          const tintEl = document.createElement('div');
          tintEl.className = 'agy-gwt-sb-tint';
          blurEl.appendChild(preblurEl);
          blurEl.appendChild(tintEl);
          sb.appendChild(blurEl);
          root.appendChild(sb);
        }
      }
      cachedWallpaperRoot = root;
      if (root.parentElement !== host) {
        if (host.firstChild) {
          host.insertBefore(root, host.firstChild);
        } else {
          host.appendChild(root);
        }
      }
      if (host === document.body) {
        root.setAttribute('data-gwt-fixed', '1');
      } else {
        root.removeAttribute('data-gwt-fixed');
      }
      return root;
    }

    function getPolarityStatus() {
      const cfg = state.config || {};
      const hostMode = getHostColorMode();
      const slot = getSlotConfigLocal(hostMode);
      if (!cfg.enabled || slot.wallpaperMode === 'none') {
        return { hostMode, effectiveMode: hostMode, conflict: false, reason: '' };
      }
      const tone = slot.extractedPalette?.tone;
      if (cfg.autoThemeColor !== false && (tone === 'dark' || tone === 'light') && tone !== hostMode) {
        const reason =
          hostMode === 'light'
            ? '当前浅色外观使用了暗色壁纸，已临时启用暗色文字保底，建议移至深色槽位或更换浅色壁纸'
            : '当前深色外观使用了浅色壁纸，已临时启用浅色文字保底，建议移至浅色槽位或更换暗色壁纸';
        return { hostMode, effectiveMode: tone, conflict: true, reason };
      }
      return { hostMode, effectiveMode: hostMode, conflict: false, reason: '' };
    }

    function getEffectiveColorMode() {
      return getPolarityStatus().effectiveMode;
    }

    function isLightEffective() {
      return getEffectiveColorMode() === 'light';
    }

    function syncHostColorMode() {
      const html = document.documentElement;
      const mode = getEffectiveColorMode();
      if (html.getAttribute('data-agy-gwt-mode') !== mode) {
        html.setAttribute('data-agy-gwt-mode', mode);
      }
      setHtmlVar('--gwt-wp-backing', mode === 'light' ? '#f4f5f8' : '#14161f');
    }

    function applyLiquidGlassTokens() {
      const slot = getHostSlot();
      const isLight = isLightEffective();
      const sp = Math.max(0, Math.min(1, Number(slot.specularIntensity ?? 0.75)));
      const satNorm = Math.max(0, Math.min(1, Number(slot.glassSaturation ?? 0.45)));
      const sbBlur = Number(slot.sidebarBlur ?? 6);
      const bbBlur = Number(slot.bubbleBlur ?? 8);
      const satVal = (1 + satNorm * 0.55).toFixed(2);
      const satOnly = satNorm > 0 ? ' saturate(' + satVal + ')' : '';
      const boost = satNorm > 0 ? ' saturate(' + satVal + ')' : '';

      const fmtA = (n) => Math.max(0, Math.min(1, Math.round(n * 1000) / 1000));
      const mkBackdrop = (px, minPx = 0, extra = boost) => {
        const eff = Math.max(px, minPx);
        if (eff <= 0 && !extra) return 'none';
        return ((eff > 0 ? 'blur(' + eff + 'px)' : '') + extra).trim();
      };

      setHtmlVar('--gwt-lg-sidebar-backdrop', mkBackdrop(sbBlur, 0, satOnly));
      setHtmlVar('--gwt-lg-sticky-backdrop', mkBackdrop(sbBlur, 10, satOnly));
      setHtmlVar('--gwt-lg-panel-backdrop', mkBackdrop(sbBlur, 16, boost));
      setHtmlVar('--gwt-lg-bubble-backdrop', mkBackdrop(bbBlur, 0, boost));

      if (isLight) {
        const sheen =
          sp > 0
            ? 'linear-gradient(135deg, rgba(255,255,255,' +
              fmtA(0.18 * sp) +
              ') 0%, rgba(255,255,255,' +
              fmtA(0.03 * sp) +
              ') 28%, rgba(255,255,255,0) 60%, rgba(255,255,255,' +
              fmtA(0.1 * sp) +
              ') 100%)'
            : 'none';
        const sheenSoft =
          sp > 0
            ? 'linear-gradient(135deg, rgba(255,255,255,' +
              fmtA(0.12 * sp) +
              ') 0%, rgba(255,255,255,0) 55%, rgba(255,255,255,' +
              fmtA(0.06 * sp) +
              ') 100%)'
            : 'none';
        const rimSoft =
          'inset 0 1px 0 rgba(255,255,255,' +
          fmtA(0.72 * sp) +
          '), inset 1px 0 0 rgba(255,255,255,' +
          fmtA(0.38 * sp) +
          '), inset 0 -1px 0 rgba(255,255,255,' +
          fmtA(0.24 * sp) +
          ')';
        const rimFull =
          'inset 0 1px 0.5px rgba(255,255,255,' +
          fmtA(0.82 * sp) +
          '), inset 1px 0 0.5px rgba(255,255,255,' +
          fmtA(0.45 * sp) +
          '), inset 0 -1px 1px rgba(255,255,255,' +
          fmtA(0.32 * sp) +
          '), inset 0 0 12px rgba(255,255,255,' +
          fmtA(0.08 * sp) +
          ')';
        setHtmlVar('--gwt-lg-sheen', sheen);
        setHtmlVar('--gwt-lg-sheen-soft', sheenSoft);
        setHtmlVar('--gwt-lg-sidebar-sheen', 'none');
        setHtmlVar('--gwt-lg-rim-soft', rimSoft);
        setHtmlVar(
          '--gwt-lg-border',
          'color-mix(in oklab, rgba(255,255,255,' + fmtA(0.34 + 0.42 * sp) + ') 72%, var(--glass-border, rgba(15,23,42,0.16)))'
        );
        setHtmlVar(
          '--gwt-lg-card-shadow',
          rimFull + ', 0 8px 24px -8px rgba(15,23,42,0.11), 0 2px 6px -2px rgba(15,23,42,0.05)'
        );
        setHtmlVar(
          '--gwt-lg-popover-shadow',
          rimFull + ', 0 14px 36px -8px rgba(15,23,42,0.15), 0 3px 10px -2px rgba(15,23,42,0.07)'
        );
        setHtmlVar(
          '--gwt-lg-modal-shadow',
          rimFull + ', 0 24px 60px -12px rgba(15,23,42,0.18), 0 4px 14px -4px rgba(15,23,42,0.07)'
        );
      } else {
        const sheen =
          sp > 0
            ? 'linear-gradient(135deg, rgba(255,255,255,' +
              fmtA(0.11 * sp) +
              ') 0%, rgba(255,255,255,' +
              fmtA(0.02 * sp) +
              ') 30%, rgba(255,255,255,0) 60%, rgba(255,255,255,' +
              fmtA(0.05 * sp) +
              ') 100%)'
            : 'none';
        const sheenSoft =
          sp > 0
            ? 'linear-gradient(135deg, rgba(255,255,255,' +
              fmtA(0.07 * sp) +
              ') 0%, rgba(255,255,255,0) 56%, rgba(255,255,255,' +
              fmtA(0.03 * sp) +
              ') 100%)'
            : 'none';
        const rimSoft =
          'inset 0 1px 0 rgba(255,255,255,' +
          fmtA(0.28 * sp) +
          '), inset 1px 0 0 rgba(255,255,255,' +
          fmtA(0.14 * sp) +
          '), inset 0 -1px 0 rgba(0,0,0,' +
          fmtA(0.22 * sp) +
          ')';
        const rimFull =
          'inset 0 1px 0.5px rgba(255,255,255,' +
          fmtA(0.34 * sp) +
          '), inset 1px 0 0.5px rgba(255,255,255,' +
          fmtA(0.16 * sp) +
          '), inset 0 -1px 1px rgba(255,255,255,' +
          fmtA(0.08 * sp) +
          '), inset 0 0 14px rgba(255,255,255,' +
          fmtA(0.04 * sp) +
          ')';
        setHtmlVar('--gwt-lg-sheen', sheen);
        setHtmlVar('--gwt-lg-sheen-soft', sheenSoft);
        setHtmlVar('--gwt-lg-sidebar-sheen', 'none');
        setHtmlVar('--gwt-lg-rim-soft', rimSoft);
        setHtmlVar(
          '--gwt-lg-border',
          'color-mix(in oklab, rgba(255,255,255,' + fmtA(0.12 + 0.22 * sp) + ') 62%, var(--glass-border, rgba(255,255,255,0.2)))'
        );
        setHtmlVar(
          '--gwt-lg-card-shadow',
          rimFull + ', 0 10px 28px -8px rgba(0,0,0,0.32), 0 2px 8px -2px rgba(0,0,0,0.16)'
        );
        setHtmlVar(
          '--gwt-lg-popover-shadow',
          rimFull + ', 0 16px 40px -8px rgba(0,0,0,0.42), 0 3px 10px -2px rgba(0,0,0,0.22)'
        );
        setHtmlVar(
          '--gwt-lg-modal-shadow',
          rimFull + ', 0 26px 68px -12px rgba(0,0,0,0.5), 0 6px 18px -4px rgba(0,0,0,0.26)'
        );
      }
    }

    function setHtmlAttr(name, value) {
      const html = document.documentElement;
      if (html.getAttribute(name) !== value) {
        html.setAttribute(name, value);
      }
    }

    function removeHtmlAttr(name) {
      const html = document.documentElement;
      if (html.hasAttribute(name)) {
        html.removeAttribute(name);
      }
    }

    function applyCssVars() {
      const cfg = state.config || {};
      const html = document.documentElement;
      if (!cfg.enabled) {
        removeHtmlAttr('data-agy-gwt-active');
        removeHtmlAttr('data-agy-gwt-mode');
        removeHtmlAttr('data-agy-gwt-hidden');
        removeHtmlAttr('data-agy-gwt-has-wallpaper');
        removeHtmlAttr('data-agy-gwt-sidebar');
        removeHtmlAttr('data-agy-gwt-assistant-bubble');
        removeHtmlAttr('data-agy-gwt-sync-user-bubble');
        return;
      }

      setHtmlAttr('data-agy-gwt-active', '1');
      syncHostColorMode();
      const slot = getHostSlot();
      if (slot.extendSidebar !== false) setHtmlAttr('data-agy-gwt-sidebar', '1');
      else removeHtmlAttr('data-agy-gwt-sidebar');

      if (slot.assistantBubbleEnabled !== false) setHtmlAttr('data-agy-gwt-assistant-bubble', '1');
      else removeHtmlAttr('data-agy-gwt-assistant-bubble');

      if (slot.syncUserBubble !== false) setHtmlAttr('data-agy-gwt-sync-user-bubble', '1');
      else removeHtmlAttr('data-agy-gwt-sync-user-bubble');

      const blurPx = Number(slot.wallpaperBlur || 0);
      const userScale = Number(slot.wallpaperScale ?? 1);
      const effectiveScale = Math.round(userScale * (blurPx > 0 ? 1.05 : 1) * 1000) / 1000;
      const offsetX = Number(slot.wallpaperOffsetX || 0);
      const offsetY = Number(slot.wallpaperOffsetY || 0);
      const sbBlur = Number(slot.sidebarBlur ?? 6);
      const bbBlur = Number(slot.bubbleBlur ?? 8);
      setHtmlVar('--gwt-wp-opacity', String(slot.wallpaperOpacity ?? 0.85));
      setHtmlVar('--gwt-wp-blur', blurPx + 'px');
      setHtmlVar('--gwt-wp-filter', blurPx > 0 ? 'blur(' + blurPx + 'px)' : 'none');
      setHtmlVar('--gwt-wp-scale', String(effectiveScale));
      setHtmlVar('--gwt-wp-tx', offsetX + '%');
      setHtmlVar('--gwt-wp-ty', offsetY + '%');
      setHtmlVar(
        '--gwt-wp-transform',
        effectiveScale === 1 && offsetX === 0 && offsetY === 0
          ? 'none'
          : 'translate3d(' + offsetX + '%, ' + offsetY + '%, 0) scale(' + effectiveScale + ')'
      );
      setHtmlVar('--gwt-wp-dim-pct', Math.round((slot.wallpaperDim ?? 0.14) * 100) + '%');
      setHtmlVar('--gwt-wp-fit', slot.wallpaperFit || 'cover');
      setHtmlVar('--gwt-sidebar-tint-pct', Math.round((slot.sidebarOpacity ?? 0.22) * 100) + '%');
      setHtmlVar('--gwt-sidebar-blur', sbBlur + 'px');
      setHtmlVar('--gwt-sidebar-backdrop', sbBlur > 0 ? 'blur(' + sbBlur + 'px)' : 'none');
      setHtmlVar('--gwt-bubble-opacity-pct', Math.round((slot.bubbleOpacity ?? 0.56) * 100) + '%');
      setHtmlVar('--gwt-bubble-blur', bbBlur + 'px');
      setHtmlVar('--gwt-bubble-backdrop', bbBlur > 0 ? 'blur(' + bbBlur + 'px)' : 'none');
      setHtmlVar('--gwt-bubble-radius', Number(slot.bubbleRadius ?? 20) + 'px');

      applyLiquidGlassTokens();
      applyAdaptivePaletteCss();
      scheduleSidebarPreblurUpdate(null, 60);
    }

    function buildSeedsCssBlock(seeds) {
      if (!seeds) return '';
      return [
        '--background:' + seeds.background + ' !important;',
        '--color-background:' + seeds.background + ' !important;',
        '--content:' + seeds.background + ' !important;',
        '--foreground:' + seeds.foreground + ' !important;',
        '--color-foreground:' + seeds.foreground + ' !important;',
        '--secondary-foreground:color-mix(in oklab,' + seeds.foreground + ' 88%,' + seeds.background + ') !important;',
        '--color-secondary-foreground:color-mix(in oklab,' + seeds.foreground + ' 88%,' + seeds.background + ') !important;',
        '--muted-foreground:color-mix(in oklab,' + seeds.foreground + ' 70%,' + seeds.background + ') !important;',
        '--color-muted-foreground:color-mix(in oklab,' + seeds.foreground + ' 70%,' + seeds.background + ') !important;',
        '--placeholder:color-mix(in oklab,' + seeds.foreground + ' 57%,' + seeds.background + ') !important;',
        '--color-placeholder:color-mix(in oklab,' + seeds.foreground + ' 57%,' + seeds.background + ') !important;',
        '--primary:' + seeds.primary + ' !important;',
        '--color-primary:' + seeds.primary + ' !important;',
        '--primary-foreground:' + seeds.primaryForeground + ' !important;',
        '--color-primary-foreground:' + seeds.primaryForeground + ' !important;',
        '--code-foreground:' + seeds.codeForeground + ' !important;',
        '--color-code:' + seeds.codeForeground + ' !important;',
        '--sidebar:' + seeds.sidebar + ' !important;',
        '--color-sidebar:' + seeds.sidebar + ' !important;',
        '--sidebar-muted:color-mix(in oklab,' + seeds.primary + ' 10%, transparent) !important;',
        '--color-sidebar-muted:color-mix(in oklab,' + seeds.primary + ' 10%, transparent) !important;',
        '--sidebar-secondary:color-mix(in oklab,' + seeds.primary + ' 16%, transparent) !important;',
        '--color-sidebar-secondary:color-mix(in oklab,' + seeds.primary + ' 16%, transparent) !important;',
        '--onyx-selected:color-mix(in oklab,' + seeds.primary + ' 16%, transparent) !important;',
        '--shell:' + seeds.sidebar + ' !important;',
        '--shell-canvas:' + seeds.sidebar + ' !important;',
        '--sidebar-foreground:' + seeds.foreground + ' !important;',
        '--card:' + seeds.card + ' !important;',
        '--color-card:' + seeds.card + ' !important;',
        '--card-foreground:' + seeds.foreground + ' !important;',
        '--popover:' + seeds.card + ' !important;',
        '--popover-foreground:' + seeds.foreground + ' !important;',
        '--glass:' + seeds.card + ' !important;',
        '--border:' + seeds.border + ' !important;',
        '--color-border:' + seeds.border + ' !important;',
        '--card-border:' + seeds.cardBorder + ' !important;',
        '--color-card-border:' + seeds.cardBorder + ' !important;',
        '--glass-border:' + seeds.cardBorder + ' !important;',
        '--home-glow:' + seeds.homeGlow + ' !important;',
        '--link:' + seeds.link + ' !important;',
        '--color-link:' + seeds.link + ' !important;',
        '--success:' + seeds.success + ' !important;',
        '--color-success:' + seeds.success + ' !important;',
        '--warning:' + seeds.warning + ' !important;',
        '--color-warning:' + seeds.warning + ' !important;',
        '--error:' + seeds.error + ' !important;',
        '--color-error:' + seeds.error + ' !important;',
        '--editor-selection-background:color-mix(in oklab,' + seeds.primary + ' 36%, transparent) !important;',
        '--color-selection-background:color-mix(in oklab,' + seeds.primary + ' 36%, transparent) !important;',
      ].join('');
    }

    function applyAdaptivePaletteCss() {
      const cfg = state.config || {};
      const existing = document.getElementById(PALETTE_STYLE_ID);
      if (!cfg.enabled || !cfg.autoThemeColor || !state.themes?.dark?.seeds || !state.themes?.light?.seeds) {
        if (existing) existing.remove();
        return;
      }
      const darkExtra =
        'color-scheme:dark !important;' +
        'color:' + state.themes.dark.seeds.foreground + ' !important;' +
        '--muted:rgba(255,255,255,0.07) !important;' +
        '--color-muted:rgba(255,255,255,0.07) !important;' +
        '--secondary:rgba(255,255,255,0.12) !important;' +
        '--color-secondary:rgba(255,255,255,0.12) !important;' +
        '--glass-highlight:rgba(255,255,255,0.12) !important;';
      const lightExtra =
        'color-scheme:light !important;' +
        'color:' + state.themes.light.seeds.foreground + ' !important;' +
        '--muted:rgba(15,23,42,0.06) !important;' +
        '--color-muted:rgba(15,23,42,0.06) !important;' +
        '--secondary:rgba(15,23,42,0.1) !important;' +
        '--color-secondary:rgba(15,23,42,0.1) !important;' +
        '--glass-highlight:rgba(255,255,255,0.75) !important;';
      const css =
        'html[data-agy-gwt-active="1"][data-agy-gwt-mode="dark"], html[data-agy-gwt-active="1"][data-agy-gwt-mode="dark"] body {' +
        buildSeedsCssBlock(state.themes.dark.seeds) +
        darkExtra +
        '} ' +
        'html[data-agy-gwt-active="1"][data-agy-gwt-mode="light"], html[data-agy-gwt-active="1"][data-agy-gwt-mode="light"] body {' +
        buildSeedsCssBlock(state.themes.light.seeds) +
        lightExtra +
        '}';
      let el = existing;
      if (!el) {
        el = document.createElement('style');
        el.id = PALETTE_STYLE_ID;
        document.head.appendChild(el);
      }
      if (el.textContent !== css) {
        el.textContent = css;
      }
    }

    function rgbToHslLocal(r, g, b) {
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

    function hexToHsvLocal(hex) {
      const m = String(hex || '').trim().match(/^#?([0-9a-fA-F]{6})$/);
      const raw = m ? m[1] : '818CF8';
      const r = parseInt(raw.slice(0, 2), 16) / 255;
      const g = parseInt(raw.slice(2, 4), 16) / 255;
      const b = parseInt(raw.slice(4, 6), 16) / 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const d = max - min;
      let h = 0;
      if (d !== 0) {
        if (max === r) h = ((g - b) / d) % 6;
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h *= 60;
        if (h < 0) h += 360;
      }
      const s = max === 0 ? 0 : d / max;
      return { h, s, v: max };
    }

    function hsvToHexLocal(h, s, v) {
      const hh = ((h % 360) + 360) % 360;
      const ss = Math.max(0, Math.min(1, s));
      const vv = Math.max(0, Math.min(1, v));
      const c = vv * ss;
      const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
      const m = vv - c;
      let r = 0, g = 0, b = 0;
      if (hh < 60) { r = c; g = x; }
      else if (hh < 120) { r = x; g = c; }
      else if (hh < 180) { g = c; b = x; }
      else if (hh < 240) { g = x; b = c; }
      else if (hh < 300) { r = x; b = c; }
      else { r = c; b = x; }
      return rgbToHexLocal((r + m) * 255, (g + m) * 255, (b + m) * 255);
    }

    function rgbToHexLocal(r, g, b) {
      const h = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
      return ('#' + h(r) + h(g) + h(b)).toUpperCase();
    }

    function hueDistLocal(a, b) {
      const d = Math.abs(((a - b) % 360 + 360) % 360);
      return d > 180 ? 360 - d : d;
    }

    function extractPaletteFromMediaElement(mediaEl, sourceKey, { force = false, mode = '' } = {}) {
      if (!mediaEl || state.disposed || !sourceKey) return;
      if (!force && !state.config?.autoThemeColor) return;
      const targetMode = mode === 'light' || mode === 'dark' ? mode : getHostColorMode();
      const targetSlot = getSlotConfigLocal(targetMode);
      const persistedKey = String(targetSlot?.extractedPalette?.sourceKey || '');
      const hasTone =
        targetSlot?.extractedPalette?.tone === 'dark' ||
        targetSlot?.extractedPalette?.tone === 'light';
      if (
        !force &&
        targetSlot?.wallpaperMode === 'preset' &&
        hasTone &&
        persistedKey === 'preset:' + targetMode + ':' + targetSlot.presetId
      ) {
        state.lastExtractedKeyByMode[targetMode] = sourceKey;
        return;
      }
      if (!force && hasTone && (state.lastExtractedKeyByMode[targetMode] === sourceKey || persistedKey === sourceKey)) {
        state.lastExtractedKeyByMode[targetMode] = sourceKey;
        return;
      }
      try {
        const size = 48;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(mediaEl, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;
        const buckets = new Map();
        const lin = (c) => {
          const v = c / 255;
          return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        };
        let lumSum = 0;
        let opaqueCount = 0;
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 140) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          lumSum += 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
          opaqueCount += 1;
          const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
          let rec = buckets.get(key);
          if (!rec) {
            rec = { r: 0, g: 0, b: 0, count: 0 };
            buckets.set(key, rec);
          }
          rec.r += r;
          rec.g += g;
          rec.b += b;
          rec.count += 1;
        }
        canvas.width = 0;
        canvas.height = 0;
        if (buckets.size === 0 || opaqueCount === 0) return;

        const avgLuminance = lumSum / opaqueCount;
        const tone = avgLuminance < 0.42 ? 'dark' : 'light';

        const items = [];
        for (const rec of buckets.values()) {
          const r = rec.r / rec.count;
          const g = rec.g / rec.count;
          const b = rec.b / rec.count;
          const hsl = rgbToHslLocal(r, g, b);
          const hex = rgbToHexLocal(r, g, b);
          const vivid = hsl.s >= 0.24 && hsl.l >= 0.28 && hsl.l <= 0.82;
          const accentScore = vivid
            ? Math.pow(rec.count, 0.35) * (0.25 + Math.pow(hsl.s, 1.5) * 2.2) * (1 - Math.abs(hsl.l - 0.56) * 1.1)
            : 0.02 * Math.pow(rec.count, 0.25);
          items.push({ hex, count: rec.count, h: hsl.h, s: hsl.s, l: hsl.l, accentScore });
        }
        items.sort((a, b) => b.accentScore - a.accentScore);

        const swatches = [];
        const swatchHues = [];
        for (const it of items) {
          if (it.s < 0.22 || it.l < 0.24 || it.l > 0.86) continue;
          if (swatchHues.every((eh) => hueDistLocal(eh, it.h) >= 24)) {
            swatches.push(it.hex);
            swatchHues.push(it.h);
            if (swatches.length >= 5) break;
          }
        }
        if (!swatches.length && items[0]) swatches.push(items[0].hex);

        const primary = swatches[0] || '#818CF8';
        const secondary = swatches[1] || '';
        const byCount = [...items].sort((a, b) => b.count - a.count);
        const baseCand = byCount.find((it) => it.s >= 0.12 && it.l >= 0.08 && it.l <= 0.9) || byCount[0];
        const base = baseCand ? baseCand.hex : primary;

        const reqKey = sourceKey;
        state.lastExtractedKeyByMode[targetMode] = reqKey;
        if (reqKey.startsWith('img:native:')) {
          setBoundedCache(nativePaletteCache, reqKey, { primary, secondary, base, swatches, tone }, 6);
        }
        const prevPal = targetSlot?.extractedPalette || {};
        const prevSwatches = Array.isArray(prevPal.swatches) ? prevPal.swatches.join(',') : '';
        const visualUnchanged =
          prevPal.primary === primary &&
          (prevPal.secondary || '') === secondary &&
          prevPal.tone === tone &&
          prevSwatches === swatches.join(',');
        const prevEffectiveMode = getEffectiveColorMode();
        applyLocalPatch({ extractedPalette: { primary, secondary, base, swatches, sourceKey: reqKey, tone } }, targetMode);
        if (getEffectiveColorMode() !== prevEffectiveMode) {
          syncHostColorMode();
          applyLiquidGlassTokens();
        }
        void apiFetch('/api/palette', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: targetMode, primary, secondary, base, swatches, sourceKey: reqKey, tone }),
        })
          .then((res) => {
            if (state.disposed || state.lastExtractedKeyByMode[targetMode] !== reqKey) return;
            if (res.config) state.config = res.config;
            if (res.themes) state.themes = res.themes;
            if (!visualUnchanged) {
              syncHostColorMode();
              applyLiquidGlassTokens();
              applyAdaptivePaletteCss();
              if (state.panelOpen && !state.isDragging) renderPanel();
            }
          })
          .catch(() => {});
      } catch {
        // 跨域或首帧尚未就绪时跳过
      }
    }

    const preblurBlobCache = new Map();
    let preblurTimer = null;
    let activePreblurKey = '';

    function clearSidebarPreblurCache() {
      if (preblurTimer) {
        clearTimeout(preblurTimer);
        preblurTimer = null;
      }
      activePreblurKey = '';
      for (const url of preblurBlobCache.values()) {
        try { URL.revokeObjectURL(url); } catch {}
      }
      preblurBlobCache.clear();
      const root = document.getElementById(WP_ROOT_ID);
      if (root) {
        root.removeAttribute('data-gwt-sb-preblur');
        root.querySelectorAll('.agy-gwt-sb-preblur-img').forEach((img) => {
          img.removeAttribute('src');
        });
      }
    }

    function disableSidebarPreblur() {
      activePreblurKey = '';
      const root = document.getElementById(WP_ROOT_ID);
      if (root) root.removeAttribute('data-gwt-sb-preblur');
    }

    function applySidebarPreblurUrl(url, key) {
      const root = document.getElementById(WP_ROOT_ID);
      if (!root || !url) return;
      const imgs = root.querySelectorAll('.agy-gwt-sb-preblur-img');
      if (!imgs.length) return;
      for (let i = 0; i < imgs.length; i++) {
        if (imgs[i].getAttribute('src') !== url) {
          imgs[i].src = url;
        }
      }
      activePreblurKey = key;
      if (root.getAttribute('data-gwt-sb-preblur') !== '1') {
        root.setAttribute('data-gwt-sb-preblur', '1');
      }
    }

    function buildSidebarPreblurKey(mediaKey, rootW, rootH, slot) {
      const sbBlur = Number(slot.sidebarBlur ?? 6);
      const satNorm = Math.max(0, Math.min(1, Number(slot.glassSaturation ?? 0.45)));
      return [
        mediaKey,
        rootW + 'x' + rootH,
        getEffectiveColorMode(),
        sbBlur,
        Math.round(satNorm * 100),
        Math.round(Number(slot.wallpaperOpacity ?? 0.85) * 100),
        Math.round(Number(slot.wallpaperDim ?? 0.14) * 100),
        Number(slot.wallpaperBlur || 0),
        slot.wallpaperFit || 'cover',
        Math.round(Number(slot.wallpaperScale ?? 1) * 100),
        Number(slot.wallpaperOffsetX || 0),
        Number(slot.wallpaperOffsetY || 0),
      ].join('|');
    }

    function generateSidebarPreblur(sourceImgEl) {
      if (state.disposed) return;
      const cfg = state.config || {};
      const slot = getHostSlot();
      const root = document.getElementById(WP_ROOT_ID);
      if (!cfg.enabled || !root || slot.wallpaperMode === 'none' || slot.extendSidebar === false || slot.motionMode !== 'static' || state.isDragging) {
        disableSidebarPreblur();
        return;
      }
      const sbBlur = Number(slot.sidebarBlur ?? 6);
      const satNorm = Math.max(0, Math.min(1, Number(slot.glassSaturation ?? 0.45)));
      if (sbBlur <= 0 && satNorm <= 0) {
        disableSidebarPreblur();
        return;
      }
      const imgEl = sourceImgEl || root.querySelector('.agy-gwt-media-wrap img');
      if (!imgEl || !imgEl.complete || imgEl.naturalWidth <= 0 || imgEl.naturalHeight <= 0) {
        disableSidebarPreblur();
        return;
      }
      const rootW = Math.max(1, Math.round(root.clientWidth || window.innerWidth || 1440));
      const rootH = Math.max(1, Math.round(root.clientHeight || window.innerHeight || 900));
      setHtmlVar('--gwt-root-w', rootW + 'px');
      const mediaKey = imgEl.dataset.gwtMediaKey || state.lastMediaKey || '';
      const cacheKey = buildSidebarPreblurKey(mediaKey, rootW, rootH, slot);
      if (activePreblurKey === cacheKey && root.getAttribute('data-gwt-sb-preblur') === '1') {
        return;
      }
      const cachedUrl = preblurBlobCache.get(cacheKey);
      if (cachedUrl) {
        applySidebarPreblurUrl(cachedUrl, cacheKey);
        return;
      }

      try {
        const scaleDown = Math.min(0.5, 960 / rootW, 600 / rootH);
        const cw = Math.max(160, Math.round(rootW * scaleDown));
        const ch = Math.max(100, Math.round(rootH * scaleDown));
        const baseCanvas = document.createElement('canvas');
        baseCanvas.width = cw;
        baseCanvas.height = ch;
        const bctx = baseCanvas.getContext('2d');
        if (!bctx) return;

        const backing = isLightEffective() ? '#f4f5f8' : '#14161f';
        bctx.fillStyle = backing;
        bctx.fillRect(0, 0, cw, ch);

        const fit = slot.wallpaperFit || 'cover';
        const nw = imgEl.naturalWidth;
        const nh = imgEl.naturalHeight;
        let dw = cw;
        let dh = ch;
        if (fit === 'cover') {
          const s = Math.max(cw / nw, ch / nh);
          dw = nw * s;
          dh = nh * s;
        } else if (fit === 'contain') {
          const s = Math.min(cw / nw, ch / nh);
          dw = nw * s;
          dh = nh * s;
        }
        const wpBlur = Number(slot.wallpaperBlur || 0);
        const userScale = Number(slot.wallpaperScale ?? 1);
        const effScale = userScale * (wpBlur > 0 ? 1.05 : 1);
        const ox = (Number(slot.wallpaperOffsetX || 0) / 100) * cw;
        const oy = (Number(slot.wallpaperOffsetY || 0) / 100) * ch;

        bctx.save();
        bctx.globalAlpha = Math.max(0, Math.min(1, Number(slot.wallpaperOpacity ?? 0.85)));
        if (wpBlur > 0) {
          bctx.filter = 'blur(' + Math.max(0.5, wpBlur * scaleDown).toFixed(2) + 'px)';
        }
        bctx.translate(cw / 2 + ox, ch / 2 + oy);
        bctx.scale(effScale, effScale);
        bctx.drawImage(imgEl, -dw / 2, -dh / 2, dw, dh);
        bctx.restore();

        const dimAlpha = Math.max(0, Math.min(1, Number(slot.wallpaperDim ?? 0.14)));
        if (dimAlpha > 0) {
          bctx.fillStyle = 'rgba(10, 14, 24, ' + dimAlpha + ')';
          bctx.fillRect(0, 0, cw, ch);
        }

        const outCanvas = document.createElement('canvas');
        outCanvas.width = cw;
        outCanvas.height = ch;
        const octx = outCanvas.getContext('2d');
        if (!octx) {
          baseCanvas.width = 0;
          baseCanvas.height = 0;
          return;
        }
        const pad = Math.ceil(Math.max(4, sbBlur * scaleDown * 2.5));
        const paddedCanvas = document.createElement('canvas');
        paddedCanvas.width = cw + pad * 2;
        paddedCanvas.height = ch + pad * 2;
        const pctx = paddedCanvas.getContext('2d');
        if (pctx) {
          pctx.drawImage(baseCanvas, pad, pad);
          pctx.drawImage(baseCanvas, 0, 0, 1, ch, 0, pad, pad, ch);
          pctx.drawImage(baseCanvas, cw - 1, 0, 1, ch, cw + pad, pad, pad, ch);
          pctx.drawImage(paddedCanvas, 0, pad, cw + pad * 2, 1, 0, 0, cw + pad * 2, pad);
          pctx.drawImage(paddedCanvas, 0, ch + pad - 1, cw + pad * 2, 1, 0, ch + pad, cw + pad * 2, pad);
        }

        const satVal = (1 + satNorm * 0.55).toFixed(2);
        const filters = [];
        if (sbBlur > 0) filters.push('blur(' + Math.max(0.5, sbBlur * scaleDown).toFixed(2) + 'px)');
        if (satNorm > 0) filters.push('saturate(' + satVal + ')');
        octx.filter = filters.join(' ') || 'none';
        if (pctx) {
          octx.drawImage(paddedCanvas, -pad, -pad);
        } else {
          octx.drawImage(baseCanvas, 0, 0);
        }

        baseCanvas.width = 0;
        baseCanvas.height = 0;
        paddedCanvas.width = 0;
        paddedCanvas.height = 0;

        outCanvas.toBlob(
          (blob) => {
            outCanvas.width = 0;
            outCanvas.height = 0;
            if (!blob || state.disposed) return;
            const curCfg = state.config || {};
            const curSlot = getHostSlot();
            if (
              !curCfg.enabled ||
              curSlot.wallpaperMode === 'none' ||
              curSlot.extendSidebar === false ||
              curSlot.motionMode !== 'static' ||
              state.isDragging ||
              (mediaKey && state.lastMediaKey && mediaKey !== state.lastMediaKey)
            ) {
              return;
            }
            const blobUrl = URL.createObjectURL(blob);
            setBoundedCache(preblurBlobCache, cacheKey, blobUrl, 3, (evicted) => {
              if (evicted && evicted !== blobUrl) {
                try { URL.revokeObjectURL(evicted); } catch {}
              }
            });
            applySidebarPreblurUrl(blobUrl, cacheKey);
          },
          'image/webp',
          0.86
        );
      } catch {
        disableSidebarPreblur();
      }
    }

    function scheduleSidebarPreblurUpdate(sourceImgEl = null, delayMs = 40) {
      if (state.disposed) return;
      if (preblurTimer) {
        clearTimeout(preblurTimer);
        preblurTimer = null;
      }
      if (state.isDragging || getHostSlot().motionMode !== 'static') {
        disableSidebarPreblur();
        return;
      }
      preblurTimer = setTimeout(() => {
        preblurTimer = null;
        generateSidebarPreblur(sourceImgEl);
      }, delayMs);
    }

    function clearRasterBlobCache() {
      clearSidebarPreblurCache();
      for (const url of rasterBlobCache.values()) {
        try { URL.revokeObjectURL(url); } catch {}
      }
      rasterBlobCache.clear();
      if (state.rasterBlobUrl) {
        try { URL.revokeObjectURL(state.rasterBlobUrl); } catch {}
        state.rasterBlobUrl = '';
      }
    }

    function getRasterCacheKey(mediaKey) {
      const vw = Math.max(window.innerWidth || 1440, 1280);
      const vh = Math.max(window.innerHeight || 900, 800);
      return mediaKey + ':' + vw + 'x' + vh;
    }

    function rasterizeStaticImageToBlobUrl(imgEl, expectedMediaKey) {
      try {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const vw = Math.max(window.innerWidth || 1440, 1280);
        const vh = Math.max(window.innerHeight || 900, 800);
        const isSvg = (imgEl.getAttribute('src') || '').startsWith('data:image/svg+xml');
        const maxW = Math.min(Math.round(vw * dpr), 2048);
        const maxH = Math.min(Math.round(vh * dpr), 1440);
        let tw = imgEl.naturalWidth || 0;
        let th = imgEl.naturalHeight || 0;
        if (isSvg) {
          const elemW = imgEl.clientWidth > 0 ? imgEl.clientWidth : vw;
          const elemH = imgEl.clientHeight > 0 ? imgEl.clientHeight : vh;
          const aspect = elemW > 0 && elemH > 0 ? elemW / elemH : vw / vh;
          tw = Math.min(Math.round(elemW * dpr), maxW);
          th = Math.max(1, Math.round(tw / aspect));
          if (th > maxH) {
            th = maxH;
            tw = Math.max(1, Math.round(th * aspect));
          }
        } else if (tw < 640 || th < 360) {
          const aspect = tw > 0 && th > 0 ? tw / th : vw / vh;
          tw = maxW;
          th = Math.max(1, Math.round(tw / aspect));
          if (th < maxH && aspect > 0) {
            th = maxH;
            tw = Math.min(Math.round(th * aspect), maxW);
          }
        } else if (tw > maxW) {
          th = Math.max(1, Math.round((th * maxW) / tw));
          tw = maxW;
        }
        const cacheKey = getRasterCacheKey(expectedMediaKey);
        const canvas = document.createElement('canvas');
        canvas.width = tw;
        canvas.height = th;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(imgEl, 0, 0, tw, th);
        canvas.toBlob(
          (blob) => {
            canvas.width = 0;
            canvas.height = 0;
            if (!blob || state.disposed || state.lastMediaKey !== expectedMediaKey || !imgEl.isConnected) return;
            const nextUrl = URL.createObjectURL(blob);
            const nextImg = document.createElement('img');
            nextImg.className = 'agy-gwt-media';
            nextImg.dataset.gwtMediaKey = expectedMediaKey;
            nextImg.dataset.gwtRasterized = '1';
            nextImg.alt = '';
            nextImg.decoding = 'async';
            const swapIn = () => {
              if (state.disposed || state.lastMediaKey !== expectedMediaKey || !imgEl.isConnected) {
                try { URL.revokeObjectURL(nextUrl); } catch {}
                return;
              }
              const liveWrap = document.querySelector('#' + WP_ROOT_ID + ' .agy-gwt-media-wrap');
              if (!liveWrap || !liveWrap.isConnected) {
                try { URL.revokeObjectURL(nextUrl); } catch {}
                return;
              }
              setBoundedCache(rasterBlobCache, cacheKey, nextUrl, 3, (evictedUrl) => {
                if (evictedUrl && evictedUrl !== nextUrl) {
                  try { URL.revokeObjectURL(evictedUrl); } catch {}
                }
              });
              state.rasterBlobUrl = nextUrl;
              liveWrap.replaceChildren(nextImg);
              scheduleSidebarPreblurUpdate(nextImg, 16);
            };
            nextImg.addEventListener(
              'error',
              () => {
                try { URL.revokeObjectURL(nextUrl); } catch {}
              },
              { once: true }
            );
            nextImg.addEventListener(
              'load',
              () => {
                if (typeof nextImg.decode === 'function') {
                  nextImg.decode().then(swapIn, swapIn);
                } else {
                  swapIn();
                }
              },
              { once: true }
            );
            nextImg.src = nextUrl;
          },
          'image/webp',
          0.92
        );
      } catch {
        // 光栅化失败时保留原图
      }
    }

    function renderWallpaper() {
      const cfg = state.config || {};
      const hostMode = getHostColorMode();
      const slot = getSlotConfigLocal(hostMode);
      const html = document.documentElement;
      const existingRoot = document.getElementById(WP_ROOT_ID);

      if (!cfg.enabled || slot.wallpaperMode === 'none') {
        html.removeAttribute('data-agy-gwt-has-wallpaper');
        if (existingRoot) existingRoot.remove();
        cachedWallpaperRoot = null;
        state.lastMediaKey = '';
        return;
      }

      const root = ensureWallpaperRoot();
      const wrap = root.querySelector('.agy-gwt-media-wrap');
      if (!wrap) return;

      let mediaType = 'image';
      let src = '';
      let mediaKey = '';
      let contentKey = '';

      if (slot.wallpaperMode === 'follow-native') {
        const liveNativeSrc = findNativeWallpaperSrc();
        if (liveNativeSrc) {
          state.lastNativeSrc = liveNativeSrc;
          writeCachedNativeSrc(hostMode, liveNativeSrc);
        }
        const nativeSrc = liveNativeSrc || readCachedNativeSrc(hostMode);
        if (nativeSrc) {
          mediaType = 'image';
          contentKey = 'native:' + hostMode + ':' + makeNativeSrcKey(nativeSrc);
          mediaKey = contentKey + ':' + slot.motionMode + ':' + (slot.wallpaperFit || 'cover');
          if (state.lastMediaKey !== mediaKey || !wrap.firstElementChild) {
            const cachedRaster = slot.motionMode === 'static' ? rasterBlobCache.get(getRasterCacheKey(mediaKey)) : '';
            src =
              cachedRaster ||
              transformDataSvgUri(nativeSrc, {
                freeze: slot.motionMode === 'static',
                fit: slot.wallpaperFit || 'cover',
              });
          }
        } else {
          mediaType = 'image';
          src = apiUrl('/api/wallpaper', {
            mode: hostMode,
            motion: slot.motionMode,
            preset: slot.presetId,
            fit: slot.wallpaperFit || 'cover',
          });
          contentKey = 'fallback:' + hostMode + ':' + slot.presetId;
          mediaKey = contentKey + ':' + slot.motionMode + ':' + (slot.wallpaperFit || 'cover');
        }
      } else {
        const asset = getAssetForMode(hostMode);
        const customPath = slot.wallpaperMode === 'custom' ? String(slot.customWallpaperPath || '') : '';
        const inferredVideo = Boolean(customPath && /\\.(?:mp4|webm|mov|m4v|ogv|mkv)$/i.test(customPath));
        const assetMatchesCustom = !customPath || asset.path === customPath;
        mediaType = assetMatchesCustom
          ? asset.kind === 'video'
            ? 'video'
            : asset.kind === 'animated-image'
              ? 'animated-image'
              : 'image'
          : inferredVideo
            ? 'video'
            : 'image';
        contentKey = [hostMode, slot.wallpaperMode, slot.presetId, slot.customWallpaperPath].join('|');
        const isBuiltinSvgPreset = slot.wallpaperMode === 'preset' && (slot.presetId === 'aurora-nebula' || slot.presetId === 'cyber-grid');
        const effectiveImgMotion = isBuiltinSvgPreset ? 'static' : slot.motionMode;
        const fitMode = slot.wallpaperFit || 'cover';
        mediaKey = contentKey + '|' + slot.motionMode + '|' + fitMode;
        const wpQuery = { mode: hostMode, motion: effectiveImgMotion, fit: fitMode, v: state.version };
        if (slot.wallpaperMode === 'preset') {
          wpQuery.preset = slot.presetId;
        } else {
          wpQuery.k = contentKey;
        }
        const cachedPresetRaster = slot.motionMode === 'static' ? rasterBlobCache.get(getRasterCacheKey(mediaKey)) : '';
        src = cachedPresetRaster || apiUrl('/api/wallpaper', wpQuery);
      }

      setHtmlAttr('data-agy-gwt-has-wallpaper', '1');

      const existingGlow = root.querySelector('.agy-gwt-motion-glow');
      const useGpuGlow =
        slot.motionMode === 'dynamic' &&
        mediaType !== 'video' &&
        (slot.wallpaperMode === 'preset' && (slot.presetId === 'aurora-nebula' || slot.presetId === 'cyber-grid'));
      if (useGpuGlow && !existingGlow) {
        const glow = document.createElement('div');
        glow.className = 'agy-gwt-motion-glow';
        const veil = root.querySelector('.agy-gwt-dim-veil');
        if (veil) root.insertBefore(glow, veil);
        else root.appendChild(glow);
      } else if (!useGpuGlow && existingGlow) {
        existingGlow.remove();
      }

      if (mediaType === 'video') {
        disableSidebarPreblur();
        const currentVideo = wrap.querySelector('video');
        const videoBaseKey = contentKey;
        if (currentVideo && currentVideo.dataset.gwtVideoKey === videoBaseKey) {
          if (slot.motionMode === 'static' || document.hidden) {
            currentVideo.pause();
          } else {
            currentVideo.defaultMuted = true;
            currentVideo.muted = true;
            if (currentVideo.readyState >= 2) {
              currentVideo.play().catch(() => {});
            } else {
              currentVideo.addEventListener(
                'canplay',
                () => {
                  const curSlot = getHostSlot();
                  if (!state.disposed && curSlot.motionMode !== 'static' && !document.hidden) {
                    currentVideo.play().catch(() => {});
                  }
                },
                { once: true }
              );
            }
          }
          state.lastMediaKey = mediaKey;
          return;
        }
        wrap.innerHTML = '';
        const video = document.createElement('video');
        video.className = 'agy-gwt-media';
        video.dataset.gwtVideoKey = videoBaseKey;
        video.crossOrigin = 'anonymous';
        video.src = src;
        video.defaultMuted = true;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute('muted', '');
        video.setAttribute('loop', '');
        video.setAttribute('playsinline', '');
        video.autoplay = slot.motionMode !== 'static' && !document.hidden;
        video.preload = 'auto';
        video.addEventListener('error', () => {
          state.errorMsg = '当前视频编码暂不被浏览器支持，建议转为 H.264 MP4 或 WebM';
          if (state.panelOpen && !state.isDragging) renderPanel();
        });
        video.addEventListener('loadeddata', () => {
          const forceEx = state.pendingForceExtract;
          state.pendingForceExtract = false;
          extractPaletteFromMediaElement(video, 'video:' + videoBaseKey, { force: forceEx, mode: hostMode });
          const curSlot = getHostSlot();
          if (curSlot.motionMode === 'static' || document.hidden) {
            try { video.pause(); } catch {}
          } else {
            video.play().catch(() => {});
          }
        }, { once: true });
        if (slot.motionMode !== 'static' && !document.hidden) {
          video.addEventListener('canplay', () => {
            const curSlot = getHostSlot();
            if (!state.disposed && curSlot.motionMode !== 'static' && !document.hidden) {
              video.play().catch(() => {});
            }
          }, { once: true });
        }
        wrap.appendChild(video);
        state.lastMediaKey = mediaKey;
        return;
      }

      const currentFirst = wrap.firstElementChild;
      const currentImgBroken =
        currentFirst &&
        currentFirst.tagName === 'IMG' &&
        currentFirst.complete &&
        currentFirst.naturalWidth === 0;
      if (
        state.lastMediaKey === mediaKey &&
        (state.inFlightMediaKey === mediaKey || (currentFirst && !currentImgBroken))
      ) {
        if (state.pendingForceExtract && state.inFlightMediaKey !== mediaKey) {
          const existingImg = wrap.querySelector('img');
          if (
            existingImg &&
            existingImg.dataset.gwtMediaKey === mediaKey &&
            existingImg.complete &&
            existingImg.naturalWidth > 0
          ) {
            state.pendingForceExtract = false;
            extractPaletteFromMediaElement(existingImg, 'img:' + contentKey, { force: true, mode: hostMode });
          }
        }
        return;
      }

      const cachedBlobHit = slot.motionMode === 'static' && src.startsWith('blob:');
      const img = document.createElement('img');
      img.className = 'agy-gwt-media';
      img.dataset.gwtMediaKey = mediaKey;
      img.alt = '';
      img.decoding = 'async';
      img.crossOrigin = 'anonymous';
      const extractKey = 'img:' + contentKey;
      const expectedKey = mediaKey;
      const isPresetSvg = slot.wallpaperMode === 'preset' && mediaType === 'image';
      const isCustomSvg = slot.wallpaperMode === 'custom' && /\\.svg$/i.test(String(slot.customWallpaperPath || ''));
      const shouldRasterize =
        !cachedBlobHit &&
        slot.motionMode === 'static' &&
        (mediaType === 'animated-image' || src.startsWith('data:image/svg+xml') || isPresetSvg || isCustomSvg);
      const commitImageToWrap = () => {
        if (state.inFlightMediaKey === expectedKey) {
          state.inFlightMediaKey = '';
        }
        if (state.disposed || state.lastMediaKey !== expectedKey) return;
        const liveWrap = document.querySelector('#' + WP_ROOT_ID + ' .agy-gwt-media-wrap') || wrap;
        if (!liveWrap || !liveWrap.isConnected) return;
        if (cachedBlobHit) {
          img.dataset.gwtRasterized = '1';
        }
        liveWrap.replaceChildren(img);
        const forceEx = state.pendingForceExtract;
        state.pendingForceExtract = false;
        const scheduleExtractAndRaster = () => {
          if (state.disposed || state.lastMediaKey !== expectedKey || !img.isConnected) return;
          extractPaletteFromMediaElement(img, extractKey, { force: forceEx, mode: hostMode });
          const curSlot = getHostSlot();
          if (shouldRasterize && !state.disposed && curSlot.motionMode === 'static') {
            rasterizeStaticImageToBlobUrl(img, expectedKey);
          } else if (!state.disposed && curSlot.motionMode === 'static') {
            scheduleSidebarPreblurUpdate(img, 24);
          } else {
            disableSidebarPreblur();
          }
        };
        requestAnimationFrame(() => {
          setTimeout(scheduleExtractAndRaster, 32);
        });
      };
      img.addEventListener('error', () => {
        if (state.inFlightMediaKey === expectedKey) {
          state.inFlightMediaKey = '';
        }
        if (state.lastMediaKey === expectedKey) {
          state.lastMediaKey = '';
        }
        if (cachedBlobHit) {
          rasterBlobCache.delete(getRasterCacheKey(expectedKey));
        }
        if (img.isConnected && img.naturalWidth === 0) {
          img.remove();
        }
      }, { once: true });
      img.addEventListener('load', () => {
        if (typeof img.decode === 'function') {
          img.decode().then(commitImageToWrap, commitImageToWrap);
        } else {
          commitImageToWrap();
        }
      }, { once: true });
      state.lastMediaKey = expectedKey;
      state.inFlightMediaKey = expectedKey;
      if (!wrap.firstElementChild || currentImgBroken) {
        wrap.replaceChildren(img);
      }
      img.src = src;
    }

    function resolveTopbarTarget() {
      const um = document.getElementById('ag-usage-monitor-capsule');
      if (um && um.isConnected && um.parentElement) {
        return { container: um.parentElement, beforeNode: um };
      }
      const preferred = document.querySelector('[data-main-content-header="true"] .agy-layout-vars.flex.items-center.justify-end');
      if (preferred) {
        return { container: preferred, beforeNode: null };
      }
      const candidates = document.querySelectorAll('[data-main-content-header="true"] .flex.items-center.justify-end');
      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        if (el.closest('[data-testid*="window-control"], [data-window-controls], .window-controls')) continue;
        if (el.querySelector('[data-testid*="window-control"], [aria-label="Minimize"], [aria-label="Close"], [aria-label="最小化"], [aria-label="关闭"]')) {
          continue;
        }
        return { container: el, beforeNode: null };
      }
      return null;
    }

    function ensureTriggerButton() {
      const cfg = state.config || {};
      const existing = document.getElementById(TRIGGER_ID);
      if (!cfg.showTopbarButton) {
        if (existing) existing.remove();
        return;
      }

      const targetInfo = resolveTopbarTarget();
      const topbarTarget = targetInfo ? targetInfo.container : null;
      const beforeNode = targetInfo ? targetInfo.beforeNode : null;

      let btn = existing || cachedTriggerBtn;
      if (!btn) {
        btn = document.createElement('button');
        btn.id = TRIGGER_ID;
        btn.type = 'button';
        btn.title = 'Glass Wallpaper Theme';
        btn.setAttribute('aria-label', 'Glass Wallpaper Theme');
        btn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><line x1="9" y1="3" x2="9" y2="21"/><circle cx="15.5" cy="9.5" r="2"/><path d="M9 17l3.5-3.5 2.5 2.5 2-2 4 4"/></svg>';
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          togglePanel();
        });
      }
      cachedTriggerBtn = btn;

      if (topbarTarget) {
        btn.removeAttribute('data-gwt-floating');
        if (btn.parentElement !== topbarTarget) {
          if (beforeNode && beforeNode.parentElement === topbarTarget) {
            topbarTarget.insertBefore(btn, beforeNode);
          } else {
            topbarTarget.prepend(btn);
          }
        }
      } else {
        btn.setAttribute('data-gwt-floating', '1');
        if (btn.parentElement !== document.body) {
          document.body.appendChild(btn);
        }
      }
    }

    let pushTimer = null;
    let sliderRaf = 0;
    let pendingSliderVars = Object.create(null);

    function applySingleCssVar(key, val, targetMode = '') {
      const mode = targetMode === 'light' || targetMode === 'dark' ? targetMode : getEditMode();
      applyLocalPatch({ [key]: val }, mode);
      const affectsLiveSlot = !SLOT_KEY_SET.has(key) || mode === getHostColorMode() || Boolean(state.config?.shareWallpaperAcrossModes);
      if (!affectsLiveSlot) return;
      const hostSlot = getHostSlot();
      const syncWpTransformVar = (s, x, y) => {
        setHtmlVar(
          '--gwt-wp-transform',
          s === 1 && x === 0 && y === 0 ? 'none' : 'translate3d(' + x + '%, ' + y + '%, 0) scale(' + s + ')'
        );
      };
      if (key === 'wallpaperOpacity') {
        setHtmlVar('--gwt-wp-opacity', String(val));
      } else if (key === 'wallpaperDim') {
        setHtmlVar('--gwt-wp-dim-pct', Math.round(val * 100) + '%');
      } else if (key === 'wallpaperBlur') {
        const px = Number(val || 0);
        const userScale = Number(hostSlot.wallpaperScale ?? 1);
        const effectiveScale = Math.round(userScale * (px > 0 ? 1.05 : 1) * 1000) / 1000;
        setHtmlVar('--gwt-wp-blur', px + 'px');
        setHtmlVar('--gwt-wp-filter', px > 0 ? 'blur(' + px + 'px)' : 'none');
        setHtmlVar('--gwt-wp-scale', String(effectiveScale));
        syncWpTransformVar(effectiveScale, Number(hostSlot.wallpaperOffsetX || 0), Number(hostSlot.wallpaperOffsetY || 0));
      } else if (key === 'wallpaperScale') {
        const px = Number(hostSlot.wallpaperBlur || 0);
        const effectiveScale = Math.round(Number(val ?? 1) * (px > 0 ? 1.05 : 1) * 1000) / 1000;
        setHtmlVar('--gwt-wp-scale', String(effectiveScale));
        syncWpTransformVar(effectiveScale, Number(hostSlot.wallpaperOffsetX || 0), Number(hostSlot.wallpaperOffsetY || 0));
      } else if (key === 'wallpaperOffsetX') {
        const px = Number(hostSlot.wallpaperBlur || 0);
        const effectiveScale = Math.round(Number(hostSlot.wallpaperScale ?? 1) * (px > 0 ? 1.05 : 1) * 1000) / 1000;
        const ox = Number(val || 0);
        setHtmlVar('--gwt-wp-tx', ox + '%');
        syncWpTransformVar(effectiveScale, ox, Number(hostSlot.wallpaperOffsetY || 0));
      } else if (key === 'wallpaperOffsetY') {
        const px = Number(hostSlot.wallpaperBlur || 0);
        const effectiveScale = Math.round(Number(hostSlot.wallpaperScale ?? 1) * (px > 0 ? 1.05 : 1) * 1000) / 1000;
        const oy = Number(val || 0);
        setHtmlVar('--gwt-wp-ty', oy + '%');
        syncWpTransformVar(effectiveScale, Number(hostSlot.wallpaperOffsetX || 0), oy);
      } else if (key === 'sidebarOpacity') {
        setHtmlVar('--gwt-sidebar-tint-pct', Math.round(val * 100) + '%');
      } else if (key === 'sidebarBlur') {
        const px = Number(val || 0);
        setHtmlVar('--gwt-sidebar-blur', px + 'px');
        setHtmlVar('--gwt-sidebar-backdrop', px > 0 ? 'blur(' + px + 'px)' : 'none');
        applyLiquidGlassTokens();
      } else if (key === 'bubbleOpacity') {
        setHtmlVar('--gwt-bubble-opacity-pct', Math.round(val * 100) + '%');
      } else if (key === 'bubbleBlur') {
        const px = Number(val || 0);
        setHtmlVar('--gwt-bubble-blur', px + 'px');
        setHtmlVar('--gwt-bubble-backdrop', px > 0 ? 'blur(' + px + 'px)' : 'none');
        applyLiquidGlassTokens();
      } else if (key === 'bubbleRadius') {
        setHtmlVar('--gwt-bubble-radius', Number(val || 20) + 'px');
      } else if (key === 'specularIntensity' || key === 'glassSaturation') {
        applyLiquidGlassTokens();
      }
    }

    function previewSliderValue(key, val, targetMode = '') {
      const mode = targetMode === 'light' || targetMode === 'dark' ? targetMode : getEditMode();
      applyLocalPatch({ [key]: val }, mode);
      pendingSliderVars[key] = { val, mode };
      if (sliderRaf) return;
      sliderRaf = requestAnimationFrame(() => {
        sliderRaf = 0;
        const batch = pendingSliderVars;
        pendingSliderVars = Object.create(null);
        for (const [k, item] of Object.entries(batch)) {
          applySingleCssVar(k, item.val, item.mode);
        }
      });
    }

    function persistSilentPatch(patch, targetMode = '') {
      const mode = targetMode === 'light' || targetMode === 'dark' ? targetMode : getEditMode();
      state.lastLocalCommitAt = Date.now();
      applyLocalPatch(patch, mode);
      if (state.config) state.config.updatedAt = state.lastLocalCommitAt;
      const body = { ...patch, targetMode: mode };
      void apiFetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
        .then((res) => {
          if (res.config) {
            state.config = res.config;
            state.lastLocalCommitAt = Math.max(state.lastLocalCommitAt, Number(res.config.updatedAt || 0));
          }
          if (res.assets) state.assets = res.assets;
          if (res.asset) state.asset = res.asset;
          if (res.themes) {
            state.themes = res.themes;
            applyAdaptivePaletteCss();
          }
        })
        .catch(() => {});
    }

    function commitPatch(patch, immediate = false, targetMode = '', { deferCssUntilSaved = false } = {}) {
      const mode = targetMode === 'light' || targetMode === 'dark' ? targetMode : getEditMode();
      const deferWallpaperUntilSaved =
        Boolean(patch && typeof patch === 'object' && Object.prototype.hasOwnProperty.call(patch, 'customWallpaperPath'));
      const commitSeq = Date.now();
      state.lastLocalCommitAt = commitSeq;
      applyLocalPatch(patch, mode);
      if (state.config) state.config.updatedAt = state.lastLocalCommitAt;
      state.errorMsg = '';
      if (!deferCssUntilSaved) {
        applyCssVars();
      }
      if (!deferWallpaperUntilSaved) {
        renderWallpaper();
      }
      ensureTriggerButton();
      syncSidebarRevealButtons();
      if (state.config?.fileQuickActions === false) {
        closeFileContextMenu();
      }

      const body = { ...patch, targetMode: mode };
      const run = async () => {
        try {
          const res = await apiFetch('/api/config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          });
          if (state.disposed || state.lastLocalCommitAt > commitSeq) return;
          if (res.config) {
            state.config = res.config;
            state.lastLocalCommitAt = Math.max(state.lastLocalCommitAt, Number(res.config.updatedAt || 0));
          }
          if (res.assets) state.assets = res.assets;
          if (res.asset) state.asset = res.asset;
          if (res.themes) state.themes = res.themes;
          if (res.userWallpapers) state.userWallpapers = res.userWallpapers;
          applyCssVars();
          renderWallpaper();
          if (state.panelOpen && !state.isDragging) renderPanel();
        } catch (err) {
          state.errorMsg = err?.message || '保存失败';
          if (state.panelOpen && !state.isDragging) renderPanel();
        }
      };

      if (pushTimer) {
        clearTimeout(pushTimer);
        pushTimer = null;
      }
      if (immediate) {
        void run();
      } else {
        pushTimer = setTimeout(() => {
          pushTimer = null;
          void run();
        }, 120);
      }
    }

    function togglePanel(forceState) {
      state.panelOpen = typeof forceState === 'boolean' ? forceState : !state.panelOpen;
      state.isDragging = false;
      if (!state.panelOpen) {
        const host = document.getElementById(PANEL_HOST_ID);
        if (host) host.remove();
        panelShadow = null;
        return;
      }
      state.editMode = getHostColorMode();
      renderPanel();
      void apiFetch('/api/state')
        .then((res) => {
          if (state.isDragging || Date.now() - state.lastLocalCommitAt < 1500) return;
          if (res.config) state.config = res.config;
          if (res.assets) state.assets = res.assets;
          if (res.asset) state.asset = res.asset;
          if (res.launcher) state.launcher = res.launcher;
          if (res.themes) state.themes = res.themes;
          if (res.presets) state.presets = res.presets;
          if (res.userWallpapers) state.userWallpapers = res.userWallpapers;
          if (state.panelOpen && !state.isDragging) renderPanel();
        })
        .catch(() => {});
    }

    function nativeWallpaperHasMotion(nativeSrc) {
      if (typeof nativeSrc !== 'string' || !nativeSrc.startsWith('data:image/svg+xml')) return false;
      const cacheKey = makeNativeSrcKey(nativeSrc);
      if (nativeMotionCache.has(cacheKey)) {
        return nativeMotionCache.get(cacheKey);
      }
      try {
        const idx = nativeSrc.indexOf(',');
        if (idx < 0) return false;
        const header = nativeSrc.slice(0, idx);
        const body = nativeSrc.slice(idx + 1);
        const svg = /;base64/i.test(header) ? atob(body) : decodeURIComponent(body);
        const strippedMedia = svg.replace(/@media\\s*\\([^)]*prefers-reduced-motion[^)]*\\)\\s*\\{[\\s\\S]*?\\}\\s*\\}/gi, '');
        const hasMotion = /@keyframes\\b|<(?:animate|animateTransform|animateMotion|animateColor|set)\\b/i.test(strippedMedia);
        setBoundedCache(nativeMotionCache, cacheKey, hasMotion, 6);
        return hasMotion;
      } catch {
        return false;
      }
    }

    function currentWallpaperSupportsMotion(mode = '') {
      const targetMode = mode === 'light' || mode === 'dark' ? mode : getEditMode();
      const slot = getSlotConfigLocal(targetMode);
      if (slot.wallpaperMode === 'none') return false;
      if (slot.wallpaperMode === 'preset') {
        const p = (state.presets || []).find((item) => item.id === slot.presetId);
        if (p) return Boolean(p.supportsDynamic);
      }
      if (slot.wallpaperMode === 'follow-native') {
        const nativeSrc =
          targetMode === getHostColorMode()
            ? state.lastNativeSrc || findNativeWallpaperSrc()
            : readCachedNativeSrc(targetMode);
        if (nativeSrc) return nativeWallpaperHasMotion(nativeSrc);
        return Boolean(getAssetForMode(targetMode)?.supportsMotion);
      }
      return Boolean(getAssetForMode(targetMode)?.supportsMotion);
    }

    function isLightHost() {
      const cls = document.body?.className || '';
      if (/\\btheme-light\\b/i.test(cls) || (/light/i.test(cls) && !/dark/i.test(cls))) return true;
      if (/\\btheme-dark\\b/i.test(cls) || (/dark/i.test(cls) && !/light/i.test(cls))) return false;
      const cs = document.documentElement?.style?.colorScheme || '';
      if (cs === 'light') return true;
      if (cs === 'dark') return false;
      return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
    }

    function positionPanelHost(host) {
      if (!host) return;
      const panelWidth = 348;
      const margin = 12;
      const trigger = document.getElementById(TRIGGER_ID);
      if (trigger) {
        const r = trigger.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          if (trigger.getAttribute('data-gwt-floating') === '1') {
            host.style.top = 'auto';
            host.style.left = 'auto';
            host.style.right = '16px';
            host.style.bottom = '58px';
            return;
          }
          const top = Math.min(Math.round(r.bottom + 8), Math.max(margin, window.innerHeight - 160));
          const preferredLeft = Math.round(r.right - panelWidth);
          const left = Math.max(margin, Math.min(preferredLeft, window.innerWidth - panelWidth - margin));
          host.style.top = top + 'px';
          host.style.left = left + 'px';
          host.style.right = 'auto';
          host.style.bottom = 'auto';
          return;
        }
      }
      host.style.top = '46px';
      host.style.left = Math.max(margin, window.innerWidth - panelWidth - margin) + 'px';
      host.style.right = 'auto';
      host.style.bottom = 'auto';
    }

    function escapeHtml(raw) {
      return String(raw ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    let activeSliderCleanup = null;

    function renderPanel() {
      if (!state.panelOpen || state.isDragging) return;
      if (activeSliderCleanup) {
        activeSliderCleanup();
        activeSliderCleanup = null;
      }
      let host = document.getElementById(PANEL_HOST_ID);
      if (!host) {
        host = document.createElement('div');
        host.id = PANEL_HOST_ID;
        document.body.appendChild(host);
        panelShadow = host.attachShadow({ mode: 'open' });
      }
      positionPanelHost(host);
      if (!panelShadow) return;
      let styleNode = panelShadow.getElementById('gwt-panel-style');
      if (!styleNode) {
        styleNode = document.createElement('style');
        styleNode.id = 'gwt-panel-style';
        styleNode.textContent = PANEL_SHADOW_CSS;
        panelShadow.appendChild(styleNode);
      }
      let panelRoot = panelShadow.getElementById('gwt-panel-root');
      if (!panelRoot) {
        panelRoot = document.createElement('div');
        panelRoot.id = 'gwt-panel-root';
        panelRoot.className = 'panel';
        panelShadow.appendChild(panelRoot);
      }
      const prevScrollTop = panelRoot.scrollTop || 0;

      const cfg = state.config || {};
      const hostMode = getHostColorMode();
      const editMode = getEditMode();
      const slot = getSlotConfigLocal(editMode);
      const polarity = getPolarityStatus();
      const lightClass = isLightEffective() ? 'panel light' : 'panel';

      const presetsHtml = (state.presets || [])
        .map(
          (p) =>
            '<button class="preset-btn' +
            (slot.wallpaperMode === 'preset' && slot.presetId === p.id ? ' active' : '') +
            '" data-preset="' +
            escapeHtml(p.id) +
            '">' +
            escapeHtml(p.label) +
            '</button>'
        )
        .join('');

      const wpCardsHtml = (state.userWallpapers || [])
        .slice(0, 8)
        .map((w) => {
          const isActive = slot.wallpaperMode === 'custom' && sameLocalPath(slot.customWallpaperPath, w.path);
          const safeName = escapeHtml(w.name);
          const safePath = escapeHtml(w.path);
          const thumbUrl = escapeHtml(apiUrl('/api/wallpaper', { file: w.name, motion: 'static', v: w.mtimeMs || 0 }));
          const mediaEl =
            w.kind === 'video'
              ? '<video src="' + thumbUrl + '" muted preload="metadata" playsinline></video><span class="wp-card-badge">视频</span>'
              : '<img src="' +
                thumbUrl +
                '" alt="" loading="lazy"/>' +
                (w.kind === 'animated-image' ? '<span class="wp-card-badge">动图</span>' : '');
          return (
            '<div class="wp-card' +
            (isActive ? ' active' : '') +
            '" data-use-path="' +
            safePath +
            '" title="' +
            safeName +
            '">' +
            mediaEl +
            '<span class="wp-card-name">' +
            safeName +
            '</span><button class="wp-card-del" data-del-name="' +
            safeName +
            '" title="删除">×</button></div>'
          );
        })
        .join('');

      panelRoot.className = lightClass;
      panelRoot.innerHTML =
        '<div class="header">' +
        '<div class="title">Glass Wallpaper Theme</div>' +
        '<div class="header-actions">' +
        '<label class="switch"><input type="checkbox" id="gwt-enabled"' +
        (cfg.enabled ? ' checked' : '') +
        '><span></span></label>' +
        '<button class="icon-btn" id="gwt-close" title="关闭">×</button>' +
        '</div>' +
        '</div>' +
        (state.launcher && !state.launcher.hasExternalLauncher && !state.launcher.hasOwnLauncher
          ? '<div class="section" style="padding-top:8px">' +
            '<div class="row" style="margin-bottom:6px"><span>启动器</span><span style="opacity:0.75;font-size:12px">未生成</span></div>' +
            '<div class="btn-row" style="margin-bottom:0">' +
            '<button class="btn" id="gwt-install-launcher">生成启动器</button>' +
            '</div>' +
            '</div>'
          : '') +
        '<div class="section">' +
        '<div class="section-title">外观槽位</div>' +
        '<div class="row" style="margin-bottom:8px"><span>深浅外观共用一套参数</span><label class="switch"><input type="checkbox" id="gwt-share-wp"' +
        (cfg.shareWallpaperAcrossModes ? ' checked' : '') +
        '><span></span></label></div>' +
        (!cfg.shareWallpaperAcrossModes
          ? '<div class="seg" style="margin-bottom:0">' +
            '<button data-edit-slot="light"' +
            (editMode === 'light' ? ' class="active"' : '') +
            '>' +
            (hostMode === 'light' ? '<span class="slot-dot"></span>' : '') +
            '浅色外观</button>' +
            '<button data-edit-slot="dark"' +
            (editMode === 'dark' ? ' class="active"' : '') +
            '>' +
            (hostMode === 'dark' ? '<span class="slot-dot"></span>' : '') +
            '深色外观</button>' +
            '</div>'
          : '') +
        '</div>' +
        '<div class="section">' +
        '<div class="section-title">壁纸来源</div>' +
        '<div class="seg">' +
        '<button data-mode="follow-native"' +
        (slot.wallpaperMode === 'follow-native' ? ' class="active"' : '') +
        '>跟随主题</button>' +
        '<button data-mode="preset"' +
        (slot.wallpaperMode === 'preset' ? ' class="active"' : '') +
        '>内置预设</button>' +
        '<button data-mode="custom"' +
        (slot.wallpaperMode === 'custom' ? ' class="active"' : '') +
        '>自定义</button>' +
        '<button data-mode="none"' +
        (slot.wallpaperMode === 'none' ? ' class="active"' : '') +
        '>关闭</button>' +
        '</div>' +
        (slot.wallpaperMode === 'preset' ? '<div class="preset-grid">' + presetsHtml + '</div>' : '') +
        (slot.wallpaperMode === 'custom'
          ? '<button type="button" class="dropzone" id="gwt-dropzone">' +
            '<span>选择或拖入壁纸</span>' +
            '</button>' +
            '<input type="file" id="gwt-file-input" accept="image/*,video/mp4,video/webm,video/quicktime,video/ogg,video/x-matroska,.png,.jpg,.jpeg,.webp,.gif,.apng,.avif,.svg,.bmp,.mp4,.webm,.mov,.m4v,.ogv,.mkv" style="display:none"/>' +
            (wpCardsHtml ? '<div class="wp-grid">' + wpCardsHtml + '</div>' : '')
          : '') +
        (currentWallpaperSupportsMotion(editMode) && (slot.wallpaperMode !== 'custom' || Boolean(slot.customWallpaperPath))
          ? '<div class="row" style="margin-top:8px"><span>动态效果</span><label class="switch"><input type="checkbox" id="gwt-motion"' +
            (slot.motionMode === 'dynamic' ? ' checked' : '') +
            '><span></span></label></div>'
          : '') +
        (polarity.conflict && editMode === hostMode ? '<div class="conflict-tip">' + escapeHtml(polarity.reason) + '</div>' : '') +
        (state.errorMsg ? '<div class="status-msg">' + escapeHtml(state.errorMsg) + '</div>' : '') +
        '</div>' +
        '<div class="section">' +
        '<div class="section-title">主题配色</div>' +
        '<div class="row"><span>启用自适应主题色</span><label class="switch"><input type="checkbox" id="gwt-auto-color"' +
        (cfg.autoThemeColor ? ' checked' : '') +
        '><span></span></label></div>' +
        (cfg.autoThemeColor
          ? (() => {
              const swatches =
                slot.extractedPalette && Array.isArray(slot.extractedPalette.swatches)
                  ? slot.extractedPalette.swatches
                  : [];
              const overrideUpper = String(slot.accentOverride || '').toUpperCase();
              const matchedIdx = overrideUpper
                ? swatches.findIndex((h) => String(h).toUpperCase() === overrideUpper)
                : 0;
              const isCustomAccent = Boolean(overrideUpper) && matchedIdx < 0;
              const pickerVal = (slot.accentOverride || slot.extractedPalette?.primary || '#818CF8').toUpperCase();
              const hsv = hexToHsvLocal(pickerVal);
              const hueHex = hsvToHexLocal(hsv.h, 1, 1);
              const hasEyeDropper = typeof window.EyeDropper === 'function';
              return (
                '<div class="swatch-row">' +
                swatches
                  .map(
                    (hex, idx) =>
                      '<button class="swatch-dot' +
                      (idx === matchedIdx ? ' active' : '') +
                      '" data-swatch="' +
                      (idx === 0 ? '' : hex) +
                      '" style="background:' +
                      hex +
                      '" title="' +
                      hex +
                      '"></button>'
                  )
                  .join('') +
                '<button type="button" class="color-picker-wrap' +
                (isCustomAccent || state.pickerOpen ? ' active' : '') +
                '" id="gwt-picker-toggle" title="自定义颜色">' +
                (isCustomAccent ? '<span class="color-picker-core" id="gwt-picker-core" style="background:' + pickerVal + '"></span>' : '') +
                '</button>' +
                '</div>' +
                (state.pickerOpen
                  ? '<div class="cp-popover" id="gwt-cp-popover">' +
                    '<div class="cp-sv" id="gwt-cp-sv" style="background-color:' +
                    hueHex +
                    '"><div class="cp-sv-thumb" id="gwt-cp-sv-thumb" style="left:' +
                    (hsv.s * 100).toFixed(2) +
                    '%;top:' +
                    ((1 - hsv.v) * 100).toFixed(2) +
                    '%;background:' +
                    pickerVal +
                    '"></div></div>' +
                    '<div class="cp-hue" id="gwt-cp-hue"><div class="cp-hue-thumb" id="gwt-cp-hue-thumb" style="left:' +
                    ((hsv.h / 360) * 100).toFixed(2) +
                    '%;background:' +
                    hueHex +
                    '"></div></div>' +
                    '<div class="cp-foot">' +
                    '<span class="cp-preview" id="gwt-cp-preview" style="background:' +
                    pickerVal +
                    '"></span>' +
                    '<input class="cp-hex" id="gwt-cp-hex" maxlength="7" value="' +
                    pickerVal +
                    '" spellcheck="false"/>' +
                    (hasEyeDropper
                      ? '<button type="button" class="cp-eye" id="gwt-cp-eye" title="屏幕取色"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg></button>'
                      : '') +
                    '</div>' +
                    '</div>'
                  : '')
              );
            })()
          : '') +
        '</div>' +
        '<div class="section">' +
        '<div class="section-title">壁纸参数与构图</div>' +
        '<div class="seg">' +
        '<button data-fit="cover"' +
        ((slot.wallpaperFit || 'cover') === 'cover' ? ' class="active"' : '') +
        '>铺满</button>' +
        '<button data-fit="contain"' +
        (slot.wallpaperFit === 'contain' ? ' class="active"' : '') +
        '>完整显示</button>' +
        '<button data-fit="fill"' +
        (slot.wallpaperFit === 'fill' ? ' class="active"' : '') +
        '>拉伸</button>' +
        '</div>' +
        '<div class="slider-block"><div class="slider-head"><span>画面缩放</span><span class="slider-val" id="val-wp-scale">' +
        Math.round((slot.wallpaperScale ?? 1) * 100) +
        '%</span></div><input type="range" id="rng-wp-scale" min="50" max="200" value="' +
        Math.round((slot.wallpaperScale ?? 1) * 100) +
        '"></div>' +
        '<div class="slider-block"><div class="slider-head"><span>水平位置</span><span class="slider-val" id="val-wp-ox">' +
        Number(slot.wallpaperOffsetX || 0) +
        '%</span></div><input type="range" id="rng-wp-ox" min="-50" max="50" value="' +
        Number(slot.wallpaperOffsetX || 0) +
        '"></div>' +
        '<div class="slider-block"><div class="slider-head"><span>垂直位置</span><span class="slider-val" id="val-wp-oy">' +
        Number(slot.wallpaperOffsetY || 0) +
        '%</span></div><input type="range" id="rng-wp-oy" min="-50" max="50" value="' +
        Number(slot.wallpaperOffsetY || 0) +
        '"></div>' +
        '<div class="slider-block"><div class="slider-head"><span>壁纸透明度</span><span class="slider-val" id="val-wp-op">' +
        Math.round((1 - (slot.wallpaperOpacity ?? 0.85)) * 100) +
        '%</span></div><input type="range" id="rng-wp-op" min="0" max="100" value="' +
        Math.round((1 - (slot.wallpaperOpacity ?? 0.85)) * 100) +
        '"></div>' +
        '<div class="slider-block"><div class="slider-head"><span>背景压暗</span><span class="slider-val" id="val-wp-dim">' +
        Math.round((slot.wallpaperDim ?? 0.14) * 100) +
        '%</span></div><input type="range" id="rng-wp-dim" min="0" max="100" value="' +
        Math.round((slot.wallpaperDim ?? 0.14) * 100) +
        '"></div>' +
        '<div class="slider-block"><div class="slider-head"><span>壁纸模糊</span><span class="slider-val" id="val-wp-blur">' +
        Number(slot.wallpaperBlur || 0) +
        'px</span></div><input type="range" id="rng-wp-blur" min="0" max="36" value="' +
        Number(slot.wallpaperBlur || 0) +
        '"></div>' +
        '</div>' +
        '<div class="section">' +
        '<div class="section-title">侧边栏延伸</div>' +
        '<div class="row"><span>壁纸扩展到侧边栏</span><label class="switch"><input type="checkbox" id="gwt-sidebar"' +
        (slot.extendSidebar !== false ? ' checked' : '') +
        '><span></span></label></div>' +
        '<div class="slider-block"><div class="slider-head"><span>侧边栏遮罩透明度</span><span class="slider-val" id="val-sb-op">' +
        Math.round((1 - (slot.sidebarOpacity ?? 0.22)) * 100) +
        '%</span></div><input type="range" id="rng-sb-op" min="0" max="100" value="' +
        Math.round((1 - (slot.sidebarOpacity ?? 0.22)) * 100) +
        '"></div>' +
        '<div class="slider-block"><div class="slider-head"><span>侧边栏磨砂模糊</span><span class="slider-val" id="val-sb-blur">' +
        Number(slot.sidebarBlur ?? 6) +
        'px</span></div><input type="range" id="rng-sb-blur" min="0" max="36" value="' +
        Number(slot.sidebarBlur ?? 6) +
        '"></div>' +
        '</div>' +
        '<div class="section">' +
        '<div class="section-title">磨砂回复气泡</div>' +
        '<div class="row"><span>每次回复添加磨砂气泡</span><label class="switch"><input type="checkbox" id="gwt-ab"' +
        (slot.assistantBubbleEnabled !== false ? ' checked' : '') +
        '><span></span></label></div>' +
        '<div class="row"><span>同步用户输入气泡磨砂</span><label class="switch"><input type="checkbox" id="gwt-ub"' +
        (slot.syncUserBubble !== false ? ' checked' : '') +
        '><span></span></label></div>' +
        '<div class="slider-block"><div class="slider-head"><span>气泡透明度</span><span class="slider-val" id="val-bb-op">' +
        Math.round((1 - (slot.bubbleOpacity ?? 0.56)) * 100) +
        '%</span></div><input type="range" id="rng-bb-op" min="0" max="100" value="' +
        Math.round((1 - (slot.bubbleOpacity ?? 0.56)) * 100) +
        '"></div>' +
        '<div class="slider-block"><div class="slider-head"><span>气泡磨砂模糊</span><span class="slider-val" id="val-bb-blur">' +
        Number(slot.bubbleBlur ?? 8) +
        'px</span></div><input type="range" id="rng-bb-blur" min="0" max="36" value="' +
        Number(slot.bubbleBlur ?? 8) +
        '"></div>' +
        '<div class="slider-block"><div class="slider-head"><span>气泡圆角</span><span class="slider-val" id="val-bb-rad">' +
        Number(slot.bubbleRadius ?? 20) +
        'px</span></div><input type="range" id="rng-bb-rad" min="0" max="32" value="' +
        Number(slot.bubbleRadius ?? 20) +
        '"></div>' +
        '<div class="slider-block"><div class="slider-head"><span>镜面高光强度</span><span class="slider-val" id="val-lg-spec">' +
        Math.round((slot.specularIntensity ?? 0.75) * 100) +
        '%</span></div><input type="range" id="rng-lg-spec" min="0" max="100" value="' +
        Math.round((slot.specularIntensity ?? 0.75) * 100) +
        '"></div>' +
        '<div class="slider-block"><div class="slider-head"><span>玻璃色泽增艳</span><span class="slider-val" id="val-lg-sat">' +
        Math.round((slot.glassSaturation ?? 0.45) * 100) +
        '%</span></div><input type="range" id="rng-lg-sat" min="0" max="100" value="' +
        Math.round((slot.glassSaturation ?? 0.45) * 100) +
        '"></div>' +
        '</div>' +
        '<div class="section">' +
        '<div class="section-title">文件快捷操作</div>' +
        '<div class="row"><span>产物与侧栏快捷打开</span><label class="switch"><input type="checkbox" id="gwt-file-actions"' +
        (cfg.fileQuickActions !== false ? ' checked' : '') +
        '><span></span></label></div>' +
        (cfg.fileQuickActions !== false
          ? (() => {
              const rules = cfg.fileOpenRules && typeof cfg.fileOpenRules === 'object' ? cfg.fileOpenRules : {};
              const ruleEntries = Object.entries(rules);
              const quickExts = ['.md', '.pdf', '.docx', '.xlsx', '.html', '.json'];
              const rulesHtml = ruleEntries.length
                ? '<div class="rule-list">' +
                  ruleEntries
                    .map(([ext, app]) => {
                      const safeExt = escapeHtml(ext);
                      const extLabel = ext === '*' ? '其他' : safeExt;
                      const appName = escapeHtml(formatOpenAppName(app));
                      const safeApp = escapeHtml(app);
                      return (
                        '<div class="rule-item"><span class="rule-ext">' +
                        extLabel +
                        '</span><span class="rule-app" title="' +
                        safeApp +
                        '">' +
                        appName +
                        '</span><button type="button" class="rule-act" data-rule-pick="' +
                        safeExt +
                        '">更换</button><button type="button" class="rule-del" data-rule-del="' +
                        safeExt +
                        '" title="删除">×</button></div>'
                      );
                    })
                    .join('') +
                  '</div>'
                : '';
              const chipsHtml =
                '<div class="ext-chips">' +
                quickExts
                  .map(
                    (ext) =>
                      '<button type="button" class="ext-chip' +
                      (rules[ext] ? ' configured' : '') +
                      '" data-quick-ext="' +
                      ext +
                      '">' +
                      ext +
                      '</button>'
                  )
                  .join('') +
                '</div>';
              return (
                '<div class="seg" style="margin-bottom:0">' +
                '<button data-file-open-mode="system"' +
                (cfg.fileOpenMode !== 'custom' ? ' class="active"' : '') +
                '>系统默认</button>' +
                '<button data-file-open-mode="custom"' +
                (cfg.fileOpenMode === 'custom' ? ' class="active"' : '') +
                '>按格式指定</button>' +
                '</div>' +
                (cfg.fileOpenMode === 'custom'
                  ? rulesHtml +
                    chipsHtml +
                    '<div class="app-row">' +
                    '<input type="text" class="app-input" id="gwt-file-open-ext" placeholder="扩展名，如 md, pdf" spellcheck="false"/>' +
                    '<button type="button" class="btn" id="gwt-pick-app" style="flex:0 0 auto">选择程序</button>' +
                    '</div>'
                  : '')
              );
            })()
          : '') +
        '</div>' +
        '<div class="footer"><button class="btn" id="gwt-reset" style="flex:0 0 auto">恢复默认</button></div>';

      const $ = (sel) => panelShadow.querySelector(sel);

      $('#gwt-close')?.addEventListener('click', () => togglePanel(false));
      $('#gwt-install-launcher')?.addEventListener('click', async () => {
        try {
          const res = await apiFetch('/api/launcher/install', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
          });
          if (res.status) state.launcher = res.status;
          renderPanel();
        } catch (err) {
          state.errorMsg = err?.message || '生成启动器失败';
          renderPanel();
        }
      });
      $('#gwt-enabled')?.addEventListener('change', (e) => commitPatch({ enabled: e.target.checked }, true));
      $('#gwt-file-actions')?.addEventListener('change', (e) => {
        commitPatch({ fileQuickActions: e.target.checked }, true);
        if (!e.target.checked) closeFileContextMenu();
        syncSidebarRevealButtons();
        renderPanel();
      });
      panelShadow.querySelectorAll('[data-file-open-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextMode = btn.dataset.fileOpenMode === 'custom' ? 'custom' : 'system';
          if ((cfg.fileOpenMode === 'custom' ? 'custom' : 'system') === nextMode) return;
          commitPatch({ fileOpenMode: nextMode }, true);
          renderPanel();
        });
      });
      const pickPanelAppForExts = async (extInput) => {
        const raw = String(extInput || '').trim();
        if (!raw) {
          state.errorMsg = '请先输入文件扩展名，如 md 或 pdf';
          renderPanel();
          $('#gwt-file-open-ext')?.focus();
          return;
        }
        try {
          const res = await apiFetch('/api/pick-app', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ extInput: raw }),
          });
          if (!res.cancelled && res.config) {
            state.config = res.config;
            state.lastLocalCommitAt = Math.max(state.lastLocalCommitAt, Number(res.config.updatedAt || 0));
            state.errorMsg = '';
            renderPanel();
          }
        } catch (err) {
          state.errorMsg = err?.message || '选择程序失败';
          renderPanel();
        }
      };
      const openExtInp = $('#gwt-file-open-ext');
      panelShadow.querySelectorAll('[data-quick-ext]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (openExtInp) {
            openExtInp.value = btn.dataset.quickExt || '';
            openExtInp.focus();
          }
        });
      });
      openExtInp?.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') void pickPanelAppForExts(openExtInp.value);
      });
      $('#gwt-pick-app')?.addEventListener('click', () => {
        void pickPanelAppForExts(openExtInp ? openExtInp.value : '');
      });
      panelShadow.querySelectorAll('[data-rule-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          void pickPanelAppForExts(btn.dataset.rulePick || '');
        });
      });
      panelShadow.querySelectorAll('[data-rule-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ext = btn.dataset.ruleDel || '';
          const nextRules = { ...(state.config?.fileOpenRules || {}) };
          delete nextRules[ext];
          commitPatch({ fileOpenRules: nextRules }, true);
          renderPanel();
        });
      });
      $('#gwt-share-wp')?.addEventListener('change', (e) => {
        commitPatch({ shareWallpaperAcrossModes: e.target.checked }, true, editMode);
        renderPanel();
      });
      panelShadow.querySelectorAll('[data-edit-slot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.editMode = btn.dataset.editSlot === 'light' ? 'light' : 'dark';
          state.pickerOpen = false;
          renderPanel();
        });
      });
      $('#gwt-auto-color')?.addEventListener('change', (e) => {
        if (!e.target.checked) state.pickerOpen = false;
        commitPatch({ autoThemeColor: e.target.checked }, true);
        renderPanel();
      });
      panelShadow.querySelectorAll('[data-swatch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.pickerOpen = false;
          commitPatch({ accentOverride: btn.dataset.swatch || '', autoThemeColor: true }, true, editMode);
          renderPanel();
        });
      });
      $('#gwt-picker-toggle')?.addEventListener('click', () => {
        state.pickerOpen = !state.pickerOpen;
        renderPanel();
      });
      if (state.pickerOpen) {
        const svEl = $('#gwt-cp-sv');
        const svThumb = $('#gwt-cp-sv-thumb');
        const hueEl = $('#gwt-cp-hue');
        const hueThumb = $('#gwt-cp-hue-thumb');
        const prevEl = $('#gwt-cp-preview');
        const hexEl = $('#gwt-cp-hex');
        const coreEl = $('#gwt-picker-core');
        let curHsv = hexToHsvLocal(slot.accentOverride || slot.extractedPalette?.primary || '#818CF8');

        const syncPickerUi = (commit) => {
          const hex = hsvToHexLocal(curHsv.h, curHsv.s, curHsv.v);
          const hueHex = hsvToHexLocal(curHsv.h, 1, 1);
          if (svEl) svEl.style.backgroundColor = hueHex;
          if (svThumb) {
            svThumb.style.left = (curHsv.s * 100).toFixed(2) + '%';
            svThumb.style.top = ((1 - curHsv.v) * 100).toFixed(2) + '%';
            svThumb.style.background = hex;
          }
          if (hueThumb) {
            hueThumb.style.left = ((curHsv.h / 360) * 100).toFixed(2) + '%';
            hueThumb.style.background = hueHex;
          }
          if (prevEl) prevEl.style.background = hex;
          if (coreEl) coreEl.style.background = hex;
          if (hexEl && panelShadow.activeElement !== hexEl) hexEl.value = hex;
          if (commit) {
            commitPatch({ accentOverride: hex, autoThemeColor: true }, true, editMode);
          }
        };

        const bindPad = (el, onMove) => {
          if (!el) return;
          const handle = (ev, commit) => {
            const r = el.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) return;
            const x = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
            const y = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
            onMove(x, y);
            syncPickerUi(commit);
          };
          el.addEventListener('pointerdown', (ev) => {
            ev.preventDefault();
            state.isDragging = true;
            try { el.setPointerCapture(ev.pointerId); } catch {}
            handle(ev, false);
          });
          el.addEventListener('pointermove', (ev) => {
            if (!state.isDragging) return;
            handle(ev, false);
          });
          const finish = (ev) => {
            if (!state.isDragging) return;
            state.isDragging = false;
            try { el.releasePointerCapture(ev.pointerId); } catch {}
            handle(ev, true);
          };
          el.addEventListener('pointerup', finish);
          el.addEventListener('pointercancel', finish);
        };

        bindPad(svEl, (x, y) => {
          curHsv.s = x;
          curHsv.v = 1 - y;
        });
        bindPad(hueEl, (x) => {
          curHsv.h = x * 360;
        });

        const applyHexInput = () => {
          const val = String(hexEl?.value || '').trim();
          const m = val.match(/^#?([0-9a-fA-F]{6})$/);
          if (!m) {
            if (hexEl) hexEl.value = hsvToHexLocal(curHsv.h, curHsv.s, curHsv.v);
            return;
          }
          const normalized = '#' + m[1].toUpperCase();
          curHsv = hexToHsvLocal(normalized);
          syncPickerUi(true);
        };
        hexEl?.addEventListener('change', applyHexInput);
        hexEl?.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') applyHexInput();
        });

        $('#gwt-cp-eye')?.addEventListener('click', async () => {
          try {
            const eye = new window.EyeDropper();
            const picked = await eye.open();
            if (picked?.sRGBHex) {
              curHsv = hexToHsvLocal(picked.sRGBHex);
              syncPickerUi(true);
              renderPanel();
            }
          } catch {}
        });
      }
      $('#gwt-sidebar')?.addEventListener('change', (e) => commitPatch({ extendSidebar: e.target.checked }, true, editMode));
      $('#gwt-ab')?.addEventListener('change', (e) => commitPatch({ assistantBubbleEnabled: e.target.checked }, true, editMode));
      $('#gwt-ub')?.addEventListener('change', (e) => commitPatch({ syncUserBubble: e.target.checked }, true, editMode));

      panelShadow.querySelectorAll('[data-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextMode = btn.dataset.mode;
          if (slot.wallpaperMode === nextMode) return;
          const isHostEdit = editMode === hostMode || Boolean(state.config?.shareWallpaperAcrossModes);
          let patchPayload = { wallpaperMode: nextMode };
          let willExtract = isHostEdit && nextMode !== 'none';

          if (nextMode === 'follow-native') {
            const nativeSrc =
              editMode === hostMode
                ? findNativeWallpaperSrc() || readCachedNativeSrc(editMode)
                : readCachedNativeSrc(editMode);
            const nativeKey = nativeSrc ? 'img:native:' + editMode + ':' + makeNativeSrcKey(nativeSrc) : '';
            const cachedPal = nativeKey ? nativePaletteCache.get(nativeKey) : null;
            if (cachedPal) {
              willExtract = false;
              const fullPal = { ...cachedPal, sourceKey: nativeKey };
              state.lastExtractedKeyByMode[editMode] = nativeKey;
              applyLocalPatch({ extractedPalette: fullPal }, editMode);
              patchPayload = { wallpaperMode: nextMode, extractedPalette: fullPal, clientWillExtract: false };
            } else {
              state.lastExtractedKeyByMode[editMode] = '';
              applyLocalPatch(
                {
                  extractedPalette: {
                    ...(slot.extractedPalette || {}),
                    sourceKey: '',
                  },
                },
                editMode
              );
              patchPayload = { wallpaperMode: nextMode, clientWillExtract: willExtract };
            }
          } else if (nextMode === 'preset') {
            const presetMeta = (state.presets || []).find((p) => p.id === slot.presetId);
            const expectedTone =
              editMode === 'light'
                ? presetMeta?.lightTone || presetMeta?.defaultTone || ''
                : presetMeta?.defaultTone || '';
            const hasCanonical = Boolean(expectedTone);
            willExtract = !hasCanonical && isHostEdit;
            state.lastExtractedKeyByMode[editMode] = '';
            applyLocalPatch(
              {
                extractedPalette: {
                  ...(slot.extractedPalette || {}),
                  sourceKey: hasCanonical ? 'preset:' + editMode + ':' + slot.presetId : '',
                  tone: expectedTone,
                },
              },
              editMode
            );
            patchPayload = { wallpaperMode: nextMode, clientWillExtract: willExtract };
          } else {
            state.lastExtractedKeyByMode[editMode] = '';
            applyLocalPatch(
              {
                extractedPalette: {
                  ...(slot.extractedPalette || {}),
                  sourceKey: '',
                  tone: nextMode === 'none' ? '' : (slot.extractedPalette?.tone || ''),
                },
              },
              editMode
            );
            patchPayload = { wallpaperMode: nextMode, clientWillExtract: willExtract };
          }

          state.pendingForceExtract = willExtract;
          panelShadow.querySelectorAll('[data-mode]').forEach((el) => {
            el.classList.toggle('active', el.dataset.mode === nextMode);
          });
          commitPatch(patchPayload, true, editMode, { deferCssUntilSaved: nextMode !== 'none' });
        });
      });

      panelShadow.querySelectorAll('[data-fit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          commitPatch({ wallpaperFit: btn.dataset.fit }, true, editMode);
          renderPanel();
        });
      });

      panelShadow.querySelectorAll('[data-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetId = btn.dataset.preset;
          const alreadySelected = slot.wallpaperMode === 'preset' && slot.presetId === targetId;
          if (alreadySelected) {
            const needsReset =
              (slot.wallpaperFit || 'cover') !== 'cover' ||
              Number(slot.wallpaperScale ?? 1) !== 1 ||
              Number(slot.wallpaperOffsetX || 0) !== 0 ||
              Number(slot.wallpaperOffsetY || 0) !== 0;
            if (!needsReset) return;
            commitPatch(
              {
                wallpaperFit: 'cover',
                wallpaperScale: 1,
                wallpaperOffsetX: 0,
                wallpaperOffsetY: 0,
              },
              true,
              editMode
            );
            renderPanel();
            return;
          }
          const presetMeta = (state.presets || []).find((p) => p.id === targetId);
          const expectedTone =
            editMode === 'light'
              ? presetMeta?.lightTone || presetMeta?.defaultTone || ''
              : presetMeta?.defaultTone || '';
          const hasCanonicalPresetPalette = Boolean(expectedTone);
          const willExtract =
            !hasCanonicalPresetPalette &&
            (editMode === hostMode || Boolean(state.config?.shareWallpaperAcrossModes));
          state.pendingForceExtract = willExtract;
          state.lastExtractedKeyByMode[editMode] = '';
          applyLocalPatch(
            {
              extractedPalette: {
                ...(slot.extractedPalette || {}),
                sourceKey: hasCanonicalPresetPalette ? 'preset:' + editMode + ':' + targetId : '',
                tone: expectedTone,
              },
            },
            editMode
          );
          panelShadow.querySelectorAll('[data-preset]').forEach((el) => {
            el.classList.toggle('active', el.dataset.preset === targetId);
          });
          commitPatch(
            {
              wallpaperMode: 'preset',
              presetId: targetId,
              wallpaperFit: 'cover',
              wallpaperScale: 1,
              wallpaperOffsetX: 0,
              wallpaperOffsetY: 0,
              clientWillExtract: willExtract,
            },
            true,
            editMode,
            { deferCssUntilSaved: true }
          );
        });
      });

      $('#gwt-motion')?.addEventListener('change', (e) => {
        commitPatch({ motionMode: e.target.checked ? 'dynamic' : 'static' }, true, editMode);
      });

      const uploadWallpaperFile = async (file) => {
        if (!file) return;
        try {
          const buf = await file.arrayBuffer();
          const res = await apiFetch('/api/upload', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/octet-stream',
              'X-Filename': encodeURIComponent(file.name),
              'X-Target-Mode': editMode,
            },
            body: buf,
          });
          if (res.config) state.config = res.config;
          if (res.assets) state.assets = res.assets;
          if (res.asset) state.asset = res.asset;
          if (res.themes) state.themes = res.themes;
          if (res.userWallpapers) state.userWallpapers = res.userWallpapers;
          state.pendingForceExtract = true;
          state.lastExtractedKeyByMode[editMode] = '';
          state.errorMsg = '';
          applyCssVars();
          renderWallpaper();
          renderPanel();
        } catch (err) {
          state.errorMsg = err?.message || '导入失败';
          renderPanel();
        }
      };

      const dropzone = $('#gwt-dropzone');
      dropzone?.addEventListener('click', () => $('#gwt-file-input')?.click());
      dropzone?.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
      dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
      dropzone?.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        const file = e.dataTransfer?.files?.[0];
        if (file) void uploadWallpaperFile(file);
      });

      $('#gwt-file-input')?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (file) void uploadWallpaperFile(file);
      });

      panelShadow.querySelectorAll('[data-use-path]').forEach((el) => {
        el.addEventListener('click', () => {
          state.pendingForceExtract = true;
          state.lastExtractedKeyByMode[editMode] = '';
          commitPatch(
            {
              wallpaperMode: 'custom',
              customWallpaperPath: el.dataset.usePath,
              wallpaperFit: 'cover',
              wallpaperScale: 1,
              wallpaperOffsetX: 0,
              wallpaperOffsetY: 0,
            },
            true,
            editMode
          );
        });
      });

      panelShadow.querySelectorAll('[data-del-name]').forEach((el) => {
        el.addEventListener('click', async (ev) => {
          ev.stopPropagation();
          try {
            const res = await apiFetch('/api/user-wallpaper?name=' + encodeURIComponent(el.dataset.delName), {
              method: 'DELETE',
            });
            if (res.userWallpapers) state.userWallpapers = res.userWallpapers;
            renderPanel();
          } catch {}
        });
      });

      const bindSlider = (inputSel, valSel, key, transform, format) => {
        const inp = $(inputSel);
        const lbl = $(valSel);
        if (!inp) return;
        const removeGlobalListeners = () => {
          window.removeEventListener('pointerup', finishDrag);
          window.removeEventListener('blur', finishDrag);
          if (activeSliderCleanup === removeGlobalListeners) {
            activeSliderCleanup = null;
          }
        };
        const finishDrag = () => {
          removeGlobalListeners();
          if (!state.isDragging) return;
          state.isDragging = false;
          const raw = Number(inp.value);
          if (lbl) lbl.textContent = format(raw);
          const val = transform(raw);
          applySingleCssVar(key, val);
          persistSilentPatch({ [key]: val });
          scheduleSidebarPreblurUpdate(null, 80);
        };
        inp.addEventListener('pointerdown', () => {
          if (activeSliderCleanup) activeSliderCleanup();
          state.isDragging = true;
          if (
            key === 'wallpaperOpacity' ||
            key === 'wallpaperDim' ||
            key === 'wallpaperBlur' ||
            key === 'wallpaperScale' ||
            key === 'wallpaperOffsetX' ||
            key === 'wallpaperOffsetY' ||
            key === 'sidebarBlur' ||
            key === 'glassSaturation'
          ) {
            disableSidebarPreblur();
          }
          activeSliderCleanup = removeGlobalListeners;
          window.addEventListener('pointerup', finishDrag);
          window.addEventListener('blur', finishDrag);
        });
        inp.addEventListener('input', () => {
          const raw = Number(inp.value);
          if (lbl) lbl.textContent = format(raw);
          previewSliderValue(key, transform(raw));
        });
        inp.addEventListener('change', () => {
          removeGlobalListeners();
          state.isDragging = false;
          const raw = Number(inp.value);
          if (lbl) lbl.textContent = format(raw);
          const val = transform(raw);
          applySingleCssVar(key, val);
          persistSilentPatch({ [key]: val });
        });
        inp.addEventListener('pointercancel', finishDrag);
      };

      const panelBox = panelShadow.querySelector('.panel');
      if (panelBox && prevScrollTop > 0) {
        panelBox.scrollTop = prevScrollTop;
      }

      bindSlider('#rng-wp-scale', '#val-wp-scale', 'wallpaperScale', (v) => v / 100, (v) => v + '%');
      bindSlider('#rng-wp-ox', '#val-wp-ox', 'wallpaperOffsetX', (v) => v, (v) => v + '%');
      bindSlider('#rng-wp-oy', '#val-wp-oy', 'wallpaperOffsetY', (v) => v, (v) => v + '%');
      bindSlider('#rng-wp-op', '#val-wp-op', 'wallpaperOpacity', (v) => Math.round((100 - v)) / 100, (v) => v + '%');
      bindSlider('#rng-wp-dim', '#val-wp-dim', 'wallpaperDim', (v) => v / 100, (v) => v + '%');
      bindSlider('#rng-wp-blur', '#val-wp-blur', 'wallpaperBlur', (v) => v, (v) => v + 'px');
      bindSlider('#rng-sb-op', '#val-sb-op', 'sidebarOpacity', (v) => Math.round((100 - v)) / 100, (v) => v + '%');
      bindSlider('#rng-sb-blur', '#val-sb-blur', 'sidebarBlur', (v) => v, (v) => v + 'px');
      bindSlider('#rng-bb-op', '#val-bb-op', 'bubbleOpacity', (v) => Math.round((100 - v)) / 100, (v) => v + '%');
      bindSlider('#rng-bb-blur', '#val-bb-blur', 'bubbleBlur', (v) => v, (v) => v + 'px');
      bindSlider('#rng-bb-rad', '#val-bb-rad', 'bubbleRadius', (v) => v, (v) => v + 'px');
      bindSlider('#rng-lg-spec', '#val-lg-spec', 'specularIntensity', (v) => v / 100, (v) => v + '%');
      bindSlider('#rng-lg-sat', '#val-lg-sat', 'glassSaturation', (v) => v / 100, (v) => v + '%');

      $('#gwt-reset')?.addEventListener('click', async () => {
        try {
          const res = await apiFetch('/api/reset', { method: 'POST' });
          if (res.config) state.config = res.config;
          if (res.assets) state.assets = res.assets;
          if (res.asset) state.asset = res.asset;
          if (res.themes) state.themes = res.themes;
          state.lastExtractedKeyByMode = { dark: '', light: '' };
          applyCssVars();
          renderWallpaper();
          renderPanel();
        } catch {}
      });
    }

    const IS_MAC_HOST = /mac/i.test(navigator.platform || navigator.userAgent || '');
    const IS_WIN_HOST = /win/i.test(navigator.platform || navigator.userAgent || '');
    const REVEAL_ACTION_LABEL = IS_MAC_HOST ? '在访达中打开' : IS_WIN_HOST ? '在文件资源管理器中显示' : '在文件管理器中显示';
    const REVEAL_MENU_LABEL = IS_MAC_HOST ? '在“访达”中显示' : IS_WIN_HOST ? '在文件资源管理器中显示' : '在文件管理器中显示';
    const NATIVE_REVEAL_LABEL_RE = /访达|Finder|文件资源管理器|File Explorer|文件管理器|File Manager/i;
    const MENU_ITEM_ATTR = 'data-agy-gwt-menu-item';
    let finderSvgSeq = 0;

    function sameLocalPath(a, b) {
      const sa = String(a || '').trim();
      const sb = String(b || '').trim();
      if (!sa || !sb) return sa === sb;
      if (IS_WIN_HOST) {
        return sa.replace(/\\//g, '\\\\').replace(/\\\\+$/, '').toLowerCase() === sb.replace(/\\//g, '\\\\').replace(/\\\\+$/, '').toLowerCase();
      }
      return sa.replace(/\\/+$/, '') === sb.replace(/\\/+$/, '');
    }

    function makeFinderIconSvg(size = 16) {
      if (IS_MAC_HOST) {
        const idA = 'agy-gwt-fa-' + (++finderSvgSeq);
        const idB = 'agy-gwt-fb-' + finderSvgSeq;
        return (
          '<svg xmlns="http://www.w3.org/2000/svg" width="' +
          size +
          '" height="' +
          size +
          '" viewBox="0 0 512 512" aria-hidden="true" class="shrink-0">' +
          '<defs>' +
          '<linearGradient id="' + idA + '" x2="0" y1="100%"><stop offset="0" stop-color="#1e73f2"/><stop offset="1" stop-color="#19d3fd"/></linearGradient>' +
          '<linearGradient id="' + idB + '" x2="0" y1="100%"><stop offset="0" stop-color="#dbe9f4"/><stop offset="1" stop-color="#f7f6f6"/></linearGradient>' +
          '</defs>' +
          '<rect width="512" height="512" rx="15%" fill="url(#' + idA + ')"/>' +
          '<path fill="url(#' + idB + ')" d="M435.2 0H274.4c-21.2 49.2-59.2 129.6-60.8 283.4a9.9 9.9 0 0010 10.1h58.7a9.9 9.9 0 019.9 10.2A933.3 933.3 0 00311.3 512h123.9a76.8 76.8 0 0076.8-76.8V76.8A76.8 76.8 0 00435.2 0z"/>' +
          '<path fill="none" stroke="#000000" stroke-linecap="round" stroke-width="20" d="M371 149v34m-229-34v34m263.4 147.2a215.2 215.2 0 01-298.8 0"/>' +
          '</svg>'
        );
      }
      if (IS_WIN_HOST) {
        const idW1 = 'agy-gwt-wa-' + (++finderSvgSeq);
        const idW2 = 'agy-gwt-wb-' + finderSvgSeq;
        return (
          '<svg xmlns="http://www.w3.org/2000/svg" width="' +
          size +
          '" height="' +
          size +
          '" viewBox="0 0 24 24" aria-hidden="true" class="shrink-0">' +
          '<defs>' +
          '<linearGradient id="' + idW1 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7c852"/><stop offset="1" stop-color="#d89b1d"/></linearGradient>' +
          '<linearGradient id="' + idW2 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe17d"/><stop offset="1" stop-color="#f4b938"/></linearGradient>' +
          '</defs>' +
          '<path fill="url(#' + idW1 + ')" d="M2.5 5.5A2 2 0 0 1 4.5 3.5h4.3a2 2 0 0 1 1.4.58l1.2 1.2a2 2 0 0 0 1.4.58h6.7a2 2 0 0 1 2 2v1.64H2.5V5.5Z"/>' +
          '<rect x="2" y="7.5" width="20" height="12.5" rx="2.2" fill="url(#' + idW2 + ')"/>' +
          '<rect x="7.5" y="15.4" width="9" height="4.6" rx="1.1" fill="#0078d4"/>' +
          '</svg>'
        );
      }
      return (
        '<svg width="' +
        size +
        '" height="' +
        size +
        '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0">' +
        '<path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.9a2 2 0 0 1 1.56.75l1.08 1.35a2 2 0 0 0 1.56.75H18.5A2.5 2.5 0 0 1 21 9.35V17.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z"/>' +
        '</svg>'
      );
    }

    const OPEN_DEFAULT_ICON_SVG =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0"><path d="M14 4h6v6"/><path d="M10 14 20 4"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></svg>';
    const COPY_PATH_ICON_SVG =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';

    function formatOpenAppName(raw) {
      const cleaned = String(raw || '').trim().replace(/[\\\\/]+$/, '');
      if (!cleaned) return '';
      const segs = cleaned.split(/[\\\\/]/);
      const base = segs[segs.length - 1] || cleaned;
      return base.replace(/\\.(?:app|exe|lnk|cmd|bat)$/i, '');
    }

    function extractLowerExt(rawPath) {
      const plain = uriToDisplayPath(rawPath).replace(/(?::\\d+){1,2}$/, '');
      const segs = plain.split(/[\\\\/]/);
      const base = segs[segs.length - 1] || '';
      const dotIdx = base.lastIndexOf('.');
      if (dotIdx <= 0 || dotIdx === base.length - 1) return '';
      return base.slice(dotIdx).toLowerCase();
    }

    function resolveCustomOpenApp(rawPath) {
      const cfg = state.config || {};
      if (cfg.fileOpenMode !== 'custom') return '';
      const rules = cfg.fileOpenRules && typeof cfg.fileOpenRules === 'object' ? cfg.fileOpenRules : {};
      const ext = extractLowerExt(rawPath);
      if (ext && rules[ext]) return String(rules[ext]);
      if (rules['*']) return String(rules['*']);
      return '';
    }

    function getOpenActionLabel(rawPath) {
      const matchedApp = resolveCustomOpenApp(rawPath);
      if (matchedApp) {
        const appName = formatOpenAppName(matchedApp);
        if (appName) return '用 ' + appName + ' 打开';
      }
      return '默认打开';
    }

    let fileToastTimer = null;
    let sidePanelObserver = null;
    let observedSidePanelEl = null;
    let sidebarRevealRaf = 0;
    let bodyMenuObserver = null;
    let overflowMenuRaf = 0;

    function isFileQuickActionsEnabled() {
      return state.config?.fileQuickActions !== false;
    }

    function showFileToast(msg) {
      if (state.disposed || !msg) return;
      let el = document.getElementById(FILE_TOAST_ID);
      if (!el) {
        el = document.createElement('div');
        el.id = FILE_TOAST_ID;
        document.body.appendChild(el);
      }
      const floatingTrigger = document.querySelector('#' + TRIGGER_ID + '[data-gwt-floating="1"]');
      el.style.bottom = floatingTrigger ? '60px' : '18px';
      el.textContent = String(msg);
      if (fileToastTimer) clearTimeout(fileToastTimer);
      fileToastTimer = setTimeout(() => {
        fileToastTimer = null;
        const cur = document.getElementById(FILE_TOAST_ID);
        if (cur) cur.remove();
      }, 2200);
    }

    function extractLocalFileUri(raw) {
      if (typeof raw !== 'string') return '';
      const trimmed = raw.trim();
      if (!trimmed) return '';
      if (/^file:\\/\\//i.test(trimmed)) return trimmed;
      if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^[a-zA-Z]:[\\\\/]/.test(trimmed)) {
        return '';
      }
      if (
        trimmed.startsWith('/') ||
        trimmed.startsWith('~/') ||
        trimmed.startsWith('~\\\\') ||
        /^[a-zA-Z]:[\\\\/]/.test(trimmed) ||
        /^\\\\\\\\[^\\\\]+\\\\[^\\\\]+/.test(trimmed)
      ) {
        return trimmed;
      }
      return '';
    }

    function uriToDisplayPath(raw) {
      const s = String(raw || '').trim();
      if (!s) return '';
      if (/^file:\\/\\//i.test(s)) {
        try {
          const parsed = new URL(s);
          let p = parsed.pathname || '';
          try {
            p = decodeURIComponent(p);
          } catch {}
          if (parsed.hostname && parsed.hostname.toLowerCase() !== 'localhost') {
            return '\\\\\\\\' + parsed.hostname + p.replace(/\\//g, '\\\\');
          }
          if (/^\\/[a-zA-Z]:/.test(p)) {
            p = p.slice(1);
            return IS_WIN_HOST ? p.replace(/\\//g, '\\\\') : p;
          }
          return IS_WIN_HOST ? p.replace(/\\//g, '\\\\') : p;
        } catch {
          const noQuery = s.split(/[?#]/)[0];
          let p = noQuery.replace(/^file:\\/\\/(?:localhost)?/i, '');
          try {
            p = decodeURIComponent(p);
          } catch {}
          if (/^\\/[a-zA-Z]:/.test(p)) p = p.slice(1);
          return IS_WIN_HOST ? p.replace(/\\//g, '\\\\') : p;
        }
      }
      return IS_WIN_HOST && /^[a-zA-Z]:\\//.test(s) ? s.replace(/\\//g, '\\\\') : s;
    }

    function getReactFiber(el) {
      if (!el || typeof el !== 'object') return null;
      const keys = Object.keys(el);
      for (let i = 0; i < keys.length; i++) {
        if (keys[i].startsWith('__reactFiber$')) return el[keys[i]];
      }
      return null;
    }

    function findUriInProps(props) {
      if (!props || typeof props !== 'object') return '';
      const candidates = [
        props.fileUri,
        props.sourceUri,
        props.directoryUri,
        props.uri,
        props.href,
        props.fileView && props.fileView.fileUri,
        props.directoryView && props.directoryView.directoryUri,
        props.artifactView && props.artifactView.artifact && props.artifactView.artifact.sourceUri,
        props.artifact && props.artifact.sourceUri,
        props.ari && props.ari.sourceUri,
      ];
      for (let i = 0; i < candidates.length; i++) {
        const found = extractLocalFileUri(candidates[i]);
        if (found) return found;
      }
      return '';
    }

    function resolveLocalFileFromElement(rawTarget) {
      const target =
        rawTarget && rawTarget.nodeType === 1
          ? rawTarget
          : rawTarget && rawTarget.parentElement
            ? rawTarget.parentElement
            : null;
      if (!target) return null;

      const revealBtn = target.closest('[' + REVEAL_BTN_ATTR + '="1"]');
      if (revealBtn) {
        const p = extractLocalFileUri(revealBtn.getAttribute('data-agy-gwt-path') || '');
        if (p) return { path: p, kind: 'sidebar-btn', anchorEl: revealBtn };
      }

      const card = target.closest('[data-testid="artifact-card"], .artifact-card');
      if (card) {
        const uriNode = card.querySelector('[data-uri]');
        if (uriNode) {
          const p = extractLocalFileUri(uriNode.getAttribute('data-uri') || '');
          if (p) return { path: p, kind: 'artifact-card', anchorEl: card };
        }
        let cur = getReactFiber(card);
        for (let depth = 0; depth < 16 && cur; depth++, cur = cur.return) {
          const mp = cur.memoizedProps;
          if (mp && mp.target && mp.target.isBookmarkCard) {
            const bmUrl = mp.target.targetUrl ? String(mp.target.targetUrl) : '';
            if (/^https?:\\/\\//i.test(bmUrl)) return null;
          }
          const found = findUriInProps(mp);
          if (found) return { path: found, kind: 'artifact-card', anchorEl: card };
        }
        const headerEl = card.querySelector('[data-testid="artifact-card-header"]');
        if (headerEl) {
          const nodes = headerEl.querySelectorAll('*');
          for (let i = 0; i < Math.min(nodes.length, 8); i++) {
            let f = getReactFiber(nodes[i]);
            for (let d = 0; d < 6 && f; d++, f = f.return) {
              const found = findUriInProps(f.memoizedProps);
              if (found) return { path: found, kind: 'artifact-card', anchorEl: card };
            }
          }
        }
        return null;
      }

      const linkEl = target.closest('[data-uri], a[href^="file:"], button.inline-pill, [data-testid="comment-pill"]');
      if (linkEl) {
        const directAttrs = [
          linkEl.getAttribute('data-uri'),
          linkEl.getAttribute('href'),
          linkEl.getAttribute('title'),
        ];
        for (let i = 0; i < directAttrs.length; i++) {
          const found = extractLocalFileUri(directAttrs[i] || '');
          if (found) return { path: found, kind: 'file-link', anchorEl: linkEl };
        }
        let cur = getReactFiber(linkEl);
        for (let depth = 0; depth < 10 && cur; depth++, cur = cur.return) {
          const found = findUriInProps(cur.memoizedProps);
          if (found) return { path: found, kind: 'file-link', anchorEl: linkEl };
        }
      }
      return null;
    }

    async function triggerFileAction(action, rawPath) {
      const targetPath = extractLocalFileUri(rawPath);
      if (!targetPath) return;
      try {
        await apiFetch('/api/file-action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, path: targetPath }),
        });
      } catch (err) {
        showFileToast(err?.message || '文件操作失败');
      }
    }

    function closeFileContextMenu() {
      const menu = document.getElementById(FILE_CTX_MENU_ID);
      if (menu) menu.remove();
    }

    function openFileContextMenu(x, y, filePath) {
      closeFileContextMenu();
      const menu = document.createElement('div');
      menu.id = FILE_CTX_MENU_ID;
      menu.setAttribute('role', 'menu');

      const addItem = (label, iconSvg, onSelect) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'agy-gwt-ctx-item';
        btn.setAttribute('role', 'menuitem');
        btn.innerHTML = '<span class="agy-gwt-ctx-icon">' + iconSvg + '</span><span>' + escapeHtml(label) + '</span>';
        btn.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          closeFileContextMenu();
          onSelect();
        });
        menu.appendChild(btn);
      };

      const matchedApp = resolveCustomOpenApp(filePath);
      addItem(getOpenActionLabel(filePath), OPEN_DEFAULT_ICON_SVG, () => {
        void triggerFileAction('open', filePath);
      });
      if (matchedApp) {
        addItem('系统默认打开', OPEN_DEFAULT_ICON_SVG, () => {
          void triggerFileAction('open-system', filePath);
        });
      }
      addItem(REVEAL_ACTION_LABEL, makeFinderIconSvg(15), () => {
        void triggerFileAction('reveal', filePath);
      });

      const sep = document.createElement('div');
      sep.className = 'agy-gwt-ctx-sep';
      menu.appendChild(sep);

      addItem('复制路径', COPY_PATH_ICON_SVG, () => {
        const plain = uriToDisplayPath(filePath);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(plain).then(
            () => showFileToast('已复制路径'),
            () => showFileToast('复制路径失败')
          );
        }
      });

      menu.style.left = Math.max(8, Math.round(x)) + 'px';
      menu.style.top = Math.max(8, Math.round(y)) + 'px';
      document.body.appendChild(menu);

      const rect = menu.getBoundingClientRect();
      const maxX = Math.max(8, window.innerWidth - rect.width - 8);
      const maxY = Math.max(8, window.innerHeight - rect.height - 8);
      menu.style.left = Math.min(Math.max(8, Math.round(x)), maxX) + 'px';
      menu.style.top = Math.min(Math.max(8, Math.round(y)), maxY) + 'px';
    }

    function onDocumentContextMenu(ev) {
      if (state.disposed || !isFileQuickActionsEnabled()) return;
      const target = ev.target;
      const host = document.getElementById(PANEL_HOST_ID);
      const ctxMenu = document.getElementById(FILE_CTX_MENU_ID);
      const path = typeof ev.composedPath === 'function' ? ev.composedPath() : [];
      if (host && path.includes(host)) return;
      if (ctxMenu && path.includes(ctxMenu)) {
        ev.preventDefault();
        return;
      }
      const hit = resolveLocalFileFromElement(target);
      if (!hit || !hit.path) {
        closeFileContextMenu();
        return;
      }
      ev.preventDefault();
      ev.stopPropagation();
      openFileContextMenu(ev.clientX, ev.clientY, hit.path);
    }

    function onDocumentPointerDown(ev) {
      const ctxMenu = document.getElementById(FILE_CTX_MENU_ID);
      if (!ctxMenu) return;
      const path = typeof ev.composedPath === 'function' ? ev.composedPath() : [];
      if (path.includes(ctxMenu)) return;
      closeFileContextMenu();
    }

    function onDocumentKeyDown(ev) {
      if (ev.key === 'Escape') {
        closeFileContextMenu();
      }
    }

    function onWindowBlur() {
      closeFileContextMenu();
    }

    function actionListHasNativeReveal(actions) {
      if (!Array.isArray(actions)) return false;
      for (let i = 0; i < actions.length; i++) {
        const item = actions[i];
        if (!item || typeof item !== 'object') continue;
        if (item.iconName && item.iconName.displayName === 'OSFileExplorer') return true;
        const label = String(item.tooltip || item.ariaLabel || '');
        if (label && NATIVE_REVEAL_LABEL_RE.test(label)) return true;
      }
      return false;
    }

    let sidebarHeaderCache = typeof WeakMap === 'function' ? new WeakMap() : null;
    let pendingDirtyHeaders = new Set();
    let pendingFullSidebarScan = false;
    const SIDE_PANEL_IGNORED_SELECTOR =
      '.file-viewer-root, .code-line, .monaco-editor, .xterm, [data-testid="autoscroll-viewport"], .ProseMirror, .markdown-body, .cm-editor, pre, code';

    function isIgnoredSidePanelNode(node) {
      const el = node && node.nodeType === 1 ? node : node && node.parentElement ? node.parentElement : null;
      if (!el) return true;
      return Boolean(el.closest && el.closest(SIDE_PANEL_IGNORED_SELECTOR));
    }

    function computeSidebarHeaderSig(titleEl, actionsEl, nativeBtns) {
      let uriSig = '';
      const uriNodes = titleEl.querySelectorAll('[data-uri]');
      for (let i = 0; i < uriNodes.length; i++) {
        uriSig += '|' + (uriNodes[i].getAttribute('data-uri') || '');
      }
      let btnSig = String(nativeBtns.length);
      for (let i = 0; i < nativeBtns.length; i++) {
        const b = nativeBtns[i];
        btnSig += '|' + (b.getAttribute('data-testid') || '') + ':' + (b.getAttribute('aria-label') || '') + ':' + (b.getAttribute('title') || '');
      }
      return String(titleEl.textContent || '').trim().slice(0, 160) + '||' + uriSig + '||' + btnSig;
    }

    function inspectSidebarHeader(headerEl, { forceRefresh = false } = {}) {
      if (!headerEl || headerEl.children.length < 2) return null;
      const titleEl = headerEl.children[0];
      const actionsEl = headerEl.children[1];
      const nativeBtns = actionsEl.querySelectorAll('button:not([' + REVEAL_BTN_ATTR + '="1"])');
      const sig = computeSidebarHeaderSig(titleEl, actionsEl, nativeBtns);

      if (!forceRefresh && sidebarHeaderCache) {
        const cached = sidebarHeaderCache.get(headerEl);
        if (cached && cached.sig === sig && cached.actionsEl === actionsEl) {
          return cached;
        }
      }

      let hasNativeReveal = false;
      let filePath = '';

      for (let i = 0; i < nativeBtns.length; i++) {
        const b = nativeBtns[i];
        const label = String(b.getAttribute('aria-label') || '') + ' ' + String(b.getAttribute('title') || '');
        if (NATIVE_REVEAL_LABEL_RE.test(label)) {
          hasNativeReveal = true;
          break;
        }
      }

      const uriNodes = titleEl.querySelectorAll('[data-uri]');
      if (uriNodes.length > 0) {
        for (let i = uriNodes.length - 1; i >= 0 && !filePath; i--) {
          filePath = extractLocalFileUri(uriNodes[i].getAttribute('data-uri') || '');
        }
      }

      if (!hasNativeReveal || !filePath) {
        const probeStart =
          actionsEl.querySelector('[data-testid="more-actions-overflow"]') ||
          actionsEl.querySelector('[data-testid="artifact-refresh"]') ||
          actionsEl.querySelector('[data-testid="file-view-refresh"]') ||
          nativeBtns[0] ||
          actionsEl;
        let cur = getReactFiber(probeStart);
        for (let depth = 0; depth < 18 && cur; depth++, cur = cur.return) {
          const mp = cur.memoizedProps;
          if (!mp) continue;
          if (!hasNativeReveal && (actionListHasNativeReveal(mp.overflowActions) || actionListHasNativeReveal(mp.mainActions))) {
            hasNativeReveal = true;
          }
          if (!filePath) {
            const found = findUriInProps(mp);
            if (found) filePath = found;
          }
          if (hasNativeReveal && filePath) break;
        }
      }

      if (!filePath) {
        const titleNodes = titleEl.querySelectorAll('*');
        const maxScan = Math.min(titleNodes.length, 6);
        for (let i = 0; i < maxScan && !filePath; i++) {
          let f = getReactFiber(titleNodes[i]);
          for (let d = 0; d < 6 && f && !filePath; d++, f = f.return) {
            const found = findUriInProps(f.memoizedProps);
            if (found) filePath = found;
          }
        }
      }

      const result = { sig, actionsEl, hasNativeReveal, filePath };
      if (sidebarHeaderCache) {
        sidebarHeaderCache.set(headerEl, result);
      }
      return result;
    }

    function removeAllSidebarRevealButtons() {
      document.querySelectorAll('[' + REVEAL_BTN_ATTR + '="1"]').forEach((el) => el.remove());
      document.querySelectorAll('[' + MENU_ITEM_ATTR + ']').forEach((el) => el.remove());
    }

    function resolveOverflowMenuTrigger(menuEl) {
      let cur = getReactFiber(menuEl);
      for (let depth = 0; depth < 24 && cur; depth++, cur = cur.return) {
        const mp = cur.memoizedProps;
        if (mp && mp.overflowTriggerRef && mp.overflowTriggerRef.current instanceof Element) {
          return mp.overflowTriggerRef.current;
        }
      }
      return null;
    }

    function closeNativeOverflowMenu(menuEl, triggerBtn) {
      try {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
      } catch {}
      setTimeout(() => {
        if (menuEl && menuEl.isConnected && triggerBtn && triggerBtn.isConnected) {
          try { triggerBtn.click(); } catch {}
        }
      }, 24);
    }

    function syncOverflowMenus() {
      if (state.disposed) return;
      if (!isFileQuickActionsEnabled()) {
        document.querySelectorAll('[' + MENU_ITEM_ATTR + ']').forEach((el) => el.remove());
        return;
      }
      const menus = document.querySelectorAll('[role="menu"]');
      for (let i = 0; i < menus.length; i++) {
        const menu = menus[i];
        if (!menu || menu.id === FILE_CTX_MENU_ID) continue;
        const triggerBtn = resolveOverflowMenuTrigger(menu);
        if (!triggerBtn) continue;
        const headerEl =
          triggerBtn.closest('.group\\\\/file-row') ||
          (triggerBtn.parentElement && triggerBtn.parentElement.parentElement);
        if (!headerEl || !headerEl.closest('[data-side-panel-body="true"]')) continue;

        const info = inspectSidebarHeader(headerEl);
        if (!info || !info.filePath) continue;

        const nativeItems = Array.from(menu.querySelectorAll('[role="menuitem"]:not([' + MENU_ITEM_ATTR + '])'));
        const hasDomReveal = nativeItems.some((item) => NATIVE_REVEAL_LABEL_RE.test(String(item.textContent || '')));
        if (info.hasNativeReveal || hasDomReveal) {
          menu.querySelectorAll('[' + MENU_ITEM_ATTR + ']').forEach((el) => el.remove());
          continue;
        }

        if (menu.querySelector('[' + MENU_ITEM_ATTR + '="reveal"]')) {
          continue;
        }

        const sampleItem = nativeItems[nativeItems.length - 1] || null;
        const itemClass =
          (sampleItem && sampleItem.className) ||
          'agy-overlay-item group w-full pr-2 pl-1.5 text-left text-compact cursor-pointer outline-none no-focus-ring transition-colors select-none flex items-center rounded-md py-1 gap-1.5 text-secondary-foreground';

        const appendNativeStyledItem = (kind, label, iconSvg, action) => {
          const item = document.createElement('div');
          item.setAttribute('role', 'menuitem');
          item.setAttribute('tabindex', '-1');
          item.setAttribute(MENU_ITEM_ATTR, kind);
          item.className = itemClass;
          item.innerHTML =
            '<span data-icon="" class="flex shrink-0 items-center justify-center">' +
            iconSvg +
            '</span><span class="truncate">' +
            escapeHtml(label) +
            '</span>';
          item.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            closeNativeOverflowMenu(menu, triggerBtn);
            void triggerFileAction(action, info.filePath);
          });
          menu.appendChild(item);
        };

        const matchedApp = resolveCustomOpenApp(info.filePath);
        appendNativeStyledItem('open', getOpenActionLabel(info.filePath), OPEN_DEFAULT_ICON_SVG, 'open');
        if (matchedApp) {
          appendNativeStyledItem('open-system', '系统默认打开', OPEN_DEFAULT_ICON_SVG, 'open-system');
        }
        appendNativeStyledItem('reveal', REVEAL_MENU_LABEL, makeFinderIconSvg(16), 'reveal');
      }
    }

    function scheduleOverflowMenuSync() {
      if (state.disposed || overflowMenuRaf) return;
      overflowMenuRaf = requestAnimationFrame(() => {
        overflowMenuRaf = 0;
        syncOverflowMenus();
      });
    }

    function ensureBodyMenuObserver() {
      if (state.disposed || bodyMenuObserver || !document.body || typeof MutationObserver !== 'function') return;
      bodyMenuObserver = new MutationObserver(() => {
        if (!state.disposed && isFileQuickActionsEnabled()) {
          scheduleOverflowMenuSync();
        }
      });
      bodyMenuObserver.observe(document.body, { childList: true });
    }

    function syncSingleSidebarHeader(headerEl) {
      if (!headerEl || !headerEl.isConnected) return;
      const info = inspectSidebarHeader(headerEl);
      if (!info || !info.actionsEl) return;
      const existing = info.actionsEl.querySelector('[' + REVEAL_BTN_ATTR + '="1"]');
      if (!info.filePath || info.hasNativeReveal) {
        if (existing) existing.remove();
        return;
      }
      let btn = existing;
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute(REVEAL_BTN_ATTR, '1');
        btn.title = REVEAL_ACTION_LABEL;
        btn.setAttribute('aria-label', REVEAL_ACTION_LABEL);
        btn.innerHTML = makeFinderIconSvg(16);
        btn.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const p = btn.getAttribute('data-agy-gwt-path') || '';
          if (p) void triggerFileAction('reveal', p);
        });
      }
      if (btn.getAttribute('data-agy-gwt-path') !== info.filePath) {
        btn.setAttribute('data-agy-gwt-path', info.filePath);
      }
      if (btn.parentElement !== info.actionsEl) {
        const anchor =
          info.actionsEl.querySelector('[data-testid="more-actions-overflow"]') ||
          info.actionsEl.querySelector('[data-testid="sidebar-toggle"]') ||
          info.actionsEl.firstElementChild;
        if (anchor && anchor.parentElement === info.actionsEl) {
          info.actionsEl.insertBefore(btn, anchor);
        } else {
          info.actionsEl.prepend(btn);
        }
      }
    }

    function syncSidebarRevealButtons(targetHeaders = null) {
      if (state.disposed) return;
      if (!isFileQuickActionsEnabled()) {
        removeAllSidebarRevealButtons();
        return;
      }
      if (targetHeaders && targetHeaders.size > 0) {
        targetHeaders.forEach((headerEl) => syncSingleSidebarHeader(headerEl));
        return;
      }
      const sideBody = document.querySelector('[data-side-panel-body="true"]');
      if (!sideBody) return;

      const headerSet = new Set();
      sideBody.querySelectorAll('.group\\\\/file-row').forEach((el) => headerSet.add(el));
      sideBody
        .querySelectorAll('[data-testid="more-actions-overflow"], [data-testid="artifact-refresh"], [data-testid="file-view-refresh"]')
        .forEach((btn) => {
          const row = btn.closest('.group\\\\/file-row') || (btn.parentElement && btn.parentElement.parentElement);
          if (row && row.children.length >= 2) headerSet.add(row);
        });

      headerSet.forEach((headerEl) => syncSingleSidebarHeader(headerEl));
    }

    function scheduleSidebarRevealSync(dirtyHeader = null, { full = false } = {}) {
      if (state.disposed) return;
      if (full || !dirtyHeader) {
        pendingFullSidebarScan = true;
      } else {
        pendingDirtyHeaders.add(dirtyHeader);
      }
      if (sidebarRevealRaf) return;
      sidebarRevealRaf = requestAnimationFrame(() => {
        sidebarRevealRaf = 0;
        const doFull = pendingFullSidebarScan;
        const headers = pendingDirtyHeaders;
        pendingFullSidebarScan = false;
        pendingDirtyHeaders = new Set();
        syncSidebarRevealButtons(doFull ? null : headers);
      });
    }

    function resolveCandidateHeaderFromNode(node) {
      const el = node && node.nodeType === 1 ? node : node && node.parentElement ? node.parentElement : null;
      if (!el || isIgnoredSidePanelNode(el)) return null;
      const fileRow = el.closest && el.closest('.group\\\\/file-row');
      if (fileRow) return fileRow;
      const actionBtn = el.closest && el.closest('[data-testid="more-actions-overflow"], [data-testid="artifact-refresh"], [data-testid="file-view-refresh"]');
      if (actionBtn && actionBtn.parentElement && actionBtn.parentElement.parentElement) {
        const row = actionBtn.parentElement.parentElement;
        if (row.children.length >= 2) return row;
      }
      return null;
    }

    function ensureSidePanelObserver() {
      if (state.disposed || typeof MutationObserver !== 'function') return;
      const sideBody = document.querySelector('[data-side-panel-body="true"]');
      if (sideBody === observedSidePanelEl) return;
      if (sidePanelObserver) {
        try { sidePanelObserver.disconnect(); } catch {}
      }
      observedSidePanelEl = sideBody || null;
      if (!sideBody) return;
      sidePanelObserver = new MutationObserver((records) => {
        if (state.disposed || !isFileQuickActionsEnabled()) return;
        let needsFull = false;
        const dirty = [];
        for (let i = 0; i < records.length; i++) {
          const rec = records[i];
          const target = rec.target;
          if (!target || isIgnoredSidePanelNode(target)) continue;
          if (target.nodeType === 1 && target.getAttribute && target.getAttribute(REVEAL_BTN_ATTR) === '1') {
            continue;
          }
          if (rec.type === 'attributes') {
            const h = resolveCandidateHeaderFromNode(target);
            if (h) dirty.push(h);
            else if (target === sideBody || target.parentElement === sideBody) needsFull = true;
            continue;
          }
          if (rec.type === 'childList') {
            const directHeader = resolveCandidateHeaderFromNode(target);
            if (directHeader) {
              dirty.push(directHeader);
              continue;
            }
            let sawRelevant = false;
            const lists = [rec.addedNodes, rec.removedNodes];
            for (let li = 0; li < lists.length; li++) {
              const nl = lists[li];
              for (let ni = 0; ni < nl.length; ni++) {
                const n = nl[ni];
                if (!n || n.nodeType !== 1) continue;
                if (n.getAttribute && n.getAttribute(REVEAL_BTN_ATTR) === '1') continue;
                if (isIgnoredSidePanelNode(n)) continue;
                sawRelevant = true;
                if (n.matches && n.matches('.group\\\\/file-row')) {
                  dirty.push(n);
                } else if (
                  n.querySelector &&
                  n.querySelector('.group\\\\/file-row, [data-testid="more-actions-overflow"], [data-testid="artifact-refresh"], [data-testid="file-view-refresh"]')
                ) {
                  needsFull = true;
                }
              }
            }
            if (sawRelevant && (target === sideBody || target.parentElement === sideBody)) {
              needsFull = true;
            }
          }
        }
        if (needsFull) {
          scheduleSidebarRevealSync(null, { full: true });
        } else if (dirty.length > 0) {
          for (let i = 0; i < dirty.length; i++) {
            scheduleSidebarRevealSync(dirty[i]);
          }
        }
      });
      sidePanelObserver.observe(sideBody, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden', 'data-uri'],
      });
    }

    function onDocumentClick(ev) {
      const target = ev.target;
      if (target && target.closest) {
        if (target.closest('[data-testid="more-actions-overflow"]')) {
          if (isFileQuickActionsEnabled()) {
            scheduleOverflowMenuSync();
            setTimeout(syncOverflowMenus, 60);
          }
        } else if (
          state.config?.enabled &&
          target.closest('[data-main-content-body="true"]') &&
          target.closest('[data-uri], a[href^="file:"], button.inline-pill, [data-testid="artifact-card"], .artifact-card')
        ) {
          enterSidebarResizeGrace(430);
          if (clickSyncTimer) clearTimeout(clickSyncTimer);
          clickSyncTimer = setTimeout(() => {
            clickSyncTimer = null;
            if (state.disposed) return;
            syncSidebarBackdropMetrics();
            ensureSidePanelObserver();
            scheduleSidebarRevealSync(null, { full: true });
          }, 180);
        }
      }
      const ctxMenu = document.getElementById(FILE_CTX_MENU_ID);
      const path = typeof ev.composedPath === 'function' ? ev.composedPath() : [];
      if (ctxMenu && !path.includes(ctxMenu)) {
        closeFileContextMenu();
      }
      if (!state.panelOpen) return;
      const host = document.getElementById(PANEL_HOST_ID);
      const trigger = document.getElementById(TRIGGER_ID);
      if (host && path.includes(host)) return;
      if (trigger && path.includes(trigger)) return;
      togglePanel(false);
    }

    function onVisibilityChange() {
      const html = document.documentElement;
      if (document.hidden) html.setAttribute('data-agy-gwt-hidden', '1');
      else html.removeAttribute('data-agy-gwt-hidden');
      const v = document.querySelector('#' + WP_ROOT_ID + ' video');
      if (!v) return;
      if (document.hidden || getHostSlot().motionMode === 'static') {
        try { v.pause(); } catch {}
      } else {
        v.play().catch(() => {});
      }
    }

    const BUBBLE_OBSERVE_SELECTOR = [
      '[data-main-content-body="true"] [data-testid="agent-response"]',
      '[data-main-content-body="true"] [data-testid="user-message-bubble"]',
      '[data-main-content-body="true"] .agy-user-bubble',
      '[data-main-content-body="true"] .artifact-card',
      '[data-main-content-body="true"] [data-testid="idle-status-text"]',
      '[data-main-content-body="true"] [data-testid="agent-loading"]',
      '[data-main-content-body="true"] [data-testid="live-status-row"] > .bg-muted',
    ].join(', ');

    let bubbleViewportObserver = null;
    let bubbleObserverRootEl = null;
    let observedBubbles = typeof WeakSet === 'function' ? new WeakSet() : null;
    let lastBubbleScanAt = 0;

    function supportsContentVisibilitySkip(el) {
      if (!el || !el.getAttribute) return false;
      const tid = el.getAttribute('data-testid');
      if (tid === 'agent-response' || tid === 'user-message-bubble') return true;
      return Boolean(el.classList && el.classList.contains('agy-user-bubble'));
    }

    function ensureBubbleViewportObserver() {
      if (typeof IntersectionObserver !== 'function') return null;
      const viewportEl = document.querySelector('[data-main-content-body="true"] [data-testid="autoscroll-viewport"]') || null;
      if (bubbleViewportObserver && bubbleObserverRootEl === viewportEl) {
        return bubbleViewportObserver;
      }
      if (bubbleViewportObserver) {
        try { bubbleViewportObserver.disconnect(); } catch {}
        bubbleViewportObserver = null;
      }
      bubbleObserverRootEl = viewportEl;
      observedBubbles = typeof WeakSet === 'function' ? new WeakSet() : null;
      bubbleViewportObserver = new IntersectionObserver(
        (entries) => {
          if (state.disposed) return;
          for (const entry of entries) {
            const el = entry.target;
            if (!el || !el.isConnected) continue;
            if (entry.isIntersecting) {
              if (el.hasAttribute('data-gwt-offscreen')) {
                el.removeAttribute('data-gwt-offscreen');
              }
              if (el.style && el.style.containIntrinsicBlockSize) {
                el.style.containIntrinsicBlockSize = '';
              }
            } else {
              if (supportsContentVisibilitySkip(el) && entry.boundingClientRect && entry.boundingClientRect.height > 0) {
                const h = Math.max(48, Math.round(entry.boundingClientRect.height)) + 'px';
                if (el.style.containIntrinsicBlockSize !== h) {
                  el.style.containIntrinsicBlockSize = h;
                }
              }
              if (el.getAttribute('data-gwt-offscreen') !== '1') {
                el.setAttribute('data-gwt-offscreen', '1');
              }
            }
          }
        },
        { root: viewportEl, rootMargin: '280px 0px' }
      );
      return bubbleViewportObserver;
    }

    function observeConversationBubbles(force = false) {
      if (state.disposed || !state.config?.enabled) return;
      const now = Date.now();
      if (!force && now - lastBubbleScanAt < 400) return;
      lastBubbleScanAt = now;
      const io = ensureBubbleViewportObserver();
      if (!io || !observedBubbles) return;
      const nodes = document.querySelectorAll(BUBBLE_OBSERVE_SELECTOR);
      for (const el of nodes) {
        if (!observedBubbles.has(el)) {
          observedBubbles.add(el);
          io.observe(el);
        }
      }
    }

    function onViewportScrollCapture(ev) {
      closeFileContextMenu();
      const t = ev.target;
      if (t && t.nodeType === 1 && t.getAttribute && t.getAttribute('data-testid') === 'autoscroll-viewport') {
        observeConversationBubbles(false);
      }
    }

    function syncAll() {
      if (state.disposed) return;
      ensureStyleTag();
      applyCssVars();
      syncRouteState();
      renderWallpaper();
      syncSidebarBackdropMetrics();
      syncBrowserHoleClip();
      ensureTriggerButton();
      ensureSidePanelObserver();
      ensureBodyMenuObserver();
      syncSidebarRevealButtons();
      syncOverflowMenus();
      observeConversationBubbles(true);
    }

    function onRouteChange() {
      if (state.disposed) return;
      closeFileContextMenu();
      syncRouteState();
      requestAnimationFrame(() => {
        if (state.disposed) return;
        syncRouteState();
        if (state.config?.enabled && getHostSlot().wallpaperMode !== 'none') {
          ensureWallpaperRoot();
          syncSidebarBackdropMetrics();
        }
        ensureTriggerButton();
        ensureSidePanelObserver();
        syncSidebarRevealButtons();
        observeConversationBubbles(true);
        if (getHostSlot().wallpaperMode === 'follow-native') {
          const liveNative = findNativeWallpaperSrc();
          if (liveNative && liveNative !== state.lastNativeSrc) {
            renderWallpaper();
          }
        }
      });
    }

    let wrappedPushState = null;
    let wrappedReplaceState = null;

    function installRouteHooks() {
      if (!origPushState && typeof history.pushState === 'function') {
        origPushState = history.pushState;
        wrappedPushState = function (...args) {
          const r = origPushState.apply(this, args);
          if (!state.disposed) onRouteChange();
          return r;
        };
        history.pushState = wrappedPushState;
      }
      if (!origReplaceState && typeof history.replaceState === 'function') {
        origReplaceState = history.replaceState;
        wrappedReplaceState = function (...args) {
          const r = origReplaceState.apply(this, args);
          if (!state.disposed) onRouteChange();
          return r;
        };
        history.replaceState = wrappedReplaceState;
      }
      window.addEventListener('popstate', onRouteChange);
    }

    function needsHostMountReconcile() {
      const cfg = state.config || {};
      const hostSlot = getHostSlot();
      const shell = document.querySelector('.agy-inset-shell');
      const root = document.getElementById(WP_ROOT_ID);
      if (cfg.enabled && hostSlot.wallpaperMode !== 'none') {
        if (!shell || !root || root.parentElement !== shell) return true;
        const wrap = root.querySelector('.agy-gwt-media-wrap');
        const first = wrap && wrap.firstElementChild;
        const brokenImg = first && first.tagName === 'IMG' && first.complete && first.naturalWidth === 0;
        if (!wrap || (!first && !state.inFlightMediaKey) || brokenImg) return true;
      }
      if (cfg.showTopbarButton) {
        const trigger = document.getElementById(TRIGGER_ID);
        const targetInfo = resolveTopbarTarget();
        if (!trigger) return true;
        if (!targetInfo) return true;
        if (trigger.parentElement !== targetInfo.container) return true;
      }
      if (!leftPaneEl || !leftPaneEl.isConnected) {
        return true;
      }
      return false;
    }

    let bootObserver = null;
    let bootPollTimer = null;
    let bootStopTimer = null;
    let bootReconcileRaf = 0;

    function stopBootReconcile() {
      if (bootObserver) {
        try { bootObserver.disconnect(); } catch {}
        bootObserver = null;
      }
      if (bootPollTimer) {
        clearInterval(bootPollTimer);
        bootPollTimer = null;
      }
      if (bootStopTimer) {
        clearTimeout(bootStopTimer);
        bootStopTimer = null;
      }
      if (bootReconcileRaf) {
        cancelAnimationFrame(bootReconcileRaf);
        bootReconcileRaf = 0;
      }
    }

    function runBootReconcileTick() {
      if (state.disposed) return;
      if (needsHostMountReconcile()) {
        syncAll();
      }
    }

    function startBootReconcile() {
      if (state.disposed || bootObserver || bootPollTimer) return;
      const observeRoot = document.getElementById('root') || document.body;
      if (observeRoot && typeof MutationObserver === 'function') {
        bootObserver = new MutationObserver(() => {
          if (state.disposed || bootReconcileRaf) return;
          bootReconcileRaf = requestAnimationFrame(() => {
            bootReconcileRaf = 0;
            runBootReconcileTick();
          });
        });
        bootObserver.observe(observeRoot, { childList: true });
      }
      bootPollTimer = setInterval(runBootReconcileTick, 200);
      bootStopTimer = setTimeout(() => {
        stopBootReconcile();
      }, 12000);
    }

    let healthTimer = null;
    function startHealthCheck() {
      healthTimer = setInterval(() => {
        if (state.disposed || document.hidden) return;
        syncRouteState();
        syncSidebarBackdropMetrics();
        ensureSidePanelObserver();
        scheduleSidebarRevealSync(null, { full: true });
        observeConversationBubbles(false);
        const hostSlot = getHostSlot();
        const shell = document.querySelector('.agy-inset-shell');
        const root = document.getElementById(WP_ROOT_ID);
        const wrap = root && root.querySelector('.agy-gwt-media-wrap');
        const firstMedia = wrap && wrap.firstElementChild;
        const brokenImg = Boolean(
          firstMedia && firstMedia.tagName === 'IMG' && firstMedia.complete && firstMedia.naturalWidth === 0
        );
        const missingOrMisplacedRoot =
          state.config.enabled &&
          hostSlot.wallpaperMode !== 'none' &&
          (!root || (shell && root.parentElement !== shell) || (!firstMedia && !state.inFlightMediaKey) || brokenImg);
        const trigger = document.getElementById(TRIGGER_ID);
        const topbarInfo = resolveTopbarTarget();
        const missingOrMisplacedTrigger =
          state.config.showTopbarButton &&
          (!trigger || (topbarInfo && trigger.parentElement !== topbarInfo.container));
        const liveNative = hostSlot.wallpaperMode === 'follow-native' ? findNativeWallpaperSrc() : '';
        const nativeChanged = Boolean(liveNative && liveNative !== state.lastNativeSrc);
        const modeDrifted = isLightHost() !== lastObservedLight;
        if (modeDrifted) {
          lastObservedLight = isLightHost();
        }
        if (brokenImg) {
          state.lastMediaKey = '';
          state.inFlightMediaKey = '';
        }
        if (missingOrMisplacedRoot || missingOrMisplacedTrigger || nativeChanged || modeDrifted) {
          syncAll();
        }
      }, 2000);
    }

    let sidebarResizeObserver = null;
    let auxSplitObserver = null;
    let observedAuxSplitEl = null;
    let sidebarResizeIdleTimer = null;
    let auxAnimTimer = null;
    let rightSlideRaf = 0;
    let rightSlideResetTimer = null;
    let rightCloseTimer = null;
    let clickSyncTimer = null;
    let windowResizePreblurTimer = null;
    let resizingMainBodyEl = null;
    let resizingWpRootEl = null;
    let auxAnimPaneEl = null;
    let leftPaneEl = null;
    let rightPaneEl = null;
    let leftLayerEl = null;
    let rightLayerEl = null;
    let leftPreblurEl = null;
    let rightPreblurEl = null;
    let leftPanelW = 384;
    let rightPanelW = 384;
    let lastLeftSbW = -1;
    let lastRightSbW = -1;
    let lastRootW = 0;
    const SB_FEATHER_PX = 72;

    function cancelRightBackdropMotion() {
      if (rightSlideRaf) {
        cancelAnimationFrame(rightSlideRaf);
        rightSlideRaf = 0;
      }
      if (rightSlideResetTimer) {
        clearTimeout(rightSlideResetTimer);
        rightSlideResetTimer = null;
      }
      if (rightCloseTimer) {
        clearTimeout(rightCloseTimer);
        rightCloseTimer = null;
      }
      if (rightLayerEl) rightLayerEl.style.transition = '';
      if (rightPreblurEl) rightPreblurEl.style.transition = '';
    }

    function triggerAuxPaneSlideIn(paneEl) {
      if (state.disposed || !paneEl || !paneEl.isConnected) return;
      if (document.body && document.body.getAttribute('data-has-browser-hole') === 'true') return;
      if (auxAnimTimer) {
        clearTimeout(auxAnimTimer);
        auxAnimTimer = null;
      }
      if (auxAnimPaneEl && auxAnimPaneEl !== paneEl) {
        auxAnimPaneEl.removeAttribute('data-gwt-aux-anim');
      }
      auxAnimPaneEl = paneEl;
      paneEl.setAttribute('data-gwt-aux-anim', '1');
      auxAnimTimer = setTimeout(() => {
        auxAnimTimer = null;
        if (auxAnimPaneEl) {
          auxAnimPaneEl.removeAttribute('data-gwt-aux-anim');
          auxAnimPaneEl = null;
        }
      }, 410);
    }

    function clearSidebarResizeGrace() {
      if (sidebarResizeIdleTimer) {
        clearTimeout(sidebarResizeIdleTimer);
        sidebarResizeIdleTimer = null;
      }
      if (resizingWpRootEl) {
        resizingWpRootEl.removeAttribute('data-gwt-resizing');
        resizingWpRootEl = null;
      }
      if (resizingMainBodyEl) {
        resizingMainBodyEl.removeAttribute('data-gwt-resizing');
        resizingMainBodyEl = null;
      }
      const root = document.getElementById(WP_ROOT_ID);
      if (root && root.hasAttribute('data-gwt-resizing')) {
        root.removeAttribute('data-gwt-resizing');
      }
      const mainBody = document.querySelector('[data-main-content-body="true"]');
      if (mainBody && mainBody.hasAttribute('data-gwt-resizing')) {
        mainBody.removeAttribute('data-gwt-resizing');
      }
    }

    function onSidebarTransitionEnd(ev) {
      if (state.disposed) return;
      if (ev.target !== leftPaneEl && ev.target !== rightPaneEl) return;
      if (ev.propertyName !== 'width') return;
      if (ev.target === rightPaneEl && lastRightSbW > 2) return;
      if (sidebarResizeIdleTimer) {
        clearTimeout(sidebarResizeIdleTimer);
        sidebarResizeIdleTimer = setTimeout(() => {
          sidebarResizeIdleTimer = null;
          clearSidebarResizeGrace();
        }, 32);
      }
    }

    function enterSidebarResizeGrace(durationMs = 430) {
      if (state.disposed || !state.config?.enabled) return;
      const wpRoot = document.getElementById(WP_ROOT_ID);
      if (wpRoot && wpRoot.getAttribute('data-gwt-resizing') !== '1') {
        wpRoot.setAttribute('data-gwt-resizing', '1');
      }
      resizingWpRootEl = wpRoot || null;
      const mainBody = document.querySelector('[data-main-content-body="true"]');
      if (mainBody && mainBody.getAttribute('data-gwt-resizing') !== '1') {
        mainBody.setAttribute('data-gwt-resizing', '1');
      }
      resizingMainBodyEl = mainBody || null;
      if (sidebarResizeIdleTimer) {
        clearTimeout(sidebarResizeIdleTimer);
      }
      sidebarResizeIdleTimer = setTimeout(() => {
        sidebarResizeIdleTimer = null;
        clearSidebarResizeGrace();
      }, durationMs);
    }

    function applySidebarTransform(side, rawWidth, { fromObserver = false } = {}) {
      const layer = side === 'left' ? leftLayerEl : rightLayerEl;
      if (!layer || !layer.isConnected) return;
      const w = Math.max(0, Math.round(Number(rawWidth) || 0));
      if (side === 'left') {
        const prevW = lastLeftSbW;
        if (w === prevW) return;
        if (fromObserver && prevW >= 0 && Math.abs(w - prevW) >= 1) {
          enterSidebarResizeGrace(580);
        }
        lastLeftSbW = w;
        if (w <= 2) {
          if (leftPanelW > 384) {
            leftPanelW = 384;
            layer.style.width = leftPanelW + 'px';
          }
          layer.style.visibility = 'hidden';
          layer.style.opacity = '';
          layer.style.transform = 'translate3d(' + (-leftPanelW) + 'px, 0, 0)';
          if (leftPreblurEl) leftPreblurEl.style.transform = 'translate3d(' + leftPanelW + 'px, 0, 0)';
          return;
        }
        if (w + SB_FEATHER_PX > leftPanelW) {
          leftPanelW = Math.ceil((w + SB_FEATHER_PX + 64) / 64) * 64;
          layer.style.width = leftPanelW + 'px';
        }
        const dx = w + SB_FEATHER_PX - leftPanelW;
        layer.style.visibility = 'visible';
        layer.style.opacity = w < 44 ? String(Math.round((w / 44) * 1000) / 1000) : '';
        layer.style.transform = 'translate3d(' + dx + 'px, 0, 0)';
        if (leftPreblurEl) leftPreblurEl.style.transform = 'translate3d(' + (-dx) + 'px, 0, 0)';
      } else {
        const prevW = lastRightSbW;
        if (w === prevW) return;
        const isOpeningSnap = fromObserver && prevW >= 0 && prevW <= 2 && w >= 120;
        const isBrowserHole = Boolean(document.body && document.body.getAttribute('data-has-browser-hole') === 'true');
        if (fromObserver && prevW >= 0 && Math.abs(w - prevW) >= 1) {
          enterSidebarResizeGrace(isOpeningSnap ? 430 : 480);
        }
        lastRightSbW = w;
        cancelRightBackdropMotion();

        if (w <= 2) {
          if (rightPanelW > 384) {
            rightPanelW = 384;
            layer.style.width = rightPanelW + 'px';
          }
          layer.style.visibility = 'hidden';
          layer.style.opacity = '';
          layer.style.transform = 'translate3d(' + rightPanelW + 'px, 0, 0)';
          if (rightPreblurEl) rightPreblurEl.style.transform = 'translate3d(' + (-rightPanelW) + 'px, 0, 0)';
          return;
        }

        const targetW = Math.max(384, Math.ceil((w + SB_FEATHER_PX + 64) / 64) * 64);
        if (targetW > rightPanelW) {
          rightPanelW = targetW;
          layer.style.width = rightPanelW + 'px';
        }
        const dx = rightPanelW - w - SB_FEATHER_PX;

        if (isOpeningSnap && !isBrowserHole) {
          if (rightPaneEl) triggerAuxPaneSlideIn(rightPaneEl);
          layer.style.transition = 'none';
          layer.style.visibility = 'visible';
          layer.style.opacity = '';
          layer.style.transform = 'translate3d(' + rightPanelW + 'px, 0, 0)';
          if (rightPreblurEl) {
            rightPreblurEl.style.transition = 'none';
            rightPreblurEl.style.transform = 'translate3d(' + (-rightPanelW) + 'px, 0, 0)';
          }
          rightSlideRaf = requestAnimationFrame(() => {
            rightSlideRaf = 0;
            if (state.disposed || lastRightSbW <= 2 || !rightLayerEl) return;
            rightLayerEl.style.transition = 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)';
            rightLayerEl.style.transform = 'translate3d(' + dx + 'px, 0, 0)';
            if (rightPreblurEl) {
              rightPreblurEl.style.transition = 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)';
              rightPreblurEl.style.transform = 'translate3d(' + (-dx) + 'px, 0, 0)';
            }
            rightSlideResetTimer = setTimeout(() => {
              rightSlideResetTimer = null;
              if (rightLayerEl) rightLayerEl.style.transition = '';
              if (rightPreblurEl) rightPreblurEl.style.transition = '';
            }, 400);
          });
          return;
        }

        layer.style.visibility = 'visible';
        layer.style.opacity = w < 44 ? String(Math.round((w / 44) * 1000) / 1000) : '';
        layer.style.transform = 'translate3d(' + dx + 'px, 0, 0)';
        if (rightPreblurEl) rightPreblurEl.style.transform = 'translate3d(' + (-dx) + 'px, 0, 0)';
      }
    }

    function ensureAuxSplitObserver(auxSplit) {
      if (state.disposed || typeof MutationObserver !== 'function') return;
      if (auxSplit === observedAuxSplitEl) return;
      if (auxSplitObserver) {
        try { auxSplitObserver.disconnect(); } catch {}
        auxSplitObserver = null;
      }
      observedAuxSplitEl = auxSplit || null;
      if (!auxSplit) return;
      auxSplitObserver = new MutationObserver(() => {
        if (state.disposed) return;
        enterSidebarResizeGrace(430);
        if (clickSyncTimer) clearTimeout(clickSyncTimer);
        clickSyncTimer = setTimeout(() => {
          clickSyncTimer = null;
          if (state.disposed) return;
          syncSidebarBackdropMetrics();
          ensureSidePanelObserver();
          scheduleSidebarRevealSync(null, { full: true });
        }, 120);
      });
      auxSplitObserver.observe(auxSplit, { childList: true });
    }

    function resolveSidebarPaneElements() {
      const leftSplit = document.querySelector('[data-testid="sidebar-split"]');
      const nextLeft = leftSplit && leftSplit.firstElementChild ? leftSplit.firstElementChild : null;
      const auxSplit = document.querySelector('[data-testid="aux-pane-split"]');
      ensureAuxSplitObserver(auxSplit);
      const nextRight =
        auxSplit && auxSplit.lastElementChild && auxSplit.lastElementChild.querySelector('[data-side-panel-body="true"], [data-side-panel-strip]')
          ? auxSplit.lastElementChild
          : null;
      return { nextLeft, nextRight };
    }

    function syncSidebarBackdropMetrics({ forceMeasure = false } = {}) {
      const root = document.getElementById(WP_ROOT_ID);
      if (!root) return;
      const rootW = forceMeasure
        ? Math.max(1, Math.round(root.clientWidth || window.innerWidth || 1440))
        : Math.max(1, Math.round(window.innerWidth || lastRootW || 1440));
      if (rootW !== lastRootW) {
        lastRootW = rootW;
        setHtmlVar('--gwt-root-w', rootW + 'px');
      }
      const nextLeftLayer = root.querySelector('.agy-gwt-sb-left');
      const nextRightLayer = root.querySelector('.agy-gwt-sb-right');
      if (!nextLeftLayer || !nextRightLayer) return;
      let leftChanged = false;
      let rightChanged = false;
      if (nextLeftLayer !== leftLayerEl) {
        leftLayerEl = nextLeftLayer;
        leftPreblurEl = nextLeftLayer.querySelector('.agy-gwt-sb-preblur');
        lastLeftSbW = -1;
        leftPanelW = 384;
        leftChanged = true;
      }
      if (nextRightLayer !== rightLayerEl) {
        rightLayerEl = nextRightLayer;
        rightPreblurEl = nextRightLayer.querySelector('.agy-gwt-sb-preblur');
        lastRightSbW = -1;
        rightPanelW = 384;
        rightChanged = true;
      }

      const { nextLeft, nextRight } = resolveSidebarPaneElements();
      if (typeof ResizeObserver === 'function') {
        if (!sidebarResizeObserver) {
          sidebarResizeObserver = new ResizeObserver((entries) => {
            if (state.disposed) return;
            for (const entry of entries) {
              const target = entry.target;
              const width = entry.contentRect ? entry.contentRect.width : 0;
              if (target === leftPaneEl) {
                applySidebarTransform('left', width, { fromObserver: true });
              } else if (target === rightPaneEl) {
                applySidebarTransform('right', width, { fromObserver: true });
              }
            }
            if (document.body && document.body.getAttribute('data-has-browser-hole') === 'true') {
              syncBrowserHoleClip();
            }
          });
        }
        if (nextLeft !== leftPaneEl) {
          if (leftPaneEl) {
            try { sidebarResizeObserver.unobserve(leftPaneEl); } catch {}
            leftPaneEl.removeEventListener('transitionend', onSidebarTransitionEnd);
          }
          leftPaneEl = nextLeft;
          leftChanged = true;
          if (leftPaneEl) {
            try { sidebarResizeObserver.observe(leftPaneEl); } catch {}
            leftPaneEl.addEventListener('transitionend', onSidebarTransitionEnd);
          }
        }
        if (nextRight !== rightPaneEl) {
          if (rightPaneEl) {
            try { sidebarResizeObserver.unobserve(rightPaneEl); } catch {}
            rightPaneEl.removeEventListener('transitionend', onSidebarTransitionEnd);
          }
          rightPaneEl = nextRight;
          rightChanged = true;
          if (rightPaneEl) {
            try { sidebarResizeObserver.observe(rightPaneEl); } catch {}
            rightPaneEl.addEventListener('transitionend', onSidebarTransitionEnd);
          }
        }
      }

      if (forceMeasure || leftChanged || lastLeftSbW < 0 || !leftPaneEl) {
        applySidebarTransform('left', leftPaneEl ? leftPaneEl.getBoundingClientRect().width : 0);
      }
      if (forceMeasure || rightChanged || lastRightSbW < 0 || !rightPaneEl) {
        applySidebarTransform('right', rightPaneEl ? rightPaneEl.getBoundingClientRect().width : 0);
      }
    }

    let holeResizeObserver = null;
    let observedHoleEl = null;
    function syncBrowserHoleClip() {
      const root = document.getElementById(WP_ROOT_ID);
      if (!root) return;
      const hasHole = document.body && document.body.getAttribute('data-has-browser-hole') === 'true';
      if (!hasHole) {
        if (root.style.clipPath) root.style.clipPath = '';
        if (holeResizeObserver) {
          try { holeResizeObserver.disconnect(); } catch {}
          holeResizeObserver = null;
        }
        observedHoleEl = null;
        return;
      }
      const holeEl = document.querySelector('[data-browser-hole="true"]');
      if (!holeEl) {
        if (root.style.clipPath) root.style.clipPath = '';
        observedHoleEl = null;
        return;
      }
      if (typeof ResizeObserver === 'function') {
        if (!holeResizeObserver) {
          holeResizeObserver = new ResizeObserver(() => {
            if (!state.disposed) syncBrowserHoleClip();
          });
        }
        if (holeEl !== observedHoleEl) {
          if (observedHoleEl) {
            try { holeResizeObserver.unobserve(observedHoleEl); } catch {}
          }
          observedHoleEl = holeEl;
          try { holeResizeObserver.observe(holeEl); } catch {}
        }
      }
      const rootRect = root.getBoundingClientRect();
      const holeRect = holeEl.getBoundingClientRect();
      if (holeRect.width < 10 || holeRect.height < 10 || rootRect.width < 10 || rootRect.height < 10) {
        if (root.style.clipPath) root.style.clipPath = '';
        return;
      }
      const l = Math.max(0, Math.round(holeRect.left - rootRect.left));
      const t = Math.max(0, Math.round(holeRect.top - rootRect.top));
      const r = Math.min(Math.round(rootRect.width), Math.round(holeRect.right - rootRect.left));
      const b = Math.min(Math.round(rootRect.height), Math.round(holeRect.bottom - rootRect.top));
      root.style.clipPath =
        'polygon(evenodd, 0px 0px, 100% 0px, 100% 100%, 0px 100%, 0px 0px, ' +
        l + 'px ' + t + 'px, ' + r + 'px ' + t + 'px, ' + r + 'px ' + b + 'px, ' + l + 'px ' + b + 'px, ' + l + 'px ' + t + 'px)';
    }

    function onWindowResize() {
      enterSidebarResizeGrace(180);
      syncSidebarBackdropMetrics({ forceMeasure: true });
      syncBrowserHoleClip();
      if (windowResizePreblurTimer) clearTimeout(windowResizePreblurTimer);
      windowResizePreblurTimer = setTimeout(() => {
        windowResizePreblurTimer = null;
        scheduleSidebarPreblurUpdate(null, 20);
      }, 220);
      if (!state.panelOpen) return;
      positionPanelHost(document.getElementById(PANEL_HOST_ID));
    }

    let lastObservedLight = null;
    let lastObservedHole = null;

    function startBodyModeObserver() {
      if (observer || !document.body) return;
      lastObservedLight = isLightHost();
      lastObservedHole = document.body.getAttribute('data-has-browser-hole') === 'true';
      observer = new MutationObserver(() => {
        if (state.disposed) return;
        const nextLight = isLightHost();
        const nextHole = document.body.getAttribute('data-has-browser-hole') === 'true';
        const lightChanged = nextLight !== lastObservedLight;
        const holeChanged = nextHole !== lastObservedHole;
        if (!lightChanged && !holeChanged) return;
        lastObservedLight = nextLight;
        lastObservedHole = nextHole;
        if (holeChanged) {
          syncBrowserHoleClip();
        }
        if (lightChanged) {
          state.editMode = getHostColorMode();
          applyCssVars();
          renderWallpaper();
          if (state.panelOpen && !state.isDragging) renderPanel();
        }
      });
      observer.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-has-browser-hole'] });
    }

    document.addEventListener('click', onDocumentClick, true);
    document.addEventListener('contextmenu', onDocumentContextMenu, true);
    document.addEventListener('mousedown', onDocumentPointerDown, true);
    document.addEventListener('keydown', onDocumentKeyDown, true);
    document.addEventListener('scroll', onViewportScrollCapture, { capture: true, passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('blur', onWindowBlur);
    installRouteHooks();
    startBodyModeObserver();
    startHealthCheck();

    syncAll();
    startBootReconcile();

    window.__agyGlassTheme = {
      version: state.version,
      get bridgePort() { return state.bridgePort; },
      get updatedAt() { return state.config?.updatedAt || 0; },
      openPanel() { togglePanel(true); },
      closePanel() { togglePanel(false); },
      applyState(nextPayload) {
        if (!nextPayload || state.disposed) return false;
        const incomingAt = Number(nextPayload.config?.updatedAt || 0);
        if (state.isDragging) return true;
        const portChanged = Boolean(nextPayload.bridgePort && nextPayload.bridgePort !== state.bridgePort);
        const tokenChanged = Boolean(nextPayload.bridgeToken && nextPayload.bridgeToken !== state.bridgeToken);
        if (nextPayload.bridgePort) state.bridgePort = nextPayload.bridgePort;
        if (nextPayload.bridgeToken) state.bridgeToken = nextPayload.bridgeToken;
        if (
          !portChanged &&
          !tokenChanged &&
          incomingAt > 0 &&
          incomingAt <= state.lastLocalCommitAt &&
          Number(state.config?.updatedAt || 0) === incomingAt
        ) {
          return true;
        }
        const prevEnabled = Boolean(state.config?.enabled);
        const prevShowBtn = Boolean(state.config?.showTopbarButton);
        const prevFileActions = state.config?.fileQuickActions !== false;
        const prevHostSlot = getHostSlot();
        const prevSidebar = prevHostSlot?.extendSidebar !== false;
        const prevMediaSig = [
          prevHostSlot?.wallpaperMode,
          prevHostSlot?.presetId,
          prevHostSlot?.customWallpaperPath,
          prevHostSlot?.motionMode,
          prevHostSlot?.wallpaperFit,
        ].join('|');

        if (nextPayload.config) state.config = nextPayload.config;
        if (nextPayload.assets) state.assets = nextPayload.assets;
        if (nextPayload.asset) state.asset = nextPayload.asset;
        if (nextPayload.themes) state.themes = nextPayload.themes;
        if (nextPayload.presets) state.presets = nextPayload.presets;
        if (nextPayload.userWallpapers) state.userWallpapers = nextPayload.userWallpapers;

        const nextEnabled = Boolean(state.config?.enabled);
        const nextShowBtn = Boolean(state.config?.showTopbarButton);
        const nextFileActions = state.config?.fileQuickActions !== false;
        const nextHostSlot = getHostSlot();
        const nextSidebar = nextHostSlot?.extendSidebar !== false;
        const nextMediaSig = [
          nextHostSlot?.wallpaperMode,
          nextHostSlot?.presetId,
          nextHostSlot?.customWallpaperPath,
          nextHostSlot?.motionMode,
          nextHostSlot?.wallpaperFit,
        ].join('|');

        if (nextMediaSig !== prevMediaSig) {
          const hostMode = getHostColorMode();
          if (nextHostSlot?.wallpaperMode === 'follow-native') {
            const nativeSrc = findNativeWallpaperSrc() || readCachedNativeSrc(hostMode);
            const nativeKey = nativeSrc ? 'img:native:' + hostMode + ':' + makeNativeSrcKey(nativeSrc) : '';
            const cachedPal = nativeKey ? nativePaletteCache.get(nativeKey) : null;
            if (cachedPal && !nextHostSlot?.extractedPalette?.sourceKey) {
              applyLocalPatch({ extractedPalette: { ...cachedPal, sourceKey: nativeKey } }, hostMode);
            } else if (!nextHostSlot?.extractedPalette?.sourceKey) {
              state.pendingForceExtract = true;
            }
          } else if (nextHostSlot?.wallpaperMode === 'custom' && !nextHostSlot?.extractedPalette?.sourceKey) {
            state.pendingForceExtract = true;
          }
        }

        const rootMounted = Boolean(document.getElementById(WP_ROOT_ID));
        const triggerMounted = Boolean(document.getElementById(TRIGGER_ID));
        const needsStructuralSync =
          prevEnabled !== nextEnabled ||
          prevShowBtn !== nextShowBtn ||
          prevSidebar !== nextSidebar ||
          (nextEnabled && nextHostSlot?.wallpaperMode !== 'none' && !rootMounted) ||
          (nextShowBtn && !triggerMounted);

        if (needsStructuralSync) {
          syncAll();
        } else {
          applyCssVars();
          if (nextMediaSig !== prevMediaSig) {
            renderWallpaper();
          }
          if (prevFileActions !== nextFileActions) {
            if (!nextFileActions) closeFileContextMenu();
            syncSidebarRevealButtons();
          }
        }
        if (state.panelOpen && incomingAt > state.lastLocalCommitAt) {
          renderPanel();
        }
        return true;
      },
      dispose() {
        state.disposed = true;
        cachedWallpaperRoot = null;
        cachedTriggerBtn = null;
        htmlVarCache.clear();
        nativeMotionCache.clear();
        transformedSvgCache.clear();
        nativePaletteCache.clear();
        stopBootReconcile();
        if (healthTimer) {
          clearInterval(healthTimer);
          healthTimer = null;
        }
        if (observer) {
          try { observer.disconnect(); } catch {}
          observer = null;
        }
        if (activeSliderCleanup) {
          activeSliderCleanup();
          activeSliderCleanup = null;
        }
        if (holeResizeObserver) {
          try { holeResizeObserver.disconnect(); } catch {}
          holeResizeObserver = null;
        }
        observedHoleEl = null;
        if (sidebarResizeObserver) {
          try { sidebarResizeObserver.disconnect(); } catch {}
          sidebarResizeObserver = null;
        }
        if (auxSplitObserver) {
          try { auxSplitObserver.disconnect(); } catch {}
          auxSplitObserver = null;
        }
        observedAuxSplitEl = null;
        clearSidebarResizeGrace();
        cancelRightBackdropMotion();
        if (auxAnimTimer) {
          clearTimeout(auxAnimTimer);
          auxAnimTimer = null;
        }
        if (auxAnimPaneEl) {
          auxAnimPaneEl.removeAttribute('data-gwt-aux-anim');
          auxAnimPaneEl = null;
        }
        document.querySelectorAll('[data-gwt-aux-anim]').forEach((el) => el.removeAttribute('data-gwt-aux-anim'));
        if (leftPaneEl) {
          leftPaneEl.removeEventListener('transitionend', onSidebarTransitionEnd);
        }
        if (rightPaneEl) {
          rightPaneEl.removeEventListener('transitionend', onSidebarTransitionEnd);
        }
        document.querySelectorAll('[data-gwt-resizing]').forEach((el) => el.removeAttribute('data-gwt-resizing'));
        if (clickSyncTimer) {
          clearTimeout(clickSyncTimer);
          clickSyncTimer = null;
        }
        if (windowResizePreblurTimer) {
          clearTimeout(windowResizePreblurTimer);
          windowResizePreblurTimer = null;
        }
        if (sidePanelObserver) {
          try { sidePanelObserver.disconnect(); } catch {}
          sidePanelObserver = null;
        }
        observedSidePanelEl = null;
        sidebarHeaderCache = typeof WeakMap === 'function' ? new WeakMap() : null;
        pendingDirtyHeaders = new Set();
        pendingFullSidebarScan = false;
        if (bodyMenuObserver) {
          try { bodyMenuObserver.disconnect(); } catch {}
          bodyMenuObserver = null;
        }
        if (overflowMenuRaf) {
          cancelAnimationFrame(overflowMenuRaf);
          overflowMenuRaf = 0;
        }
        if (sidebarRevealRaf) {
          cancelAnimationFrame(sidebarRevealRaf);
          sidebarRevealRaf = 0;
        }
        if (fileToastTimer) {
          clearTimeout(fileToastTimer);
          fileToastTimer = null;
        }
        closeFileContextMenu();
        removeAllSidebarRevealButtons();
        if (bubbleViewportObserver) {
          try { bubbleViewportObserver.disconnect(); } catch {}
          bubbleViewportObserver = null;
        }
        bubbleObserverRootEl = null;
        observedBubbles = typeof WeakSet === 'function' ? new WeakSet() : null;
        document.querySelectorAll('[data-gwt-offscreen]').forEach((el) => {
          el.removeAttribute('data-gwt-offscreen');
          if (el.style && el.style.containIntrinsicBlockSize) {
            el.style.containIntrinsicBlockSize = '';
          }
        });
        leftPaneEl = null;
        rightPaneEl = null;
        leftLayerEl = null;
        rightLayerEl = null;
        leftPreblurEl = null;
        rightPreblurEl = null;
        clearRasterBlobCache();
        if (patchDebounce) {
          clearTimeout(patchDebounce);
          patchDebounce = null;
        }
        if (pushTimer) {
          clearTimeout(pushTimer);
          pushTimer = null;
        }
        if (sliderRaf) {
          cancelAnimationFrame(sliderRaf);
          sliderRaf = 0;
        }
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        document.removeEventListener('click', onDocumentClick, true);
        document.removeEventListener('contextmenu', onDocumentContextMenu, true);
        document.removeEventListener('mousedown', onDocumentPointerDown, true);
        document.removeEventListener('keydown', onDocumentKeyDown, true);
        document.removeEventListener('scroll', onViewportScrollCapture, true);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('resize', onWindowResize);
        window.removeEventListener('blur', onWindowBlur);
        window.removeEventListener('popstate', onRouteChange);
        if (origPushState) {
          if (history.pushState === wrappedPushState) {
            history.pushState = origPushState;
          }
          origPushState = null;
          wrappedPushState = null;
        }
        if (origReplaceState) {
          if (history.replaceState === wrappedReplaceState) {
            history.replaceState = origReplaceState;
          }
          origReplaceState = null;
          wrappedReplaceState = null;
        }
        document.querySelectorAll('[data-agy-gwt-main-col="1"]').forEach((el) => el.removeAttribute('data-agy-gwt-main-col'));
        for (const id of [STYLE_ID, PALETTE_STYLE_ID, WP_ROOT_ID, TRIGGER_ID, PANEL_HOST_ID, FILE_CTX_MENU_ID, FILE_TOAST_ID]) {
          const el = document.getElementById(id);
          if (el) el.remove();
        }
        const html = document.documentElement;
        html.removeAttribute('data-agy-gwt-active');
        html.removeAttribute('data-agy-gwt-mode');
        html.removeAttribute('data-agy-gwt-subpage');
        html.removeAttribute('data-agy-gwt-home');
        html.removeAttribute('data-agy-gwt-hidden');
        html.removeAttribute('data-agy-gwt-has-wallpaper');
        html.removeAttribute('data-agy-gwt-sidebar');
        html.removeAttribute('data-agy-gwt-assistant-bubble');
        html.removeAttribute('data-agy-gwt-sync-user-bubble');
        html.removeAttribute('data-agy-gwt-resizing');
        for (const prop of [
          '--gwt-root-w',
          '--gwt-wp-opacity',
          '--gwt-wp-blur',
          '--gwt-wp-filter',
          '--gwt-wp-backing',
          '--gwt-wp-scale',
          '--gwt-wp-tx',
          '--gwt-wp-ty',
          '--gwt-wp-transform',
          '--gwt-wp-dim-pct',
          '--gwt-wp-fit',
          '--gwt-sidebar-tint-pct',
          '--gwt-sidebar-blur',
          '--gwt-sidebar-backdrop',
          '--gwt-bubble-opacity-pct',
          '--gwt-bubble-blur',
          '--gwt-bubble-backdrop',
          '--gwt-bubble-radius',
          '--gwt-lg-sidebar-backdrop',
          '--gwt-lg-sticky-backdrop',
          '--gwt-lg-panel-backdrop',
          '--gwt-lg-bubble-backdrop',
          '--gwt-lg-sheen',
          '--gwt-lg-sheen-soft',
          '--gwt-lg-sidebar-sheen',
          '--gwt-lg-rim-soft',
          '--gwt-lg-border',
          '--gwt-lg-card-shadow',
          '--gwt-lg-popover-shadow',
          '--gwt-lg-modal-shadow',
        ]) {
          html.style.removeProperty(prop);
        }
        delete window.__agyGlassTheme;
        return true;
      },
    };

    return { alive: true, version: state.version };
  })()`;
}

export function buildPushStateExpression(payload) {
  return `(() => {
    if (!window.__agyGlassTheme) return false;
    return window.__agyGlassTheme.applyState(${JSON.stringify(payload)});
  })()`;
}

export function buildDisposeExpression() {
  return `(() => {
    if (window.__agyGlassTheme && typeof window.__agyGlassTheme.dispose === 'function') {
      return window.__agyGlassTheme.dispose();
    }
    return false;
  })()`;
}
