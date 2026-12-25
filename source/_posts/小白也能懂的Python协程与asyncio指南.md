---
description: "用三个可以直接运行的 Python asyncio 示例，看懂顺序 await 和 gather 的区别、阻塞调用为何卡住事件循环，以及取消任务后如何清理并确认退出。"
title: 小白也能懂的Python协程与asyncio指南
date: 2025-04-25 06:07:12
updated: 2026-12-25 11:08:45
categories: [Python开发]
tags: ['Python']
---

小明和小红各点了一杯奶茶。你可以等小明拿到，再替小红下单；也可以两单一起下。第二种方式能不能更快，取决于店里能不能同时处理两单。**协程让等待有机会重叠，不会让一台制茶机变成两台。**

下面三个例子只用标准库，分别存成 `.py` 文件运行即可。本文以 Python 3.12 为例，2026-12-25 用 CPython 3.12.10 验证。先运行 `python --version`，如果和 IDE 中的不一致，先[核对解释器和环境路径](/2025/11/24/Python模块导入报错-.pth到生产环境/)。

## 为什么写了两个 await 还是一个接一个？

先只看“下单”和“取餐”的打印顺序。这里用 `asyncio.sleep(1)` 模拟等待取餐通知。

```python
import asyncio

async def order(name):
    print(name, "下单")
    await asyncio.sleep(1)
    print(name, "取餐")
    return name

async def main():
    print("顺序")
    await order("小明")
    await order("小红")

    print("并发")
    result = await asyncio.gather(order("小明"), order("小红"))
    print("返回值", result)

asyncio.run(main())
```

顺序那一轮，小明取餐后小红才下单。并发那一轮，两人都先下单，再陆续取餐。区别就在于**什么时候把第二个任务交给事件循环**。

- `async def` 定义协程函数。只调用 `order("小明")` 会得到一个协程对象，函数体还没有开始执行。
- `await order(...)` 等这个协程返回才执行下一行。等待期间别的任务可以运行，但下一行还没创建的小红订单当然不会动。
- [asyncio.gather](https://docs.python.org/3.12/library/asyncio-task.html#asyncio.gather) 把传入的协程调度为任务。全部成功时，返回值按**传入顺序**排列，即使小红先拿到，列表仍是 `['小明', '小红']`。

![事件循环在两份订单分别等待一秒期间调度小明和小红的协程](/images/qiniu/154916547.png)

图里两个“一秒”是从各自开始等待时算起的，不是先后各等一秒。这里真正让出执行机会的是尚未完成的等待；如果结果已就绪，`await` 不一定会切换任务。

脚本里用 [asyncio.run](https://docs.python.org/3.12/library/asyncio-runner.html#asyncio.run) 启动入口。如果你在支持顶层 `await` 且已经运行事件循环的交互环境中，最后一行直接写 `await main()`，不要在同一线程再套一层 `asyncio.run()`。

## 为什么一个函数让其他任务也卡住？

给程序加一个“心跳”：等一小会儿，看看它能不能在同步操作结束前打印。先故意阻塞事件循环，再把同一段等待交给工作线程。

```python
import asyncio
import time

async def heartbeat():
    await asyncio.sleep(0.05)
    print("心跳")

async def demo(use_thread):
    task = asyncio.create_task(heartbeat())
    await asyncio.sleep(0)  # 让心跳任务先开始等待
    if use_thread:
        await asyncio.to_thread(time.sleep, 0.3)
    else:
        time.sleep(0.3)  # 故意演示阻塞，不要照搬到业务里
    print("操作结束")
    await task

async def main():
    print("直接调用")
    await demo(False)
    print("交给线程")
    await demo(True)

asyncio.run(main())
```

本机第一轮先打印“操作结束”，再打印“心跳”。`time.sleep` 占住了事件循环所在的线程，心跳即使到点也得等。第二轮先打印“心跳”，再打印“操作结束”。这个顺序用来观察现象，不是对调度时延的保证。

如果只是定时等待，直接用 `await asyncio.sleep(...)`。遇到只能同步调用的阻塞 I/O，确认它可以在线程中使用后，再考虑 Python 3.9 引入的 [asyncio.to_thread](https://docs.python.org/3.12/library/asyncio-task.html#running-in-threads)。传入函数和参数，不要写成 `to_thread(time.sleep(0.3))`，否则调用之前就已阻塞。取消等待也不等于强制停止已经运行的线程，真实 I/O 仍要设置超时。

## 取消订单后，怎么知道任务收尾了？

`create_task` 返回可以跟踪的任务对象。先等任务进入工作状态，再调用 `cancel()` 发出取消请求，最后 `await task` 确认它确实退出。这里用 [Event](https://docs.python.org/3.12/library/asyncio-sync.html#asyncio.Event) 通知主任务，不靠猜测暂停几秒。

```python
import asyncio

async def worker(started):
    try:
        print("开始处理")
        started.set()
        await asyncio.sleep(60)
    finally:
        print("执行清理")

async def main():
    started = asyncio.Event()
    task = asyncio.create_task(worker(started))
    await started.wait()
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        print("确认已取消", task.cancelled())

asyncio.run(main())
```

预期不必等满一分钟，就会依次看到：

```text
开始处理
执行清理
确认已取消 True
```

这个例子里，工作任务在等待时收到 `CancelledError`，进入 `finally`，清理后异常继续传给等待它的主任务。真实程序可以在这里关闭资源。如果在工作任务里捕获这个异常来记录日志，通常应在清理后用 `raise` 继续传递；不要把取消当成成功返回。细节见 [Python 的任务取消说明](https://docs.python.org/3.12/library/asyncio-task.html#task-cancellation)。

## 如果其中一单失败呢？

默认的 `gather` 会把第一个异常传给等待者，不会因此自动取消其他任务。若这些任务必须一起成功，Python 3.11 起可以用 [TaskGroup](https://docs.python.org/3.12/library/asyncio-task.html#asyncio.TaskGroup)：一个子任务因非取消异常失败时，任务组会取消其余未完成任务，并等待它们退出。已经完成的外部操作不会自动回滚。

如果遇到 `coroutine was never awaited`，检查有没有只调用协程函数却忘了等待或调度它；也可以用 `asyncio.run(main(), debug=True)` 查看[异步调试信息](https://docs.python.org/3.12/library/asyncio-dev.html)。如果你的问题是计算任务该用哪种并发方式，再看[多线程、多进程与协程对比](/2025/05/07/深入浅出Python多线程、多进程、协程/)。
