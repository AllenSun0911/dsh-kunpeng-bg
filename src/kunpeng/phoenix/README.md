# 北冥 · 鲲鹏渐变

离线打开 index.html。默认深色，24 秒循环，初始设计画幅 2000 × 1600。系统开启“减少动态效果”时默认停留在首帧，按空格播放。

| 预览按键 | 功能 |
| --- | --- |
| 1 / 2 / 3 / 4 | 跳到鲲游、鲲化鹏中段、鹏翼滑翔、鹏化鲲中段 |
| 空格 | 暂停或继续 |
| 左右方向键 | 前后移动 1 秒 |
| F | 切换完整画幅或居中裁切 |
| D | 切换对话区暗色遮罩 |

## 画面节奏

- 0–5.5 秒，鲲在靛蓝薄暮中游动，水波随风横移。
- 5.5–11.8 秒，鲲的背部和上尾鳍延伸成翼，胸鳍舒展，下尾鳍延长成尾羽，天色从蓝紫过渡至粉橘。
- 11.8–17.3 秒，鹏在霞光里舒翼，云海沿下缘流动。
- 17.3–23.6 秒，鹏收翼，头颈渐圆，尾羽回收为鱼尾，天色渐蓝。余下时间与开头的游姿衔接。

## 创作与实现

鲲和鹏由同一组 166,460 个粒子组成。曲线定义群体分布，按躯干、尾部和胸鳍分区配对，保持相邻粒子的相对位置。顶点着色器让每只鸟沿连续路径移动，在化形中段收小摆动幅度，保持轮廓完整，片元着色器绘制天空、霞光、水面与云层。画面由程序生成，无视频、参考素材或网络依赖。poster.png 是渲染首帧。

## 在对话页中使用

仅需 kun.js 和备用图 poster.png。将脚本作为普通脚本加载。保留页面已有标题和输入组件，背景容器和前景选择器按实际项目调整。预览快捷键只在 index.html 中生效。

```html
<div class="chat-main">
  <canvas class="flock" width="2000" height="1600" aria-hidden="true"></canvas>
  <div class="chat-content"><!-- 原有交互内容 --></div>
</div>
<script src="./kun.js"></script>
```

```css
.chat-main { position:relative; isolation:isolate; overflow:hidden;
  background:#060b15 url('./poster.png') center/cover no-repeat }
.flock { position:absolute; inset:0; width:100%; height:100%;
  object-fit:cover; object-position:center; pointer-events:none; z-index:0 }
.chat-content { position:relative; z-index:1 }
```

```js
const canvas = document.querySelector('.flock')
let bg
try { bg = mountKun(canvas, { shade:1, fps:30, quality:1 }) }
catch (error) { canvas.hidden=true; console.warn(error) }
```

使用 bg.setShade(0) 取消中部暗色遮罩，bg.setShade(1) 开启对话页暗色。较旧设备可设置 fps 为 24、quality 为 0.75。切换会话或卸载时调用 bg?.destroy() 并移除画布。需具备在宿主中执行自定义脚本的条件。
