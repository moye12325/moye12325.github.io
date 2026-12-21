# 搜索与内容基线（2026-12-22）

## 口径与限制

- 生成日期：2026-12-22；工作树基线：`origin/main` 解析到 `604b0182`。
- 本地公开内容库存从全新生产构建生成的 `public/sitemap.xml` 与 Hexo 文章集合比对；脚本仅导出 sitemap-listed 文章，不含加密/保护或非索引内容。
- Google/Bing 后台的最新日期窗口数据尚未在本轮刷新。下面明确区分历史后台快照与本地可重复计数，不能把历史数字当成今天的流量。
- 分类统计是文章带有该分类的篇数，各分类可能重叠，因此不能相加当成总文章数。
- 标题/链接/描述等自动计数用于筛查，不直接等于质量评价；`no internal links` 等规则只识别部分 Markdown 写法，必须人工确认。

## Google Search Console（2026-12-22 当天检查）

- Property：Domain property `sc-domain:kanes.top`；Performance/Search results，页面维度，UI 当前未见额外国家/设备筛选。
- 报告窗口：**2026-09-20 至 2026-12-19**（UI 图表范围）。
- 点击 2、展示 124、CTR 1.6%、平均排名 11.9。数据量很低，仅作探索性基线。
- 前 10 个页面中：VS Code 缓存页 1 点击/44 展示；WSL2 Git/TLS 页 1/2；About 0/25；`/notes/` 0/24；`/links/` 0/24；`/archives/` 0/23；`/tags/` 0/23；`/categories/` 0/23；根首页 0/22；`/categories/随笔/` 0/21。后面这些目录页曝光未必意味着应继续优化它们，需结合意图/索引和是否适合搜索展示判断。
- 查询维度共有 4 行：`site:kanes.top` 0 点击/2 展示；`数位差` 0/2；`oh my posh powershell 7` 0/1；`伸手黨` 0/1。4 个低样本查询不能支持明确关键词定位或需求结论。
- VS Code 页面当前窗口展示低于旧窗口记录（44 vs 46）；这是日期窗口变化，不据此判断下滑。
- 搜索类型为 Web；设备/国家无显式筛选；下次导出前需再次核对 filters。页面查询数据见 [`gsc-pages-2026-09-20--2026-12-19.csv`](gsc-pages-2026-09-20--2026-12-19.csv)，查询维度见 [`gsc-queries-2026-09-20--2026-12-19.csv`](gsc-queries-2026-09-20--2026-12-19.csv)。

## Bing Webmaster Tools（最近一次记录的历史快照）

- `https://www.kanes.top/sitemap.xml` 曾显示 Success，提交/抓取日期显示 2026-12-17，Bing UI 显示发现 206 个 URL。
- IndexNow 面板曾显示过去 10 小时 8 个 URL 提交，来源 Self；包括 GitHub、WSL2、VS Code 三篇更新文章。
- 当时 URL Inspection 抽查 `/contact/` 与 GitHub 指南为 Not discovered；`/contact/` 手动请求后显示 Indexing requested。
- 这些是历史通知/发现状态，不等于已索引。2026-12-22 已刷新 sitemap、IndexNow 和联系页 URL Inspection；其他重点 URL 状态仍待本轮核验。

### 2026-12-22 Site Scan

- Bing 当前页面可见一个名为 `Kanes SEO audit 2026-12-22` 的扫描，状态 Completed，完成时间显示约 9 分钟前。
- 该次扫描显示 **10 pages scanned、0 errors、1 warning**。这不是全站 195 篇文章的完整覆盖；扫描详情尚未打开，因此 warning 类型/受影响 URL 未核实，不能据此声称站点只有一个问题或已完成全站技术审计。
- 下一步需要从扫描详情导出 warning 类型和具体 URL，并核实扫描设置中的页面上限/抓取范围；只对确认的问题创建修复任务。

### 2026-12-22 Bing sitemap 与 IndexNow

- 当前 sitemap 面板：`https://www.kanes.top/sitemap.xml`，状态 **Success**；最后提交 2026-12-17，最后抓取 2026-12-19，Bing UI 显示发现 **208 URLs**。这个数与本地 195 条文章 URL 口径不同，Bing 可能计入页面/其他 URL；本轮不把两者当错误，后续核对 sitemap 明细。
- IndexNow 面板：过去 17 小时 **0** 次；历史图表显示 2026-12-17 共 **8** 个提交。列表显示 3 篇最近文章（GitHub、WSL2、VS Code）于 2026-12-17 17:32 Self 提交；其余 5 个旧页面提交于 11:58。说明通知已发生，但没有 12-22 新提交，也不等于索引。
- URL Inspection（2026-12-22）已确认 `/contact/` 当前为 **Indexed successfully — URL can appear on Bing**。Bing 同时报告 1 个 SEO/GEO issue：**Title too short**。这是可行动的局部提示，需审查页面最终 `<title>` 后再修改，不代表此页面不可索引。

## 当前构建的本地内容库存

- Sitemap-listed 文章：**195**。
- Hexo 公开文章集合：197；其中 2 篇不在 sitemap，按隐私/索引边界不导出到公共审计表。
- 自动分类计数（可重叠）：深度学习 62、数据结构与算法 39、随笔 28、Web 开发 14、开发工具 11、机器学习 8、面试笔试 7、Java 开发 7、Python 开发 6、测试 5、AI 3、工具配置 2。
- 自动筛查信号：19 篇未识别到 Markdown 标题；89 篇未识别到 Markdown 格式站内链接；195 篇都有 description。
- 上述两项“未识别”不表示一定有 SEO 缺陷：正文可能用 HTML、主题模板或其他 Markdown 格式链接/标题，须逐页抽样复核后再决定是否改动。
- 完整逐页台账：[`content-inventory.csv`](content-inventory.csv)。自动字段可以重新生成，人工审核列应在分析完工具数据和源文后填写。

## 第一次审计结论（只用于安排工作）

1. 先继续核验搜索表现曾出现信号的 VS Code、WSL2/Git 和 GitHub 文章；其 URL 已在前一轮优化保留。
2. 站点主内容目前数量最多的是深度学习课程笔记和算法文章，但篇数多不等于搜索需求、原创性或商业价值高。不能仅据分类数量决定下一个主专题。
3. Python 开发分类只有 6 篇这一自动口径提示需审查标签/分类和真实库存；不能直接下结论说 Python 内容少，因为其他分类下也可能有 Python 文章。
4. 现有数据不足以估计广告价值、收入或用户规模。先做全库主题/查询映射、读者问题证据和内容质量审核。

## 待从控制台补齐

- [ ] GSC 页面与查询 CSV，统一一个可复核日期窗口；确认 `/contact/` 与三篇重点页的 canonical、索引状态、最后抓取时间。
- [ ] Bing 当前 sitemap 状态/发现数、IndexNow 最近提交 URL/来源、重点页面 URL Inspection 状态。
- [ ] Bing Site Scan 的问题清单和扫描时间（如账号当前套餐/权限允许）。
- [ ] 真实访问分析数据（仅已有合规统计时填写）；无统计工具就保持“未知”，不为追踪而默认新增第三方脚本。
