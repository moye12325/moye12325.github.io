---
description: "从灰度图输入到十类输出，用 PyTorch 逐段检查 ResNet-18 风格网络的通道、下采样、全局平均池化和分类头。"
title: 深度学习-李沐-第七节-Residual Networks
date: 2022-08-16 15:00:46
updated: 2026-12-25 13:52:40
categories: [深度学习]
tags: ['PyTorch', 'Python', '深度学习']
---

为什么输入图像从 96×96 换成 224×224，最后一个全连接层的输入仍然是 512？关键在于最后的特征图有 512 个通道，而全局平均池化把每个通道压成了一个数。下面把一张图从入口跟到分类头。

这是《动手学深度学习》[残差网络](https://zh.d2l.ai/chapter_convolutional-modern/resnet.html)一节的整网复习笔记。单个块的加法与投影请先看[残差块的四组形状实验](/2022/08/16/深度学习-李沐-第七节-ResNet/)。本例沿用课程中的单通道输入和十分类设置，参考[原论文表 1](https://arxiv.org/abs/1512.03385)的四阶段布局，不是带预训练权重的 ImageNet 模型。

## 四个阶段怎么接

![通道或空间分辨率改变时，快捷路径也需调整形状](/images/qiniu/d3fc3ad6.png)

入口先用 7×7、步幅 2 的卷积，再接批量规范化、ReLU 和步幅 2 的最大池化。四个阶段各放两个基本块。第一阶段保留入口的通道数与分辨率；其余阶段只让第一个块下采样，第二个块保持形状。

| 经过的位置 | 输出通道 | 96×96 输入的空间形状 | 224×224 输入的空间形状 |
| --- | ---: | --- | --- |
| 入口 | 64 | 24×24 | 56×56 |
| 第一阶段 | 64 | 24×24 | 56×56 |
| 第二阶段 | 128 | 12×12 | 28×28 |
| 第三阶段 | 256 | 6×6 | 14×14 |
| 第四阶段 | 512 | 3×3 | 7×7 |
| 全局平均池化 | 512 | 1×1 | 1×1 |

按主路径计数，入口卷积 1 层、八个基本块各 2 层卷积、最后的分类层 1 层，共 18 层。这里不把投影支路的卷积计入主路径深度。

## 在 CPU 上逐段检查

把上一篇的完整 Python 示例保存为 `block_demo.py`，在同一目录新建 `net_demo.py`，内容如下。前者的四个测试位于 `if __name__ == "__main__"` 下，导入 `Block` 时不会执行。运行 `python net_demo.py` 即可，不需要 `d2l` 包、数据集或模型权重。

```python
import torch
from torch import nn
from block_demo import Block

def stage(cin, cout, stride):
    return nn.Sequential(Block(cin, cout, stride), Block(cout, cout))

net = nn.Sequential(
    nn.Sequential(
        nn.Conv2d(1, 64, 7, stride=2, padding=3, bias=False),
        nn.BatchNorm2d(64), nn.ReLU(),
        nn.MaxPool2d(3, stride=2, padding=1),
    ),
    stage(64, 64, 1),
    stage(64, 128, 2),
    stage(128, 256, 2),
    stage(256, 512, 2),
    nn.AdaptiveAvgPool2d((1, 1)),
    nn.Flatten(),
    nn.Linear(512, 10),
).eval()

with torch.no_grad():
    for size, sides in [(96, [24, 24, 12, 6, 3, 1]),
                        (224, [56, 56, 28, 14, 7, 1])]:
        x = torch.zeros(2, 1, size, size)
        expected = [(2, c, s, s) for c, s in
                    zip([64, 64, 128, 256, 512, 512], sides)]
        expected.extend([(2, 512), (2, 10)])
        for layer, shape in zip(net, expected, strict=True):
            x = layer(x)
            assert tuple(x.shape) == shape, (layer, x.shape, shape)
        print(size, tuple(x.shape))
```

Windows、Python 3.12.10、PyTorch 2.16.0+cpu 实测输出：

```text
96 (2, 10)
224 (2, 10)
```

每个样本有 10 个未归一化的类别分数，首维的 2 是批量大小。零输入与随机初始化只能验证网络连接和形状，不能衡量分类能力。

## 哪一层先出错

- **入口报通道不匹配**：这里的 `1` 表示灰度图。如果数据是 RGB，先核对张量是否按批量、通道、高、宽排列，再决定是否把首层改成接收 3 个通道。
- **阶段内的加法出错**：检查该阶段第一个块是否同时调整了主路径和快捷路径的步幅与通道。第二个块不要重复下采样。
- **最后一层矩阵维度不符**：如果跳过全局平均池化就展平，96×96 的输入会得到 `512 × 3 × 3 = 4608` 个特征，而不是 512。不要只为当前图像大小写死全连接层。

延伸阅读：[汇聚层与 LeNet](/2022/08/16/深度学习-李沐-第六节-汇聚层与卷积神经网络LeNet/)。
