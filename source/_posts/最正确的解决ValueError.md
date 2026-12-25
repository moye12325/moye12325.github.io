---
description: "pip 报 check_hostname requires server_hostname 时，先用 Python 离线复现，再区分代理协议和目标站协议，用只下载、不安装的方式核对配置。"
title: "pip 报 ValueError: check_hostname requires server_hostname 怎么排查"
date: 2024-07-22 17:46:56
updated: 2026-12-25 13:32:49
categories: [Python开发]
tags: ['Git', 'Python']
---

运行 pip 时看到 `ValueError: check_hostname requires server_hostname`，先保留完整的异常类型和最后一行。它表示 TLS 客户端要检查主机名，却没有拿到用于检查的服务器名称。**仅凭这句话，无法确定是哪个代理设置、哪个库或哪个版本出了问题。**

原笔记记的是切换本地代理客户端的协议选项后，pip 恢复下载的一次经历。当时没有记下 Python、pip、客户端版本或完整调用栈，因此不能把某个客户端里的开关当成通用答案。下面分两步检查：先不联网观察异常，再用一条临时命令验证下载路径。

## 第一步：离线复现同一条异常

在运行 pip 的那个环境中执行 `python --version` 和 `python -m pip --version`。确认解释器和 pip 对应，再运行下面的 Python 脚本。示例只创建未连接的套接字，不访问 `example.org`。

```python
import socket
import ssl

ctx = ssl.create_default_context()
with socket.socket() as raw:
    try:
        ctx.wrap_socket(raw, do_handshake_on_connect=False)
    except ValueError as exc:
        print(f"{type(exc).__name__}: {exc}")

with socket.socket() as raw:
    with ctx.wrap_socket(raw, server_hostname="example.org",
                         do_handshake_on_connect=False) as tls:
        print(tls.server_hostname)
```

在 Windows、CPython 3.12.10 上得到：

```text
ValueError: check_hostname requires server_hostname
example.org
```

两次都没有执行 TLS 握手。第二次只说明封装时提供了主机名，并不表示证书已验证。这个实验复现了 [Python ssl 的检查条件](https://docs.python.org/3.12/library/ssl.html#ssl.SSLContext.check_hostname)，没有复现旧版代理客户端的调用链。使用 pip 的读者不需要去改 Python 标准库。

## 第二步：分清代理监听协议与包索引协议

假设目标是 `https://pypi.org/simple/`，本机代理提供的是 **HTTP 代理端口**。此时代理地址以 `http://` 开头，包索引仍然是 `https://`。客户端通常通过 HTTP CONNECT 建立隧道，再与目标站建立 TLS 连接。若代理入口本身使用 HTTPS，连接到代理的第一段也需要 TLS，不能凭目标站使用 HTTPS 就替代理改协议。

1. 在获准使用的代理客户端中核对监听地址、端口和协议，不要拿管理端口或仅支持 SOCKS 的端口当作 HTTP 入口。
2. 核对当前终端的 `HTTP_PROXY`、`HTTPS_PROXY`、`NO_PROXY`、`PIP_PROXY` 和 pip 配置文件。`HTTPS_PROXY` 表示它适用于 HTTPS 目标，并不要求变量值一定以 `https://` 开头。不要把含账号、口令、订阅信息或内网地址的配置贴到公开讨论中。
3. 确认允许访问目标索引。公司要求使用内部源时，应使用获准的地址和测试包，不要为排查改掉全局配置。

下面的 `8080` 仅是占位端口。换成确认过的本机 HTTP 代理端口，在空目录执行。该命令只下载一个固定版本的 wheel，不安装、不解析其依赖，也不写入全局代理设置。

```sh
python -m pip download --disable-pip-version-check --no-cache-dir --no-deps --only-binary=:all: --index-url https://pypi.org/simple/ --proxy http://127.0.0.1:8080 --dest ./wheel-test packaging==24.2
```

实测 pip 25.0.1：替换端口后得到 `wheel-test/packaging-24.2-py3-none-any.whl`。这证明这次下载成功，不代表原来的包有兼容版本，也不能单靠成功输出证明请求经过了哪条网络路径。

## 如何判断下一步

| 现象 | 下一步 |
| --- | --- |
| 显式指定代理后可以下载 | 对比原终端与可用命令的解释器、索引、代理协议和端口，逐项缩小差异。不要一次改多个全局设置。 |
| 仍然报同一个 `ValueError` | 在本地查看调用栈中进入 `ssl` 之前的调用方，记录 Python 和 pip 版本，区分 pip 自带的网络组件与项目自己的依赖。 |
| 报 `CERTIFICATE_VERIFY_FAILED` | 改查目标主机名、系统时间和受信任证书链。企业代理的证书按管理员要求配置，不关闭主机名或证书校验。 |
| 报 `No matching distribution found` | 先确认前面没有索引连接失败的提示，再检查源是否提供该包、Python 版本、平台和 wheel 类型是否匹配。 |

延伸阅读：[pip 代理配置](https://pip.pypa.io/en/stable/user_guide/#using-a-proxy-server)、[pip 配置来源](https://pip.pypa.io/en/stable/topics/configuration/)、[pip download](https://pip.pypa.io/en/stable/cli/pip_download/)、[urllib3 的代理与目标协议组合](https://urllib3.readthedocs.io/en/stable/advanced-usage.html#proxies)。

如果包已经安装却无法导入，转到 [Python 模块导入排查](/2025/11/24/Python模块导入报错-.pth到生产环境/)；如果想了解 HTTP 代理怎样转发请求，可对照[计算机网络笔记](/2024/10/28/计算机网络/)。
