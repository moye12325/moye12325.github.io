---
description: "从可信的 PyTorch state_dict 重建模型，按 opset 18 导出 ONNX，再用 ONNX Runtime CPU 逐元素对照输出，定位形状与算子兼容问题。"
title: PyTorch `.pth` 转 ONNX：从模型训练到跨平台部署
date: 2025-02-17 02:20:43
updated: 2026-12-25 11:31:35
categories: [Python开发]
tags: ['PyTorch', 'Python', 'TensorFlow', '性能优化', '机器学习', '深度学习']
---

`.pth` 只是文件名后缀。把它改成 `.onnx` 不会生成计算图；就算导出成功，两个模型输出的形状相同，也不代表数值相同。下面用一个不需要下载权重的例子，把加载、导出和验证分开检查。

## 先确认手里有什么

- **只有参数字典 `state_dict`**：需要原模型定义和构造参数，包括输入特征数、类别数。先用 `strict=True` 对齐键和尺寸。参数能匹配也不能证明 `forward` 逻辑没变。
- **训练检查点**：按训练代码的保存约定取出模型权重，例如 `checkpoint['model_state_dict']`。优化器状态不是模型参数。
- **完整对象或来源不明**：不要为消除报错而关闭加载保护。请提供方用原环境导出可信的参数字典和模型代码。`weights_only=True` 不能替代来源核验。见 [PyTorch 保存和加载模型](https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html)。

如果文件的作用是给解释器添加搜索目录，那是另一种同名文件，见 [Python 模块路径中的 .pth](/2025/11/24/Python模块导入报错-.pth到生产环境/)。

## 最小实验：先比结构，再比数值

验证环境：Windows、Python 3.12.10、PyTorch 2.16.0+cpu、ONNX 1.24.0、ONNX Script 0.7.2、ONNX Runtime 1.32.0、NumPy 2.5.5。使用 CPU，未安装 torchvision。请在独立环境中准备这些依赖。这里选用 opset 18 是为了固定实验条件，实际值应由导出器和目标运行时共同支持。

把整段保存为 `export_check.py` 运行。它只在临时目录里写入自己生成的权重和模型，退出后不保留文件。随机权重只用于检查转换，不代表任何训练结果。

```python
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
import onnx
import onnxruntime as ort
import torch
from torch import nn


def make_model():
    return nn.Sequential(nn.Linear(4, 3), nn.ReLU())


torch.manual_seed(7)
with TemporaryDirectory() as folder:
    weights = Path(folder) / 'demo.pth'
    target = Path(folder) / 'demo.onnx'
    torch.save(make_model().state_dict(), weights)
    model = make_model()
    state = torch.load(weights, map_location='cpu', weights_only=True)
    model.load_state_dict(state, strict=True)
    model.eval()
    x = torch.randn(2, 4)
    with torch.no_grad():
        expected = model(x).numpy()

    torch.onnx.export(
        model, (x,), str(target), dynamo=True, opset_version=18,
        input_names=['features'], output_names=['scores'], external_data=False,
    )
    graph = onnx.load(str(target))
    onnx.checker.check_model(graph)
    versions = {op.domain: op.version for op in graph.opset_import}
    assert versions[''] == 18
    session = ort.InferenceSession(str(target), providers=['CPUExecutionProvider'])
    actual = session.run(['scores'], {'features': x.numpy()})[0]
    assert actual.shape == expected.shape == (2, 3)
    assert np.isfinite(expected).all() and np.isfinite(actual).all()
    np.testing.assert_allclose(actual, expected, rtol=1e-5, atol=1e-6)
    print('opset:', versions[''], 'shape:', actual.shape,
          'max abs error:', np.max(np.abs(actual - expected)))
```

本机这一次输出为 `opset: 18 shape: (2, 3) max abs error: 0.0`，只对应这组输入和运行环境。

这里的 `eval()` 切换推理行为（例如关闭 Dropout），`no_grad()` 关闭梯度记录。`external_data=False` 适合这个小模型；大模型若导出了外部权重文件，部署时要保留相对路径一起复制。详见 [torch.onnx.export](https://docs.pytorch.org/docs/2.16/onnx.html)。

[ONNX checker](https://onnx.ai/onnx/api/checker.html) 用来检查模型结构；[ONNX Runtime](https://onnxruntime.ai/docs/api/python/api_summary.html) 则实际执行图。上面的断言检查默认域 opset、输出形状、有限值和逐元素误差。示例的容差是这次 FP32 对照的验收条件，不应直接套到半精度或量化模型上。

## 两个容易误判的失败

1. **换一个批次就报维度错误。** 示例没有指定动态形状，输入固定为 `[2, 4]`。把最后一次推理中的 `x.numpy()` 换成 `x[:1].numpy()`，批次就从 2 变成了 1，实测运行时提示 `Got: 1 Expected: 2`。若部署要求可变批次，用 `dynamo=True` 对应的 `dynamic_shapes` 明确约束，再逐个验证目标批次。
2. **抓取计算图成功，翻译成 ONNX 仍然失败。** 在相同环境和导出参数下，另用只返回 `torch.linalg.eigvals(x)` 的模块和输入 `torch.eye(3)` 做对照。实测翻译阶段出现 `ConversionError`，底层提示找不到 `aten.linalg_eig.default` 的映射。这是该版本组合的结果，不代表所有版本都不支持。应先找出失败的算子，检查目标版本及等价实现，再回归数值。

真正交付前，用代表性样本对齐预处理、通道顺序、输出含义与后处理，并在目标设备和实际执行后端上重复验证。单个 CPU 样例不能证明跨平台加速，也不能替代[验证集上的模型精度评估](/2025/02/18/深度学习模型精度优化指南：从数据预处理到混合精度训练/)。
