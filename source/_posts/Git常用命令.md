---
description: "Git 命令速查：从分支、拉取与提交到撤销和变基。区分取消暂存、丢弃修改与回退提交，附冲突中止、备份和 reflog 恢复示例。"
title: Git常用命令速查手册
date: 2025-12-04 20:20:00
updated: 2026-12-25 10:45:00
categories: [开发工具]
tags: ['Git', '版本控制', '开发工具', '命令行']
---

先运行 `git status -sb`，确认当前分支，再用 `git diff` 和 `git diff --staged` 分别查看未暂存和已暂存的修改。**取消暂存不会丢掉工作区内容，丢弃修改则可能无法恢复。** 不确定该选哪种操作时，先看[撤销操作](#撤销操作)。

本文用 `feature/0.26` 和 `develop` 举例。各节是按场景选用的命令，不是从上往下执行的脚本。用 `git --version` 核对版本；`switch`、`restore` 从 Git 2.23 起提供。撤销和冲突示例在 Git for Windows 2.55.0.windows.3 的临时仓库验证，未测试团队远端的保护规则。

## 📋 目录

- [分支管理](#%E5%88%86%E6%94%AF%E7%AE%A1%E7%90%86)
- [拉取与推送](#%E6%8B%89%E5%8F%96%E4%B8%8E%E6%8E%A8%E9%80%81)
- [合并与变基](#%E5%90%88%E5%B9%B6%E4%B8%8E%E5%8F%98%E5%9F%BA)
- [提交管理](#%E6%8F%90%E4%BA%A4%E7%AE%A1%E7%90%86)
- [状态查看](#%E7%8A%B6%E6%80%81%E6%9F%A5%E7%9C%8B)
- [撤销操作](#%E6%92%A4%E9%94%80%E6%93%8D%E4%BD%9C)
- [标签管理](#%E6%A0%87%E7%AD%BE%E7%AE%A1%E7%90%86)
- [远程仓库](#%E8%BF%9C%E7%A8%8B%E4%BB%93%E5%BA%93)

---

## 分支管理

### 查看分支

```bash
# 查看本地分支
git branch

# 查看所有分支（包括远程）
git branch -a

# 查看本地保存的远程跟踪分支
git branch -r
```

### 创建分支

同名本地分支尚不存在时，下面四种方式选一种。最后一种还需要本地已有 `origin/feature/0.26`。

```bash
# 从当前分支创建新分支
git branch feature/0.26

# 创建并切换到新分支
git checkout -b feature/0.26

# 从 develop 分支创建新分支
git checkout -b feature/0.26 develop

# 从远程分支创建本地分支
git switch --track origin/feature/0.26
```

### 切换分支

```bash
# 切换到 develop 分支
git checkout develop

# 切换到 feature/0.26 分支
git checkout feature/0.26

# 新版本 Git 使用 switch（推荐）
git switch develop
git switch feature/0.26
```

### 删除分支

先切到 `develop`，确认目标分支没有被其他 worktree 使用。用 `git branch --merged develop` 核对已合入的分支，再用 `git branch -d feature/0.26` 删除本地分支。如果 Git 拒绝删除，检查上游和未合并的提交，不要直接改为强制删除。删除远端分支会影响其他人，应另行确认。

## 拉取与推送

### 拉取代码

```bash
# 按已配置的范围抓取，不合并到当前分支
git fetch origin
git branch -r
```

若目标分支没出现，先按 [Git Remote Fetch 配置详解](/2025/12/04/Git问题解析/) 排查。`pull` 会将指定来源整合进**当前分支**，不会帮你切换分支。要快进本地 `develop`，在工作区干净时依次执行下列命令；切换失败就停下：

```bash
git switch develop
git pull --ff-only origin develop
```

如果分支已分叉，先比较两端提交，再决定合并或变基。

### 推送代码

确认 `origin` 是预期仓库，检查待推送提交和团队权限。首次发布功能分支可用 `git push -u origin feature/0.26`，以后用 `git push origin feature/0.26`。如果推送被拒绝，先抓取并比较远端历史，不要用强推绕过拒绝。

## 合并与变基

### 合并分支

先提交或另行备份未完成的工作。以下命令把功能分支合入本地 `develop`；若团队要求合并请求，请走评审流程，不要直接推送目标分支。

```bash
git switch develop
git merge feature/0.26
```

希望即使可以快进也创建合并提交时，把第二行替换为 `git merge --no-ff feature/0.26`。

### 变基操作

只在**尚未共享的功能分支**上改写历史。确认本地 `develop` 是目标版本，工作区干净，下面的备份分支名未被占用。每步成功再继续：

```bash
git switch feature/0.26
git branch backup/before-rebase
git -c rebase.updateRefs=false rebase develop
```

最后一条仅为本次操作关闭关联分支自动更新，避免备份分支也跟着移动。变基完成后用 `git log --graph --oneline --all` 核对新旧历史。已经共享的分支优先采用合并，或另建分支评审。

### 解决冲突

运行 `git status`，按当前操作选择一行。继续前编辑冲突文件、检查内容，再逐个暂存，例如 `git add -- src/index.js`。

| 进行中的操作 | 已解决，继续 | 放弃这次操作 |
|---|---|---|
| 合并 | `git merge --continue` | `git merge --abort` |
| 变基 | `git rebase --continue` | `git rebase --abort` |

继续和中止二选一。变基可能在下一条提交再次暂停。操作已经完成时，`--abort` 不再适用；检查备份分支或下文的 reflog。

## 提交管理

### 提交代码

```bash
# 添加特定文件
git add -- src/index.js
git diff --staged

# 提交更改
git commit -m "feat: 完成 feature/0.26 功能开发"

# 另一种方式：暂存已跟踪文件的修改与删除并提交，不含未跟踪文件
git commit -am "fix: 修复 develop 分支的 bug"

# 仅修改未共享的最后一次提交，会改写提交 ID
git commit --amend
```

### 查看提交历史

```bash
# 查看提交日志
git log

# 简洁查看日志
git log --oneline

# 查看图形化分支历史
git log --graph --oneline --all

# 只列出 feature/0.26 有而 develop 没有的提交
git log develop..feature/0.26

# 查看某个文件的提交历史
git log -- src/index.js
```

### Cherry-pick

确认当前分支、工作区和源提交。要把某个普通提交应用到当前分支，用 `git show abc123` 核对后运行 `git cherry-pick abc123`（换成实际提交 ID）。若出现冲突，解决并暂存后用 `git cherry-pick --continue`，或用 `git cherry-pick --abort` 放弃。

## 状态查看

### 查看状态

```bash
# 查看工作区状态
git status

# 简洁模式
git status -s

# 查看差异
git diff

# 查看已暂存的差异
git diff --staged

# 查看两个分支的差异
git diff develop feature/0.26
```

### 查看远程信息

```bash
# 查看远程仓库信息
git remote -v

# 查看远程分支详情
git remote show origin

# 查看 feature/0.26 的追踪关系
git branch -vv
```

---

## 撤销操作

### 撤销暂存区

有初始提交的仓库中，想把文件移出这次提交、保留磁盘上的编辑时：

```bash
git diff --staged -- src/index.js
git restore --staged -- src/index.js
git status -sb
```

默认从 `HEAD` 恢复暂存区，不改工作区。若同一文件同时有已暂存和未暂存的编辑，原先分开暂存的边界会丢失。

### 撤销工作区更改

`git restore -- src/index.js` 默认以**暂存区**为来源，覆盖这个已跟踪文件的工作区内容。先用 `git diff -- src/index.js` 查看会丢掉什么，另存需要的部分。不要紧接上一节照抄执行，否则刚移出暂存区的改动也可能被丢弃。

### 撤销提交

- **已共享的普通提交**：工作区干净时，用 `git show HEAD` 核对目标。若要撤销最近一次普通提交，用 `git revert HEAD` 新建反向提交，不改写原历史。冲突时解决并暂存后用 `git revert --continue`，或用 `git revert --abort`。合并提交要先辨明主线父提交，不套用这个示例。
- **未共享的普通提交**：当前提交有父提交，且没有其他未提交修改时，可先运行 `git branch backup/before-reset`。确认备份创建成功，再执行 `git reset --soft HEAD~1`。分支退回一条，暂存区和工作区不变，用 `git diff --staged` 检查待重新提交的内容。
- `reset --hard` 会覆盖已跟踪文件，还可能删除挡路的未跟踪文件。它不是取消暂存的快捷方式。

### 找回误移的提交

先用 `git reflog` 查本地分支移动前的提交 ID，用 `git show abc123` 核对（替换为实际 ID）。确认后运行 `git branch rescue/old-tip abc123` 给旧提交一个新分支名，再比较差异。这样不用再次移动当前分支。reflog 会过期，且不能保证找回从未提交的文件内容。

## 标签管理

### 创建标签

先核对当前提交和版本号。轻量标签用 `git tag v0.26`，附注标签用 `git tag -a v0.26 -m "Release version 0.26"`，同名标签二选一。

### 查看和推送标签

```bash
git tag
git show v0.26
```

确认可以发布且不会意外触发发布流水线后，用 `git push origin refs/tags/v0.26` 仅推送这个标签。

## 远程仓库

### 同步远程分支

`git fetch origin` 更新指定远端配置范围内的引用，`git fetch --all` 抓取未配置跳过的远端。`git branch -r` 查看本地跟踪引用。连接超时先看[开发环境与 Git 排错指南](/guides/dev-environment/)，不要把连接问题当作分支丢失。

### 跟踪远程分支

已有同名本地分支和对应跟踪引用时，可明确指定两端：

```bash
git branch --set-upstream-to=origin/feature/0.26 feature/0.26
git branch -vv
```

## 💡 常用工作流示例

| 目标 | 操作顺序 |
|---|---|
| 开始新功能 | 快进本地 `develop` → `git switch -c feature/0.26` → 按文件暂存、检查、提交 → 首次推送。 |
| 同步团队更新 | 先更新本地 `develop`，再切回功能分支。在共享分支上用 `git merge develop`；私有分支可按上文变基。 |
| 合入功能 | 检查目标分支、差异和测试结果，按团队约定创建合并请求或在本地合并。 |
| 紧急修复 | 从实际发布版本创建修复分支，验证后按流程合入需要修复的分支。不要默认 `develop` 等于生产版本。 |

## ⚠️ 注意事项

备份分支只保存已提交的历史，不保存未提交文件。向他人求助时，不要直接粘贴带有凭据或私有地址的 `git remote -v` 输出。

Git 官方参考：[switch](https://git-scm.com/docs/git-switch)、[pull](https://git-scm.com/docs/git-pull)、[restore](https://git-scm.com/docs/git-restore)、[reset](https://git-scm.com/docs/git-reset)、[revert](https://git-scm.com/docs/git-revert)、[reflog](https://git-scm.com/docs/git-reflog)、[merge](https://git-scm.com/docs/git-merge)、[rebase](https://git-scm.com/docs/git-rebase)。

## 📚 Git 提交信息规范

```
feat: 新功能
fix: 修复 bug
docs: 文档更新
style: 代码格式调整
refactor: 重构代码
test: 测试相关
chore: 构建或辅助工具的变动
```

**示例**：

```bash
git commit -m "feat: 添加用户登录功能"
git commit -m "fix: 修复 feature/0.26 的空指针异常"
git commit -m "docs: 更新 develop 分支的 README"
```

