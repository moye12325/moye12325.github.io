---
description: "Windows Server 2019 历史部署笔记：区分 Docker Desktop、Moby、Mirantis Container Runtime 和 containerd，先核对宿主机与镜像版本，再检查服务端。"
title: windows server2019安装docker
date: 2024-07-22 18:01:07
updated: 2026-12-25 11:48:01
categories: [开发工具]
tags: ['Docker', 'Git', '测试']
---

**适用范围：维护已有的 Windows Server 2019 主机，目标是运行 Windows 容器。** 这是对旧安装记录的修订，不是新建生产环境的通用安装脚本。原文固定版本的压缩包、直接执行远程脚本和自动重启步骤不再作为推荐方案。

如果手里的是一个 Linux 镜像，先确认能否使用 Linux 宿主机或虚拟机。安装一个 Windows 版命令行工具不会改变镜像所需的内核。[Docker Desktop 的 Windows 系统要求](https://docs.docker.com/desktop/setup/install/windows-install/)明确排除了 Windows Server 2019 和 2022，不要把桌面安装流程照搬到服务器。

## 第一步：确认系统、功能和镜像

在目标服务器的 Windows PowerShell 中做只读检查。`Get-WindowsFeature` 依赖 ServerManager 模块，普通桌面环境可能没有这个命令。

```powershell
Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, BuildNumber
Get-WindowsFeature -Name Containers, Hyper-V | Select-Object Name, InstallState
Get-Service -Name docker, containerd -ErrorAction SilentlyContinue
Get-Command docker.exe -All -ErrorAction SilentlyContinue
```

记录宿主机构建号、镜像的基础版本及隔离方式。例如，2019 主机上要运行 Windows Server Core 镜像，先按[微软兼容性矩阵](https://learn.microsoft.com/en-us/virtualization/windowscontainers/deploy-containers/version-compatibility)核对与 2019 匹配的 `ltsc2019` 系列，而不是凭 `latest` 猜测。镜像若要求更新的内核，先调整镜像或更换兼容宿主机。

进程隔离共享宿主机内核；Hyper-V 隔离有额外的虚拟化要求。只有选用相应隔离方式时才评估 Hyper-V 角色。如果服务器本身是虚拟机，还要核对平台的嵌套虚拟化条件。不要把安装 Hyper-V 和立即重启当作所有场景的第一步。

## 第二步：选定一条安装路线

[微软 Windows 容器环境设置](https://learn.microsoft.com/en-us/virtualization/windowscontainers/quick-start/set-up-environment)列出了不同运行时。文档提供安装入口，不等于每个版本、每种部署方式都具有相同的商业支持。

| 需求 | 查哪个入口 | 安装前确认 |
| --- | --- | --- |
| 需要 Docker Engine 接口，维护社区方案 | 微软文档的 Moby / Docker CE 小节 | 脚本 `install-docker-ce.ps1` 所选二进制版本、功能变更、重启行为与维护责任 |
| 生产环境要求厂商支持 | Mirantis Container Runtime 的厂商文档 | 具体发行版对 Server 2019 的支持矩阵、授权与补丁渠道 |
| 平台已有 containerd 管理流程 | 微软文档的 containerd 小节 | 网络插件、命名空间和平台工具；不要假定随附 Docker API |

以第一条为例，先从微软文档进入 Windows-Containers 项目，定位安装脚本并保存经审核的固定修订。核对脚本下载的软件包、来源和校验信息，确认版本适配目标主机后，在等价测试机按该修订说明执行。变更前记录已有服务、数据目录和回退办法，预留维护窗口；发现已有运行时时，不要直接覆盖安装。生产支持责任另见[微软本地 Windows 容器支持政策](https://learn.microsoft.com/en-us/troubleshoot/windows-server/containers/support-for-windows-containers-docker-on-premises-scenarios)。

## 第三步：不要只看 CLI 版本

仅对已选择 Docker 兼容服务端的路线，在确认当前上下文指向预期主机后运行后两条：

```powershell
docker context show
docker version
docker info --format '{{.OSType}}'
```

- `docker --version` 只能证明客户端可用。`docker version` 应同时返回 Client 与 Server 信息。如果只有客户端，先检查上下文、服务状态与当前账号权限。
- `docker info` 的操作系统类型应与预期一致，这里的目标是 `windows`。若连到了其他主机，不要继续部署。
- 最后在测试机上用已批准、版本匹配的 Windows 镜像执行应用自检，确认运行和退出状态。不能把 CLI 输出或镜像下载成功当成容器启动成功。

若后续需要编排多个服务，再看 [Windows Server 上的 Compose](/2024/07/22/Windows%20Server安装Docker%20Compose/)。若只需要托管一组静态文件，也可对照 [Windows 版 Nginx 本地部署](/2024/07/22/windows%20server2019安装nginx部署项目/)，不必把安装容器运行时作为前提。

本次只核对官方资料和 PowerShell 语法，未在 Windows Server 2019 上启用功能、安装服务或运行容器。实际验收需记录宿主机版本、运行时版本、镜像标识和隔离模式。
