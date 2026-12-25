---
description: "用 PyTorch 检查 ResNet 基本残差块的两条路径，实测恒等连接、通道投影和奇数尺寸下采样，定位相加时的形状错误。"
title: 深度学习-李沐-第七节-ResNet
date: 2022-08-16 15:00:46
updated: 2026-12-25 13:47:51
categories: [深度学习]
tags: ['PyTorch', 'Python', '深度学习']
---

把 `[4, 3, 7, 5]` 的输入送入步幅为 2、输出通道为 6 的残差块，主分支会得到 `[4, 6, 4, 3]`。如果把输入原样相加，通道、高和宽都对不上。怎么在写整网前发现这种错误？

这是《动手学深度学习》[残差网络章节](https://zh.d2l.ai/chapter_convolutional-modern/resnet.html)的复习笔记，聚焦一个基本残差块。要看多个块怎么组成分类网络，可接着读 [Residual Networks 整网笔记](/2022/08/16/深度学习-李沐-第七节-Residual%20Networks/)。

## 相加发生在第二次激活之前

![残差分支与快捷分支在逐元素加法处汇合](/images/qiniu/d3fc3ad6.png)

[ResNet 原论文 §3.2、图 2](https://arxiv.org/abs/1512.03385)中的基本块让主分支学习相对于输入的变化。这里使用加法后激活的版本，输出为 `ReLU(F(x) + S(x))`：

- 主分支 `F`：3×3 卷积 → 批量规范化 → ReLU → 3×3 卷积 → 批量规范化。第二次卷积之后不先做 ReLU。
- 快捷分支 `S`：形状不变时直接返回输入；需要改变通道数或步幅时，本例用 1×1 卷积投影并做批量规范化。
- 汇合时，两个张量应逐维相同。即使框架在某些情况下允许广播，也不应靠广播悄悄补齐残差路径。

当 `S(x) = x` 且残差为零时，**相加处**得到 `x`。如果输入有负数，经过最后的 ReLU 就不是原样输出了。区分这两个位置，才能看懂“恒等连接”的含义。

## 用四个输入验证两条分支

以下是单文件实验，不依赖 `d2l`。在已有 PyTorch 的环境中保存为 `block_demo.py` 并执行 `python block_demo.py`。代码只在 CPU 上做前向计算。

```python
import torch
from torch import nn

class Block(nn.Module):
    def __init__(self, cin, cout, stride=1):
        super().__init__()
        self.main = nn.Sequential(
            nn.Conv2d(cin, cout, 3, stride=stride, padding=1, bias=False),
            nn.BatchNorm2d(cout), nn.ReLU(),
            nn.Conv2d(cout, cout, 3, padding=1, bias=False),
            nn.BatchNorm2d(cout),
        )
        self.skip = nn.Identity()
        if stride != 1 or cin != cout:
            self.skip = nn.Sequential(
                nn.Conv2d(cin, cout, 1, stride=stride, bias=False),
                nn.BatchNorm2d(cout),
            )

    def forward(self, x):
        residual, shortcut = self.main(x), self.skip(x)
        if residual.shape != shortcut.shape:
            raise ValueError(f"{residual.shape} != {shortcut.shape}")
        return torch.relu(residual + shortcut)

if __name__ == "__main__":
    cases = [
        # 高、宽、输出通道、步幅、期望输出
        (6, 6, 3, 1, (4, 3, 6, 6)),
        (6, 6, 6, 1, (4, 6, 6, 6)),
        (6, 6, 6, 2, (4, 6, 3, 3)),
        (7, 5, 6, 2, (4, 6, 4, 3)),
    ]
    with torch.no_grad():
        for h, w, cout, stride, expected in cases:
            block = Block(3, cout, stride).eval()
            y = block(torch.randn(4, 3, h, w))
            assert tuple(y.shape) == expected
            print(tuple(y.shape))
```

Windows、Python 3.12.10、PyTorch 2.16.0+cpu 下，四行输出分别等于表中 `expected` 的四个元组。`eval()` 让批量规范化使用保留的统计量，`no_grad()` 关闭这段计算的梯度记录。没有训练模型，也没有比较准确率。

## 为什么 7 会变成 4

在膨胀率为 1 时，一维输出长度为 `floor((输入长度 + 2 × 填充 - 卷积核大小) / 步幅) + 1`。对高度 7：

1. 主分支第一层：`floor((7 + 2 - 3) / 2) + 1 = 4`。下一层步幅为 1，高度保持 4。
2. 快捷分支：`floor((7 - 1) / 2) + 1 = 4`。宽度 5 同理得到 3。

如果只看偶数尺寸，容易把下采样理解成整除 2。还要检查只改通道数、步幅仍为 1 的情况：此时高宽不变，但快捷分支仍需要把 3 个通道投影成 6 个。调试时先打印加法前两边的形状，再回查各自的卷积参数。

基础回顾：[图像卷积](/2022/08/16/深度学习-李沐-第六节-图像卷积/) · [PyTorch Conv2d 参数与输出形状](https://docs.pytorch.org/docs/stable/generated/torch.nn.Conv2d.html)。
