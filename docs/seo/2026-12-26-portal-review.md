# 单线正式站与读者路径复核 · 2026-12-26

时间均为 UTC+8。此处仅存证据，状态与验收条件见 [TODO](../../TODO.md)。

## A04

- 维护者 12 月 26 日确认旧双线已取消。[部署说明](../../README.md) 自 `54683e4d7`（12 月 15 日）即记录：`www.kanes.top` 默认 CNAME 直连 Vercel；Pages 是独立发布，不是正式站回源。这是文档日期，不推定切换日期。历史文章、#66 草稿和两端构建成功均不能证明当前分流。撤回“因 Pages 未注入导致正式站部分线路漏报”的推断。
- 01:29:59–01:30:02，从同一网络出口对下表路径直接 GET，不跟随重定向。按 DOM 标签解析原始 HTML，解码 URL 后对照 canonical 和 sitemap；分别计算 `script[src="/_vercel/insights/script.js"]` 和 Vercount 脚本数。9/9 直接 200，`Server: Vercel`，canonical 自指，robots 为 `index,follow`，未见 `X-Robots-Tag`，每个 URL 在 sitemap 中各一次。

| 正式站样本 | 页数 | Web Analytics 每页 | Vercount 每页 |
| --- | ---: | ---: | ---: |
| `/` | 1 | 1 | 0 |
| `/blog/`、`/projects/`、`/about/`、`/contact/`、`/guides/dev-environment/` | 5 | 1 | 1 |
| [首批队列](2026-12-22-editorial-priority-queue.md) #4–6 对应[库存](content-inventory.csv)原链接：VS Code、WSL2、GitHub | 3 | 1 | 1 |

- `/_vercel/insights/script.js` 直接 200，类型 `application/javascript`；`/robots.txt` 声明正式站 `/sitemap.xml`，两者均 200。XML 中 209 个不重复的 `url/loc` 地址，包含非文章页；不等于文章数或已收录数。
- 限制：未登录控制台、未核查各地 DNS，HTTP 样本仅与现行说明相符。未发送测试 PV。脚本存在、脚本下载、上报请求、后台入账是四个不同环节；Vercount 不与 Web Analytics 相加。A03 仍需[五步普通浏览器与后台对照](2026-12-25-production-review.md#a03)。S02 的四个重点 URL（联系页和上述三篇文章）仍需对应平台的索引、最后抓取和所选 canonical 及表现导出，按[采集规则](README.md)记录，不能用此结果代替。

## G01

01:33:06–01:33:27 首轮；01:38:01–01:38:14 复测专题直达和项目锚点。隔离 Chrome 158 无头会话，桌面 1440×900、手机模拟 390×844（触控，非真机），只放行主站静态 GET，拦截第三方、统计写入和 Service Worker。01:35 单独匿名 GET 两个项目仓库和两个反馈地址，均直接 200；不发帖、不测试登录或项目功能。以下为脚本点击与截图观察，不是用户访谈、转化率或性能测试。

| 路径 | 桌面 / 手机操作数 | 实际观察 |
| --- | --- | --- |
| `/` → 搜索 `VS Code` → #4 | 2 / 2 | 打开搜索、选结果；输入文字不计点击。结果、URL 与文章标题匹配。 |
| #4 正文 → 排错专题 → #5 WSL2 | 1+1 / 1+1 | 两跳可达。专题连续显示两个同名 H1，直接打开也复现。 |
| #5 → `/contact/` | 1 / 2 | 桌面导航直达，手机先展开菜单。联系页提供 Discussions 和 Issues，访问外部平台另算一次。 |
| `/` → 博客 → 项目菜单 | 2 / 3 | 首页无 `/projects/` 直链；手机需要多一次展开菜单。没有断链。 |
| `/` → 博客 → Codex Provider Hub | 2 / 2 | 也可以滚动后点项目名。博客页链接上沿约在视口顶部下方 1236 / 3040 CSS 像素，均在首屏外。 |
| `/about/` → MailMind | 1 / 1 | 本行到达 `#mailmind`，上一行到达 `#provider-hub`；两张卡片都有源码链接。 |

点击数不计滚动，也不是所有可能路线的最短距离。以上抽样未观察到文档级横向溢出或脚本标签叠加；未测真实 PV 和第三方完整加载后的表现。导航入口是否值得调整，需要单独验证，不据此推断实际流失。

### 专题标题复现

打开 `/guides/dev-environment/`，读取可见 `h1` 文本，两端都是两次「开发环境与 Git 排错指南」。[专题源文件](../../source/guides/dev-environment/index.md) 同时有 front matter 标题与正文一级标题；`git show 90e85d38:guides/dev-environment/index.html` 同样可见两个 H1，第二个带原锚点。该现象不是仅在 Swup 跳转后出现。仅确认重复展示，不推断搜索排名影响。

![正式站专题直接打开的标题区域，左为桌面，右为手机模拟](2026-12-26-guide-headings.png)

### G06 修复边界

- `hexo-theme-redefine/layout/pages/page-template.ejs` 在无 `pageData` 时先输出 `page.title`，再渲染 `page.content`。[本站模板扩展](../../scripts/haru.js)对专题沿用该分支；Markdown 首行标题随正文再输出一次。
- [构建检查](../../tools/haru/check.js)已有三篇链接和回链断言；单 H1 检查匹配归档、`blog/`、`topics/` 和年份文章，不含 `guides/`。这解释了为什么构建通过仍会看到重复标题。
- 最小方案：先为这一页单独断言仅一个 H1、旧 `#开发环境与-Git-排错指南` 定位仍有效。仅对该专题省略模板的额外标题，保留带原锚点的正文标题；不直接编辑依赖、不用全局 CSS 隐藏。验证原链接、站内跳转、两端布局、三篇双向链接和其他普通页标题，并运行 Node 22 测试与生产构建。此处为方案，不代表修复已上线。

## G06

2026-12-26，#69。原工作区的 pnpm 安装缺主题依赖 `js-yaml`，未覆盖本机安装。以下均以独立目录、锁文件 `npm ci`、Node 22.22.3、`VERCEL_ENV=production` 验证。修复前 [check.js](../../tools/haru/check.js) 新检查单独失败，原始 HTML 两个 H1。仅在 [Haru 扩展](../../scripts/haru.js) 匹配专题路径，跳过 Redefine 额外标题，保留 Markdown H1 与 `#开发环境与-Git-排错指南`。

`npm test` 17/17，`npm run vercel-build` 通过（571 页，含三篇互链检查）。Chrome 158 使用本地构建静态响应，不向正式站发请求。1440×900、390×844 触控模拟：带原锚点直达、VS Code 文章正文进入，均只有一个可见 H1，ID 未变；再到 WSL2 成功。未改文章、URL、索引或线上站点。

## G07

2026-12-26，#71。保留现状要先进入博客；只在顶栏加链接仍需展开手机菜单。选用[现有命令旁的普通链接](../../themes/haru/layout/intro.ejs)，不新增脚本、不改博客快捷键。构建断言先在旧首页失败，修改后 `npm test` 17/17、隔离生产构建通过（571 页）。

沿用 G06 本地环境：1440×900、390×844、320×568 下「看项目」上沿分别约 674、474、339 CSS px，高 44 px。无需滚动，从 G01 原菜单路线的 2/3 次操作减为桌面点击或手机轻触一次。三种宽度均验证：浏览器返回首页，博客链接聚焦后 Tab 到项目链接，出现可见焦点，Enter 打开项目页；博客点击和首页空白处 Enter 仍进入博客。未见横向滚动。只证明这条路径更短，不推断转化。

## G08

2026-12-26，#73。根据公开 GitHub 页面与 API 快照核对项目资料：个人仓库 Vestige 的 README 标明 Windows x64、.NET 10/WPF/SQLite 和 `v0.1.0-preview.8`；MailMind README 标明 local-first、多邮箱 Gmail/IMAP、桌面端和 releases；Codex Provider Hub README 标明 Python/FastAPI、Windows/macOS/Linux、五分钟启动和 releases。公开提交证据分别固定为 Vestige `3b64b4b`（跨格式导出冲突）、MailMind `54c4e04`（摘要操作与锁释放）、Provider Hub `3b4b29c`（模型映射不再误替换原名）。这些是参与/贡献证据，不把协作仓库写成个人独立所有。

项目页现在按「用户场景 → 我做过的具体工作 → 对应提交 → 使用说明 / 发布 / 源码 / Issues → 限制」展示；不承诺尚未实测的安装、平台兼容或线上服务。独立 `npm ci` 构建 571 页、`npm test` 17/17、`tools/haru/check.js` 链接断言通过；Chrome 158 在 1440×900、390×844、320×568 下分别验证三个锚点可达、标题在视口内、源码/发布/Issues/使用说明链接存在。未改文章内容或项目仓库。
