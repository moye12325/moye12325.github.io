---
description: "Python 报 ModuleNotFoundError，先定位解释器和包来源，再用两个虚拟环境对比 .pth、可编辑安装和普通安装，排查本机正常而容器导入失败的问题。"
title: Python模块导入报错-.pth到生产环境
date: 2025-11-25 00:00:00
updated: 2026-12-25 11:06:19
categories: [Python开发]
tags: ['Docker', 'Python', '测试', '部署']
---

同一份代码，IDE 里能导入，换到命令行或容器里就报 `ModuleNotFoundError`。我先看两件事：**运行程序的是哪个 Python？它实际上从哪里加载了包？** 在项目目录里能跑，不代表包装对了。

## 先找出缺的是谁

假设报错是 `No module named 'moye_demo'`。在报错的环境和工作目录中运行下面几条命令。IDE 里则用相同的运行配置打印 `sys.executable` 和 `sys.path`，不要拿另一个终端的结果代替。

```bash
python -c "import sys; print(sys.executable); print(*sys.path, sep='\n')"
python -m pip --version
python -m pip show moye-demo
python -c "from importlib.util import find_spec; print(find_spec('moye_demo'))"
```

- `python -m pip` 使用当前解释器的 pip。如果解释器不对，先切换虚拟环境，再安装。用 Conda 的话，先[检查环境列表和激活状态](/2024/07/22/conda常见命令/)。
- `pip show` 查的是发行包名，`find_spec` 查的是导入名。例子里分别是 `moye-demo` 和 `moye_demo`，其他项目不一定只差一个连字符。
- `find_spec` 返回 `None` 表示当前找不到这个顶层包；如果指向意外的同名文件，先查路径遮蔽。如果回溯最后缺的是包内部导入的另一个依赖，要查那个依赖，别一直重装外层包。

## 为什么加了 .pth 就能跑

正常启动时，Python 的 [site 模块](https://docs.python.org/3.12/library/site.html)会处理特定站点目录中的 `.pth` 文件。普通路径行指向现有位置时，才会将其加入搜索路径；相对路径以所在站点目录为基准，不是以你运行命令的目录为基准。`python -S` 会跳过自动加载 `site`，并非每个进程都会读到这份配置。

如果包在 `project/src/moye_demo/` 下，要让解释器找到 `moye_demo`，搜索路径里应该有 `project/src`，不是 `project/src/moye_demo`。把本机的绝对路径写进 `.pth` 后，另一台机器上若没有这个目录，这行就不会生效。

还有一个容易忽略的区别：`.pth` 可以包含启动时执行的 `import` 行，不要复制来源不明的文件。反过来，**看到 `.pth` 也不要一律删除**。[setuptools 的可编辑安装](https://setuptools.pypa.io/en/latest/userguide/development_mode.html)本身就可能生成它。

## 用两个环境验证安装方式

下面是一个不依赖第三方运行库的最小项目，采用 PyPA 的 [src 目录布局](https://packaging.python.org/en/latest/discussions/src-layout-vs-flat-layout/)。在空目录里创建这两个文件：

```text
project/
├── pyproject.toml
└── src/
    └── moye_demo/
        └── __init__.py
```

`src/moye_demo/__init__.py` 只写一行 `VALUE = 1`。参照 [PyPA 打包教程](https://packaging.python.org/en/latest/tutorials/packaging-projects/)写 `pyproject.toml`：

```toml
[build-system]
requires = ["setuptools>=77"]
build-backend = "setuptools.build_meta"

[project]
name = "moye-demo"
version = "0.1.0"

[tool.setuptools.packages.find]
where = ["src"]
```

进入 `project`，在两个全新的虚拟环境中分别安装。这里用 Windows PowerShell，不依赖当前激活状态；Linux 或 macOS 把两个 `Scripts/python.exe` 换成 `bin/python`，创建环境时使用对应的 Python 3 解释器。构建需要能从可信源取得 `setuptools`。

```powershell
python -m venv ../dev
python -m venv ../prod
../dev/Scripts/python.exe -m pip install -e .
../prod/Scripts/python.exe -m pip install .
```

两次安装完成后，把源码改成 `VALUE = 22`，再到 `project` 的上一级目录运行：

```powershell
./dev/Scripts/python.exe -I -c "import moye_demo as m; print(m.__file__, m.VALUE)"
./prod/Scripts/python.exe -I -c "import moye_demo as m; print(m.__file__, m.VALUE)"
```

`-I` 用来排除当前目录和用户环境等干扰。2026-12-25 用 Windows、CPython 3.12.10、pip 25.0.1、setuptools 84.2.1 得到的结果如下：

| 检查项 | 可编辑安装 `-e .` | 普通安装 `.` |
| --- | --- | --- |
| 加载位置 | 项目的 `src/moye_demo` | 环境的 `Lib/site-packages/moye_demo` |
| 修改源码后，新进程读到的值 | 22 | 1 |
| 临时移走项目目录后 | 找不到包 | 仍能导入，值为 1 |

这次只有开发环境生成了 `__editable__` 开头的 `.pth`。不同构建后端的实现可能不同；可编辑安装也不保证所有修改立刻生效，改了入口点、版本等元数据需要重新安装，编译扩展可能要重新构建。具体见 [pip 的本地项目安装说明](https://pip.pypa.io/en/stable/topics/local-project-installs/)。

## 部署时，别让工作目录替安装兜底

只执行 `pip install -r requirements.txt` 不一定会装上项目本身，取决于清单里有没有它。对上面的示例，下面是一份最小 Dockerfile，构建上下文是 `project` 目录。它刻意切到另一个目录再检查导入：

```dockerfile
FROM python:3.12-slim
WORKDIR /build
COPY pyproject.toml ./
COPY src/ ./src/
RUN python -m pip install .
WORKDIR /app
RUN python -I -c "import moye_demo; print(moye_demo.__file__)"
```

按 [Dockerfile 的 COPY 和 WORKDIR 规则](https://docs.docker.com/reference/dockerfile/)，目标是镜像内的路径，不会沿用开发机上的虚拟环境。如果实际项目声明了 README、包数据等构建输入，也要复制进去。多阶段构建还要在**最终运行阶段**安装构建好的包并检查导入。这里演示的是路径关系，不是完整生产镜像；本次 Docker 引擎不可用，未实建镜像。

从手写 `.pth` 迁移时，先在干净环境里完成上述导入检查和项目测试，再备份并停用自己添加的路径配置，重启解释器复查。工具生成的文件交给对应工具管理。更多环境检查见[开发环境排错指南](/guides/dev-environment/)。
