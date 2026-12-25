---
description: "在 VS Code 用 redjue.git-commit-plugin 填写提交信息：找到插件入口、选择模板、检查暂存区，弄清 Complete 为什么不会创建 Git 提交。"
title: Git Commit Plugin for VSCode 使用教程
date: 2025-12-12 10:43:00
updated: 2026-12-25 10:54:49
categories: [工具配置]
tags: ['VSCode', 'Git', '插件', '开发工具']
---

点完 **Complete**，为什么 `git log` 里没有新记录？这个插件只帮你写提交消息。它把文字填进 VS Code 的源代码管理输入框，**不会替你暂存文件或创建提交**。下面用一次搜索分页修复走完整个流程。

## 先确认是哪个插件

在扩展视图（Windows 上按 `Ctrl+Shift+X`）搜索 `@id:redjue.git-commit-plugin`，对照 [Marketplace 发布页](https://marketplace.visualstudio.com/items?itemName=redjue.git-commit-plugin) 确认发布者是 `redjue`，别只看名称或图标。

2026-12-25 核对时，市场列出的版本是 1.5.0，更新时间为 2024-09-04。[上游仓库](https://github.com/RedJue/git-commit-plugin) 当时未归档，默认分支最后一次提交也在那一天。没有近期发版记录，不能据此保证它兼容你的 VS Code。下文对照该版本的[扩展清单](https://github.com/RedJue/git-commit-plugin/blob/6c2fd134bf7f9763e4c9dfce9cc5f0f38b266fea/package.json)和[命令实现](https://github.com/RedJue/git-commit-plugin/blob/6c2fd134bf7f9763e4c9dfce9cc5f0f38b266fea/src/extension.ts)整理，三张图是原文保留的旧界面，不是本次安装实测。

安装前先读 [VS Code 扩展运行权限说明](https://code.visualstudio.com/docs/configure/extensions/extension-runtime-security)。扩展可以用 VS Code 进程的权限访问文件、运行程序和联网，并非只能编辑这一行文字。这个插件会访问内置 Git 扩展，选择 **Copy** 还会写入剪贴板。如果不能确认发布者可信，直接用文末的 Git 命令即可。

## 从选择类型到填好消息

1. 在 VS Code 中打开 Git 仓库。若输入框已有草稿，先另存一份，避免被覆盖。多仓库窗口优先点击目标仓库标题栏的插件图标；也可以用命令面板搜索 `show git commit template`（命令 ID：`extension.showGitCommit`）。
2. 选提交类型。这次是修复已有功能，选 `fix`。如果是增加新功能，用 `feat`；只改文档可以用 `docs`，具体以项目约定为准。

![类型选择菜单中的 feat、fix 和 docs](/images/qiniu/20251212104410224.png)

3. 逐项填写信息。只想写一行时，可以不填正文和尾注。

| 字段 | 这次怎么填 | 含义 |
| --- | --- | --- |
| Scope | `search` | 可选，指出受影响的模块 |
| Subject | 切换筛选条件时重置页码 | 只写改动，不要重复输入 `fix(search):` |
| Body | 保留旧页码会让结果较少的新列表显示为空。 | 可选，解释原因；插件会把 `<br>` 转成换行 |
| Footer | 留空 | 有需要再按项目约定关联议题 |

![字段菜单、Subject 的 20 字符提示及 Complete 和 Copy 选项](/images/qiniu/20251212104345884.png)

如果 Subject 被拒绝，检查 `GitCommitPlugin.MaxSubjectCharacters`。1.5.0 默认上限是 **20**，按 JavaScript 字符串长度计算，不是整个提交标题的长度，也不是 Git 的限制。

4. 检查模板。选 **Complete** 使用默认模板回填；想换格式就选 **Select template for commit**，选好模板也会回填。只想取走文本则用 **Copy**。

![内置 Angular 和 git-cz 模板中图标与类型的位置](/images/qiniu/20251212104424529.png)

启用图标时，内置 Angular 模板把图标放在 `fix` 前，git-cz 则放在冒号后。[约定式提交 1.0.0](https://www.conventionalcommits.org/zh-hans/v1.0.0/) 要求以类型开头。如果仓库按这个格式校验，可以在设置中关闭 `GitCommitPlugin.ShowEmoji`，或直接在输入框里删掉前缀图标和多余空格。最终检查的是**文本**，不是模板名：

```text
fix(search): 切换筛选条件时重置页码

保留旧页码会让结果较少的新列表显示为空。
```

## 确认文件，再真正提交

回到源代码管理视图，确认消息落在正确的仓库里。只暂存本次修复涉及的文件，在同一仓库的终端检查：

```bash
git status --short
git diff --cached
```

如果暂存区为空，先选择要提交的改动；如果混入其他文件，先[取消暂存](/2025/12/04/Git常用命令/)。确认差异后，在 VS Code 点击**提交**。不想装插件的话，也可以**改用**下面这条命令，两种方式选一种，不要重复提交。

```bash
git commit -m "fix(search): 切换筛选条件时重置页码" -m "保留旧页码会让结果较少的新列表显示为空。"
```

[Git 的多个 `-m` 参数](https://git-scm.com/docs/git-commit)会组成不同段落。在 Git 2.55.0.windows.3 的临时仓库中，用 `git log -1 --format=%B` 读出的标题和正文之间正好有一个空行。如果本地已有新提交，只是远端还看不到，那是另一个步骤，见[开发环境与 Git 排错指南](/guides/dev-environment/)。
