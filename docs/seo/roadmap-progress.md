# 博客增长计划执行记录

## 执行环境

- 启动：2026-12-22。
- Git worktree：`moye12325/merge-local-worktrees`、`moye12325/otter` 和 `moye12325/seo-optimization` 的已提交历史均已在本地 `main` 中；安全内容审计和 Hexo 升级也已提交。
- 依赖：Hexo 更新到 8.1.2，`package-lock.json` 是部署使用的锁文件。添加 `pnpm-lock.yaml` 后 Vercel 改用 pnpm，两项目生产构建都因主题 helper `export_config` 未注册而失败；已移除额外锁文件，恢复 npm 安装路径。移除后本地 `npm test`（15/15）与 `npm run vercel-build` 通过。干净安装报告 15 个漏洞（2 moderate、12 high、1 critical）。
- 发布：提交 `2a86d2d3` 的 GitHub Actions 和 GitHub Pages 部署通过，但 Vercel 两个生产项目都失败；移除 `pnpm-lock.yaml` 的修复已在本地验证，待推送并复查 Vercel。
- 其他 worktree 中的 `cap_big.txt`、`cap_small.txt` 保持原位，未纳入合并。

## 第 1 月：盘点与基线

| 交付 | 状态 | 证据/说明 |
|---|---|---|
| 生产构建与测试基线 | 完成 | 当前提交在 `main` 执行 `npm test`（15/15）和 `npm run vercel-build`（通过）；检查 264 篇、197 条搜索结果、568 个 HTML 页面、45,599 个站内链接/资源引用。Hexo 主题在线版本探测有网络超时警告，构建成功；干净安装报告 15 个依赖漏洞（2 moderate、12 high、1 critical），待独立依赖审计，不做自动升级。 |
| 可重复的公开文章库存导出 | 完成 | `tools/seo/export-content-inventory.js`，从生成 sitemap 与 Hexo post 集合交叉，只导出 195 个 sitemap-listed 文章。 |
| 逐篇库存 CSV | 初版完成，人工审计进行中 | `content-inventory.csv` 含 195 篇 sitemap-listed 公开文章；6 篇已有源文/读者问题/重叠/优先级审计记录。VS Code 与 WSL2 只填历史 GSC 窗口数据，GitHub 和其他页面没有数据时保持空白。 |
| 搜索基线说明 | 部分完成 | `2026-12-22-search-baseline.md` 已补充当天 GSC（2026-09-20 至 2026-12-19：124 展示、2 点击、CTR 1.6%、均位 11.9；页面/查询前列）、Bing sitemap（Success，208 URL，最后抓取 12/19）、IndexNow（12/22 最近 17 小时 0，历史 12/17 有 8）和 Site Scan（10 页、0 errors、1 warning）。联系页当前 Bing 已索引，但报 Title too short；其他重点 URL 当前索引状态仍未全部核验。 |
| 全站技术 SEO 复核 | 本地完成并持续回归 | 原基线 567 个页面/208 个 sitemap URL 检查 title、canonical、robots 与 description；当前增加专题后为 568 个 HTML 页面、209 个 sitemap URL。构建检查确认每个 sitemap URL 有有效目标、匹配 canonical 和至少一个 HTML 内链。 |
| 内容元数据优化 | 本地完成，待上线 | 更新首页、About、联系页和有历史 GSC 展示的 VS Code 页标题；改善 2 篇课程笔记描述与来源说明；修复 67 篇 AI 日报的通用摘要。保留原 permalink，并在实际改动的文章补记更新时间。 |
| 重复主题审查 | 待人工确认 | 两对课程笔记生成相同 description 且正文基本重复：ResNet / Residual Networks、第二 / 第三节线性回归。缺少 URL 级 GSC/Bing 数据和原课程分节证据，暂不合并、不重定向。 |
| 人工盘点数据保护 | 完成 | 库存刷新保留 GSC、Bing 和人工审核列，不再清空已录入的审核信息；测试覆盖带引号和多行的 CSV 字段。 |
| 开发环境与 Git 排错专题 | 本地完成，待部署 | 新增 `/guides/dev-environment/` 导航入口，连接 GitHub HTTPS、WSL2 TLS、VS Code 缓存三篇已审页面；三篇均有专题回链。历史 GSC 数字仅记录在原窗口，不作为上线效果。详见 `2026-12-22-developer-environment-topic-audit.md`。 |
| 已确认安全/准确性风险文章 | 本地已修 | Nginx 403 和 SPA 404 页面移除历史业务域名/IP；前者移除危险的关闭 SELinux/递归放权建议，后者区分前端 fallback、API、CORS 与 Mixed Content。证书自动化文修正 DNS-01 写权限、成本和“永久免维护”承诺，旧 permalink 保留；厂商流程未端到端复测。 |
| 30 篇编辑优先队列 | 初版完成，按证据滚动调整 | `2026-12-22-editorial-priority-queue.md`：P0 安全项已改；P1/P2 按历史信号、可复现性、内容重叠和主题任务排队。队列不是排名预测；其余 189 篇仍待人工盘点。新 GSC/Bing 数据取得后再调整次序。 |

## 重要边界与初步发现

- Hexo 文章集合返回 197 条，当前 sitemap 有 195 条；另 2 条不在 sitemap，导出器遵守隐私/索引边界，不输出标题或正文。不要把 195 sitemap URL、197 Hexo posts、197 search entries（旧基线）当作同一统计口径。
- 文章分类大体上深度学习/算法笔记数量较多；Python 内容可能分散在其他分类，分类计数不能独立决定定位。
- Bing Site Scan 当前报告只覆盖 10 页，不能作为全站审计。Warning 未查看详情，不自行猜测类型。
- 最新 GSC 仍是很小的样本：共 2 次点击，来自 VS Code 缓存（1/44）和 WSL2 TLS（1/2）；查询表只有 4 行极低展示查询。这支持继续改善这两篇对应专题，但不支持宽泛关键词或增长归因结论。
- Bing 已确认 `/contact/` 能出现在 Bing 中（Indexed successfully）；目前错误不是索引阻断，而是 title length 提示。修正标题后必须部署再复查。
- 线上与本地 sitemap 当前均为 208 个 URL，逐项一致；抽查的线上联系页、VS Code、BERT 页仍是旧标题，确认本地改动尚未部署。
- `npm ci` 报告 15 个依赖漏洞（2 moderate、12 high、1 critical）。漏洞包/路径仍待 `npm audit` 核实；不做自动 `npm audit fix`，后续单独核对 lockfile、直接/传递依赖和修复影响。这是项目维护风险，不等同 SEO 问题。
- `npm run vercel-build` 仍能通过；主题版本提示更新不自动构成升级理由。后续若升级，需单独检查兼容性、视觉回归和锁文件。
- 最新本地构建 sitemap 为 209 URL（195 篇公开文章与 14 个其他页面）；新增开发环境专题已出现在 sitemap，三篇文章与专题互链检查通过。最新 Vercel 部署失败，线上内容是否更新待修复部署后核验。

## 下一批执行事项

1. **修复并确认部署**：推送移除 `pnpm-lock.yaml` 的修复，检查 GitHub Actions 及两个 Vercel 生产项目是否成功；本地测试和 npm 构建已通过。
2. **线上回归**：抽查 Nginx 403、SPA 404、证书自动化三篇原 permalink 返回 200；核对标题、canonical、robots、sitemap 和专题内链，并记录部署时间与线上结果。
3. **搜索记录**：部署后按固定日期范围保存 GSC 页面/查询数据、Bing 搜索表现和重点 URL Inspection；只记录实际状态，不重复提交已请求抓取的 URL，也不把通知当作收录。
4. **继续内容审计**：按 `2026-12-22-editorial-priority-queue.md` 核对 Git Remote Fetch、Python `.pth`、Git 命令与 Conda 指南，再处理 Python 并列文章的重叠审查。每篇记录版本、来源、复现条件和未验证项。
5. **依赖复核**：干净安装完成后重新运行 `npm audit`，确认漏洞包和依赖路径，再决定是否单独升级；不运行自动修复。
