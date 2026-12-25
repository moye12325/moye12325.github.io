---
description: "用两个只监听本机的 Nginx HTTP 服务，验证 proxy_pass 末尾斜杠怎样影响 API 路径，区分反向代理、端口映射和网络连通问题。"
title: 项目部署--nginx--端口转发
date: 2024-07-18 12:26:14
updated: 2026-12-25 11:46:13
categories: [Web开发]
tags: ['Docker', 'Java', 'Nginx', 'Spring', '测试', '部署']
---

前端请求 `/api/orders`，后端只提供 `/orders`，该怎么转发？在普通的 `location /api/` 中，把 `proxy_pass` 的目标写成以 `/` 结尾的地址，就能用 `/` 替换匹配到的 `/api/`。如果后端本来就提供 `/api/orders`，则不要加这个 `/`。

这属于 **HTTP 反向代理**，不是把一个端口上的任意 TCP 或 UDP 流量原样转走。代理进程必须已经能通过获准的网络路径访问后端。给 Nginx 增加监听端口不会自动打通两张网络，也不需要把后端端口开放到公网。

## 用两个本地端口观察后端收到的地址

在独立的 Nginx 测试副本中进行，确认 18080 和 18081 未被占用。将下列完整配置另存为 `conf/proxy-demo.conf`，不要覆盖已有站点。这里的两个服务都只监听 IPv4 回环地址，第一个代表后端，第二个代表前端访问的入口。

```nginx
worker_processes 1;
pid logs/proxy-demo.pid;
events { worker_connections 128; }
http {
    access_log off;
    default_type text/plain;
    server {
        listen 127.0.0.1:18081;
        location / { return 200 "$request_uri\n"; }
    }
    server {
        listen 127.0.0.1:18080;
        location /api/ {
            proxy_http_version 1.1;
            proxy_pass http://127.0.0.1:18081/;
        }
        location /keep/ {
            proxy_http_version 1.1;
            proxy_pass http://127.0.0.1:18081;
        }
        location / { return 404; }
    }
}
```

显式写出上游 HTTP 版本，不依赖安装包的默认值。在 Windows 解压目录中打开 PowerShell，先检查版本、语法和引用文件，再启动独立实例：

```powershell
.\nginx.exe -v
.\nginx.exe -t -c conf/proxy-demo.conf
if ($LASTEXITCODE -eq 0) { .\nginx.exe -c conf/proxy-demo.conf }
```

在同一目录打开另一个终端，依次请求后端和入口。使用虚构的查询参数，勿将凭据放入 URL。

```powershell
curl.exe --noproxy "*" "http://127.0.0.1:18081/orders?page=2"
curl.exe --noproxy "*" "http://127.0.0.1:18080/api/orders?page=2"
curl.exe --noproxy "*" "http://127.0.0.1:18080/keep/orders?page=2"
curl.exe --noproxy "*" -i "http://127.0.0.1:18080/other"
```

| 请求 | Windows 版 Nginx 1.31.11 实测 | 原因 |
| --- | --- | --- |
| 直连后端 | `200`，`/orders?page=2` | 建立对照 |
| 入口 `/api/orders` | `200`，`/orders?page=2` | 目标包含 URI `/`，替换匹配前缀 |
| 入口 `/keep/orders` | `200`，`/keep/orders?page=2` | 目标没有 URI，保留原路径 |
| 入口 `/other` | `404` | 入口直接拒绝未配置路径 |

实验结束后，在同一目录用 `.\nginx.exe -c conf/proxy-demo.conf -s quit` 退出测试实例。回显请求地址只是为了观察路径，不能直接作为公开业务接口。

这里比较的是普通前缀匹配，没有加变量、正则或 `rewrite`。更复杂的情况请查 [proxy_pass 的 URI 规则](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass) 和 [Nginx 启动参数](https://nginx.org/en/docs/switches.html)。

## 换成真实服务前，先判断哪里出了问题

- **直连后端正常，代理后返回 404**：对照后端路由前缀和实际收到的路径。前端刷新后才出现的 404，另看 [SPA 与 API 的路由区分](/2024/08/20/前后端分离部署部分页面404/)。
- **502 或 504**：从代理进程所在的环境确认上游地址、协议和监听状态，再看错误日志。容器中的 `127.0.0.1` 通常指容器自己，不是宿主机。不要先放开所有防火墙规则。
- **静态文件返回 403**：先核对站点目录、索引文件和运行账号，参见 [Nginx 403 排查](/2024/07/18/部署项目--nginx--403/)。

这份实验没有配置 TLS、身份验证或跨网络访问策略。对外服务需另行确定入口、授权范围和日志脱敏规则，不能只把回环地址改成全网监听。
