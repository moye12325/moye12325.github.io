# 博客增长计划执行记录

## 执行环境

- 启动：2026-12-22。
- Git worktree：已将 `moye12325/merge-local-worktrees` 合并到 `main`（本地合并提交 `ee784693`，基线 `708c47fb`）。SEO 元数据、内容库存保护、JSON-LD 与首页性能改动已整合；尚未推送/部署。
- 其他 worktree 中的 `cap_big.txt`、`cap_small.txt` 保持原位，未纳入合并。

## 第 1 月：盘点与基线

| 交付 | 状态 | 证据/说明 |
|---|---|---|
| 生产构建与测试基线 | 完成 | 合并后在 `main` 执行 `npm ci`、`npm test`（15/15）和 `npm run vercel-build`（通过）；本次检查 264 篇、197 条搜索结果、567 个页面、44,433 个站内链接/资源引用。Hexo 主题在线版本探测有网络超时警告，构建成功；干净安装报告 15 个依赖漏洞（2 moderate、12 high、1 critical），待独立依赖审计，不做自动升级。 |
| 可重复的公开文章库存导出 | 完成 | `tools/seo/export-content-inventory.js`，从生成 sitemap 与 Hexo post 集合交叉，只导出 195 个 sitemap-listed 文章。 |
| 逐篇库存 CSV | 初版完成，人工审计未完成 | `content-inventory.csv`。已包含 URL、来源文件、标题、日期、分类、标签、描述、正文长度及粗略结构/链接指标；搜索、证据、优先级列为空，需人工和控制台数据填充。 |
| 搜索基线说明 | 部分完成 | `2026-12-22-search-baseline.md` 已补充当天 GSC（2026-09-20 至 2026-12-19：124 展示、2 点击、CTR 1.6%、均位 11.9；页面/查询前列）、Bing sitemap（Success，208 URL，最后抓取 12/19）、IndexNow（12/22 最近 17 小时 0，历史 12/17 有 8）和 Site Scan（10 页、0 errors、1 warning）。联系页当前 Bing 已索引，但报 Title too short；其他重点 URL 当前索引状态仍未全部核验。 |
| 全站技术 SEO 复核 | 本地完成 | 567 个 HTML 页面检查 title、canonical、robots 与 description；208 个 sitemap URL 都有有效目标、匹配 canonical 和至少一个 HTML 内链。此前发现的 `/notes/` 孤立入口已从日记页补链。 |
| 内容元数据优化 | 本地完成，待上线 | 更新首页、About、联系页和有历史 GSC 展示的 VS Code 页标题；改善 2 篇课程笔记描述与来源说明；修复 67 篇 AI 日报的通用摘要。保留原 permalink，并在实际改动的文章补记更新时间。 |
| 重复主题审查 | 待人工确认 | 两对课程笔记生成相同 description 且正文基本重复：ResNet / Residual Networks、第二 / 第三节线性回归。缺少 URL 级 GSC/Bing 数据和原课程分节证据，暂不合并、不重定向。 |
| 人工盘点数据保护 | 完成 | 库存刷新保留 GSC、Bing 和人工审核列，不再清空已录入的审核信息；测试覆盖带引号和多行的 CSV 字段。 |
| 开发环境与 Git 排错专题 | 本地完成，待部署 | 新增 `/guides/dev-environment/` 导航入口，连接 GitHub HTTPS、WSL2 TLS、VS Code 缓存三篇已审页面；三篇均有专题回链。历史 GSC 数字仅记录在原窗口，不作为上线效果。详见 `2026-12-22-developer-environment-topic-audit.md`。 |
| 30 篇编辑优先队列 | 等待新控制台数据 | 已有 GSC 窗口样本过低（2 次点击、4 条低展示查询），尚不足以可靠评分；需要刷新固定日期窗口和 Bing URL 状态后再排序。 |

## 重要边界与初步发现

- Hexo 文章集合返回 197 条，当前 sitemap 有 195 条；另 2 条不在 sitemap，导出器遵守隐私/索引边界，不输出标题或正文。不要把 195 sitemap URL、197 Hexo posts、197 search entries（旧基线）当作同一统计口径。
- 文章分类大体上深度学习/算法笔记数量较多；Python 内容可能分散在其他分类，分类计数不能独立决定定位。
- Bing Site Scan 当前报告只覆盖 10 页，不能作为全站审计。Warning 未查看详情，不自行猜测类型。
- 最新 GSC 仍是很小的样本：共 2 次点击，来自 VS Code 缓存（1/44）和 WSL2 TLS（1/2）；查询表只有 4 行极低展示查询。这支持继续改善这两篇对应专题，但不支持宽泛关键词或增长归因结论。
- Bing 已确认 `/contact/` 能出现在 Bing 中（Indexed successfully）；目前错误不是索引阻断，而是 title length 提示。修正标题后必须部署再复查。
- 线上与本地 sitemap 当前均为 208 个 URL，逐项一致；抽查的线上联系页、VS Code、BERT 页仍是旧标题，确认本地改动尚未部署。
- `npm ci` 报告 15 个依赖漏洞（5 moderate、9 high、1 critical）。`npm audit` 复核请求当时未完成，漏洞包/路径尚未确认；不做自动 `npm audit fix`，后续单独核对 lockfile、直接/传递依赖和修复影响。这是项目维护风险，不等同 SEO 问题。
- `npm run vercel-build` 仍能通过；主题版本提示更新不自动构成升级理由。后续若升级，需单独检查兼容性、视觉回归和锁文件。

## 下一批执行事项

0. 本地 `main` 合并已完成，尚未推送或部署；上线后再做线上 HTML、canonical 与搜索控制台复查。
1. 取得新的 GSC 页面/查询窗口、Bing 搜索表现、URL Inspection 和 Site Scan warning 详情；按准确日期/筛选记录，不将历史数据冒充当前数据。
2. 观察已完成的标题/摘要改动上线后搜索引擎实际采用情况；部署前继续保留本地-only 状态，不通过索引请求替代发布。
3. 对 195 篇库存进行主题/重复意图与来源质量的人工抽样，形成候选编辑队列；现有自动链接/标题信号只用于筛选，不直接决定内容删改。
4. 继续复核重点开发环境/Git/WSL 文章的事实、官方来源和相互链接；每项改动经过测试、构建、站点链接检查。
