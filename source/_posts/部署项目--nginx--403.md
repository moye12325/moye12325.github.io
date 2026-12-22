---
description: "Nginx 静态站点返回 403 时，先看错误日志，再检查 worker 用户对文件和父目录的读取/搜索权限、index 与 SELinux；避免递归放宽权限或关闭安全策略。"
title: 部署项目--nginx--403
date: 2024-07-18 12:39:34
updated: 2026-12-22 12:00:00
categories: [Web开发]
tags: ['JavaScript', 'Nginx', '部署']
---

# Nginx 静态站点返回 403：按日志定位权限、索引与 SELinux

Nginx 返回 403 不等于“把目录改成 755”就能解决。先确认响应来自 Nginx 还是上游应用，再检查错误日志指向的文件和原因。下面的路径、服务用户和日志位置都是占位示例，按发行版与实际配置替换。

## 1. 先看同一时刻的错误日志

找到当前虚拟主机配置中的 `error_log`。常见位置包括 `/var/log/nginx/error.log`，但面板或容器可能写到其他路径：

```bash
sudo tail -n 100 /var/log/nginx/error.log
```

重点看请求时间、目标路径以及 `Permission denied`、`directory index ... is forbidden` 等具体原因。若前置 CDN、负载均衡或应用也可能返回 403，再用响应头、Nginx access log 与上游日志确认是哪一层生成响应。分享日志前应删除域名、IP、用户名、内部路径和凭据。

## 2. 确认配置和 worker 用户

```bash
sudo nginx -t
ps -eo user,comm,args | grep '[n]ginx: worker'
```

worker 用户常见为 `nginx` 或 `www-data`，以实际进程和配置为准。`nginx -T` 会展开完整配置，其中可能含内部地址或证书路径；不要未经脱敏就公开输出。

## 3. 检查文件及每一级父目录

Nginx worker 不仅需要读取目标文件，还需要对路径上的每一级目录有搜索（`x`）权限。使用实际站点根目录检查：

```bash
namei -l /srv/www/example-site/index.html
sudo -u nginx test -r /srv/www/example-site/index.html && echo readable
```

把 `nginx` 换成实际 worker 用户。按错误日志只修正必要目录或文件的属主/组和最小权限。不要对整个站点盲目执行 `chown -R nginx` 或 `chmod -R 755`：这可能破坏部署用户权限，并把普通文件也标成可执行。

## 4. 确认目录索引和 SPA 路由

若请求的是目录，检查 `index` 是否包含实际入口文件，以及 `root`/`alias` 是否指向正确目录。Vue 等单页应用还需要在匹配位置配置 history fallback，例如：

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

不要把该规则直接复制到 API、私有文件或需要由上游处理的路径；检查 `location` 优先级与 `root`/`alias` 后再调整。Nginx 的 `root`、`index` 和 `try_files` 语义见[官方文档](https://nginx.org/en/docs/http/ngx_http_core_module.html)。

## 5. SELinux 拒绝时保留安全策略

只有在系统启用 SELinux 且审计日志确认是 SELinux 拒绝后，才处理文件上下文：

```bash
getenforce
sudo ausearch -m AVC -ts recent
```

静态只读内容可按发行版的 SELinux 文档，为正确站点目录配置持久文件上下文，再用 `restorecon` 恢复标签。不要用 `setenforce 0` 或关闭 SELinux 作为修复；Web 服务可读写目录需要的类型与只读静态目录不同，先核对官方策略和实际用途。

## 6. 用配置测试和日志确认修复

每次调整后先执行 `sudo nginx -t`，通过后按发行版的服务管理方式 reload/restart，再请求具体 URL 并检查新日志。若 403 实际来自 HTTPS 页面中的 HTTP API 请求，这是浏览器的 Mixed Content 问题，与静态文件权限是不同故障，应单独排查 API 地址与 HTTPS 配置。

前端路由直接返回 404 时，可继续看[前后端分离部署部分页面 404](/2024/08/20/前后端分离部署部分页面404/)；403 与 404 的触发层和排查入口不同。

参考：[NGINX 静态内容服务](https://docs.nginx.com/nginx/admin-guide/web-server/serving-static-content/)、[Red Hat Enterprise Linux SELinux 文档](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/index)。
