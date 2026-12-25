---
description: "Windows Server 上怎么选 Compose 安装方式？区分独立程序与插件、v1 与 v2/v5，用不启动容器的配置检查定位问题。"
title: Windows Server安装Docker Compose
date: 2024-07-22 18:04:39
updated: 2026-12-25 11:49:44
categories: [开发工具]
tags: ['Docker', 'Git', 'MySQL', 'Nginx']
---

**先看服务器上有没有可用的 Docker Engine，再决定要不要安装 Compose。** Compose 读取服务定义并与引擎交互，不会替你安装引擎，也不会让 Windows 容器主机自动兼容 Linux 镜像。运行时选择和操作系统限制见 [Windows Server 2019 容器环境检查](/2024/07/22/windows%20server2019安装docker/)。

## 检查现有命令，别从连字符猜版本

在 PowerShell 中分别检查下面两种入口。某个入口不存在时，先记录结果，不需要为了让两条命令都成功而再装一份。

```powershell
Get-Command docker.exe, docker-compose.exe -All -ErrorAction SilentlyContinue
docker compose version
docker-compose.exe version
```

| 看到的内容 | 代表什么 |
| --- | --- |
| `docker compose` | Docker CLI 的子命令入口，常见于安装了 Compose 插件的环境 |
| `docker-compose.exe` | 独立可执行文件入口；有连字符不代表它一定是 v1 |
| `version: '3.8'` | 旧 Compose 文件中的格式声明，不能指定本机 CLI 或 Engine 版本 |

旧教程固定下载的 1.29.2 属于 Compose v1，不再作为安装目标。按 [Compose 版本沿革](https://docs.docker.com/compose/intro/history/)，v2 和 v5 都使用 Compose Specification；v5 引入官方 Go SDK，不是要求把文件改成 `version: '5'`。迁移旧项目时，应检查现有字段和脚本实际调用的入口。

## 在 Windows Server 上选择安装方式

[官方安装方式对照](https://docs.docker.com/compose/install/)把命令行安装插件的流程列为 Linux 路线，把 Windows Server 独立程序列为兼容旧环境的方式。不要照搬 Linux 包管理命令，也不要在 Windows Server 上安装 Docker Desktop。

已有自动化脚本依赖 `docker-compose.exe` 时，可按 [官方独立程序的 Windows Server 章节](https://docs.docker.com/compose/install/standalone/) 操作：

1. 确认目标机有 Docker 兼容的服务端，检查 `docker context show` 指向的目标，再用 `docker version` 记录客户端、服务端及 API 版本。只装了 containerd 并不等于提供了 Docker Engine API。
2. 在官方文档链接的发布页选择与主机架构、目标 Engine 和维护策略相符的发行版。核对发行说明、依赖的 API 和校验信息。不要把某个 Compose 大版本当作对所有旧 Engine 的兼容保证。
3. 对于 x86-64 主机，将核验过的 Windows x86-64 文件命名为 `docker-compose.exe`，放在受控的程序目录，例如 `C:\Program Files\Docker`。先确认没有同名程序会被覆盖；更新时保留原版本及回退方法。只在写入受保护目录时使用所需权限。
4. 新开终端，用 `Get-Command docker-compose.exe -All` 确认实际命中的路径，再检查版本。若目录不在 PATH 中，可先用完整路径调用，不必重写机器级 PATH。

## 先校验配置，不拉镜像也不启动服务

在空目录新建 `compose.yaml`，只声明一个示例服务。这里的镜像名用于验证配置解析，不表示已确认该标签在目标机器可运行。

```yaml
services:
  probe:
    image: mcr.microsoft.com/windows/nanoserver:ltsc2019
    command: ["cmd.exe", "/c", "echo compose-ok"]
```

独立程序使用下面三条命令；若只有插件，将每行开头的 `docker-compose.exe` 换为 `docker compose`。

```powershell
docker-compose.exe -f compose.yaml config --quiet
docker-compose.exe -f compose.yaml config --services
docker-compose.exe -f compose.yaml config --images
```

`--quiet` 成功时不打印配置，用 `$LASTEXITCODE` 查看上一条命令的退出码。`--services` 应输出 `probe`，`--images` 应输出上面的镜像名。完整的 [config 输出](https://docs.docker.com/reference/cli/docker/compose/config/)可能包含插值后的环境配置，不要把含敏感信息的整份输出贴到工单。

本次在 Windows 桌面环境中用 Docker CLI 29.5.3 和 Compose v5.1.4 检查，两种入口都能解析同一份文件。这只验证客户端行为，未在 Windows Server 上安装程序、连接目标 Engine、拉取镜像或启动容器。上线前仍需在匹配的测试机检查镜像与宿主机版本、服务退出状态及网络访问范围。若还要接入 HTTP 入口，请先分清[端口发布与 Nginx 反向代理](/2024/07/18/项目部署--nginx--端口转发/)。
