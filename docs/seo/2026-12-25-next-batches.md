# C31 · 公开文章后续审计分批（2026-12-25）

这是选题依据和固定编号表，不是完成清单。**状态和下一项只看 [TODO](../../TODO.md)**，逐页证据以[库存](content-inventory.csv)为准。

## 为什么这样排

- `a118bd4e` 的生产构建与库存按原 permalink 核对：195 篇中已有 29 篇人工记录，其余 **166 篇**逐一列在下表。首批 C17 不在公开库存，不占本批名额。C31 是排期，不对应文章。已审未验收的 C28、C30 不重复编号。
- **P0（8 篇）**先核对公开边界和容易被误用的内容。没有授权不改变可见性；发现敏感信息不在公开 Issue、提交或截图中复述。**P1（65 篇）**先核对微弱搜索线索、常用任务及与首批重叠的系列。**P2（93 篇）**按先修关系、主题和日期整理。分类、字数、链接计数不直接代表质量。
- [GSC 历史基线](2026-12-22-search-baseline.md)为 2026-09-20 至 12-19，页面前 10 行、查询 4 行。「数位差」2 次展示、「伸手黨」1 次展示只提示可能的主题关联；没有查询与落地页的对应证据，不归因到 C40、C41，不预测流量。S02 有新证据可调整顺序，不改 ID。
- 标题取自建表时的库存，点击标题即原地址。**按 URL 而不是标题匹配**：例如 C49 是 `source/_posts/MyBatis.md`，不同于 C23 的 `source/_posts/MyBatis知识总结.md`。每行写的是待核问题，不代表已发现错误。

## 获准恢复后怎样验收

1. 开始一篇才开一个 Issue，先查有无同 ID 的 Issue、分支或 PR。按 [Agent 约定](../../AGENTS.md)在 TODO 标记进行中。没有权限或实测环境时记录缺口、恢复条件和下一项，不自动续接下一篇。
2. 从库存 permalink 找到 `source_file`，核对源文与生成页、读者问题、本批专项、来源日期、示例、同主题分工和内链。旧文可以保留原状；只有实质改稿才改 `updated`。不凭相似标题改 URL、合并或取消索引。
3. 技术文章在隔离环境复现，写明版本、输入、预期、实际结果和未测项。仅做公开范围审查的文章不运行原示例；个人记录只查公开边界、归属和页面呈现。文章变更按 Node 22 运行 `npm test`、`npm run vercel-build`，检查原地址、canonical、描述、sitemap、内链和配图。
4. 按篇将依据、限制、优先级和状态写回库存对应行，更新 TODO 项和总数，检查 `git diff --check` 后同次提交关联 PR。合并后另核部署和正式站。无审计证据不得调增记录数；有审计记录也不等于已发布或被收录。

## 批次索引

| 批次 | 优先级 | 固定 ID | 篇数 | 主题 |
|---|---|---|---:|---|
| B01 | P0 | C32–C39 | 8 | 公开边界与高影响信息 |
| B02 | P1 | C40–C48 | 9 | 历史查询与开发环境 |
| B03 | P1 | C49–C56 | 8 | 数据库、消息与缓存 |
| B04 | P1 | C57–C65 | 9 | Java 与 Spring |
| B05 | P1 | C66–C77 | 12 | 学习基础与模型训练 |
| B06 | P1 | C78–C85 | 8 | 卷积与图像分类 |
| B07 | P1 | C86–C95 | 10 | 序列与循环网络 |
| B08 | P1 | C96–C104 | 9 | 注意力与语言模型 |
| B09 | P2 | C105–C115 | 11 | 训练资源、优化与视觉任务 |
| B10 | P2 | C116–C120 | 5 | 图像分割与数据处理 |
| B11 | P2 | C121–C131 | 11 | 课程索引与机器学习作业 |
| B12 | P2 | C132–C141 | 10 | 模型资料与研究笔记 |
| B13 | P2 | C142–C151 | 10 | 基础数据结构 |
| B14 | P2 | C152–C164 | 13 | 排序、查找与题解 |
| B15 | P2 | C165–C177 | 13 | 测试与校招记录 |
| B16 | P2 | C178–C186 | 9 | 长文、观点与回顾 |
| B17 | P2 | C187–C197 | 11 | 日记归档 |

## B01 · 公开边界与高影响信息

先排查公开范围与读者误用风险，标题只用于筛选，不表示已经发现问题。仅记录风险类型和处理决定；需要授权的内容由维护者判断。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C32 | [Resume](<https://www.kanes.top/2024/09/25/resume/>) | 确认简历公开范围和时效；不摘录个人信息，调整可见性前请维护者确认 |
| C33 | [接口测试文档：登录接口](<https://www.kanes.top/2024/08/28/%E6%8E%A5%E5%8F%A3%E6%B5%8B%E8%AF%95%E6%96%87%E6%A1%A3%EF%BC%9A%E7%99%BB%E5%BD%95%E6%8E%A5%E5%8F%A3/>) | 只核对示例与截图是否脱敏，禁止访问实际接口 |
| C34 | [Navicat查看密码](<https://www.kanes.top/2024/07/22/Navicat%E6%9F%A5%E7%9C%8B%E5%AF%86%E7%A0%81/>) | 仅核对公开边界与官方恢复入口，不复现凭据操作 |
| C35 | [JumpServer的使用指南](<https://www.kanes.top/2024/07/22/JumpServer%E7%9A%84%E4%BD%BF%E7%94%A8%E6%8C%87%E5%8D%97/>) | 仅检查截图和示例是否暴露真实环境，保留必要的权限说明 |
| C36 | [根据密文快速推断加密或编码算法](<https://www.kanes.top/2024/12/15/%E6%A0%B9%E6%8D%AE%E5%AF%86%E6%96%87%E5%BF%AB%E9%80%9F%E6%8E%A8%E6%96%AD%E5%8A%A0%E5%AF%86%E6%88%96%E7%BC%96%E7%A0%81%E7%AE%97%E6%B3%95/>) | 仅由维护者评估公开范围，不开展技术验证或扩写 |
| C37 | [HW10  Attact](<https://www.kanes.top/2022/08/16/HW10%20%20Attact/>) | 先明确课程作业的公开授权与引用边界，只做编辑审阅 |
| C38 | [wallhaven壁纸网站爬虫](<https://www.kanes.top/2024/07/18/wallhaven%E5%A3%81%E7%BA%B8%E7%BD%91%E7%AB%99%E7%88%AC%E8%99%AB/>) | 检查图片来源、转载许可和站点条款，不运行采集 |
| C39 | [安徽省养老保险补缴政策全景解析与精算回本周期深度评估报告](<https://www.kanes.top/2026/07/26/notes/%E5%85%BB%E8%80%81%E9%87%91/>) | 核对属地、适用年份和官方文件；区分假设示例与个体建议 |

## B02 · 历史查询与开发环境

先查弱搜索线索，再衔接 C18–C24 的环境排错内容。搜索归因依赖 S02；缺环境时写明未测项，不动生产环境。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C40 | [LeetCode3153. 所有数对中数位差之和](<https://www.kanes.top/2024/08/30/LeetCode3153.%20%E6%89%80%E6%9C%89%E6%95%B0%E5%AF%B9%E4%B8%AD%E6%95%B0%E4%BD%8D%E5%B7%AE%E4%B9%8B%E5%92%8C/>) | 历史查询「数位差」与标题相关；先用小样本对照枚举与计数结果 |
| C41 | [关于伸手党主题课程的大纲](<https://www.kanes.top/2024/09/03/%E5%85%B3%E4%BA%8E%E4%BC%B8%E6%89%8B%E5%85%9A%E4%B8%BB%E9%A2%98%E8%AF%BE%E7%A8%8B%E7%9A%84%E5%A4%A7%E7%BA%B2/>) | 历史查询「伸手黨」与标题相关；核对课程范围和可公开的引用 |
| C42 | [双线博客架构：Vercel + 腾讯云 CDN 的免费分流方案](<https://www.kanes.top/2026/09/11/%E5%8F%8C%E7%BA%BF%E5%8D%9A%E5%AE%A2%E6%9E%B6%E6%9E%84-Vercel-%E8%85%BE%E8%AE%AF%E4%BA%91CDN%E7%9A%84%E5%85%8D%E8%B4%B9%E5%88%86%E6%B5%81%E6%96%B9%E6%A1%88/>) | 核对分流架构与现行部署的差别，标明费用条件与适用日期 |
| C43 | [WindowsServer连接却ping不通](<https://www.kanes.top/2024/07/22/WindowsServer%E8%BF%9E%E6%8E%A5%E5%8D%B4ping%E4%B8%8D%E9%80%9A/>) | 区分连通性现象与服务可用性，不用关闭防护作为修复 |
| C44 | [windows server2019搭建sftp](<https://www.kanes.top/2024/07/22/windows%20server2019%E6%90%AD%E5%BB%BAsftp/>) | 对照厂商版本和权限前提，检查示例是否已脱敏 |
| C45 | [windows server2019的docker位置迁移](<https://www.kanes.top/2024/07/22/windows%20server2019%E7%9A%84docker%E4%BD%8D%E7%BD%AE%E8%BF%81%E7%A7%BB/>) | 核对迁移前备份、回滚条件与数据完整性验证 |
| C46 | [Hermes 驱动多 Agent 协作开发教程](<https://www.kanes.top/2026/06/17/notes/Hermes%E9%A9%B1%E5%8A%A8%E5%A4%9Aagent/>) | 区分工具版本、最小可运行示例和需要额外授权的步骤 |
| C47 | [Vibe Coding 到 Agentic Coding](<https://www.kanes.top/2026/08/18/vibecoding/>) | 区分工作流案例与可验证的效率指标 |
| C48 | [GLM-5.2 与 GPT-5.6 实测对比：防锁屏任务](<https://www.kanes.top/2026/08/06/notes/%E6%A8%A1%E5%9E%8B%E5%AF%B9%E6%AF%94/>) | 复核比较条件与原始证据，不能用单个任务评价模型整体能力 |

## B03 · 数据库、消息与缓存

优先消除与 C23 或同名系列的阅读意图重叠；明确版本、验证方式和互链位置。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C49 | [MyBatis知识总结](<https://www.kanes.top/2024/10/29/MyBatis/>) | 与 C23 按原地址对照，区分综合笔记和映射示例；核对代码版本 |
| C50 | [MySQL知识总结](<https://www.kanes.top/2024/09/25/MySQL%E7%9F%A5%E8%AF%86%E6%80%BB%E7%BB%93/>) | 先给出数据库版本与最小示例，明确事务适用条件 |
| C51 | [MVCC（Multi-Version Concurrency Control，多版本并发控制）](<https://www.kanes.top/2024/09/22/MVCC%EF%BC%88Multi-Version%20Concurrency%20Control%EF%BC%8C%E5%A4%9A%E7%89%88%E6%9C%AC%E5%B9%B6%E5%8F%91%E6%8E%A7%E5%88%B6%EF%BC%89/>) | 与 MySQL 总结对照，分别说明快照与当前读的前提 |
| C52 | [RabbitMQ](<https://www.kanes.top/2024/07/22/RabbitMQ/>) | 区分可运行示例与下一篇概念索引，核对消息确认语义 |
| C53 | [RabbitMQ知识总结](<https://www.kanes.top/2024/07/22/RabbitMQ%E7%9F%A5%E8%AF%86%E6%80%BB%E7%BB%93/>) | 核对与实操篇的范围差异，补概念到示例的路径 |
| C54 | [ZeroMQ实践](<https://www.kanes.top/2025/05/07/ZeroMQ%E5%AE%9E%E8%B7%B5/>) | 检查通信模式与消息队列类比的限制 |
| C55 | [Redis八股总结](<https://www.kanes.top/2024/09/25/Redis%E5%85%AB%E8%82%A1%E6%80%BB%E7%BB%93/>) | 对照知识总结，区分问答与机制说明 |
| C56 | [Redis知识总结](<https://www.kanes.top/2024/09/23/Redis%E7%9F%A5%E8%AF%86%E6%80%BB%E7%BB%93/>) | 核对与问答页重复的段落、版本与例子 |

## B04 · Java 与 Spring

先打通语言基础、集合与并发，再核对框架示例；每篇列明 JDK 或框架版本、可编译片段及错误边界。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C57 | [Java 基础](<https://www.kanes.top/2024/09/20/Java%20%E5%9F%BA%E7%A1%80/>) | 核对基础术语及与分篇的分工 |
| C58 | [Java数据类型与位运算](<https://www.kanes.top/2024/08/08/Java%E6%95%B0%E6%8D%AE%E7%B1%BB%E5%9E%8B%E4%B8%8E%E4%BD%8D%E8%BF%90%E7%AE%97/>) | 用边界值核对位宽、提升与溢出 |
| C59 | [精度丢失的计算过程](<https://www.kanes.top/2024/10/24/%E7%B2%BE%E5%BA%A6%E4%B8%A2%E5%A4%B1%E7%9A%84%E8%AE%A1%E7%AE%97%E8%BF%87%E7%A8%8B/>) | 复核数值表示、舍入及精度丢失条件 |
| C60 | [Java集合](<https://www.kanes.top/2024/09/20/Java%E9%9B%86%E5%90%88/>) | 核对集合接口与实现的区别 |
| C61 | [09 HashTable与HashMap](<https://www.kanes.top/2024/07/22/09%20HashTable%E4%B8%8EHashMap/>) | 与集合篇对照，核对并发假设和空值语义 |
| C62 | [Java 并发](<https://www.kanes.top/2024/10/28/Java%20%E5%B9%B6%E5%8F%91/>) | 区分可见性和原子性，不依赖一次运行推导保证 |
| C63 | [打破双亲委派模型](<https://www.kanes.top/2024/09/22/%E6%89%93%E7%A0%B4%E5%8F%8C%E4%BA%B2%E5%A7%94%E6%B4%BE%E6%A8%A1%E5%9E%8B/>) | 核对类加载层次、适用版本与术语 |
| C64 | [Spring知识总结](<https://www.kanes.top/2024/09/25/Spring%E7%9F%A5%E8%AF%86%E6%80%BB%E7%BB%93/>) | 标注框架版本，明确概览与 Bean 专篇的范围 |
| C65 | [Spring中Bean的理解](<https://www.kanes.top/2024/09/23/Spring%E4%B8%ADBean%E7%9A%84%E7%90%86%E8%A7%A3/>) | 用最小容器示例核对生命周期与作用域 |

## B05 · 学习基础与模型训练

衔接 C27–C30；从先修知识到模型构建，逐篇核对教材章节，优先采用 CPU 小样本和形状断言。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C66 | [深度学习-李沐-第一节](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B8%80%E8%8A%82/>) | 确认课程年份和目录入口 |
| C67 | [深度学习-李沐-第二节-数据处理与操作](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%BA%8C%E8%8A%82-%E6%95%B0%E6%8D%AE%E5%A4%84%E7%90%86%E4%B8%8E%E6%93%8D%E4%BD%9C/>) | 检查缺失值示例和数据类型 |
| C68 | [深度学习-李沐-第二节-线性代数、微积分、概率](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%BA%8C%E8%8A%82-%E7%BA%BF%E6%80%A7%E4%BB%A3%E6%95%B0%E3%80%81%E5%BE%AE%E7%A7%AF%E5%88%86%E3%80%81%E6%A6%82%E7%8E%87/>) | 从 C29 回链检查梯度与矩阵维度 |
| C69 | [深度学习-李沐-第三节-感知机](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B8%89%E8%8A%82-%E6%84%9F%E7%9F%A5%E6%9C%BA/>) | 区分决策边界与可训练条件 |
| C70 | [深度学习-李沐-第三节-SoftMax](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B8%89%E8%8A%82-SoftMax/>) | 核对分类维度与概率归一化 |
| C71 | [深度学习-李沐-第四节-前向传播、反向传播](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%9B%9B%E8%8A%82-%E5%89%8D%E5%90%91%E4%BC%A0%E6%92%AD%E3%80%81%E5%8F%8D%E5%90%91%E4%BC%A0%E6%92%AD/>) | 与 C29 对照链式求导 |
| C72 | [深度学习-李沐-第四节-数值稳定性与参数初始化](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%9B%9B%E8%8A%82-%E6%95%B0%E5%80%BC%E7%A8%B3%E5%AE%9A%E6%80%A7%E4%B8%8E%E5%8F%82%E6%95%B0%E5%88%9D%E5%A7%8B%E5%8C%96/>) | 比较极端输入下的数值稳定性 |
| C73 | [深度学习-李沐-第四节-模型选择、⽋拟合和过拟合](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%9B%9B%E8%8A%82-%E6%A8%A1%E5%9E%8B%E9%80%89%E6%8B%A9%E3%80%81%E2%BD%8B%E6%8B%9F%E5%90%88%E5%92%8C%E8%BF%87%E6%8B%9F%E5%90%88/>) | 核对训练、验证和测试集的分工 |
| C74 | [深度学习-李沐-第四节-权重衰退](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%9B%9B%E8%8A%82-%E6%9D%83%E9%87%8D%E8%A1%B0%E9%80%80/>) | 区分正则项与优化器参数 |
| C75 | [深度学习-李沐-第四节-Dropout暂退法](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%9B%9B%E8%8A%82-Dropout%E6%9A%82%E9%80%80%E6%B3%95/>) | 对比训练和推理行为 |
| C76 | [深度学习-李沐-第五节-层和块](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%BA%94%E8%8A%82-%E5%B1%82%E5%92%8C%E5%9D%97/>) | 核对模块注册和层组合 |
| C77 | [深度学习-李沐-第五节-自定义层、读写文件、GPU](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%BA%94%E8%8A%82-%E8%87%AA%E5%AE%9A%E4%B9%89%E5%B1%82%E3%80%81%E8%AF%BB%E5%86%99%E6%96%87%E4%BB%B6%E3%80%81GPU/>) | 拆分设备依赖，注明没有实测的硬件 |

## B06 · 卷积与图像分类

接续 C27–C28 的张量形状检查，逐层核对输入输出，不把前向计算写成训练结论。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C78 | [深度学习-李沐-第六节-从全连接层到卷积](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%85%AD%E8%8A%82-%E4%BB%8E%E5%85%A8%E8%BF%9E%E6%8E%A5%E5%B1%82%E5%88%B0%E5%8D%B7%E7%A7%AF/>) | 说明局部连接与参数共享 |
| C79 | [深度学习-李沐-第六节-图像卷积](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%85%AD%E8%8A%82-%E5%9B%BE%E5%83%8F%E5%8D%B7%E7%A7%AF/>) | 小矩阵手算与代码比对 |
| C80 | [深度学习-李沐-第六节-填充、步幅、多输入多输出通道](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%85%AD%E8%8A%82-%E5%A1%AB%E5%85%85%E3%80%81%E6%AD%A5%E5%B9%85%E3%80%81%E5%A4%9A%E8%BE%93%E5%85%A5%E5%A4%9A%E8%BE%93%E5%87%BA%E9%80%9A%E9%81%93/>) | 核对奇数尺寸与多通道输入 |
| C81 | [深度学习-李沐-第六节-汇聚层与卷积神经网络LeNet](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%85%AD%E8%8A%82-%E6%B1%87%E8%81%9A%E5%B1%82%E4%B8%8E%E5%8D%B7%E7%A7%AF%E7%A5%9E%E7%BB%8F%E7%BD%91%E7%BB%9CLeNet/>) | 复核池化后展平尺寸 |
| C82 | [深度学习-李沐-第七节-深度卷积神经网络（AlexNet）](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B8%83%E8%8A%82-%E6%B7%B1%E5%BA%A6%E5%8D%B7%E7%A7%AF%E7%A5%9E%E7%BB%8F%E7%BD%91%E7%BB%9C%EF%BC%88AlexNet%EF%BC%89/>) | 对照经典架构的输入约束 |
| C83 | [深度学习-李沐-第七节-使用块中的网络](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B8%83%E8%8A%82-%E4%BD%BF%E7%94%A8%E5%9D%97%E4%B8%AD%E7%9A%84%E7%BD%91%E7%BB%9C/>) | 核对块重复后的通道变化 |
| C84 | [深度学习-李沐-第七节-网络中的网络（NiN）](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B8%83%E8%8A%82-%E7%BD%91%E7%BB%9C%E4%B8%AD%E7%9A%84%E7%BD%91%E7%BB%9C%EF%BC%88NiN%EF%BC%89/>) | 说明逐点卷积与分类头的作用 |
| C85 | [深度学习-李沐-第七节-批量规范化](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B8%83%E8%8A%82-%E6%89%B9%E9%87%8F%E8%A7%84%E8%8C%83%E5%8C%96/>) | 核对批统计与推理统计的区别 |

## B07 · 序列与循环网络

同主题中英文笔记集中对照；检查先修关系、时间步和批次维度，保留各地址。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C86 | [深度学习-李沐-第八节-序列模型](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%85%AB%E8%8A%82-%E5%BA%8F%E5%88%97%E6%A8%A1%E5%9E%8B/>) | 明确输入窗口和预测目标 |
| C87 | [深度学习-李沐-第八节-语言模型和数据集](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%85%AB%E8%8A%82-%E8%AF%AD%E8%A8%80%E6%A8%A1%E5%9E%8B%E5%92%8C%E6%95%B0%E6%8D%AE%E9%9B%86/>) | 核对分词、词表和数据划分 |
| C88 | [深度学习-李沐-第八节-循环神经网络](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%85%AB%E8%8A%82-%E5%BE%AA%E7%8E%AF%E7%A5%9E%E7%BB%8F%E7%BD%91%E7%BB%9C/>) | 检查循环状态传递 |
| C89 | [深度学习-李沐-第九节-门控循环单元（GRU）](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B9%9D%E8%8A%82-%E9%97%A8%E6%8E%A7%E5%BE%AA%E7%8E%AF%E5%8D%95%E5%85%83%EF%BC%88GRU%EF%BC%89/>) | 核对门控公式与实现约定 |
| C90 | [深度学习-李沐-第九节-长短期记忆网络（LSTM）](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B9%9D%E8%8A%82-%E9%95%BF%E7%9F%AD%E6%9C%9F%E8%AE%B0%E5%BF%86%E7%BD%91%E7%BB%9C%EF%BC%88LSTM%EF%BC%89/>) | 对照 GRU 核对状态数量 |
| C91 | [深度学习-李沐-第九节-编码器-解码器结构](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B9%9D%E8%8A%82-%E7%BC%96%E7%A0%81%E5%99%A8-%E8%A7%A3%E7%A0%81%E5%99%A8%E7%BB%93%E6%9E%84/>) | 明确编码器到解码器的接口 |
| C92 | [Python Class for RNN Encoder](<https://www.kanes.top/2022/08/16/Python%20Class%20for%20RNN%20Encoder/>) | 与编码器概念页对照实现和输出形状 |
| C93 | [深度学习-李沐-第九节-序列到序列学习（seq2seq）](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B9%9D%E8%8A%82-%E5%BA%8F%E5%88%97%E5%88%B0%E5%BA%8F%E5%88%97%E5%AD%A6%E4%B9%A0%EF%BC%88seq2seq%EF%BC%89/>) | 核对训练目标与推理输入 |
| C94 | [Sequence to sequence](<https://www.kanes.top/2022/08/16/Sequence%20to%20sequence/>) | 与中文 seq2seq 笔记对照读者意图 |
| C95 | [深度学习-李沐-第九节-束搜索](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E4%B9%9D%E8%8A%82-%E6%9D%9F%E6%90%9C%E7%B4%A2/>) | 复核搜索宽度与终止条件 |

## B08 · 注意力与语言模型

衔接 C25–C26，优先区分预训练与下游任务，核对原论文、掩码维度及引用。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C96 | [深度学习-李沐-第十节-注意力提示](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E8%8A%82-%E6%B3%A8%E6%84%8F%E5%8A%9B%E6%8F%90%E7%A4%BA/>) | 统一查询、键、值术语 |
| C97 | [深度学习-李沐-第十节-注意力汇聚：Nadaraya-Watson核回归](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E8%8A%82-%E6%B3%A8%E6%84%8F%E5%8A%9B%E6%B1%87%E8%81%9A%EF%BC%9ANadaraya-Watson%E6%A0%B8%E5%9B%9E%E5%BD%92/>) | 用小数据核对权重归一化 |
| C98 | [深度学习-李沐-第十节-注意力评分函数](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E8%8A%82-%E6%B3%A8%E6%84%8F%E5%8A%9B%E8%AF%84%E5%88%86%E5%87%BD%E6%95%B0/>) | 比较评分函数与掩码处理 |
| C99 | [深度学习-李沐-第十节-BahdanauAttention](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E8%8A%82-BahdanauAttention/>) | 与编码器解码器篇核对上下文向量 |
| C100 | [深度学习-李沐-第十节-自身位置和注意力编码](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E8%8A%82-%E8%87%AA%E8%BA%AB%E4%BD%8D%E7%BD%AE%E5%92%8C%E6%B3%A8%E6%84%8F%E5%8A%9B%E7%BC%96%E7%A0%81/>) | 区分自注意力与位置编码 |
| C101 | [深度学习-李沐-第十节-TransformerModel](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E8%8A%82-TransformerModel/>) | 核对多头拼接和残差维度 |
| C102 | [BERT 双向编码器表示：上下文词向量与预训练任务](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E5%9B%9B%E8%8A%82-BERT_%20Bidirectional%20Encoder%20Representations%20from%20Transformers/>) | 与 C25、C26 区分预训练和微调 |
| C103 | [Chinese Extractive Question Answering](<https://www.kanes.top/2022/08/16/Chinese%20Extractive%20Question%20Answering/>) | 核对答案区间与分词映射 |
| C104 | [词性对照表](<https://www.kanes.top/2022/08/16/%E8%AF%8D%E6%80%A7%E5%AF%B9%E7%85%A7%E8%A1%A8/>) | 标注词性标签集来源及适用语言 |

## B09 · 训练资源、优化与视觉任务

区分硬件限制和算法原理；写明设备、样例尺寸和不可复测的性能结论。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C105 | [深入浅出深度学习中的BatchSize](<https://www.kanes.top/2025/02/25/%E6%B7%B1%E5%85%A5%E6%B5%85%E5%87%BA%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0%E4%B8%AD%E7%9A%84BatchSize/>) | 对照批量和学习率的控制变量 |
| C106 | [深度学习-李沐-第十一节-OptimizationAlgorithms](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%B8%80%E8%8A%82-OptimizationAlgorithms/>) | 核对优化器更新公式与 C30 例子 |
| C107 | [深度学习-李沐-第十二节-硬件、CPU、GPU](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%BA%8C%E8%8A%82-%E7%A1%AC%E4%BB%B6%E3%80%81CPU%E3%80%81GPU/>) | 核对硬件术语和时效 |
| C108 | [深度学习-李沐-第十二节-多GPU训练](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%BA%8C%E8%8A%82-%E5%A4%9AGPU%E8%AE%AD%E7%BB%83/>) | 区分单机模拟和真实多卡结果 |
| C109 | [深度学习-李沐-第十二节-参数服务器-分布式计算](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%BA%8C%E8%8A%82-%E5%8F%82%E6%95%B0%E6%9C%8D%E5%8A%A1%E5%99%A8-%E5%88%86%E5%B8%83%E5%BC%8F%E8%AE%A1%E7%AE%97/>) | 注明分布式假设和同步方式 |
| C110 | [深度学习-李沐-第十三节-常用图像增广方法](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%B8%89%E8%8A%82-%E5%B8%B8%E7%94%A8%E5%9B%BE%E5%83%8F%E5%A2%9E%E5%B9%BF%E6%96%B9%E6%B3%95/>) | 核对图像与标签变换的一致性 |
| C111 | [深度学习-李沐-第十三节-微调](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%B8%89%E8%8A%82-%E5%BE%AE%E8%B0%83/>) | 与 BERT 微调区分任务和模型 |
| C112 | [深度学习-李沐-第十三节-锚框](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%B8%89%E8%8A%82-%E9%94%9A%E6%A1%86/>) | 小图验证框坐标与尺度 |
| C113 | [深度学习-李沐-第十三节-单发多框检测（SSD）与yolo](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%B8%89%E8%8A%82-%E5%8D%95%E5%8F%91%E5%A4%9A%E6%A1%86%E6%A3%80%E6%B5%8B%EF%BC%88SSD%EF%BC%89%E4%B8%8Eyolo/>) | 区分检测模型的具体版本 |
| C114 | [深度学习-李沐-第十三节-区域卷积神经网络（R-CNN）系列](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%B8%89%E8%8A%82-%E5%8C%BA%E5%9F%9F%E5%8D%B7%E7%A7%AF%E7%A5%9E%E7%BB%8F%E7%BD%91%E7%BB%9C%EF%BC%88R-CNN%EF%BC%89%E7%B3%BB%E5%88%97/>) | 核对各代区域检测模型的变化 |
| C115 | [深度学习-李沐-第十三节-样式迁移](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%B8%89%E8%8A%82-%E6%A0%B7%E5%BC%8F%E8%BF%81%E7%A7%BB/>) | 核对内容和风格损失定义 |

## B10 · 图像分割与数据处理

从插值到分割，先统一维度和标签约定，最后审长代码。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C116 | [图像处理-什么是插值](<https://www.kanes.top/2025/02/11/%E5%9B%BE%E5%83%8F%E5%A4%84%E7%90%86-%E4%BB%80%E4%B9%88%E6%98%AF%E6%8F%92%E5%80%BC/>) | 用小矩阵检查插值规则 |
| C117 | [深度学习-李沐-第十三节-转置卷积](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%B8%89%E8%8A%82-%E8%BD%AC%E7%BD%AE%E5%8D%B7%E7%A7%AF/>) | 核对转置卷积输出尺寸 |
| C118 | [深度学习-李沐-第十三节-语义分割和数据集](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%B8%89%E8%8A%82-%E8%AF%AD%E4%B9%89%E5%88%86%E5%89%B2%E5%92%8C%E6%95%B0%E6%8D%AE%E9%9B%86/>) | 区分逐像素标签与类别 |
| C119 | [深度学习-李沐-第十三节-全卷积网络FCN](<https://www.kanes.top/2022/08/16/%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0-%E6%9D%8E%E6%B2%90-%E7%AC%AC%E5%8D%81%E4%B8%89%E8%8A%82-%E5%85%A8%E5%8D%B7%E7%A7%AF%E7%BD%91%E7%BB%9CFCN/>) | 检查上采样与原图对齐 |
| C120 | [图像分割代码分析](<https://www.kanes.top/2025/01/16/%E5%9B%BE%E5%83%8F%E5%88%86%E5%89%B2%E4%BB%A3%E7%A0%81%E5%88%86%E6%9E%90/>) | 定位数据依赖、入口及最小样例 |

## B11 · 课程索引与机器学习作业

先恢复课程年份、作业标题和数据出处，再核对训练记录与复现条件；没有记录不写指标。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C121 | [机器学习-深度学习介绍](<https://www.kanes.top/2022/08/16/%E6%9C%BA%E5%99%A8%E5%AD%A6%E4%B9%A0-%E6%B7%B1%E5%BA%A6%E5%AD%A6%E4%B9%A0%E4%BB%8B%E7%BB%8D/>) | 与两套课程导览区分范围 |
| C122 | [开始介绍-Machine Learning Spring 2022](<https://www.kanes.top/2022/08/16/%E5%BC%80%E5%A7%8B%E4%BB%8B%E7%BB%8D-Machine%20Learning%20Spring%202022/>) | 确认课程年份与索引 |
| C123 | [李宏毅第二节](<https://www.kanes.top/2022/08/16/%E6%9D%8E%E5%AE%8F%E6%AF%85%E7%AC%AC%E4%BA%8C%E8%8A%82/>) | 以课程主题补足节次信息 |
| C124 | [Homework 6 - Generative Adversarial Network](<https://www.kanes.top/2022/08/16/Homework%206%20-%20Generative%20Adversarial%20Network/>) | 核对作业要求和生成样例来源 |
| C125 | [HW8](<https://www.kanes.top/2022/08/16/HW8/>) | 补核作业主题、数据版本和运行入口 |
| C126 | [HW9](<https://www.kanes.top/2022/08/16/HW9/>) | 对照课程目录与提交要求 |
| C127 | [HW11](<https://www.kanes.top/2022/08/16/hw11/>) | 核对任务定义和结果依据 |
| C128 | [HW12](<https://www.kanes.top/2022/08/16/hw12/>) | 列出代码依赖和可测范围 |
| C129 | [Domain Adaptation](<https://www.kanes.top/2022/08/16/Domain%20Adaptation/>) | 核对源域目标域与标签假设 |
| C130 | [Introduction of Deep Reinforcement Learning (RL)](<https://www.kanes.top/2022/08/16/Introduction%20of%20Deep%20Reinforcement%20Learning%20(RL)/>) | 区分奖励与回报 |
| C131 | [Life long learning](<https://www.kanes.top/2022/08/16/Life%20long%20learning/>) | 核对持续学习定义及评估设定 |

## B12 · 模型资料与研究笔记

区分原始资料、版本限定和作者观点，逐项核对出处与引用权限。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C132 | [Llama 2可接受使用政策](<https://www.kanes.top/2023/08/16/Llama%202%E5%8F%AF%E6%8E%A5%E5%8F%97%E4%BD%BF%E7%94%A8%E6%94%BF%E7%AD%96/>) | 标明政策版本及原文，以原始条款为准 |
| C133 | [Llama 2模型细节](<https://www.kanes.top/2023/08/16/Llama%202%E6%A8%A1%E5%9E%8B%E7%BB%86%E8%8A%82/>) | 与政策页分开记录模型版本、能力与限制 |
| C134 | [一文读懂 LLM 与 Jev](<https://www.kanes.top/2026/09/23/%E4%B8%80%E6%96%87%E8%AF%BB%E6%87%82LLM%E4%B8%8EJev/>) | 明确专名、用途与引用日期 |
| C135 | [AI的三个机制](<https://www.kanes.top/2026/09/09/AI%E7%9A%84%E4%B8%89%E4%B8%AA%E6%9C%BA%E5%88%B6/>) | 区分解释性比喻与事实 |
| C136 | [reasoning≠coding](<https://www.kanes.top/2024/12/29/reasoning%E2%89%A0coding/>) | 分开观点和可复核案例 |
| C137 | [神经符号与人工智能](<https://www.kanes.top/2024/07/22/%E7%A5%9E%E7%BB%8F%E7%AC%A6%E5%8F%B7%E4%B8%8E%E4%BA%BA%E5%B7%A5%E6%99%BA%E8%83%BD/>) | 与知识图谱篇区分综述范围 |
| C138 | [使用常识知识图和神经模型构建强大且可解释的人工智能](<https://www.kanes.top/2024/07/22/%E4%BD%BF%E7%94%A8%E5%B8%B8%E8%AF%86%E7%9F%A5%E8%AF%86%E5%9B%BE%E5%92%8C%E7%A5%9E%E7%BB%8F%E6%A8%A1%E5%9E%8B%E6%9E%84%E5%BB%BA%E5%BC%BA%E5%A4%A7%E4%B8%94%E5%8F%AF%E8%A7%A3%E9%87%8A%E7%9A%84%E4%BA%BA%E5%B7%A5%E6%99%BA%E8%83%BD/>) | 逐项核对原论文与作者推论 |
| C139 | [Explainable AI](<https://www.kanes.top/2022/08/16/Explainable%20AI/>) | 标注方法假设和解释的局限 |
| C140 | [常见量子门](<https://www.kanes.top/2025/05/26/%E5%B8%B8%E8%A7%81%E9%87%8F%E5%AD%90%E9%97%A8/>) | 核对基础符号与教材出处 |
| C141 | [合并多篇引用参考文献](<https://www.kanes.top/2024/07/22/%E5%90%88%E5%B9%B6%E5%A4%9A%E7%AF%87%E5%BC%95%E7%94%A8%E5%8F%82%E8%80%83%E6%96%87%E7%8C%AE/>) | 验证文献引用格式及适用工具 |

## B13 · 基础数据结构

按前置关系检查实现；每篇验证正常、空输入和边界样例，注明复杂度前提。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C142 | [01. 稀疏数组](<https://www.kanes.top/2024/07/18/01.%20%E7%A8%80%E7%96%8F%E6%95%B0%E7%BB%84/>) | 检查稀疏表示往返一致性 |
| C143 | [02. 队列](<https://www.kanes.top/2024/07/18/02.%20%E9%98%9F%E5%88%97/>) | 核对队空和队满条件 |
| C144 | [03. 单链表](<https://www.kanes.top/2024/07/18/03.%20%E5%8D%95%E9%93%BE%E8%A1%A8/>) | 核对头尾节点变更 |
| C145 | [03.1 单链表反转](<https://www.kanes.top/2024/07/18/03.1%20%E5%8D%95%E9%93%BE%E8%A1%A8%E5%8F%8D%E8%BD%AC/>) | 与单链表基础篇对照指针更新 |
| C146 | [03.2 从尾到头打印单链表](<https://www.kanes.top/2024/07/18/03.2%20%E4%BB%8E%E5%B0%BE%E5%88%B0%E5%A4%B4%E6%89%93%E5%8D%B0%E5%8D%95%E9%93%BE%E8%A1%A8/>) | 区分逆序输出和原地反转 |
| C147 | [04.0 栈](<https://www.kanes.top/2024/07/18/04.0%20%E6%A0%88/>) | 检查空栈行为 |
| C148 | [04.1 使用栈完成计算功能](<https://www.kanes.top/2024/07/18/04.1%20%E4%BD%BF%E7%94%A8%E6%A0%88%E5%AE%8C%E6%88%90%E8%AE%A1%E7%AE%97%E5%8A%9F%E8%83%BD/>) | 检查运算顺序和非法输入 |
| C149 | [04.2 波兰式](<https://www.kanes.top/2024/07/18/04.2%20%E6%B3%A2%E5%85%B0%E5%BC%8F/>) | 与逆波兰求值页区分记法 |
| C150 | [04.3 中缀转后缀](<https://www.kanes.top/2024/07/18/04.3%20%E4%B8%AD%E7%BC%80%E8%BD%AC%E5%90%8E%E7%BC%80/>) | 验证括号与同优先级结合性 |
| C151 | [05. 递归](<https://www.kanes.top/2024/07/22/05.%20%E9%80%92%E5%BD%92/>) | 核对递归终止条件 |

## B14 · 排序、查找与题解

先核对基础算法，再用小规模对照和边界测试复核题解，避免汇总页重复单题。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C152 | [06.0 排序算法概述与时间复杂度](<https://www.kanes.top/2024/07/22/06.0%20%E6%8E%92%E5%BA%8F%E7%AE%97%E6%B3%95%E6%A6%82%E8%BF%B0%E4%B8%8E%E6%97%B6%E9%97%B4%E5%A4%8D%E6%9D%82%E5%BA%A6/>) | 核对复杂度口径 |
| C153 | [06.1 冒泡排序](<https://www.kanes.top/2024/07/22/06.1%20%E5%86%92%E6%B3%A1%E6%8E%92%E5%BA%8F/>) | 核对稳定性和提前退出 |
| C154 | [06.2 选择排序](<https://www.kanes.top/2024/07/22/06.2%20%E9%80%89%E6%8B%A9%E6%8E%92%E5%BA%8F/>) | 核对交换次数 |
| C155 | [06.3 插入排序](<https://www.kanes.top/2024/07/22/06.3%20%E6%8F%92%E5%85%A5%E6%8E%92%E5%BA%8F/>) | 区分有序和逆序输入 |
| C156 | [07 查找](<https://www.kanes.top/2024/07/22/07%20%E6%9F%A5%E6%89%BE/>) | 说明有序条件和重复元素 |
| C157 | [08 哈希表](<https://www.kanes.top/2024/07/22/08%20%E5%93%88%E5%B8%8C%E8%A1%A8/>) | 核对冲突处理与复杂度假设 |
| C158 | [滑动窗口算法框架](<https://www.kanes.top/2024/10/20/%E6%BB%91%E5%8A%A8%E7%AA%97%E5%8F%A3%E7%AE%97%E6%B3%95%E6%A1%86%E6%9E%B6/>) | 标清窗口不变量 |
| C159 | [Leetcode35. 搜索插入位置](<https://www.kanes.top/2024/08/24/Leetcode35.%20%E6%90%9C%E7%B4%A2%E6%8F%92%E5%85%A5%E4%BD%8D%E7%BD%AE/>) | 对照查找篇检查插入边界 |
| C160 | [LeetCode 142. 环形链表](<https://www.kanes.top/2024/09/06/LeetCode%20142.%20%E7%8E%AF%E5%BD%A2%E9%93%BE%E8%A1%A8/>) | 核对无环和入口在表头 |
| C161 | [Leetcode150. 逆波兰表达式求值](<https://www.kanes.top/2024/08/24/Leetcode150.%20%E9%80%86%E6%B3%A2%E5%85%B0%E8%A1%A8%E8%BE%BE%E5%BC%8F%E6%B1%82%E5%80%BC/>) | 检查操作数顺序与整数除法 |
| C162 | [LeetCode169. 多数元素](<https://www.kanes.top/2024/08/24/LeetCode169.%20%E5%A4%9A%E6%95%B0%E5%85%83%E7%B4%A0/>) | 检查多数元素存在前提 |
| C163 | [LeetCode3142. 判断矩阵是否满足条件](<https://www.kanes.top/2024/08/30/LeetCode3142.%20%E5%88%A4%E6%96%AD%E7%9F%A9%E9%98%B5%E6%98%AF%E5%90%A6%E6%BB%A1%E8%B6%B3%E6%9D%A1%E4%BB%B6/>) | 覆盖单行单列 |
| C164 | [Leetcode hot 100](<https://www.kanes.top/2024/10/14/Leetcode%20hot%20100/>) | 区分索引页和单题解法 |

## B15 · 测试与校招记录

先复核测试文档的可公开范围，再检查题目来源、题意和示例；不补写未验证的原题。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C165 | [Software Testing Overview](<https://www.kanes.top/2024/08/16/Software%20Testing%20Overview/>) | 检查术语与课程出处 |
| C166 | [测试--缺陷](<https://www.kanes.top/2024/08/20/%E6%B5%8B%E8%AF%95--%E7%BC%BA%E9%99%B7/>) | 区分缺陷严重程度和优先级 |
| C167 | [Test Design Techniques](<https://www.kanes.top/2024/08/16/Test%20Design%20Techniques/>) | 核对边界值与等价类样例 |
| C168 | [Bi图表智能生成系统测试](<https://www.kanes.top/2024/08/28/Bi%E5%9B%BE%E8%A1%A8%E6%99%BA%E8%83%BD%E7%94%9F%E6%88%90%E7%B3%BB%E7%BB%9F%E6%B5%8B%E8%AF%95/>) | 检查项目截图和样例脱敏 |
| C169 | [codeoj代码能力评测项目测试](<https://www.kanes.top/2024/08/29/codeoj%E4%BB%A3%E7%A0%81%E8%83%BD%E5%8A%9B%E8%AF%84%E6%B5%8B%E9%A1%B9%E7%9B%AE%E6%B5%8B%E8%AF%95/>) | 核对报告范围及数据来源 |
| C170 | [比赛记录](<https://www.kanes.top/2022/08/16/%E6%AF%94%E8%B5%9B%E8%AE%B0%E5%BD%95/>) | 区分个人记录与正式成绩 |
| C171 | [360校招笔试编程题](<https://www.kanes.top/2024/10/19/360%E6%A0%A1%E6%8B%9B%E7%AC%94%E8%AF%95%E7%BC%96%E7%A8%8B%E9%A2%98/>) | 核对题目来源与输入输出 |
| C172 | [百度校招笔试编程题](<https://www.kanes.top/2024/10/15/%E7%99%BE%E5%BA%A6%E6%A0%A1%E6%8B%9B%E7%AC%94%E8%AF%95%E7%BC%96%E7%A8%8B%E9%A2%98/>) | 检查样例和边界输入 |
| C173 | [美团笔试一](<https://www.kanes.top/2024/08/18/%E7%BE%8E%E5%9B%A2%E7%AC%94%E8%AF%95%E4%B8%80/>) | 标注题目年份与复述范围 |
| C174 | [米哈游笔试-Java后端](<https://www.kanes.top/2025/04/27/%E7%B1%B3%E5%93%88%E6%B8%B8%E7%AC%94%E8%AF%95-Java%E5%90%8E%E7%AB%AF/>) | 核对 Java 版本与题意 |
| C175 | [去哪儿旅行测试开发笔试编程题](<https://www.kanes.top/2024/10/10/%E5%8E%BB%E5%93%AA%E5%84%BF%E6%97%85%E8%A1%8C%E6%B5%8B%E8%AF%95%E5%BC%80%E5%8F%91%E7%AC%94%E8%AF%95%E7%BC%96%E7%A8%8B%E9%A2%98/>) | 区分测试场景与编程题 |
| C176 | [西山居校招笔试编程题](<https://www.kanes.top/2024/10/13/%E8%A5%BF%E5%B1%B1%E5%B1%85%E6%A0%A1%E6%8B%9B%E7%AC%94%E8%AF%95%E7%BC%96%E7%A8%8B%E9%A2%98/>) | 复核题解复杂度与条件 |
| C177 | [小米校招笔试编程题](<https://www.kanes.top/2024/10/12/%E5%B0%8F%E7%B1%B3%E6%A0%A1%E6%8B%9B%E7%AC%94%E8%AF%95%E7%BC%96%E7%A8%8B%E9%A2%98/>) | 检查示例结果和引用 |

## B16 · 长文、观点与回顾

以原意、归属、日期和公开边界为准；不为篇幅或关键词改写个人表达。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C178 | [制表符、空格、手工工具与安全带](<https://www.kanes.top/2026/09/16/%E5%88%B6%E8%A1%A8%E7%AC%A6%E3%80%81%E7%A9%BA%E6%A0%BC%E3%80%81%E6%89%8B%E5%B7%A5%E5%B7%A5%E5%85%B7%E4%B8%8E%E5%AE%89%E5%85%A8%E5%B8%A6/>) | 核对长文署名、来源和引用范围 |
| C179 | [美元潮汐](<https://www.kanes.top/2024/08/26/%E7%BE%8E%E5%85%83%E6%BD%AE%E6%B1%90/>) | 区分历史观点与事实，保留时间背景 |
| C180 | [包法利夫人](<https://www.kanes.top/2026/08/25/%E5%8C%85%E6%B3%95%E5%88%A9%E5%A4%AB%E4%BA%BA/>) | 区分读书感想与书中引文 |
| C181 | [共鸣记录一](<https://www.kanes.top/2024/08/21/%E5%85%B1%E9%B8%A3%E8%AE%B0%E5%BD%95%E4%B8%80/>) | 核对引用出处与系列顺序 |
| C182 | [共鸣记录二](<https://www.kanes.top/2024/08/24/%E5%85%B1%E9%B8%A3%E8%AE%B0%E5%BD%95%E4%BA%8C/>) | 复核与上一页的阅读路径 |
| C183 | [《归校手札》](<https://www.kanes.top/2025/02/14/notes/%E3%80%8A%E5%BD%92%E6%A0%A1%E6%89%8B%E6%9C%AD%E3%80%8B/>) | 确认作品署名与发表范围 |
| C184 | [2024年总结](<https://www.kanes.top/2025/01/20/notes/2024%E5%B9%B4%E6%80%BB%E7%BB%93/>) | 保留回顾时间点，核对引用 |
| C185 | [关于技术护城河的一点看法](<https://www.kanes.top/2024/11/29/notes/%E5%85%B3%E4%BA%8E%E6%8A%80%E6%9C%AF%E6%8A%A4%E5%9F%8E%E6%B2%B3%E7%9A%84%E4%B8%80%E7%82%B9%E7%9C%8B%E6%B3%95/>) | 注明观点适用场景 |
| C186 | [我回来了](<https://www.kanes.top/2025/10/29/notes/%E6%88%91%E5%9B%9E%E6%9D%A5%E4%BA%86/>) | 确认原有发表意图，不按篇幅扩写 |

## B17 · 日记归档

最后按日期核对公开边界与归档顺序，不按字数删除日记，不公开个人细节。

| ID | 文章（原 URL） | 排序依据与专项核对 |
|---|---|---|
| C187 | [记录 2024 年第 233 天](<https://www.kanes.top/2024/08/20/notes/%E8%AE%B0%E5%BD%95-2024-%E5%B9%B4%E7%AC%AC-233-%E5%A4%A9/>) | 核对日期、相邻记录与公开范围 |
| C188 | [记录 2024 年第 234 天](<https://www.kanes.top/2024/08/21/notes/%E8%AE%B0%E5%BD%95-2024-%E5%B9%B4%E7%AC%AC-234-%E5%A4%A9/>) | 核对日期、相邻记录与公开范围 |
| C189 | [记录 2024 年第 237 天](<https://www.kanes.top/2024/08/24/notes/%E8%AE%B0%E5%BD%95-2024-%E5%B9%B4%E7%AC%AC-237-%E5%A4%A9/>) | 核对日期、相邻记录与公开范围 |
| C190 | [记录 2024 年第 251 天](<https://www.kanes.top/2024/09/07/notes/%E8%AE%B0%E5%BD%95-2024-%E5%B9%B4%E7%AC%AC-251-%E5%A4%A9/>) | 核对日期、相邻记录与公开范围 |
| C191 | [记录 2024 年第 262 天](<https://www.kanes.top/2024/09/18/notes/%E8%AE%B0%E5%BD%95-2024-%E5%B9%B4%E7%AC%AC-262-%E5%A4%A9/>) | 核对日期、相邻记录与公开范围 |
| C192 | [记录 2024 年第 263 天](<https://www.kanes.top/2024/09/18/notes/%E8%AE%B0%E5%BD%95-2024-%E5%B9%B4%E7%AC%AC-263-%E5%A4%A9/>) | 核对日期、相邻记录与公开范围 |
| C193 | [记录 2024 年第 288 天](<https://www.kanes.top/2024/10/14/notes/%E8%AE%B0%E5%BD%95-2024-%E5%B9%B4%E7%AC%AC-288-%E5%A4%A9/>) | 核对日期、相邻记录与公开范围 |
| C194 | [记录 2024 年第 290 天](<https://www.kanes.top/2024/10/16/notes/%E8%AE%B0%E5%BD%95-2024-%E5%B9%B4%E7%AC%AC-290-%E5%A4%A9/>) | 核对日期、相邻记录与公开范围 |
| C195 | [记录 2024 年第 325 天](<https://www.kanes.top/2024/11/20/notes/%E8%AE%B0%E5%BD%95-2024-%E5%B9%B4%E7%AC%AC-325-%E5%A4%A9/>) | 核对日期、相邻记录与公开范围 |
| C196 | [记录 2024 年第 351 天](<https://www.kanes.top/2024/12/16/notes/%E8%AE%B0%E5%BD%95-2024-%E5%B9%B4%E7%AC%AC-351-%E5%A4%A9/>) | 核对日期、相邻记录与公开范围 |
| C197 | [记录 2025 年第 149 天](<https://www.kanes.top/2025/05/29/notes/%E8%AE%B0%E5%BD%95-2025-%E5%B9%B4%E7%AC%AC-149-%E5%A4%A9/>) | 核对日期、相邻记录与公开范围 |

## 交接时如何复核范围

在仓库根目录执行以下 PowerShell。按创建时的提交比对，避免后续审计状态改变导致重排。新公开文章另行追加批次，从 C198 起分配，不用空缺号。若地址因隐私原因撤下，先保护隐私，不为通过历史检查恢复原链接。

```powershell
$baseline = git show a118bd4e:docs/seo/content-inventory.csv | ConvertFrom-Csv
$expected = @($baseline | Where-Object audit_status -eq '待人工盘点' | ForEach-Object permalink)
$doc = Get-Content docs/seo/2026-12-25-next-batches.md -Raw -Encoding utf8
$rows = [regex]::Matches($doc, '(?m)^\| C(\d+) \| .*?\(<([^>]+)>\) \|')
$ids = @($rows | ForEach-Object { [int]$_.Groups[1].Value })
$urls = @($rows | ForEach-Object { $_.Groups[2].Value })
if ($baseline.Count -ne 195 -or $expected.Count -ne 166 -or $rows.Count -ne 166) { throw '范围不符' }
if (Compare-Object (32..197) $ids) { throw '任务编号不符' }
if (Compare-Object $expected $urls -CaseSensitive) { throw '原地址不符' }
```
