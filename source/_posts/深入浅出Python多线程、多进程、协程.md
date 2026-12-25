---
description: "用同一组计算比较串行、线程池和进程池，再用可运行的限流示例区分阻塞 I/O 和异步 I/O，说明 CPython 的 GIL 与版本边界。"
title: 深入浅出Python多线程、多进程、协程
date: 2025-05-08 01:15:09
updated: 2026-12-25 11:27:01
categories: [Python开发]
tags: ['Python']
---

把四次 `sleep(1)` 放进线程池，耗时接近一秒，能说明四个 CPU 核心同时做了计算吗？不能。睡眠时线程在等待，这个例子只能说明等待可以重叠。

## 先看程序卡在哪里

| 实际工作 | 先试什么 | 观察什么 |
| --- | --- | --- |
| 同步 SDK 逐个等待网络响应 | 有上限的线程池 | 超时率、连接池容量、SDK 是否支持跨线程共享 |
| 客户端已经提供异步 API，要同时等待很多响应 | asyncio 协程 | 在途请求数、队列长度、事件循环是否被阻塞 |
| 大量时间花在纯 Python 循环 | 先改算法，再对比进程池与串行 | 启动、序列化和传输的开销能否摊薄 |
| 耗时集中在原生扩展 | 先查它是否释放 GIL、是否自带线程池 | 多层并行是否造成线程过多 |

以常规 CPython 3.12 为例，同一解释器内一次只有一个线程持有 GIL 执行 Python 字节码，但阻塞 I/O 和部分原生计算可以释放 GIL。GIL 也不保证“检查库存再扣减”这种多步操作是原子的。在线程之间共享可变状态时，优先让每个任务返回自己的结果，或显式加锁。见 [threading 文档](https://docs.python.org/3.12/library/threading.html)。

从 CPython 3.13 起可以选择[自由线程构建](https://docs.python.org/3/howto/free-threading-python.html)。版本号不等于运行时状态，导入不兼容的扩展还可能重新启用 GIL。若当前解释器提供 `sys._is_gil_enabled()`，可在导入依赖后检查；没有这个接口不能推断 GIL 已关闭。

## 对照实验：把等待换成同样的计算

把下面代码保存为 `compare.py`，在终端运行 `python compare.py`。三个版本都处理相同的八份输入，按原顺序收集完整结果。计时包含建池和关闭，不是常驻服务的稳态吞吐。

```python
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from multiprocessing import get_context
from time import perf_counter


def sum_squares(n):
    return sum(i * i for i in range(n))


def main():
    jobs = [500_000 + i for i in range(8)]
    start = perf_counter()
    expected = list(map(sum_squares, jobs))
    print('serial', perf_counter() - start)
    for pool, options in [(ThreadPoolExecutor, {}),
                          (ProcessPoolExecutor, {'mp_context': get_context('spawn')})]:
        start = perf_counter()
        with pool(max_workers=2, **options) as executor:
            actual = list(executor.map(sum_squares, jobs))
        elapsed = perf_counter() - start
        assert actual == expected
        print(pool.__name__, elapsed, 'seconds, results match')


if __name__ == '__main__':
    main()
```

这里显式使用 `spawn`。子进程要能导入主模块，所以把函数放在模块顶层，把创建进程的入口放进 `__main__` 判断。参数和返回值需要能被序列化。交互窗口里找不到函数时，先改为运行文件，再检查[解释器和模块路径](/2025/11/24/Python模块导入报错-.pth到生产环境/)。更多限制见 [ProcessPoolExecutor](https://docs.python.org/3.12/library/concurrent.futures.html)。

先确认两行 `results match`，再比较时间。把任务规模缩小十倍、放大十倍，各重复几次，记录中位数和可用 CPU 配额。若小任务变慢，试试先合并任务；若要传输大数组，别用这里只传整数的结果估算收益。

## 对照实验：只验证等待时的并发上限

下面单独保存运行。`sleep` 模拟可让出控制权的等待，断言检查同时进入临界区的任务数，不用耗时判断是否限流成功。

```python
import asyncio


async def main():
    slots = asyncio.Semaphore(2)
    active = peak = 0

    async def request(i):
        nonlocal active, peak
        async with slots:
            active += 1
            try:
                peak = max(peak, active)
                await asyncio.sleep(0.01)
                return i
            finally:
                active -= 1

    result = await asyncio.gather(*(request(i) for i in range(6)))
    assert result == list(range(6)) and active == 0 and peak == 2
    print('peak:', peak)


asyncio.run(main())
```

[信号量](https://docs.python.org/3.12/library/asyncio-sync.html)限制的是同时在执行的请求，不是每秒请求数，也不限制已经创建的任务总量。输入有几百万条时，改用有界队列和固定数量的消费者。真实请求还要设置超时；把同步阻塞调用直接写进 `async def` 仍会卡住事件循环。任务取消、超时和 `to_thread` 的用法见 [asyncio 入门](/2025/04/24/小白也能懂的Python协程与asyncio指南/)。
