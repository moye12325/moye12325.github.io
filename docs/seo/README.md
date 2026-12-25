# SEO/content operations data

[当前任务与进度](../../TODO.md) · [Agent 工作约定](../../AGENTS.md)。本目录保存逐篇证据和按日期采集的快照，不单独维护下一步清单。

此目录用于记录可复核的公开内容盘点和搜索表现。每次数据采集都写清采集时间、平台、报告时间窗口和筛选条件；不要把提交抓取请求或 IndexNow 接收当作已收录。

## Public content inventory

- File: [`content-inventory.csv`](content-inventory.csv)
- Generator: `node tools/seo/export-content-inventory.js`
- Prerequisite: run `npm run vercel-build` so `public/sitemap.xml` reflects the current production build.
- The exporter includes only Hexo posts whose canonical URL is in the generated public sitemap. This deliberately excludes encrypted/protected and non-indexable posts; it does not export their titles, body, tags, or metadata.
- Initial run on 2026-12-22 exported **195 sitemap-listed posts**. Hexo's public post collection contained 197 entries; two non-sitemap entries were excluded by the privacy/indexability boundary. `search.json` has a different count because it applies its own search inclusion rules; do not treat these counts as contradictory without checking their definitions.
- URL/title/date/category/tag and simple Markdown counts are generated fields. `description` uses the same effective metadata helper as production pages, so weak short fragments are represented by the rendered opening text. AI daily pages are excluded from this sitemap-scoped inventory by design. Link/image/heading counts are heuristic and need manual review before making editorial decisions.
- `gsc_*` and `bing_index_status` are intentionally blank until read from the corresponding tools. Do not fill with guessed values. Editorial columns are completed by human/agent review, not generated; the exporter preserves their existing values across refreshes.
- Never add encrypted article content or private notes manually to this CSV.

## Search baseline snapshots

Create one dated file per export or report review (for example `2026-12-22-search-baseline.md`). Record:

1. Platform and property exactly as selected in the console.
2. Report date range, timezone and filters.
3. Page/query export or a concise numeric summary; distinguish platform-estimated data from manual observations.
4. URL inspection results with the inspection date: discovered, crawled, indexed, excluded, canonical and last crawl when available.
5. Sitemap and IndexNow states as separate things.
6. Known limitations, especially small samples and stale snapshots.

Do not store API keys, verification secrets, cookies, private account details, or personal search query data unrelated to this site.
