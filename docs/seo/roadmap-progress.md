# 博客增长计划执行记录

## 执行环境

- 启动：2026-12-22。
- Git worktree：`C:\Users\Kane\orca\workspaces\moye12325.github.io\seo-growth`。
- 分支：`seo/blog-growth-2026`，从更新到 `604b0182` 的 `origin/main` 创建。
- 与现工作树 `otter` 隔离；其未提交内容和 `cap_big.txt`、`cap_small.txt` 未复制/触碰。长期策略文件复制到本 worktree 供执行。

## 第 1 月：盘点与基线

| 交付 | 状态 | 证据/说明 |
|---|---|---|
| 生产构建与测试基线 | 完成 | `npm test` 10/10 通过；`npm run vercel-build` 通过，当前检查输出 263 篇、197 条搜索结果、566 个页面、43,301 个站内链接/资源引用。Hexo 提示 Redefine 2.8.5 落后于 2.9.0；构建仍通过。 |
| 可重复的公开文章库存导出 | 完成 | `tools/seo/export-content-inventory.js`，从生成 sitemap 与 Hexo post 集合交叉，只导出 195 个 sitemap-listed 文章。 |
| 逐篇库存 CSV | 初版完成，人工审计未完成 | `content-inventory.csv`。已包含 URL、来源文件、标题、日期、分类、标签、描述、正文长度及粗略结构/链接指标；搜索、证据、优先级列为空，需人工和控制台数据填充。 |
| 搜索基线说明 | 部分完成 | `2026-12-22-search-baseline.md` 已补充当天 GSC（2026-09-20 至 2026-12-19：124 展示、2 点击、CTR 1.6%、均位 11.9；页面/查询前列）、Bing sitemap（Success，208 URL，最后抓取 12/19）、IndexNow（12/22 最近 17 小时 0，历史 12/17 有 8）和 Site Scan（10 页、0 errors、1 warning）。联系页当前 Bing 已索引，但报 Title too short；其他重点 URL 当前索引状态仍未全部核验。 |
| 全站问题清单与人工核验 | 进行中 | 自动筛查发现 19 篇未识别 Markdown heading、89 篇未识别 Markdown 内链、0 篇缺 description；这些只是启发式信号，不等于确认问题。需抽样并回看 HTML/其他链接写法后再立项。 |
| 30 篇编辑优先队列 | 未完成 | 已取得 GSC 页面/查询初次窗口；需继续结合 Bing 表现、内容源、版本风险和真实读者问题逐条评分。下一步并行进行内容分类和重点页手动审阅。 |
| 修复 Bing 明确指出的联系页标题长度问题 | 本地完成，待上线和复查 | 联系页当前 Bing 为 Indexed successfully，但 URL Inspection 报 1 个 SEO/GEO issue：Title too short。已将页面 title 改为“联系 Moye：文章反馈与项目合作”；本地生产构建 canonical 保持 `/contact/`，H1 不变。 |

## 重要边界与初步发现

- Hexo 文章集合返回 197 条，当前 sitemap 有 195 条；另 2 条不在 sitemap，导出器遵守隐私/索引边界，不输出标题或正文。不要把 195 sitemap URL、197 Hexo posts、197 search entries（旧基线）当作同一统计口径。
- 文章分类大体上深度学习/算法笔记数量较多；Python 内容可能分散在其他分类，分类计数不能独立决定定位。
- Bing Site Scan 当前报告只覆盖 10 页，不能作为全站审计。Warning 未查看详情，不自行猜测类型。
- 最新 GSC 仍是很小的样本：共 2 次点击，来自 VS Code 缓存（1/44）和 WSL2 TLS（1/2）；查询表只有 4 行极低展示查询。这支持继续改善这两篇对应专题，但不支持宽泛关键词或增长归因结论。
- Bing 已确认 `/contact/` 能出现在 Bing 中（Indexed successfully）；目前错误不是索引阻断，而是 title length 提示。修正标题后必须部署再复查。
- `npm ci` 报告 15 个依赖漏洞（5 moderate、9 high、1 critical）。`npm audit` 复核请求当时未完成，漏洞包/路径尚未确认；不做自动 `npm audit fix`，后续单独核对 lockfile、直接/传递依赖和修复影响。这是项目维护风险，不等同 SEO 问题。
- `npm run vercel-build` 仍能通过；主题版本提示更新不自动构成升级理由。后续若升级，需单独检查兼容性、视觉回归和锁文件。

## 下一批执行事项

1. 从 Bing Site Scan 查看 warning 详情及扫描设置，记录具体类型/URL；不得删除现有扫描或调整账号配置。
2. 在 GSC 导出固定窗口的页面/查询表现；Bing 导出同站搜索表现，并对联系页、VS Code、WSL2、GitHub 四个重点 URL 做 URL Inspection。将真实数值写回基线和 CSV。
3. 对 195 篇库存做第一轮批量主题标注和代表性样本核验，先建立可复用规则再扩到全量；保留每篇待复核项，不用自动分类代替判断。
4. 用 GSC 信号、实际问题需求、事实证据、文章独特性和修复成本形成候选前 30；锁定开发环境/Git/WSL 专题的首批核心页。
5. 所有内容或模板改动通过测试、构建、链接检查；逐步提交到本分支，不推到 `main`，除非用户明确要求发布。
