---
description: "Windows Server 2019 部署静态页前，先在回环地址验证 Windows 版 Nginx 的配置、路径、重载和退出，再核对账号权限、TLS 与防火墙。"
title: windows server2019安装nginx部署项目
date: 2024-07-22 18:02:56
updated: 2026-12-25 11:51:01
categories: [Web开发]
tags: ['Java', 'JavaScript', 'Nginx', '机器学习', '部署']
---

只有一份构建好的 `index.html` 和静态资源，想先确认它们能否被正确访问？可以先在本机运行一个独立的 Nginx 实例。这一步不需要 Docker，也不需要给服务器加公网入站规则。

**先确认适用范围。** [Nginx 官方 Windows 说明](https://nginx.org/en/docs/windows.html)将此版本标为 beta。它作为控制台程序运行，不是安装后自动注册的 Windows 服务；即使启动多个 worker，也只有一个实际工作。下面是本机验收方法，不是高并发或无人值守生产方案。

## 1. 获取程序，区分程序目录与站点目录

从 [Nginx 官方下载页](https://nginx.org/en/download.html)选择 Windows 的 mainline 包和配套签名，按组织信任的指纹核对[发布公钥](https://nginx.org/en/pgp_keys.html)，验签后再解压。本文在 Windows 桌面环境测试的是 `nginx/1.31.11`，不能据此推断所有 Server 2019 主机上的行为。

用独立的新目录，不要覆盖现有服务。假设解压目录下有 `nginx.exe`、`conf` 和 `logs`，请在这里打开 PowerShell。创建 `site` 子目录，放入内容为 `site-demo-ok` 的 `index.html`。实际部署时再换成构建产物，不要把源码、配置备份或证书放进站点目录。

检查**实际启动进程的账号**：它需要读取程序、配置和站点文件，以及写入日志、PID 和所需临时目录。不要让站点内容可由任意用户修改，也不要为了修复一次访问失败就长期以管理员身份运行。

## 2. 只在本机试运行

确认本机 18082 端口空闲，把完整配置存为 `conf/site-demo.conf`。Nginx 配置中的 Windows 路径使用正斜杠，例如 `C:/web/site`。下面使用相对路径，因此每条命令都从解压目录执行。

```nginx
worker_processes 1;
pid logs/site-demo.pid;
error_log logs/site-demo-error.log;
events { worker_connections 128; }
http {
    include mime.types;
    default_type application/octet-stream;
    access_log off;
    server {
        listen 127.0.0.1:18082;
        root site;
        index index.html;
        location / { try_files $uri $uri/ =404; }
    }
}
```

```powershell
.\nginx.exe -v
.\nginx.exe -t -c conf/site-demo.conf
if ($LASTEXITCODE -eq 0) { .\nginx.exe -c conf/site-demo.conf }
```

另开同目录的终端验证。首页要返回 `200` **且内容是自己的标记**，这能排除误访问默认欢迎页。不存在的资源应返回 `404`，不要为了消除报错把所有缺失文件都返回成首页。

```powershell
curl.exe --noproxy "*" -i http://127.0.0.1:18082/
curl.exe --noproxy "*" -i http://127.0.0.1:18082/missing
```

修改配置后，先检查再重载。重载后重新访问首页，并查看 `logs/site-demo-error.log`；仅仅发出重载指令不代表新配置已经正常接管。若启动失败且日志还没创建，检查启动目录、目录权限和 Windows 事件日志。

```powershell
.\nginx.exe -t -c conf/site-demo.conf
if ($LASTEXITCODE -eq 0) { .\nginx.exe -c conf/site-demo.conf -s reload }
```

完成实验后，用 `.\nginx.exe -c conf/site-demo.conf -s quit` 正常退出。所有控制命令都使用同一配置和独立 PID 文件，不要按进程名结束机器上的其他实例。

## 3. 准备对外提供服务时，还缺哪些验收？

- **运行方式**：明确谁负责启动、重启、日志轮转和回滚。关掉交互终端后还要继续运行的系统，应先确定受支持的托管方式并做重启演练。
- **HTTPS**：先确定在哪一层终止 TLS。若由 Nginx 负责，按[官方 HTTPS 配置说明](https://nginx.org/en/docs/http/configuring_https_servers.html)核对域名、证书链、受限的私钥读取权限和续期重载。用实际域名验证，不要用跳过证书检查的请求代替验收。
- **访问范围**：本例只监听回环地址，外部访问不到是预期行为。确需开放时，单独审核监听接口、来源范围、入口端口与防火墙策略，不要把上游服务一并公开。
- **后端与容器**：若页面还要调用 API，另看 [HTTP 路径转发实验](/2024/07/18/项目部署--nginx--端口转发/)。若项目选择容器化，先确认 [Windows Server 容器运行时](/2024/07/22/windows%20server2019安装docker/)，再判断是否需要 [Compose 编排](/2024/07/22/Windows%20Server安装Docker%20Compose/)。这两项不是运行原生 Nginx 的前置条件。

本次实测覆盖配置检查、首页内容、缺失资源、重载后访问和正常退出；没有在 Windows Server 2019 上变更服务、部署证书或开放端口。
