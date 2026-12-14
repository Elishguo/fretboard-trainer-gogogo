# 指板训练

个人用的吉他指板练习，打开浏览器就能用。没有账号，没有服务器，进度记在这台设备上。

可以练五块：音名、音程、三和弦、音阶、琶音。音名有四种问法：说出音名、找出音符、把一个音的全部位置点出来、60 秒速度挑战。还有一个大约两分钟的摸底，一张会发光的进度指板，以及答错之后会再出现的复习。

界面是英文，音名用 C、D、F# 这样的字母。配色说明在 `docs/DESIGN.md`。

This is a local-only guitar fretboard trainer. The app UI is English; note names stay letters (C, F#). Vite + React + TypeScript PWA. No backend. See `docs/PRODUCT.md` for the spec, `docs/DESIGN.md` for the palette, and `AGENTS.md` if you are continuing the code.

`npm run build:single` writes `dist-single/fretboard-trainer.html`. Open that file directly in Safari or Chrome (`file://`). It inlines JS, CSS, icons, and the guitar samples, and does not register a service worker. `npm run build` is unchanged and is what GitHub Pages uses. Sample credit is in `public/samples/CREDITS.md`.

## 在电脑上跑

需要 Node.js 22 或更新。

```bash
npm install
npm run dev
```

浏览器打开 http://127.0.0.1:5173 。

```bash
npm test          # 音乐和进度的单元测试
npm run build     # 类型检查，并生成 dist/（给 GitHub Pages）
npm run build:single  # 一个 HTML 文件，双击即可用，不需要服务器
npm run preview   # 预览普通构建结果
```

`npm run build:single` 生成 `dist-single/fretboard-trainer.html`。用 Safari 或 Chrome 直接打开这个文件即可（地址是 `file://`）。这个构建关掉了 PWA 的 service worker，脚本和样式都写在同一个文件里。普通的 `npm run build` 不变。

手机上看布局时，把窗口收成大约 390×844。练习页在比较矮的横屏里会把指板放在左边、按钮放在右边。

## 在手机上打开

构建结果是静态文件。仓库里有 GitHub Pages 工作流（`.github/workflows/pages.yml`）。合并到 `main` 之后，手机会打开：

https://elishguo.github.io/fretboard-trainer-gogogo/

你需要先改一次仓库设置，否则工作流的部署步骤会失败：

1. 打开 https://github.com/Elishguo/fretboard-trainer-gogogo/settings/pages
2. 在 **Build and deployment** 里，**Source** 选 **GitHub Actions**。不要选 “Deploy from a branch”。
3. 把带有这个工作流的改动合并进 `main`。
4. 打开仓库的 Actions 页，等 “Deploy GitHub Pages” 变成绿色。
5. 用手机浏览器打开上面的地址。想放到主屏幕时，用 Safari 的「添加到主屏幕」。地址里的 `#` 是正常的，这样刷新子页面也不会 404。

推到 `main` 或手动运行 “Deploy GitHub Pages” 时会部署。Pull request 只跑测试和构建，不部署。构建使用子路径 `/fretboard-trainer-gogogo/`，并把吉他采样、PWA 清单、图标和 service worker 放进 `dist/`。

## 目录

```
src/model/       音、指板、和声、复习、摸底。不依赖 React
src/components/  指板 SVG、按钮、导航
src/pages/       每个页面一个文件
src/quiz/        练习过程
src/storage/     localStorage
docs/PRODUCT.md  功能说明、数据格式、哪些还没做
AGENTS.md        给下一个改代码的人（或 AI）的约定
```

## 说明

标准调弦，默认 0 到 12 品。六根弦乘上 13 个品位，就是进度里的 78 个音。

思路参考了开源项目 [guitar-fretboard-trainer-web](https://github.com/Jfadelli/guitar-fretboard-trainer-web)：纯计算模块、SVG 指板、装到手机主屏幕、数据只存在本地。那个仓库没有许可证，所以这里没有使用它的代码。本项目与商业应用 Fretboard Trainer Pro 无关，也没有使用它的图片、文案或音频。
