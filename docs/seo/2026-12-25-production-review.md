# 2026-12-25 正式站抽查（S01、A03）

S01 检查窗口：2026-12-25 10:15–10:17（UTC+8）。对应推送 `5333fac8`，**不是**之后的统计模块提交 `2fe42bbc`。本记录仅覆盖以下 URL 的公开响应，不代表全站抓取或搜索引擎收录。

## 部署证据

- GitHub Actions `Deploy Hexo to GitHub Pages`，运行 `51707210496`：`success`，10:11:11 完成。`gh-pages` 的 `d5936acc` 提交消息指向 `5333fac8`。
- GitHub Deployments 的 Vercel `Production` 记录 `8834549684`：`success`，10:10:48。正式域名另做 HTTP 检查；不凭后台状态推断页面已更新。
- 可复查：`gh run view 51707210496`、`gh api repos/moye12325/moye12325.github.io/deployments/8834549684/statuses`、`git show -s d5936acc`。

## 逐页结果

从 `https://www.kanes.top` 请求下列四个路径及[首批队列](2026-12-22-editorial-priority-queue.md) #1–6 在[库存](content-inventory.csv)中的原 permalink。10 个 URL 均直接返回 200，无跳转。逐页解析 HTML，完整标题和 description 均与 `d5936acc` 对应页面一致。表内标题省略通用站名后缀，摘要列记主题与字符数。

| 路径 / 队列 | HTTP | 标题 | 摘要（字符数） | canonical | robots | sitemap | 专题链接 |
|---|---:|---|---|---|---|---|---|
| `/` | 200 | Moye的日常｜Python、AI 与开发问题排查 | 作者与实践方向（77） | 自指 | index,follow | 有 | 无直链 |
| `/blog/` | 200 | 博客 | 当页文章（85） | 自指 | index,follow | 有 | 导航 |
| `/contact/` | 200 | 联系 Moye：文章反馈与项目合作 | Discussions 交流（90） | 自指 | index,follow | 有 | 导航 |
| `/guides/dev-environment/` | 200 | 开发环境与 Git 排错指南 | GitHub、WSL2 和编辑器（85） | 自指 | index,follow | 有 | 指向 #4–6 各一次 |
| #1 | 200 | 部署项目--nginx--403 | 日志、权限与 SELinux（87） | 自指 | index,follow | 有 | 导航 |
| #2 | 200 | 前后端分离部署部分页面404 | 路由回退和构建路径（90） | 自指 | index,follow | 有 | 导航 |
| #3 | 200 | 用 AI Agent 自动化 HTTPS 证书同步：acme.sh 多云实践记录 | 多云证书实践（80） | 自指 | index,follow | 有 | 导航 |
| #4 | 200 | VS Code 清理缓存指南：Windows、macOS、Linux 安全步骤 | 缓存与渲染排查（95） | 自指 | index,follow | 有 | 有回链 |
| #5 | 200 | WSL2 中 `git pull` 失败的 TLS 握手错误排查与解决 | 握手错误排查（123） | 自指 | index,follow | 有 | 有回链 |
| #6 | 200 | GitHub HTTPS 连接超时：Git 代理与网络排查 | 网络与代理（79） | 自指 | index,follow | 有 | 有回链 |

- URL 解码后，每页都只有一个 canonical，且与请求地址相同。均无 `X-Robots-Tag` 响应头。`/robots.txt` 返回 200，允许 `/`，指向 `/sitemap.xml`；后者返回 200，含 209 个不同位置。
- 专题到三篇文章各一条链接；每篇回到专题各三条（其他博客页通常有两条导航链接）。光波首页没有直接专题链接，留给 G01 验证经博客进入的体验。
- 每页都有一个 Vercel Analytics 脚本标签。此次 HTTP 检查没有执行脚本或发送测试 PV，不替代 A03 浏览器与后台核对。索引、最后抓取和搜索表现留给 S02。

## A03

**部署范围**：2026-12-25 `origin/main` 从 `5333fac8` 快进至 `6a00a3f7`（6 个提交，含 A01）。`gh run view 51710905562` 成功，`gh-pages` 的 `7bb389ca` 指向该版本；Vercel Production 部署 `8834963279` 状态为 `success`。不包含随后 #7、#8 的文章修改。

**浏览器检查**：10:48:11–10:48:31（UTC+8），Chrome 158.0.8127.108 无头模式，隔离上下文，正式域名。仅放行本站静态读取，拦截第三方请求和统计写入；未登录、未修改统计脚本、未访问后台。点击首页博客入口，再点首篇文章，随后后退、前进。每步在目标 URL 稳定后观察约 2.7 秒。

| 步骤 | 路径 | 当前文档的统计脚本标签 | 观察到的 Vercel PV 请求 |
|---|---|---:|---:|
| 首页 | `/` | 1 | 0 |
| 进入博客 | `/blog/` | 1 | 0 |
| 阅读文章 | `/2026/10/26/curve-fitting-native-optimization/` | 1 | 0 |
| 后退 | `/blog/` | 1 | 0 |
| 前进 | 同一篇文章 | 1 | 0 |

首页和博客分别加载脚本，均为 HTTP 200。博客至文章再后退、前进，文档时间起点未变，文章正文随路径出现、消失、再出现。构建检查未发现 `js/haru.js` 额外手动调用 pageview。当天正式站脚本检测到 WebDriver 或无头环境会提前返回，所以**零请求不能说明真实浏览器漏报，也不能证明没有重复计数**。

**恢复条件**：在普通浏览器打开开发者工具并保留网络记录，按相同路径手动走一遍，逐步记录时间、路径和 `/_vercel/insights/view` 请求次数及状态。用获准的 Vercel Analytics 同时段路径汇总交叉核对，注明时区、汇总粒度、可能的其他访客与延迟。不要把 Vercount 请求、脚本下载或预加载算作 PV；不要提交原始日志。缺少这两类证据时 A03 保持未勾选。

## C07-C12

2026-12-25 11:23（UTC+8）复核 `e4ece3d7`。GitHub Actions `gh run view 51716289407` 和 Vercel Production 部署 `8835554171` 的状态均为 `success`。另从 `www.kanes.top` 逐一请求[库存](content-inventory.csv)中队列 #7–#12 的原 permalink，禁止跟随重定向，6/6 直接返回 200。

将页面 `.article-content` 的非空文本、链接和图片地址按出现顺序与该提交的本地生产构建对比，六页均一致；description 与库存一致，canonical 自指，robots 为 `index,follow`，原地址均在正式 sitemap 中。#10 的裁剪截图与本地 PNG 字节一致。结果只覆盖当前公开响应，不代表旧缓存已全部过期、搜索收录或实际统计上报。

## C13-C16

2026-12-25 11:43（UTC+8）复核 `1514b4f3`。GitHub Actions `gh run view 51718878962` 与 Vercel Production 部署 `8835840047` 均为 `success`。按[库存](content-inventory.csv)的原 permalink 访问 #13–#16，不跟随重定向，4/4 直接返回 200。

四页 `.article-content` 非空文本、链接与图片地址的有序列表均与该提交的本地生产构建一致；description 与库存一致，canonical 自指，robots 为 `index,follow`，原地址均在正式 sitemap 中。仅确认页面发布，不代表搜索收录，也未补测 Conda 环境或 GPU。

## C18-C22

2026-12-25 12:06（UTC+8，Issue #21）复核 `45e6d556`。GitHub Actions `gh run view 51721591457` 与 Vercel Production 部署 `8836129261` 均为 `success`。按[库存](content-inventory.csv)的原 permalink 访问队列 #18–#22，不跟随重定向，5/5 直接返回 200。

逐页比较 `.article-content` 的非空文本、链接和图片地址，顺序及内容均与本地生产构建一致。五页的 description 与库存一致、canonical 自指、robots 为 `index,follow`，原地址均在正式 sitemap 中。这是发布复核，不代表搜索收录、图片逐字节比对或 Windows Server 环境实测。

## C23-C30

2026-12-25 14:15（UTC+8，Issue #39）复核 `a118bd4e`。PR #22、#24、#26、#28、#30、#32、#34、#36、#38 依次合入 `main`；提交树与 `55be69b9` 一致。Vercel Production `8837882538` 为 `success`。GitHub Actions `gh run view 51737722521` 于 14:18 复查为 `success`。中间提交的工作流因并发策略被取消，验收以最终提交为准。

按[队列](2026-12-22-editorial-priority-queue.md) #23–#30 的源文件定位[库存](content-inventory.csv)中的原 permalink，不跟随重定向，正式域名 8/8 直接返回 200。逐页比较 `.article-content` 非空文本、链接和图片地址，顺序及内容均与本地生产构建一致；description 与库存一致，canonical 自指，robots 为 `index,follow`，八个地址均在正式 sitemap 中。没有逐张下载图片做字节比对。

仅确认页面已发布。C28 和 C30 缺两组页面的搜索证据，Issue #33、#37 继续开放，按 S02 核查；不以发布状态推断收录或流量，不改 URL。

## C38-C40

2026-12-25 16:35–16:48（UTC+8，R04，Issue #61）。PR #44、#46、#48、#50、#52、#54、#56、#58、#60 依次合入 `main`。前六项仅更新审计与交接记录。最终提交 `337480a9` 与 `6077c2fa` 的文件树一致。GitHub Actions `gh run view 51756008845` 和 Vercel Production `8839948214` 均成功；`gh-pages` 的 `90e85d38` 指向该提交。并发取消的中间构建不作为验收依据。

按[分批表](2026-12-25-next-batches.md)的固定 ID 匹配[库存](content-inventory.csv)原地址，正式域名 3/3 直接返回 200。逐页对照本地生产构建：`.article-content` 非空文本、链接及配图地址（懒加载取 `data-src`）顺序与内容一致；description 与库存一致，canonical 自指，robots 为 `index,follow`，三条原地址均在正式 sitemap 中。

| 文章 | 浏览器核对 | 仍需区分的事项 |
|---|---|---|
| C38 | 站点条款与单图授权说明可见。首次滚动后四图自然宽度均为 0；重开原页并逐张滚动，4/4 均返回 200，PNG 解码成功，非占位图。 | 首次异常原因未确定；加载成功不等于获得转载许可，#55 保持开放。 |
| C39 | 更新后的标题、修订说明和三行假设算例表（150、120、96 个月）可见。 | 只验证页面，不判断个人资格。 |
| C40 | 逐列推导表、`long` 溢出说明、2,500,000,000 算例及三段代码可见。 | 渲染不等于编译；Java 运行验证仍见 #59。 |
