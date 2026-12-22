# SEO 技术与摘要复核（2026-12-22）

## 本地页面审计

- 对 `npm run vercel-build` 生成的 567 个 HTML 页面检查 `<title>`、canonical、robots 与 description；没有发现缺 title 或缺 canonical 的页面。逐一映射 sitemap 的 208 个 URL：本地产物均有目标 HTML，canonical 与 sitemap URL 一致，没有把 `noindex` 页放进 sitemap，也没有重复标题。更新后全体 sitemap 标题按 Unicode 字符数粗筛均不超过 65 字符；这只是人工排查信号，不等同于 Google 的像素截断规则。
- 全站锚点入度扫描发现 sitemap 中 `/notes/` 没有任何 HTML 内链。日记页现在提供到随笔目录的上下文入口；构建检查会逐一确认 sitemap 页面至少有一个站内 HTML 链接指向。
- 发现 67 篇 AI 日报的 description 都是“从 N 条内容中筛选出 N 条重要资讯”，无法说明每期主题。站点配置明确设置 `hide_posts.noindex: false`，并将日报保留在专用分类和 `daily.xml`，所以本轮没有改变其索引政策；改为从目录里真实的选题标题生成日期化摘要。
- AI 日报摘要最多取 3 条目录标题，超过 160 字符时减少条数；找不到目录标题时保留已有摘要逻辑。HTML 构建检查现在会校验每个生成日报页的日期前缀和非通用摘要。
- sitemap 摘要重复筛查发现两对课程笔记的自动 description 相同：ResNet / Residual Networks 和第二 / 第三节线性回归。初步源文对比显示正文基本重复，但尚未取得这些 URL 的搜索表现，也未核对课程分节原始来源；先列为合并候选，保留现有页面与 URL，等待证据再决定 canonical、重定向或内容补充。
- 库存导出器此前会在每次重跑时清空 GSC、Bing 和人工审核列。现已改为按 permalink 保留这些手工字段；CSV 解析测试覆盖 BOM、引号、逗号、多行字段和未闭合引号。

## 已处理页面

- 首页在 GSC 历史窗口有 22 次展示、0 次点击；将搜索标题从“站名 · 光波主页”改为“站名｜Python、AI 与开发问题排查”，Open Graph 标题保持一致，首页正文与描述不变。
- About 页在相同历史窗口有 25 次展示、0 次点击；标题从泛化的“关于”补充为“关于 Moye：Python、AI 与开发实践”，页面正文、描述和 permalink 不变。
- VS Code 缓存页历史 GSC 快照为 44 次展示、1 次点击（2026-09-20 至 2026-12-19）。保留原 permalink，标题改为“VS Code 清理缓存指南：Windows、macOS、Linux 安全步骤”，补充清理频率、数据安全与路径差异的常见问题；description 保持与文章实际内容一致。
- BERT 课程笔记标题从 84 个 Unicode 字符改为“BERT 双向编码器表示：上下文词向量与预训练任务”，保留原 permalink 与已有的内容描述，并补充可核验的 D2L 章节及原论文来源。
- 优化算法、参数服务器两篇课程笔记的 description 从 4/11 个字符改为对课程主题和课件形式的准确说明；未据此扩写课件没有呈现的内容。
- sitemap 中仍有两篇日记使用短的原文描述；没有为满足字符阈值而改写个人记录。
- 重新生成公开文章库存时刷新了有效摘要和更新时间，同时保留 GSC/Bing/人工审核列；库存仍严格限于 sitemap-listed 文章。

## 验证与待跟进

- `npm test`：15 项通过。
- `npm run vercel-build`：通过；检查 264 篇文章、197 条站内搜索结果、567 个页面和 37,335 条站内链接/资源引用。208 个 sitemap 页面均有目标 HTML 且至少有一条站内 HTML 链接入站。
- 本地生成的 67 篇 AI 日报全部有日期和具体选题组成的 description；生成检查确认没有继续使用“从 N 条内容中筛选出 N 条重要资讯”的通用描述。其 RSS `daily.xml` 也包含主题化描述。库存导出器已与生产页面共用摘要生成逻辑。
- 2026-12-22 线上抽查：`robots.txt`、`sitemap.xml`、联系页、VS Code 缓存页和 BERT 页均返回 HTTP 200。线上 VS Code/BERT、首页与 About 页仍显示旧标题，联系页仍显示旧标题“联系”；这是因为本地改动尚未部署，不是本地构建未生效。线上 sitemap 有 208 条 URL，与本地产物逐项核对一致；此检查没有提交任何抓取请求。
- 本地检查无法反映搜索引擎处理结果。GSC/Bing 的最新日期窗口、重点 URL 索引状态和 Bing Site Scan warning 详情仍需控制台复核；本轮未提交抓取请求或改账号设置。
- 新改动仍需部署后复查实际 SERP 标题、description 和收录状态；当前仅完成抽样 HTTP 检查，不代表所有线上页面都已逐一验证。
