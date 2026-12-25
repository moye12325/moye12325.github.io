# Moye 博客 · 任务与交接

> **2026-12-25 更新 · 下一项 C31。** 先读 [Agent 工作约定](AGENTS.md)。先让访问统计可信，再验证搜索入口、逐篇维护技术文章，最后用真实反馈决定是否做商业实验。

## 当前交接

- **接手 C31**：按最新公开库存分批，列出 URL、稳定 ID 和排序理由；C17 仍阻塞，C28、C30 待搜索证据。
- **发布复核**：[正式站 #7–#12](docs/seo/2026-12-25-production-review.md#c07-c12) 已通过；[正式站 #13–#16](docs/seo/2026-12-25-production-review.md#c13-c16) 已通过；[正式站 #18–#22](docs/seo/2026-12-25-production-review.md#c18-c22) 已通过；[正式站 #23–#30](docs/seo/2026-12-25-production-review.md#c23-c30) 页面复核通过。
- **待验证**：A03 正式站导航可达，但统计脚本跳过自动化浏览器，需普通浏览器与获准的后台汇总；S02 需搜索平台数据。C03–C06 仍需厂商依据、匹配环境或搜索数据，不用页面抽查代替。
- **内容进度**：[公开库存](docs/seo/content-inventory.csv) 195 篇，29 篇有人工审计记录，166 篇待盘点；[首批队列](docs/seo/2026-12-22-editorial-priority-queue.md) 已记录 29/30，仅 #17 受阻未计；后续按 C31 分批。有记录不等于全部复测或线上验收。
- **更新方式**：`[ ]` 未验收（未开始 / 进行中 / 待验证 / 阻塞），`[x]` 已通过本项验收。每解决一项立即更新该行和这里的下一步。详细证据写在链接文档，不另维护一份总进度。

## P0 · 收尾访问统计与构建保护

- [x] **A01** 2026-12-25｜完成统计模块抽离和环境隔离。`VERCEL_ENV` 未设置、development、preview、production 下 `npm test` 各 17/17；原生产复现命令 2/2，测试后变量已恢复。隔离生产构建通过。
- [x] **A02** 2026-12-25｜`2fe42bbc` 隔离副本分别运行 `npm run vercel-build`，三次退出码均 0。逐页检查注入及 Vercount 结果见下表。
- [ ] **A03** 待验证（2026-12-25，`moye12325/coffinfish`）｜包含 A01 的 `6a00a3f7` 已部署。[正式站导航记录](docs/seo/2026-12-25-production-review.md#a03)：自动化浏览器不会上报，不能推断真实 PV。下一步用普通浏览器手动复查五步导航与请求次数，对照获准的 Vercel 路径和时间窗口汇总，排查 Swup 重复上报并区分 Vercount。
- [x] **R01** 2026-12-25｜`git check-ignore -v pnpm-lock.yaml` 命中根目录规则；`git ls-files -- package-lock.json pnpm-lock.yaml` 仅返回 `package-lock.json`。本机 pnpm 文件保留，修改前后 SHA-256 一致。

### A02 构建验证（2026-12-25）

| VERCEL_ENV | HTML | 跳转页注入 | 非跳转页注入 | 链接与资源引用 |
|---|---:|---:|---:|---:|
| 未设置 | 571 | 0/20 | 0/551 | 45,806 |
| preview | 571 | 0/20 | 0/551 | 45,806 |
| production | 571 | 0/20 | 551/551，每页一次 | 46,357 |

三组均通过 `tools/haru/check.js` 和生成页复查：博客与 267 篇文章保留 Vercount 站点计数，文章有阅读量，光波主页无计数元素。主题版本探测有网络及更新提示，未升级依赖。脚本标签数量不是 PV 收到次数。

### A01 回归依据

`0bfceae1` 之后的本机草稿已纳入本次变更。`scripts/haru.js` 通过 `tools/haru/analytics.js` 复用已有 `head_end`。原测试把显式传入 `undefined` 当作变量不存在，实际会读取生产环境。`tools/haru/analytics.test.js` 现分开测试显式参数和默认值，用 `delete` 模拟缺省，并在测试结束后恢复原值。`package.json` 已将其加入 `npm test`。

生产环境复现命令（修复前失败 `unexpected analytics script in unset environment`，修复后通过）：

```sh
node -e "process.env.VERCEL_ENV='production'; require('./tools/haru/analytics.test.js')"
```

## P1 · 上线验收与搜索数据

- [x] **S01** 2026-12-25｜`5333fac8` 的 Actions、Pages、Vercel Production 已核对。正式域名 10/10 直接返回 200，元数据与 sitemap 匹配，专题与三篇文章双向可达。见[逐页记录](docs/seo/2026-12-25-production-review.md)。
- [ ] **S02** 待验证｜按[采集规则](docs/seo/README.md)保存 GSC 页面/查询和 Bing 表现；检查 `/contact/`、VS Code、WSL2、GitHub 排错页的索引、最后抓取和 canonical。分开记录 sitemap、Site Scan 告警与 IndexNow 接收，不重复提交抓取请求。
- [ ] **S03** 未开始｜对照[历史基线](docs/seo/2026-12-22-search-baseline.md)，按相同平台、周期长度、维度和筛选条件复盘展示、点击、CTR、排名与访问量。注明缺失数据及低样本限制；列出下一批优先 URL 和原因，不把变化直接归因于改版。
- [ ] **R02** 未开始｜在隔离副本用 Node 22、`npm ci` 复核依赖维护状态。12 月 22 日的 15 项是历史安装报告，不是当前结论。记录锁文件、受影响依赖和升级兼容性，单独评估更新并回归测试、构建和主题页面；不自动修复。
- [x] **R03** 2026-12-25（Issue #39）｜`a118bd4e` 的 Actions `51737722521`、Vercel Production `8837882538` 成功，C23–C30 正式站 8/8 复核通过。搜索数据另见 S02。

## P1–P2 · 逐篇内容治理

`C01`–`C30` 对应[队列](docs/seo/2026-12-22-editorial-priority-queue.md)编号。每篇核对源文与生成页、读者问题、版本、官方来源、可复现步骤、风险、重叠与内链。把证据和未验证项写回[库存](docs/seo/content-inventory.csv)和队列，再更新本表。仅实质修改才更新文章日期。刷新库存先构建，再运行 `node tools/seo/export-content-inventory.js`，核对人工列未丢失。

### 已审六篇的遗留验证（页面检查统一见 S01）

- [x] **C01** 2026-12-25｜Nginx 403 原 URL 200，正文与 `d5936acc` 一致，已脱敏；递归放宽权限和关闭 SELinux 都是反例。见库存 #1 的 `evidence_or_test`。
- [x] **C02** 2026-12-25｜SPA 404 原 URL 200，正文与 `d5936acc` 一致；示例只用占位域名和回环地址，已区分路由、API、CORS 与混合内容。见库存 #2 的 `evidence_or_test`。
- [ ] **C03** 待验证｜证书自动化：核对厂商流程及 DNS-01 权限依据，标明未实测的范围。
- [ ] **C04** 待验证｜VS Code 缓存：对照 S02 的索引、标题与搜索展示，记录时间窗口。
- [ ] **C05** 待验证｜WSL2 TLS：在匹配环境复测命令，记录版本、结果与索引情况。
- [ ] **C06** 待验证｜GitHub HTTPS：核对专题回链与 URL 级搜索数据，决定是否继续改稿。

### 下一批：每篇独立验收

- [x] **C07** 2026-12-25｜[Git Remote Fetch](source/_posts/Git问题解析.md)：临时仓库五组验证，纠正单分支与上游反例。`npm test` 17/17、生产构建通过，原地址与 canonical 不变，正文新增的两条内链均可达。原 URL 200，正文已复核，见库存。
- [x] **C08** 2026-12-25｜[Git 速查](source/_posts/Git常用命令.md)：Git 2.55.0.windows.3 实测撤销、恢复、变基冲突与备份保护。`npm test` 17/17、生产构建、原地址、锚点和 #7 互链通过。原 URL 200，正文已复核，见库存。
- [x] **C09** 2026-12-25｜[Git Commit 插件](source/_posts/Git%20Commit%20Plugin%20for%20VSCode%20使用教程.md)：按 1.5.0 发布页与源码校对权限、模板和三张旧图，实测 Git 消息分段。`npm test` 17/17、生产构建、原地址和内链通过；未实测插件 UI，原 URL 200，正文已复核，见库存。
- [x] **C10** 2026-12-25｜[PowerShell](source/_posts/PowerShell.md)：核对安装来源与配置路径，裁图脱敏，临时文件实测备份恢复。`npm test` 17/17、生产构建、原地址和内链通过；未实测字体和主题渲染，原 URL 200，正文已复核，见库存。
- [x] **C11** 2026-12-25｜[Python 导入](source/_posts/Python模块导入报错-.pth到生产环境.md)：用两个 venv 复核 `.pth`、可编辑和普通安装；`npm test` 17/17、生产构建、原地址和内链通过。容器路径按文档核对，Docker 引擎不可用，未实建镜像；原 URL 200，正文已复核，见库存。
- [x] **C12** 2026-12-25｜[asyncio 入门](source/_posts/小白也能懂的Python协程与asyncio指南.md)：CPython 3.12.10 实测三段示例及兄弟任务异常处理，移除无依据的提速数据；`npm test` 17/17、生产构建、原地址和内链通过。原 URL 200，正文已复核，见库存。
- [x] **C13** 2026-12-25｜[Python 并发选型](source/_posts/深入浅出Python多线程、多进程、协程.md)：以同一纯 Python 计算对照串行、线程池和进程池，CPython 3.12.10 结果一致，异步峰值为 2；未测自由线程构建，不承诺加速比。 `npm test` 17/17、生产构建、原地址和内链通过；[原 URL 200，正文一致](docs/seo/2026-12-25-production-review.md#c13-c16)。
- [x] **C14** 2026-12-25｜[Conda 常用命令](source/_posts/conda常见命令.md)：核对新旧导出、跨平台 YAML 与同平台显式清单，增加重建验证和删除预演；本机无 Conda，未实机执行。 `npm test` 17/17、生产构建、原地址和内链通过；[原 URL 200，正文一致](docs/seo/2026-12-25-production-review.md#c13-c16)。
- [x] **C15** 2026-12-25｜[PyTorch 导出 ONNX](source/_posts/PyTorch%20%60.pth%60%20%E8%BD%AC%20ONNX%EF%BC%9A%E4%BB%8E%E6%A8%A1%E5%9E%8B%E8%AE%AD%E7%BB%83%E5%88%B0%E8%B7%A8%E5%B9%B3%E5%8F%B0%E9%83%A8%E7%BD%B2.md)：PyTorch 2.16.0 CPU、ONNX 1.24.0、ORT 1.32.0，opset 18 通过结构检查，单例最大绝对误差 0；复现固定批次与 eigvals 导出失败，未测其他平台。 `npm test` 17/17、生产构建、原地址和内链通过；[原 URL 200，正文一致](docs/seo/2026-12-25-production-review.md#c13-c16)。
- [x] **C16** 2026-12-25｜[分割模型精度与混合精度](source/_posts/深度学习模型精度优化指南：从数据预处理到混合精度训练.md)：删除无来源的速度、显存和 mIoU 对照，CPU 实测前景 IoU 0.5、Dice 2/3 的手算样例与一次 FP32 权重更新；未测 CUDA 或真实数据集。 `npm test` 17/17、生产构建、原地址和内链通过；[原 URL 200，正文一致](docs/seo/2026-12-25-production-review.md#c13-c16)。
- [ ] **C17** 阻塞（2026-12-25，`moye12325/coffinfish`）｜曲线拟合：原候选为加密文章，不在公开库存及生产构建 sitemap 中。未审正文，不改加密或索引，不补库存行。待维护者确认改选公开候选后再审；如需私有审阅，另行授权，不计入公开进度。
- [x] **C18** 2026-12-25｜[Nginx 端口转发](source/_posts/项目部署--nginx--端口转发.md)：移除凭据传参和对外开放示例；Windows Nginx 1.31.11 回环实测路径保留、替换、查询参数及未匹配 404，未测公网部署。 `npm test` 17/17、生产构建、原地址和内链通过；[原 URL 200，正文一致](docs/seo/2026-12-25-production-review.md#c18-c22)。
- [x] **C19** 2026-12-25｜[Windows Server 2019 安装 Docker](source/_posts/windows%20server2019%E5%AE%89%E8%A3%85docker.md)：改为历史环境维护指南，核对 Desktop 不适用、三种运行时、隔离与版本矩阵。两段 PowerShell 语法通过，未在 Server 2019 安装。 `npm test` 17/17、生产构建、原地址和内链通过；[原 URL 200，正文一致](docs/seo/2026-12-25-production-review.md#c18-c22)。
- [x] **C20** 2026-12-25｜[Windows Server 安装 Compose](source/_posts/Windows%20Server%E5%AE%89%E8%A3%85Docker%20Compose.md)：区分 Compose v1、v2/v5 与安装入口；桌面环境 v5.1.4 两种入口均通过配置校验，未测 Server 安装或目标 Engine。 `npm test` 17/17、生产构建、原地址和内链通过；[原 URL 200，正文一致](docs/seo/2026-12-25-production-review.md#c18-c22)。
- [x] **C21** 2026-12-25｜[Windows Server 安装 Nginx](source/_posts/windows%20server2019%E5%AE%89%E8%A3%85nginx%E9%83%A8%E7%BD%B2%E9%A1%B9%E7%9B%AE.md)：核对原生 Windows 限制、运行账号、TLS 与防火墙边界；桌面环境 1.31.11 回环验证 200、404、重载和退出，未测 Server 2019 与证书。 `npm test` 17/17、生产构建、原地址和内链通过；[原 URL 200，正文一致](docs/seo/2026-12-25-production-review.md#c18-c22)。
- [x] **C22** 2026-12-25｜[计算机网络](source/_posts/计算机网络.md)：对照 12 份 RFC 抽查 DNS、HTTP/1.1–3、WebSocket、TCP 和地址解析；构建页 11 处页内链接指向 10 个有效目标，9 张原图保留，非全文复核。 `npm test` 17/17、生产构建、原地址和内链通过；[原 URL 200，正文一致](docs/seo/2026-12-25-production-review.md#c18-c22)。
- [x] **C23** 2026-12-25（Issue #23）｜[MyBatis 知识总结](source/_posts/MyBatis知识总结.md)：用 JDK 25.0.5、MyBatis 3.5.19 和 H2 2.3.232 实测注解与 XML 查询，移走 XML 复现找不到语句，恢复后通过。未测 MySQL、Spring 或缓存性能。 `npm test` 17/17、生产构建、原地址和内链通过；正式站复核通过，见 R03。
- [x] **C24** 2026-12-25（Issue #25）｜[pip 主机名校验报错](source/_posts/最正确的解决ValueError.md)：CPython 3.12.10 离线复现主机名异常，pip 25.0.1 临时指定 HTTP 代理成功下载 wheel，未安装；不能据此还原旧客户端根因。保留原 URL。 `npm test` 17/17、生产构建、原地址和内链通过；正式站复核通过，见 R03。
- [x] **C25** 2026-12-25（Issue #27）｜[NLP 自监督学习](source/_posts/NLP自监督学习.md)：核对台大 2022 春课程索引中的 2021 BERT 讲义、BERT 和 GPT-3 原论文；区分自监督、半监督、微调与上下文学习，保留 33 张原图。未重跑训练或历史指标。 `npm test` 17/17、生产构建、原地址和内链通过；正式站复核通过，见 R03。
- [x] **C26** 2026-12-25（Issue #29）｜[微调 BERT](source/_posts/深度学习-李沐-第十四节-微调BERT.md)：对照 D2L 中文在线版 19.6、19.7 和 SNLI 原论文，Python 3.12.10 句对布局与标签读取自检通过；原图 4/4，与 #25 双向可达。未训练模型。 `npm test` 17/17、生产构建、原地址和内链通过；正式站复核通过，见 R03。
- [x] **C27** 2026-12-25（Issue #31）｜[ResNet 残差块](source/_posts/深度学习-李沐-第七节-ResNet.md)：原稿与 #28 同章同图，三个代码块归一化空白后相同；修正不可见字符造成的编译错误。PyTorch 2.16.0+cpu 四组形状与故障对照通过，未训练。保留两 URL。 `npm test` 17/17、生产构建、原地址和内链通过；正式站复核通过，见 R03。
- [ ] **C28** 待验证（2026-12-25，`content/33-resnet-stages`，Issue #33）｜[整网笔记](source/_posts/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B8%83%E8%8A%82-Residual%20Networks.md)：由 #27 单块组装四阶段网络，实测 96 与 224 两种输入逐层形状，输出均为 (2, 10)，两页互链。 `npm test` 17/17、生产构建与正式站复核通过（R03）。GSC 2026-09-20 至 12-19 页面前 10 行未见两 URL，不等于零展示；缺完整页面/查询及 Bing 数据。按 S02 补齐后再决策；保留两 URL。
- [x] **C29** 2026-12-25（Issue #35）｜[线性回归：手算梯度](source/_posts/深度学习-李沐-第二节-线性回归.md)：与 #30 原稿对照：同摘要同图、归一后正文相同，原无实验。Python 3.12.10 验证一步更新和损失下降；保留两 URL。 `npm test` 17/17、生产构建、原地址和内链通过；正式站复核通过，见 R03。
- [ ] **C30** 待验证（2026-12-25，`content/37-linear-experiment`，Issue #37）｜[线性回归实验](source/_posts/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B8%89%E8%8A%82-%E7%BA%BF%E6%80%A7%E5%9B%9E%E5%BD%92.md)：原摘要与 #29 完全一致，无记录可确认是否误复制。改为独立训练循环，比较两种学习率并复核第 0、1、10 步和千步拟合。 `npm test` 17/17、生产构建与正式站复核通过（R03）。GSC 2026-09-20 至 12-19 页面前 10 行未见两 URL，不等于零展示；缺完整页面/查询及 Bing 数据。按 S02 补齐后再决策；保留两 URL。
- [ ] **C31** 未开始｜首批之后按最新库存分批列出具体 URL、任务 ID 和排序理由。每篇有审计记录才计入进度，证据不足保留原 URL，不擅自合并、删除或重定向。

## P2 · 读者路径与增长实验

详见[长期方案：五条工作流、90 天排程和年度复盘](docs/superpowers/plans/2026-12-22-blog-growth-and-monetization.md)。

- [ ] **G01** 未开始｜移动端与桌面走查搜索落地页 → 专题 → 相关文章 → 反馈/联系。记录两次点击内能否找到入口，修正死链和迷路点，不增加强制弹窗或侵入式追踪。
- [ ] **G02** 未开始｜扩充[开发环境专题](docs/seo/2026-12-22-developer-environment-topic-audit.md)的症状导航，补充可复现的 Python 工程与 AI 项目案例；按篇附版本、证据、限制和双向链接。
- [ ] **G03** 未开始｜建立免费 Git/网络排错清单和反馈入口，不收集敏感日志；记录真实反馈、缺失项和是否值得继续维护。
- [ ] **G04** 未开始｜准备媒体资料草稿及合作评估表，记录定位、受众、成本上限、利益披露、替代方案与停止条件。未知流量或报价留空，私人合作资料不入公开仓库。
- [ ] **G05** 未开始｜有真实需求并获批准后，最多选一个可撤回的推荐、赞助或小产品实验。用真实反馈与成本决定继续或停止；无证据则暂缓，不扩大投入。

## 已验证的里程碑

- [x] **H01** 2026-12-16 至 12-22｜首页首屏与 Swup、历史断链及 SEO 分支成果已进入主线（`e036070d`、`8ba43683`、`ee784693`）；[技术复核](docs/seo/2026-12-22-technical-review.md)。
- [x] **H02** 2026-12-22｜库存导出与人工列保护、首批队列、开发环境专题和三篇部署指南的首轮改稿已入库（`a1ce5211`、`7f7c7f42`、`77693976`）；[当日记录](docs/seo/roadmap-progress.md)。线上复核另见 S01。
- [x] **H03** 2026-12-22｜Hexo 8.1.2 与 npm 部署修复（`5651c6a0`、`5dd9682e`），当次部署恢复见 `fbdb6ba7`。
- [x] **H04** 2026-12-23｜Vercel 生产统计接入、构建时注入次数和 Swup 防重复检查已提交（`a20f58f4`），不含 A01–A03 的后续工作。
- [x] **H05** 2026-12-25｜核对两处 worktree 与 `origin/main` 均到 `0bfceae1`；较 `a20f58f4` 仅新增 12 月 24、25 日两篇 AI 日报，`gh-pages` 对应 `fe3a7857`。这是同步时的快照。
- [x] **H06** 2026-12-25｜建立总表与 Agent 逐项更新规则。已核对仓库内相对文件链接、唯一 ID、首批 30 个编号和库存计数；A01 命令可复现原测试失败。
