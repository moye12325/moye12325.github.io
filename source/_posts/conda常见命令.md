---
description: "Conda 环境常用命令：先定位解释器，再按用途选择 YAML 或显式清单，用新环境验证恢复，最后预演删除操作。"
title: conda常见命令
date: 2024-07-22 17:47:41
updated: 2026-12-25 11:29:22
categories: [Python开发]
tags: ['Python']
---

装过 NumPy，运行脚本却报 `ModuleNotFoundError`？先确认**哪个 Python 在运行**。下文用 `demo-qa` 表示一个新的实验环境。已有同名环境时请换名，不要覆盖；导出文件也请放在新的空目录里。

## 1. 找环境，核对解释器

```shell
conda --version
conda info --envs
python -c "import sys; print(sys.executable)"
```

如果找不到 `conda`，先到安装时提供的终端核对，别急着改全局 PATH。若只找不到 `python`，可以跳过第三行，创建环境后使用 `conda run`。已存在的环境看列表里的完整路径；按路径创建的环境可将下文的 `--name demo-qa` 换成 `--prefix` 加带引号的实际路径，二者不要同时指定。

```shell
conda create --name demo-qa python=3.12 numpy
conda list --name demo-qa numpy
conda run --name demo-qa python -c "import sys, numpy; print(sys.executable, numpy.__version__)"
```

第一行会安装软件，先检查求解结果和目标路径再确认。已有环境只需补包时，改用 `conda install --name demo-qa numpy`，检查是否会连带更换其他依赖。`list` 查看包记录，最后一行才真正测试导入。

在已初始化的交互终端，可以 `conda activate demo-qa`，用完 `conda deactivate`。脚本里用 [conda run](https://docs.conda.io/projects/conda/en/stable/commands/run.html) 明确指定目标，更容易和 IDE 的解释器路径对照。路径相同却导入失败，再查[模块搜索路径和同名文件](/2025/11/24/Python模块导入报错-.pth到生产环境/)。

## 2. 导出前先问：给另一台机器，还是复现这台机器？

先运行 `conda export --help`。若能看到 `--format` 和对应格式，再按下面的用途二选一。不要直接把两个分支都粘贴执行。

### 跨平台共享：只列主动请求的依赖

```shell
conda export --name demo-qa --from-history --format=environment-yaml --file environment.yml
```

若没有 `conda export` 子命令，先看 `conda env export --help`。旧接口支持以下选项时，可用这条替代上面一条：

```shell
conda env export --name demo-qa --from-history --file environment.yml
```

`--from-history` 取自 Conda 的安装请求历史，不是当前包的完整快照。检查文件里的通道、版本约束和本机 `prefix:`，移除不应分享的本机路径，另行核对 pip 安装的依赖。目标系统会重新求解，显式请求的平台专有包仍可能失败。用没被占用的新名字验证：

```shell
conda env create --name demo-check --file environment.yml
conda run --name demo-check python -c "import numpy; print(numpy.__version__)"
```

### 同平台复现：保留具体的 Conda 包构建

```shell
conda export --name demo-qa --format=explicit --file explicit.txt
conda create --name demo-replay --file explicit.txt
conda run --name demo-replay python -c "import numpy; print(numpy.__version__)"
```

这条分支需支持 `explicit` 格式。不要加 `--from-history`。先确认系统和架构一致、包来源可信且仍可访问。显式清单可能带有私有仓库地址，不要直接公开。它不会备份项目文件、数据或系统驱动。

上面使用 `--file`，避免不同终端重定向时的编码差异，相关背景见 [PowerShell 使用笔记](/2025/12/01/PowerShell/)。格式和选项对照：[export](https://docs.conda.io/projects/conda/en/stable/commands/export.html)、[env export](https://docs.conda.io/projects/conda/en/stable/commands/env/export.html)、[env create](https://docs.conda.io/projects/conda/en/stable/commands/env/create.html) 和 [create](https://docs.conda.io/projects/conda/en/stable/commands/create.html)。

## 3. 删除前，先确认能恢复

先在新环境跑项目自己的测试，不要只凭一次 NumPy 导入就删掉旧环境。备份环境目录内需要保留的文件，关闭使用它的 IDE、内核和进程。如果目标仍处于激活状态，先退出，再执行：

```shell
conda info --envs
conda env remove --name demo-qa --dry-run
```

核对预演输出中的路径与预期完全相同，且不是 `base` 或共享环境。若本机不支持预演，停下来查本机帮助，不要跳过核对。确实要删除整个实验环境时，才手动运行 `conda env remove --name demo-qa`，然后重新列出环境确认。只想不再自动进入某个环境，不需要删除它。详见 [env remove](https://docs.conda.io/projects/conda/en/stable/commands/env/remove.html)。

本文按 Conda 官方命令文档核对，未在本机安装、重建或删除环境。实际可用选项以所用版本的 `--help` 为准。
