# Moye的日常 - Hexo Blog

> 代码写到一半，海风来了

[![Hexo](https://img.shields.io/badge/Hexo-8.1.1-blue)](https://hexo.io/)
[![Theme](https://img.shields.io/badge/Theme-Redefine%20v2.8.5-brightgreen)](https://github.com/EvanNotFound/hexo-theme-redefine)
[![Node.js](https://img.shields.io/badge/Node.js-22+-green)](https://nodejs.org/)
[![Deploy](https://img.shields.io/badge/Deploy-GitHub%20Pages-orange)](https://www.kanes.top)

## 📖 简介

这是 moye12325 的个人技术博客，专注于 Python、全栈开发实战经验、编程技巧分享与深入的技术解析。

**博客地址**：[https://www.kanes.top](https://www.kanes.top)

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

### 构建网站

```bash
# 清理生成文件
npm run clean

# 生成静态文件
npm run build
```

### 部署

推送到 `main` 分支后，GitHub Actions 会自动构建并部署到 GitHub Pages。

```bash
git add .
git commit -m "your commit message"
git push origin main
```

### Vercel 构建与部署

```bash
npm run vercel-build
```

该脚本会先执行 `npm run clean` 再运行 Hexo 构建，生成的静态文件位于 `public/` 目录。仓库中的 `vercel.json` 会让 Vercel 使用此命令并将站点输出目录指向 `public/`，同时通过重写规则支持无后缀的整洁 URL。

> 当前部署不需要额外的环境变量；使用 Node.js 22 构建。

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
summary: 文章摘要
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

`hexo-theme-redefine` 由 npm 安装。`scripts/haru.js` 在构建时用 `themes/haru/layout/` 中的同名 EJS 覆盖指定局部模板，其他页面和插件继续使用 Redefine。全站样式在 `source/css/haru.css`，插画在 `source/images/haru/`。修改模板后重启本地服务器，升级 Redefine 时检查导航、搜索、分页和明暗模式。

## 📂 项目结构

### 快速概览

```
.
├── .github/
│   └── workflows/
│       └── deploy.yml        # GitHub Actions 部署配置
├── scripts/
│   └── migrate-drafts.js     # 文章迁移脚本
├── source/
│   ├── _posts/              # 博客文章
│   ├── _drafts/             # 草稿文件
│   ├── _data/               # 数据文件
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
4. **部署**: 推送到 GitHub，自动部署到 GitHub Pages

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

- **首页** `/` - 博客首页
- **博客** - 下拉菜单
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

查看部署状态: [Actions](../../actions)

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

## 🙏 致谢

- [Hexo](https://hexo.io/) - 快速、简洁且高效的博客框架
- [Redefine](https://github.com/EvanNotFound/hexo-theme-redefine) - 简洁优雅的 Hexo 主题
- [GitHub Pages](https://pages.github.com/) - 免费的静态网站托管服务

---

**最后更新**: 2026-12-14
**Hexo 版本**: 8.1.1
**主题版本**: Redefine v2.8.5
