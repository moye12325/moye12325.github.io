---
description: "GitHub HTTPS 克隆或推送超时？从 DNS、HTTP 代理和 Git 配置开始排查，并用一次性代理参数验证；不要照抄他人的端口或关闭 TLS 校验。"
title: GitHub HTTPS 连接超时：Git 代理与网络排查
slug: Github上传下载网络问题
date: 2024-07-22 17:48:07
updated: 2026-12-22 12:00:00
categories: [开发工具]
tags: ['Git', 'GitHub', 'HTTPS', '代理', '网络排查']
---

运行 `git clone`、`git fetch` 或 `git push` 时，如果看到 `Failed to connect to github.com port 443`、连接超时或 TLS 握手失败，先区分 DNS、HTTPS 连通性和 Git 代理配置。不同代理软件的 HTTP 端口不同；网上的 `7890`、`7897` 只是示例，不能直接照抄。

## 先检查网络和仓库地址

```bash
git remote -v
getent hosts github.com
curl -Iv --connect-timeout 10 https://github.com/
```

如果 `curl` 可以访问 GitHub，而 Git 命令仍失败，检查 Git 独立的代理设置：

```bash
git config --show-origin --get-regexp 'http\..*proxy|http.proxy' || true
```

分享输出前需遮盖代理用户名、密码或内网主机名。Git 的 `http.proxy` 配置应指向一个能正确转发请求的 HTTP 代理，见 [Git 官方配置说明](https://git-scm.com/docs/git-config#Documentation/git-config.txt-httpproxy)。

## 用一次命令测试代理

先在代理应用中确认本机实际的 HTTP 代理地址和端口。将 `PORT` 替换成你自己的设置：

```bash
proxy="http://127.0.0.1:PORT"
git -c http.proxy="$proxy" ls-remote https://github.com/git/git.git HEAD
```

这是一次性测试，不更改全局 Git 设置。如果你确认需要为一个仓库固定代理，可以用仓库级设置：

```bash
git config --local http.proxy "http://127.0.0.1:PORT"
# 以后撤销该仓库的代理：
git config --local --unset http.proxy
```

WSL2 NAT 模式下，Linux 中的 `127.0.0.1` 通常不是 Windows 主机。请先看 [WSL2 中 Git TLS 失败的排查指南](</2025/06/09/WSL2 中 `git pull` 失败的 TLS 握手错误排查与解决/>)，确认网络模式和 Windows 代理端口，再测试代理地址。

## 如何区分代理错误与证书错误

连接超时、连接被关闭、DNS 错误和证书校验失败是不同问题。出现握手错误，不足以证明代理正在解密流量。先读取 `curl -Iv` 中实际的失败阶段；只有在确认是证书信任链问题后，才检查系统时间和证书颁发者。不要安装来源不明的根证书，也不要通过 `http.sslVerify=false` 关闭校验。

- [Git 官方代理配置](https://git-scm.com/docs/git-config#Documentation/git-config.txt-httpproxy)
- [GitHub：在 HTTPS 端口使用 SSH](https://docs.github.com/en/authentication/troubleshooting-ssh/using-ssh-over-the-https-port)
- [WSL2 网络配置说明](https://learn.microsoft.com/windows/wsl/networking)
- [开发环境与 Git 排错指南](/guides/dev-environment/)
