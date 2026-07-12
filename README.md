# 道德經 · 沉浸式阅读

一个玄暗深空风格的道德经阅读网站：全屏 WebGL 星云背景随章节主题流动变色，81 章原文竖排展示，附白话译文。

## 功能

- **章节主题背景**：81 章各标注主题（玄 / 水 / 谷 / 柔 / 兵 / 治 / 天 / 朴），星云配色、流速、湍流随章节切换平滑过渡，章节主题字以巨型水印浮于背景
- **竖排阅读**：原文竖排（右→左）逐列浮现，可切换横排；字号三档，设置存于 localStorage
- **白话译文**：底部「译」按钮滑出毛玻璃面板，切章时自动同步
- **导航**：滚轮 / 方向键 / 触摸滑动翻章，`#章号` 链接直达（如 `/#8`），全屏目录分道经、德经两篇
- **降级与性能**：WebGL 不可用时回退 CSS 渐变；`prefers-reduced-motion` 时停用流动动画；渲染分辨率上限 1.5x DPR

## 开发

```bash
npm install
npm run dev       # 开发服务器
npm run build     # 构建产物输出到 dist/
npm run preview   # 本地预览构建产物
```

视觉走查脚本（需本机安装 Chrome，先启动 `npx vite preview --port 4488`）：

```bash
node scripts/visual-check.mjs   # 截取入口页/各主题章节/目录/译文等关键状态到 /tmp/tao-shots
node scripts/scroll-check.mjs   # 验证长章节滚轮先滚正文、到底后再翻页
```

## 部署到 Cloudflare Pages

方式一 · Git 集成（推荐）：

1. 将仓库推送到 GitHub/GitLab
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → 关联仓库
3. 构建配置：Build command `npm run build`，Build output directory `dist`

方式二 · 命令行直传：

```bash
npm run build
npx wrangler pages deploy dist --project-name=tao
```

## 目录结构

```
src/
├── main.js            # 状态编排：章节跳转、入口页、设置、hash 路由
├── data/
│   ├── chapters-*.js  # 81 章原文（王弼通行本）+ 白话译文 + 主题标注
│   └── themes.js      # 8 种背景主题（配色 + shader 参数）
├── gl/
│   ├── shaders.js     # fBm 域扭曲星云 + 星点 fragment shader（WebGL1）
│   └── background.js  # 渲染循环、主题参数缓动插值、CSS 降级
├── ui/
│   ├── reader.js      # 章节渲染、逐列浮现、译文面板
│   ├── toc.js         # 目录
│   └── controls.js    # 滚轮/键盘/触摸导航
└── styles/main.css
```
