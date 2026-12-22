---
description: "WSL2 执行 git pull 时遇到 gnutls_handshake、SSL_ERROR_SYSCALL 或超时？依次检查 DNS、Git 代理、NAT/mirrored 网络和证书信任；不要仅凭握手错误判断中间人拦截或关闭 TLS 校验。"
title: WSL2 中 `git pull` 失败的 TLS 握手错误排查与解决
date: 2025-06-10 01:39:31
updated: 2026-12-22 12:00:00
categories: [开发工具]
tags: ['Git', 'WSL2', 'TLS', '代理', '网络排查']
---

在 WSL2 执行 `git pull`，如果出现 `gnutls_handshake() failed`、`OpenSSL SSL_connect: SSL_ERROR_SYSCALL` 或连接超时，错误本身**不能证明证书错误，更不能证明代理在做 TLS 中间人拦截**。先保留完整错误和发生时间，再逐步检查网络路径。

## 先区分 DNS、HTTPS 和 Git

在仓库目录运行：

```bash
git remote -v
date -Is
getent hosts github.com
curl -Iv --connect-timeout 10 https://github.com/
git ls-remote origin HEAD
```

- `getent hosts` 失败：先排查 DNS 和网络。
- `curl` 无法建立 HTTPS：检查路由、VPN、防火墙和代理。
- `curl` 正常但 `git ls-remote` 失败：重点检查 Git 单独设置的代理、远程地址和具体 Git 错误。
- `ping` 不通不等于 HTTPS 一定不通，目标可能屏蔽 ICMP。

分享诊断日志前，先删除仓库私有地址、访问令牌和代理账号密码。

## 检查 Git 代理，但先不改全局设置

查看环境变量和 Git 配置来源：

```bash
printf 'http_proxy=%s\nhttps_proxy=%s\n' "$http_proxy" "$https_proxy"
git config --show-origin --get-regexp 'http\..*proxy|http.proxy' || true
```

Git 的 `http.proxy` 选项用于配置 Git 通过代理访问；代理需正确转发 HTTP 请求。[Git 官方 `http.proxy` 配置](https://git-scm.com/docs/git-config#Documentation/git-config.txt-httpproxy)

为了只对一次测试指定代理：

```bash
proxy="http://WINDOWS_HOST:PORT"
git -c http.proxy="$proxy" ls-remote origin HEAD
```

将 `WINDOWS_HOST` 和 `PORT` 替换成当前网络下可访问的地址和实际 HTTP 代理端口。`7890`、`7897` 都只是示例，不保证在你的电脑上可用。只改变一个变量，再比较 `curl` 和 `git ls-remote` 的结果。

## WSL2 网络模式会影响 Windows 主机地址

WSL2 默认网络模式是 NAT。NAT 下，WSL 里的 `127.0.0.1` 通常指向 Linux 自己；如代理运行在 Windows 主机，可先查询默认网关：

```bash
ip route show | awk '/default/ {print $3; exit}'
```

确认 Windows 代理应用允许该地址和端口接入后，再通过 `git -c http.proxy=...` 做单次测试。网关地址存在并不代表代理端口已开放，仍需检查代理监听与 Windows 防火墙。

微软文档说明 Windows 11 22H2 及以上支持 mirrored 网络。在 `%USERPROFILE%\.wslconfig` 中：

```ini
[wsl2]
networkingMode=mirrored
autoProxy=true
```

修改后，在 Windows PowerShell 执行 `wsl --shutdown` 并重新启动发行版；这会关闭运行中的 WSL 实例，请先保存工作。mirrored 模式可使 Windows 与 WSL 通过 localhost 互访，`autoProxy` 则将 Windows HTTP 代理设置提供给 WSL。细节及支持版本请以 [Microsoft WSL 网络文档](https://learn.microsoft.com/windows/wsl/networking) 和 [WSL 高级配置文档](https://learn.microsoft.com/windows/wsl/wsl-config) 为准。

## 何时才需要调查证书链

标准 HTTP CONNECT 代理可以建立到 HTTPS 站点的加密隧道。握手错误和超时本身不表示该代理伪造证书。应先判断失败发生在哪个阶段，并确认是否出现明确的证书校验错误，或证书颁发者确实是企业 HTTPS 解密设备。

如果设备由公司、学校或安全软件管理，只有在确认需要后，才向管理员索取根证书及其官方验证方式。不要导入来源不明的证书，也不要设置 `http.sslVerify=false`：关闭校验会失去对服务器证书的验证，可能暴露于中间人攻击。

## HTTPS 代理不可用时再考虑 SSH

若已经在 GitHub 配置 SSH key，可以检查网络是否允许 SSH。防火墙阻止 22 端口时，GitHub 文档提供了 SSH over 443 的方式：

```bash
ssh -T -p 443 git@ssh.github.com
```

连接前核对 [GitHub 官方 SSH 主机指纹](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints)。SSH over 443 使用 `ssh.github.com`，不是 `github.com`，且也可能被防火墙或代理限制；若 SSH 不适合，继续修复 HTTPS/DNS/代理路径。[GitHub 官方 SSH over HTTPS 端口文档](https://docs.github.com/en/authentication/troubleshooting-ssh/using-ssh-over-the-https-port)

另有一篇关于 GitHub HTTPS 连接与代理的[排查笔记](/2024/07/22/Github上传下载网络问题/)。

也可以从[开发环境与 Git 排错指南](/guides/dev-environment/)按症状选择入口。

## 排查安全边界

- 不要通过关闭 TLS 校验来“修好”连接。
- 不要把代理密钥、密码、访问令牌、内网 IP 或私有 URL 发到公开讨论区。
- 不要因为 `SSL_ERROR_SYSCALL` 就下载并信任某个陌生根证书。
- NAT 与 mirrored 的代理主机地址不同；先确认模式再选地址。
