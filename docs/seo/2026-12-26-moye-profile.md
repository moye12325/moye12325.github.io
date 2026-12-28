# Moye 的个人介绍与作品依据

2026-12-26，G09 / #74。这里保存写作依据和可复用文案；任务状态以 [TODO](../../TODO.md) 为准。GitHub 主页 README、仓库卡片与账号侧栏分别验收。

## R05

2026-12-26，Issue #79。以下为合并后的公开页面检查，下方初版预览仅用于对照。

- **GitHub**：[个人主页 PR #3](https://github.com/moye12325/moye12325/pull/3) 合入 `99291e4`。最终版在题图下方居中放置三个入口，以三个具体问题介绍作品。11 个目标链接逐一返回 200。未登录 Chrome 打开[实际主页](https://github.com/moye12325)，1440 和 390 宽均载入 1600 像素原图、显示三个提交链接，无横向溢出。账号 Bio 和置顶不属于 README。
- **构建与发布**：#62、#68、#70、#72、#75、#76、#78 按序合入 [博客 `52785e68`](https://github.com/moye12325/moye12325.github.io/commit/52785e686fc47bc30cb75472edf8ac0df4cc7598)。最终 Git 树 `5c68a95e` 与包含当日日报的隔离验证版本相同。全新目录中 Node.js 22 下 `VERCEL_ENV=production`，`npm test` 17/17、`npm run vercel-build` 573 页和 46,601 条站内引用通过。本地 Chrome 1440、390、320 宽回归通过（专题检查 1440、390）。GitHub Deployments 的 Vercel Production `8861614173` 成功；[独立 Pages 工作流](https://github.com/moye12325/moye12325.github.io/actions/runs/51945578946) 成功，不是正式域名的第二条线路。
- **公开页面**：Chrome 158 桌面 1440×900 和触控模拟 390×844 直访 `www.kanes.top` 首页、博客、项目、关于、联系和排错专题，均直接 200，带 Vercel 响应标识，canonical 自指。首页标题与分享标题一致；关于页分享图为 `shore.webp`，关于页和博客侧栏实图均加载，侧栏头像可去关于页。
- **实际操作**：首页点击或轻触「看项目」、Tab 后 Enter、回退、默认 Enter 进博客均可用。博客侧栏与关于页分别点进 Vestige、MailMind、Codex Provider Hub，三处标题均落入视口。关于 → 联系 → 项目可达，核对讨论区、勘误与三个项目的反馈入口，未提交反馈。专题旧锚点 `#开发环境与-Git-排错指南` 直达和 VS Code → 专题 → WSL2 跳转通过，专题仅一个可见 H1。测试阻断第三方和统计请求，不证明访问量或搜索收录。

## 两端同步

![左侧为 GitHub Markdown 本地排版预览，右侧为手机模拟下的关于页](2026-12-26-moye-coast.jpg)

- **G10**：[个人主页 PR 3](https://github.com/moye12325/moye12325/pull/3) 里有可直接审阅的 README 和仓库内题图。保留旧主页公开的计算机硕士背景与末尾签名，首屏可去博客、项目或关于页。GitHub Markdown API 返回的 HTML 在 Chrome 中套用近似排版（900、390、320 宽），11 个目标 URL 返回 200。不是个人主页上线截图。
- **G11**：博客复用[无字题图](../../source/images/haru/shore.webp)，由 CSS 裁切而非把文字烘进图里。关于页首图、博客侧栏都保留头像。`og_image` 单独指定，避免分享时仍回落到主题默认图片。生产构建 571 页，46,456 条站内引用通过。Chrome 158 模拟 320、390 和桌面 1440 宽度；最初手机上最小高度撑宽题图，改为显式宽度后复核伪元素不宽于容器，侧栏头像 → 关于 → 三个作品、联系页均可达。
- **G12**：两个仓库的 About 描述和主页地址已改为个人站信息，未改变部署、域名解析或可见性。账号侧栏与仓库配置相互独立，当前授权不足。本人可在 [GitHub 个人资料设置](https://github.com/settings/profile) 填写 Name `Moye`、下方 Bio 和 URL `https://www.kanes.top/`，保存后查看公开侧栏。可在个人主页的 Customize your pins 中补上 Vestige，保留现有博客和两个合作项目；本轮未改置顶顺序。未登录视图见上方 R05。

## G09 初版预览

![本地构建：桌面首页，手机日间首页、关于页和项目页](2026-12-26-moye-preview.jpg)

## 我希望读者记住什么

**Moye，写工具，也写日记。** 做 AI 应用和摄影工具，关注一件日常工作能不能顺利做完。量子测控是工程背景，Python 是常用工具，博客是把具体问题讲清楚的地方。把它们都堆进头衔，反而不如一个例子：一批照片里有同名 JPG 和 RAW，导出前能不能先提醒人？

- 想试用的人：从首页一步到项目，先看解决什么问题、有什么限制，再点说明或发布页。遇到问题去对应仓库，不把私人文件贴到公开讨论里。
- 想了解工程能力的人：从关于页进入作品，点「看这次提交」查看修改、测试与适用条件。重点是本人做了什么，不用组织项目的全部功能代替个人贡献。
- 来找旧文的人：博客入口和快捷键保留，排错、课程、日记分开读。保留博客页的「代码写到一半，海风来了」，不把日记改成产品宣传。

## 公开资料和判断依据

[GitHub 个人主页](https://github.com/moye12325)与[个人介绍仓库快照](https://github.com/moye12325/moye12325/tree/d4d71c948ef7c29e6bf4b0266fb783d600a4fe93)提到量子测控、AI 应用和 MailMind。介绍仓库抽到的最近提交为 2026-07-07。可以写「参与过」，不能据此断言现在的雇主、职务或求职意向。保留公开网名，不搬运旧简历或私人联系方式。

[公开事件接口](https://api.github.com/users/moye12325/events/public?per_page=100)的单次抽样：北京时间 2026-12-25 14:12:49 至 12-26 02:11:14，100 条中博客仓库 65、Vestige 35。按类型为 Issues 40、PullRequest 38、Push 13、Create 9。含本轮博客协作事件；不是 100 次提交，无法反映全年精力分布，也不据此给项目排名。该接口滚动更新，不保存原始事件。另查默认分支署名、提交说明、合并记录及发布页面，跨月份核对：

| 实际问题 | 可追溯的个人工作 | 边界 |
| --- | --- | --- |
| 照片装裱时，同名的不同输入会不会写到一个输出？ | [Vestige 变更](https://github.com/moye12325/Vestige/commit/3b64b4bf97b78b237d3fdc7c1ab4e3c8564f488c)与[已合并 PR 63](https://github.com/moye12325/Vestige/pull/63)，另见[批量任务恢复 PR 61](https://github.com/moye12325/Vestige/pull/61) | 12 月 25 日的开发版变更，晚于 [Windows 预览包](https://github.com/moye12325/Vestige/releases/tag/v0.1.0-preview.8)。不表示预览包已含此修复。 |
| 多邮箱汇总后能不能直接处理摘要条目？ | [MailMind 8 月提交](https://github.com/Vibe-Coding-X/mailmind-ai-email-copilot/commit/54c4e046d859d18016c6c604dd281b0385ab3e58)涉及后端作用域校验和完成、忽略、稍后处理的回归测试 | 不是新增整套前端。公开[预览发布](https://github.com/Vibe-Coding-X/mailmind-ai-email-copilot/releases/tag/v0.8.0-alpha5)不等于三平台安装实测；本地同步也不能推出邮件不会交给外部模型。 |
| 手动选择的模型为什么被覆盖？ | [Provider Hub 9 月提交](https://github.com/AI-Routing-Research-Institute/codex-provider-hub/commit/3b4b29cfb666c68929aa379607d42df91615cdcc)修正有映射表但规则未命中时的模型名处理 | 空映射表的固定模型行为不变。[v1.22.0](https://github.com/AI-Routing-Research-Institute/codex-provider-hub/releases/tag/v1.22.0)观察到 Windows x64 资产，不把 README 列出的系统都写成该版本有安装包。 |
| 改写技术文档时，数字和代码有没有被改动？ | [de-ai-flavor](https://github.com/moye12325/de-ai-flavor) 与[10 月手册提交](https://github.com/moye12325/de-ai-flavor/commit/2d953dcf9c2489de1e708924844f5f93b919f185) | 作为工程写作的补充例子；对比改动不等于判定原文事实正确。 |

以上四条提交的 GitHub 作者均显示为 `moye12325`。前三个项目的仓库、提交、Releases、Issues 公开页面可达，README 包含目标章节；未启动应用、连接真实邮箱、调用模型或上传照片。

## 可复用简介（草稿）

**GitHub Bio**

> 写工具，也写日记。做 AI 应用和摄影工具，研究怎么把邮件、代码和照片整理得更顺手。

**GitHub Profile README 开头**

> 你好，我是 Moye。我参与过量子计算测控系统的工程开发。平时写工具，也把排错过程和生活片段放在[博客](https://www.kanes.top/blog/)。
>
> - 拍了一批照片？用 [Vestige](https://github.com/moye12325/Vestige) 在本地对比，标记保留或淘汰，下次接着挑。
> - 几个邮箱来回切？我在 [MailMind](https://github.com/Vibe-Coding-X/mailmind-ai-email-copilot) 里处理过多邮箱摘要的操作问题。
> - 编程助手没用你选的模型？我在 [Codex Provider Hub](https://github.com/AI-Routing-Research-Institute/codex-provider-hub) 里修过一次模型映射的优先级问题。
>
> 我也做了 [de-ai-flavor](https://github.com/moye12325/de-ai-flavor)，用来检查技术稿改写前后的数字、链接和代码。

**置顶建议**：个人仓库首选 Vestige（产品与桌面工程）、de-ai-flavor（工程写作）、博客（长期记录）。组织项目保留准确的参与表述和贡献链接。若要更换个人资料或置顶项目，先由本人确认，不以本站 PR 代授权。

## 验证与后续维护

- 本地 Chrome 158，沿用[专题修复的隔离方式](2026-12-26-portal-review.md#g06)。1440×900、390×844 和 320×568 下查看明暗首页，验证项目、返回、博客快捷键、项目页内跳转、关于页到三个项目的深链、关于 → 联系 → 项目。检查目标标题进入视口、页面宽度、统计标签、浏览器错误。两种手机尺寸为触控模拟。
- 首页 HTML 标题、分享标题、JSON-LD 网页名一致；关于页保留 Person 和 GitHub。新增检查先命中旧页面，更新后 `npm test` 17/17、生产构建 571 页通过。构建验证不代表线上验收。
- 更换项目先更新[项目数据](../../source/_data/projects.yml)，核对贡献链接、开发版和发布版，再检查关于页、首页分享信息和反馈路径。没有新的公开证据，不追着活动次数改简介。发布后请读者实际走一遍「知道我做什么 → 找到想试的工具 → 能否看懂限制并反馈」，记录具体卡点而非猜测流失。
