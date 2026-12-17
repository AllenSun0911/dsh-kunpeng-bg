# 北冥 · 鲲鹏渐变

把《北冥 · 鲲鹏渐变》的 24 秒 WebGL 粒子动效设为 DSH **整个对话主区域**（输入输出区域：标题栏、消息流与输入框所在的那一整块主面板）的背景。

![北冥 · 鲲鹏渐变动效背景：鲸形相位底部是海浪，鹏形相位底部是山峰，侧栏与主区下半部为磨砂玻璃](docs/preview.webp)

> **English:** a 24-second WebGL particle backdrop for the whole DeepSeek Harness conversation area — a kun swimming through indigo dusk turns into a peng and folds back. The sidebar and lower panel become frosted glass tinted by the animation's current colour, and the bottom band shows sea waves in the kun phase and mountain ridges in the peng phase. Install it from the plugin market (search **鲲鹏** / **kunpeng**) or with `dsh plugin --profile <profile> add github:AllenSun0911/dsh-kunpeng-bg` (DSH ≥ 0.3.0-rc.2, WebGL 2).

## 功能

- **24 秒循环**：0–5.5s 鲲在靛蓝薄暮中游动 → 5.5–11.8s 背鳍延伸成翼、化形为鹏，天色转粉橘 → 11.8–17.3s 鹏翼滑翔、云海沿下缘流动 → 17.3–24s 收翼回鲲、天色渐蓝，与开头衔接。
- **166,460 个粒子**由顶点着色器驱动，画面程序生成，无视频、无网络请求；脚本与海报都随插件打包。
- **主区域 5:4 画幅**与原始 2000×1600 画稿几乎 1:1 贴合：新会话 hero 页能看到完整的鲲、海面与暮色；会话页里标题栏、消息流与输入框都叠在动效之上。
- **侧栏、插件页、知识库等其它面板不受影响**：背景只作用于对话主区域。
- **切换会话、新建会话不会从头重播**：整个应用共用一个 24 秒时间线，任何一次重新挂载都从当前相位继续。
- **侧栏与下半区毛玻璃**：主区下半部叠一层磨砂玻璃（模糊的动效快照 + 主色渐变，顶部 24% 以上仍清晰）；左侧栏换成带柔和色晕的磨砂玻璃层，文字在玻璃之上。
- **主色随动效变化**：每 0.25 秒从画布采样当前主色（靛蓝 → 玫红 → 靛蓝），侧栏、下方内容区/输入区与底部跟随染成同一主色；化形换色按 1.5 秒指数缓动逐帧过渡，色相在色环上连续变化，不跳相。切到插件页/知识库时自动还原。
- **底部山海**：新会话页底部空区与会话页输入卡周围（seat）展示同一套装饰——鲲形相位是三层横向滚动的海浪，鹏形相位是三层山脊 + 峰脊高光；颜色用环境主色，换形时交叉淡入淡出、与换色同节奏。山海只在对话主面板里出现，不影响其它页面。
- **首帧与不支持 WebGL 2 的环境**显示内嵌的静态海报（1600×1280）；系统开启“减少动态效果”时停在首帧。
- **深浅色主题**：深色在顶部天空最亮处加强暗色遮罩并略提亮弱色文字；浅色叠浅色薄纱并加深弱色文字。

## 安装

```sh
dsh plugin --profile <你使用的 profile> add github:AllenSun0911/dsh-kunpeng-bg
```

在 Desktop 里直接到 **插件市场** 搜「鲲鹏」或「kunpeng」点 **安装** 也可以（目录条目里的安装命令同样是 GitHub 源）。不带 `--profile` 时按 dsh 的默认 profile 处理。启用后打开任意会话即可看到效果。

- 需要 DSH **≥ 0.3.0-rc.2**（`engines.dsh` 已声明）与 WebGL 2。
- 本包未发布 npm，请用上面的 GitHub 源安装（包是纯 JS，无构建步骤）；要固定版本可加 `#<commit-sha>`。
- **已安装 1.0.0 却没效果？** 那是 1.0.0 的客户端模块注册 id 写成了本地开发名 `@local/dsh-input-bg`，与包名 `dsh-kunpeng-bg` 不一致，DSH 加载器不会挂载它（重启也无效）。请更新/重装到 **1.0.1**：插件市场 → 已安装 → 更新，或 `dsh plugin remove dsh-kunpeng-bg` 后再 `add`；然后重启 DSH。

## 出现位置与关闭

- 新会话页（居中 hero）与会话页（docked）的整块对话主面板；会话页底部还会在输入卡周围显示海浪/山景。
- 切到其它面板（插件、知识库等）时自动移除图层并释放 WebGL 上下文，回来时自动重新挂载。
- 在 **插件** 页停用“北冥 · 鲲鹏渐变”即可恢复原来的纯色主面板；或从 profile 里移除本 bundle。

## 实现说明

- `client.js`：`window.__ModuleLoader__` 客户端模块。从 `[data-conversation-content]` 向上找到 `closest('[data-phase]')` 的对话主面板根元素，在它内部插入 `.dsh-ib-layer`（`position:absolute; inset:0; z-index:-1`，内含 WebGL canvas 与内嵌海报）；根元素设 `isolation:isolate` 并用深色底，使负 z-index 图层落在根背景之上、内容之下。`MutationObserver`（childList + `data-phase` 属性）负责切换会话/页面后的挂载与清理。
- **环境色采样**：每 250ms 把画布缩成 24×19 位图，按「彩度×亮度」加权在色相环上做向量平均得到主色相与饱和度；显示值每帧按指数缓动逼近（τ = 1.5s）。
- **毛玻璃**：`.dsh-ib-tint` 用 96×77 的画布快照 + 主色渐变铺底并 `filter: blur(10px)`，mask 从 24% 到 65% 渐入；侧栏注入 `.dsh-ib-sbglass`（同一采样色相的两档深色 + 24×19 快照纹理 + blur）。
- **山海**：`.dsh-ib-landscape`（新会话页底部，34% 高）与 `.dsh-ib-seatland`（会话页 composer seat 内，`z-index:-1`，顶部 36px 与 seat 的淡出对齐）；用 2D canvas 按相位权重 `peng` 画海浪/山峰，权重按素材节奏 `smooth01(6.2→11.2) × (1 − smooth01(17.8→22.8))` 生成并与主色共用缓动。
- **性能**：WebGL 与 2D 装饰都跑在一个 30fps 的 rAF 循环里；窗口被遮挡/最小化时浏览器暂停 rAF，回到前台按墙上时钟续上相位。`prefers-reduced-motion` 时停首帧。
- `src/` 是源码：`src/input-bg.client.template.js`（客户端模板）、`src/kunpeng/phoenix/`（用户提供的渲染器 `kun.js`、海报、预览页）。`scripts/build.mjs` 把模板与渲染器内联成 `client.js`（需要 `python3` + Pillow 生成 WebP 海报缩略图）：

  ```sh
  node scripts/build.mjs
  ```

  也可以直接打开 `src/kunpeng/phoenix/index.html` 离线预览动效（快捷键 1–4 跳相位，空格暂停，见该目录 README）。

## 许可

MIT。`src/kunpeng/phoenix/kun.js` 及海报为随包提供的原创渲染器与画面；`icon.svg` / `assets/icon-180.png` 为其衍生图标。

## 更新记录

- **1.0.1**（2026-12-17）— 修复安装后不生效：`client.js` 里 `window.__ModuleLoader__.load({ id })` 的注册 id 已改为从 `package.json` 的 `name` 生成（`dsh-kunpeng-bg`），不再写死本地开发时的 `@local/dsh-input-bg`。DSH 的客户端模块加载器要求条目 id == 包名，否则报 `loaded without registering "dsh-kunpeng-bg" via __ModuleLoader__.load`，前端工厂永远不会被调用。同时把 README 的安装命令改为 GitHub 源（本包未上 npm）。
- **1.0.0**（2026-12-15）— 首发：24 秒鲲鹏粒子主区背景 + 主色随动染色 + 毛玻璃侧栏/下部 + 山海（海浪/山脊）+ 静态海报回退。
