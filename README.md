# Moye的日常 - Hexo Blog

> 代码写到一半，海风来了

[![Hexo](https://img.shields.io/badge/Hexo-8.1.1-blue)](https://hexo.io/)
[![Theme](https://img.shields.io/badge/Theme-Redefine%20v2.8.5-brightgreen)](https://github.com/EvanNotFound/hexo-theme-redefine)
[![Node.js](https://img.shields.io/badge/Node.js-22+-green)](https://nodejs.org/)
[![Deploy](https://img.shields.io/badge/Deploy-GitHub%20Pages-orange)](https://www.kanes.top)

## 项目进度与交接

更新代码后先看 **[当前任务与下一步](TODO.md)** · [Agent 工作约定](AGENTS.md) · [博客增长长期方案](docs/superpowers/plans/2026-12-22-blog-growth-and-monetization.md)。每完成一项，立即把验证结果和下一步写回任务总表，随对应改动一起提交。只有合入远程 `main` 的进度才能通过更新主线跨机器同步。

## 📖 简介

这是 Moye 的个人主页、技术博客与开源项目入口。这里有 AI 邮件助手、编程工具和本地选片软件，也有 Python 排错笔记和日记。[个人介绍、作品依据与界面预览](docs/seo/2026-12-26-moye-profile.md)。

**站点入口**：[光波主页](https://www.kanes.top/) · [樱花博客](https://www.kanes.top/blog/)

## 📚 内容分类

- **Java**: Java 基础、集合、并发、JVM 等
- **数据结构与算法**: 各种数据结构实现与算法解析
- **深度学习**: 李沐、李宏毅深度学习课程笔记
- **人工智能**: AI 相关技术研究与实践
- **软件测试**: 软件测试理论与实践
- **项目测试**: 实际项目测试经验分享
- **项目部署**: 项目部署相关技术
- **LeetCode**: LeetCode 刷题记录与解析
- **笔试记录**: 各公司笔试题目与解答
- **随笔**: 个人思考与生活记录

## 🚀 快速开始

### 环境要求

- Node.js 22+
- Git

### 安装依赖

```bash
npm ci
```

### 本地开发

```bash
# 启动本地服务器（默认端口 4000）
npm run server

# 或指定端口
npx hexo server -p 4001
```

### 光波主页

启动开发服务器后，访问 [光波主页](http://localhost:4000/)。点击「进入博客」或按 `Enter` 打开[樱花博客首页](http://localhost:4000/blog/)，点击「时间轴」查看归档。按 `/` 搜索文章，按 `Esc` 关闭弹窗或菜单。系统开启「减少动态效果」时，光波和署名会保持静止。

博客内点击「首页」或左上角站名可返回光波主页，点击「博客」回到文章列表。旧地址 `/intro/` 和 `/page/2/` 等分页会自动跳转，文章链接保持不变。

页面布局参考 [sanki 的个人主页](https://sankigan.github.io/)。独立模板在 `themes/haru/layout/intro.ejs`，光波由 `source/js/intro.js` 用 Canvas 绘制。标题字体 Moye Display 是 [得意黑 Smiley Sans v2.0.1](https://github.com/atelier-anchor/smiley-sans) 的重命名子集，采用 [SIL OFL 1.1](source/fonts/moye-display/OFL.txt) 许可。

### 查找文章和阅读

- 按 `/` 搜索，多个关键词用空格分隔。用 `↑`、`↓` 选择结果，按 `Enter` 打开，按 `Esc` 关闭。初次打开搜索时先读取 `search.json`，输入停顿后再加载 `search.xml` 检索正文。加密文章只展示标题和密码提示。
- [文章归档](http://localhost:4000/archives/) 可以按年份、月份浏览。标题旁的数字是所选时段的文章总数。窄屏下使用「上一页」和「下一页」翻页。
- 在文章目录里选择章节后，复制浏览器地址就能分享该章节。手机上向下滚动后，可从顶部导航再次打开目录。

### 构建网站

```bash
# 清理生成文件
npm run clean

# 测试搜索索引、订阅与文章筛选逻辑
npm test

# 生成静态文件，自动检查页面、归档、索引和站内链接
npm run build

# 对已生成的 public/ 单独运行检查
npm run check
```

### 部署

推送到 `main` 分支后，GitHub Actions 会自动构建并部署到 GitHub Pages。

```bash
# 示例：按实际任务逐个指定文件，勿混入其他工作区草稿或额外锁文件
git add -- TODO.md README.md
git diff --cached --check
git diff --cached --stat
git commit -m "docs: update project handoff"
git push origin main
```

### Vercel 构建与部署

**单线正式站（维护者于 2026-12-26 确认）**：博客主域名 `www.kanes.top` 通过阿里云 DNS 的默认 CNAME 直接指向 Vercel。更换目标时以 Vercel 项目 Domains 中给出的值为准。电信、联通、移动线路不再单独指向腾讯云 CDN。GitHub Pages 保留独立部署，主域名不经它回源。

```bash
npm run vercel-build
```

该脚本会先执行 `npm run clean` 再运行 Hexo 构建，生成的静态文件位于 `public/` 目录。仓库中的 `vercel.json` 会让 Vercel 使用此命令并将站点输出目录指向 `public/`，同时通过重写规则支持无后缀的整洁 URL。

> 当前部署不需要额外的环境变量；使用 Node.js 22 构建。

### 访问统计

博客页脚的访客数、访问量和文章阅读量由 Vercount 提供。光波主页不展示计数。Vercel 生产构建（`VERCEL_ENV=production`）还会在主页和博客中加载 Web Analytics，在 Vercel 项目后台查看流量。脚本自动跟踪页面切换，Swup 不再手动上报。普通本地构建、预览部署和 GitHub Pages 不加载该脚本。Pages 的脚本差异不能推断主站漏报。[公开抽查与读者路径](docs/seo/2026-12-26-portal-review.md)只验证入口；真实 PV 需普通浏览器与授权后台汇总对照。

### 搜索收录与旧链接

- `www.kanes.top` 是正式域名，`robots.txt` 声明了 `/sitemap.xml`。两个 Vercel 默认域名用 `X-Robots-Tag` 阻止重复收录，GitHub Pages 的规范链接也指向正式域名。
- 文章链接延续生产环境的 UTC 日期，页面显示北京时间。链接到文章时使用生成后的地址，避免跨日导致旧书签失效。
- 文章标题占用一级标题，渲染时会调整正文的标题层级，保留原有章节锚点。博客、标签、分类和归档的各页摘要从该页文章生成。
- 加密文章保留站内标题搜索，正文不进搜索索引，文章不进 RSS 和站点地图。加密文章与 404 页面均声明 `noindex,follow`。请勿在公开仓库中保存敏感信息。

## 📝 文章管理

### 创建新文章

```bash
# 创建博客文章
npx hexo new "文章标题"

# 创建随笔
npx hexo new "文章标题" --path notes/文章标题
```

### Front Matter 格式

```yaml
---
title: 文章标题
date: 2024-11-03 10:00:00
updated: 2024-11-03 12:00:00
categories:
  - 分类名
tags:
  - 标签1
  - 标签2
description: 文章摘要（可选）
---
```

## 🎨 主题配置

本博客使用 [Redefine](https://github.com/EvanNotFound/hexo-theme-redefine) 主题。

主要配置文件：
- `_config.yml` - Hexo 主配置
- `_config.redefine.yml` - Redefine 主题配置

### 蓝粉樱花主题

站名和副标题由 `_config.yml` 统一管理，导航在 `_config.redefine.yml` 的 `navbar.links` 中维护。随笔使用自动更新的分类页，`/notes/` 保留供旧链接访问。

首页文章列表默认只显示文字，摘要优先采用 `description`，缺省时自动截取文章内容。正文图片不会自动作为封面。想给某篇文章配图时，把图片放到 `source/images/`，在该篇的 Front Matter 里加一行 `cover: /images/example.webp` 即可。也兼容 `thumbnail` 和 `banner`，设置 `thumbnail: false` 可单独隐藏列表封面。

正文插图建议保存在 `source/images/文章目录/` 下，用 `![图片说明](/images/文章目录/示例.png)` 引用。构建时会核对 `/images/` 下的懒加载图片，并拦截仍从旧图床 `qiniu.kanes.top` 加载的图片。文章中介绍旧架构的示例文字不受影响。

`hexo-theme-redefine` 由 npm 安装。`scripts/haru.js` 在构建时用 `themes/haru/layout/` 中的同名 EJS 覆盖指定局部模板，其他页面和插件继续使用 Redefine。全站样式在 `source/css/haru.css`，插画在 `source/images/haru/`。修改模板后重启本地服务器，升级 Redefine 时检查导航、搜索、分页和明暗模式。

#### 日常写作

- **精选文章**在首页展示三篇。给想推荐的文章加上 `featured: true`，有空位时会用预设文章和近期文章补齐。
- **日记**自动收录标题以「记录 2026 年第 1 天」这类日期开头的文章。用其他标题时，加上 `journal: true` 也能进入 `/journal/`。
- **专题**按编号、课时或关键词整理算法、LeetCode、李沐的深度学习课程和量子计算笔记。在 `tools/haru/content.js` 维护识别与排序规则。项目介绍统一在 `source/_data/projects.yml` 更新。
- **代码块**可以在语言后写文件名，例如开头写 ```` ```python example.py ````。超过 36 行的代码默认折叠，读者可以展开、换行、全屏查看或复制。
- **分享预览**在构建时生成。没有自定义图片的公开普通文章会使用带标题的海岸插画，首页列表仍以文字为主。

#### 阅读、搜索与订阅

按 `/` 打开搜索，空格可分隔多个关键词。首页插画默认随本地时间和明暗模式变化，也能手动选择。风景、字号、正文宽度和阅读进度保存在当前浏览器，读完文章会清除该篇进度。

在 `_config.yml` 的 `tag_guides` 中可为标签页添加学习路线。每一步写 `[相对于 source/_posts 的文件名, 阅读提示]`，按填写顺序显示；文章必须公开、未加密且带有对应标签。配置的导读会从专题页链接，并单独加入站点地图，其余标签页不自动加入。

普通文章和 AI 日报分别通过 `/rss.xml` 和 `/daily.xml` 订阅，各保留最近 30 篇。AI 日报使用 `categories: [AI日报]` 和 `hidden: true`，只在专栏和独立订阅中发布，不进入首页和站内搜索。

加密文章的搜索结果只提供标题、链接和访问提示，不进入订阅、精选、专题或推荐。静态站点的前端密码保护无法限制源码访问，请勿在公开仓库里存放敏感信息。

#### 本地检查

`npm test` 运行内容规则测试。`npm run build` 生成站点后会自动执行 `npm run check`，检查文章元数据、搜索索引、订阅和页面中的站内链接与资源引用。单独运行 `npm run check` 可复查已有的 `public/`。检查范围不包括外站可用性和页内锚点。

## 📂 项目结构

### 快速概览

```
.
├── .github/
│   └── workflows/
│       └── deploy.yml        # GitHub Actions 部署配置
├── scripts/
│   ├── haru.js              # 主题扩展和页面生成器
│   └── migrate-drafts.js     # 文章迁移脚本
├── tools/haru/              # 内容规则、分享图和构建检查
├── source/
│   ├── _posts/              # 博客文章
│   ├── _drafts/             # 草稿文件
│   ├── _data/               # 数据文件
│   ├── series/              # 专题索引
│   ├── journal/             # 日记时间线
│   ├── notes/               # 原随笔页面
│   ├── about/               # 关于页面
│   ├── projects/            # 项目页面
│   ├── links/               # 友链页面
│   ├── categories/          # 分类页面
│   ├── tags/                # 标签页面
│   ├── archives/            # 归档页面
│   └── images/              # 图片资源
├── public/                  # 生成的静态网站 (自动生成)
├── scaffolds/               # 文章模板
├── themes/                  # 本地模板覆盖目录
├── _config.yml             # Hexo 主配置
├── _config.redefine.yml    # Redefine 主题配置
├── categorize_posts.py     # 文章分类脚本
└── package.json            # 依赖和脚本
```

### 📁 详细目录说明

#### 核心内容目录

| 目录 | 说明 | 重要性 |
|------|------|--------|
| **`source/_posts/`** | 📝 所有博客文章的 Markdown 源文件 | ⭐⭐⭐ 最重要 |
| **`source/notes/`** | 📓 原随笔页面，保留旧链接 | ⭐⭐⭐ |
| **`source/_drafts/`** | 📄 草稿文件夹，未发布的文章 | ⭐⭐ |
| **`source/images/`** | 🖼️ 博客图片资源 | ⭐⭐ |

#### 页面目录

| 目录 | 说明 |
|------|------|
| **`source/about/`** | 👤 关于页面 |
| **`source/contact/`** | 📬 公开联系与合作方式 |
| **`source/archives/`** | 📚 归档页面 |
| **`source/categories/`** | 🏷️ 分类页面 |
| **`source/tags/`** | 🔖 标签页面 |
| **`source/links/`** | 🔗 友情链接页面 |
| **`source/projects/`** | 💼 项目展示页面 |

#### 配置文件

| 文件 | 说明 |
|------|------|
| **`_config.yml`** | 🔧 Hexo 主配置文件（站点配置） |
| **`_config.redefine.yml`** | 🎨 Redefine 主题配置文件 |
| **`package.json`** | 📦 Node.js 项目配置和依赖列表 |
| **`vercel.json`** | ☁️ Vercel 部署配置 |

#### 生成与构建

| 目录/文件 | 说明 | 注意事项 |
|-----------|------|----------|
| **`public/`** | 🌐 Hexo 生成的静态网站文件 | ⚠️ 自动生成，不要手动编辑 |
| **`scaffolds/`** | 📋 新建文章时使用的模板 | 包含 post.md, page.md, draft.md |
| **`node_modules/`** | 📚 Node.js 依赖包 | 由 npm 自动管理 |
| **`db.json`** | 🗄️ Hexo 数据库缓存 | 自动生成 |

#### 脚本与工具

| 文件 | 说明 |
|------|------|
| **`categorize_posts.py`** | 🐍 自动分类文章的 Python 脚本 |
| **`categorize_posts_v2.py`** | 🐍 分类脚本的改进版本 |
| **`scripts/migrate-drafts.js`** | 📦 迁移草稿的 Node.js 脚本 |

### 🔄 工作流程

1. **编写内容**: 在 `source/_posts/` 中创建 Markdown 文章
2. **本地预览**: 运行 `npm run server` 在本地查看效果
3. **生成静态文件**: 运行 `npm run build` 生成到 `public/`
4. **部署**: 推送到 `main` 分支，自动部署到 GitHub Pages

## 🔧 可用脚本

```bash
# 清理生成文件
npm run clean

# 生成静态文件
npm run build

# 启动本地服务器
npm run server

# 部署到 GitHub Pages
npm run deploy

# 迁移草稿文章（已执行）
npm run migrate
```

## 🌐 导航结构

- **首页** `/` - 光波主页
- **博客** `/blog/` - 樱花海岸与文章列表，分页位于 `/blog/page/2/` 等地址
- **探索** - 下拉菜单
  - 专题 `/series/`
  - 日记 `/journal/`
  - 分类 `/categories/`
  - 标签 `/tags/`
  - 归档 `/archives/`
- **随笔** `/categories/随笔/` - 个人随笔
- **AI日报** `/categories/AI日报/` - 独立资讯专栏
- **项目** `/projects/` - 项目展示
- **关于** `/about/` - 关于作者
- **友链** `/links/` - 友情链接

## 🔄 自动部署

本项目已配置 GitHub Actions 自动部署：

1. 推送到 `main` 分支
2. 自动触发 GitHub Actions
3. 构建 Hexo 静态网站
4. 部署到 `gh-pages` 分支
5. GitHub Pages 自动发布

查看部署状态: [Actions](https://github.com/moye12325/moye12325.github.io/actions)

## 📜 许可证

本博客内容采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 许可协议。

## 🤝 友链交换

欢迎交换友链！请在 [友链页面](https://www.kanes.top/links/) 留言。

### 本站信息

```
站点名称：Moye的日常
站点链接：https://www.kanes.top
站点描述：代码写到一半，海风来了
```

## 📧 联系方式

- GitHub: [@moye12325](https://github.com/moye12325)
- 博客: [www.kanes.top](https://www.kanes.top)
- 文章反馈、项目交流与合作沟通: [联系页面](/contact/)（通过博客仓库的 GitHub Discussions 公开联系；目前没有公布商务邮箱或可核验的流量报价）

## 🙏 致谢

- [Hexo](https://hexo.io/) - 快速、简洁且高效的博客框架
- [Redefine](https://github.com/EvanNotFound/hexo-theme-redefine) - 简洁优雅的 Hexo 主题
- [GitHub Pages](https://pages.github.com/) - 免费的静态网站托管服务

---

**最后更新**: 2026-12-15
**Hexo 版本**: 8.1.1
**主题版本**: Redefine v2.8.5
