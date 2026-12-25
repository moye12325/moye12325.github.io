# 2026-12-25 正式站抽查（S01）

检查窗口：2026-12-25 10:15–10:17（UTC+8）。对应推送 `5333fac8`，**不是**之后的统计模块提交 `2fe42bbc`。本记录仅覆盖以下 URL 的公开响应，不代表全站抓取或搜索引擎收录。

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
