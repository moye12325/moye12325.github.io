---
description: "从四种下游输出读懂 BERT 微调，用 SNLI 句对分类说明前提、假设、分段编码和三分类头，附不下载模型的 Python 自检。"
title: 深度学习-李沐-第十四节-微调BERT
date: 2022-08-16 15:00:46
updated: 2026-12-25 13:42:18
categories: [深度学习]
tags: ['NLP', 'Transformer', '数据结构', '深度学习']
---

判断一句话是否合乎语法，只需要给整句一个标签。要从段落中找出“谁做了这件事”，却要指出答案从哪个位置开始、在哪个位置结束。微调 BERT 之前，先问清楚：**一个样本要交几个答案，每个答案对应什么位置？**

这是《动手学深度学习》的复习笔记。标题中的“第十四节”沿用本站旧笔记编号。本文核对的是中文在线版[针对序列级和词元级应用微调 BERT](https://zh.d2l.ai/chapter_natural-language-processing-applications/finetuning-bert.html)和[自然语言推断：微调 BERT](https://zh.d2l.ai/chapter_natural-language-processing-applications/natural-language-inference-bert.html)（2026-12-25 页面分别标为 19.6、19.7）。下文的四张图沿用旧笔记，句对自检是另写的教学示例。

## 四种任务分别读哪里

设批量为 `B`，补齐后的序列长度为 `L`，隐藏维度为 `H`。编码器返回形状为 `[B, L, H]` 的表示。以下用 `C` 表示类别数，输出形状指送入损失函数前的分数，不是最终标签。

### 单文本分类

例如 CoLA 判断一个英语句子的语言可接受性。给整段文本一个标签，可取开头 `[CLS]` 位置的表示，经过池化变换和分类层，输出 `[B, C]`。即使输入句子很长，一个样本仍然只有一个分类目标。

![单文本分类从首位置读取整段表示](/images/qiniu/3bf5d020.png)

### 句对分类和回归

给出两段文本，不代表一定要预测两个标签。SNLI 判断前提和假设之间的关系，输出三个类别的分数 `[B, 3]`；STS-B 则给语义相似度打分，标签在 0 到 5 之间，可用回归头输出 `[B, 1]`，配合均方误差。同一输入结构，对应的目标和损失不同。

![文本对共享编码器，用整对文本的表示预测一个结果](/images/qiniu/cd8e4402.png)

### 词元标注

做词性标注时，需要给每个待标注位置预测类别，输出 `[B, L, C]`。当一个单词被切成多个子词时，要约定只监督第一个子词，还是把词级标签扩展到子词。特殊标记和填充位置通常不参与标注损失。

![词元标注为不同位置分别给出类别分数](/images/qiniu/11bcf2f7.png)

### 抽取式问答

以 SQuAD v1.1 为例，答案是文档中的连续片段。假设文档是“小林在周五归还了地图”，问题是“谁归还了地图？”，期望截取“小林”。一种实现是输出两组 `[B, L]` 分数，分别对应起点和终点；解码时排除问题和填充位置，并保证起点不晚于终点。处理无答案问题还要另设规则。

![抽取式问答从文档区域预测答案起止位置](/images/qiniu/57b30573.png)

## SNLI：一对句子对应一个标签

[SNLI 数据集论文](https://aclanthology.org/D15-1075/)将自然语言推断写成三分类。下表是自拟中文例子，不是英文训练集原句。固定前提“有一只猫正在窗台上睡觉”，只替换假设：

| 假设 | 关系 | 判断依据 |
| --- | --- | --- |
| 有动物在睡觉。 | 蕴含（entailment） | 前提足以推出假设。 |
| 这只猫此刻没有在睡觉。 | 矛盾（contradiction） | 和前提对同一时刻的描述冲突。 |
| 这只猫是黑色的。 | 中立（neutral） | 前提没有提供颜色信息。 |

注意前提和假设有方向。“有动物在睡觉”不能推出“有一只猫正在窗台上睡觉”。训练、验证和推理时要保持两段的顺序和标签映射一致，不要用相似度替代推断关系。

## 先检查句对输入，不下载模型

在 D2L 示例里，前提和假设之间用分隔词元隔开。先给一个分类标记和两个分隔标记留出位置，再截断、补齐，记录有效长度。下面用字符串演示布局，超长时直接报错以显露边界；教材实现会截断较长的一侧。`[CLS]` 等是示意记法，实际运行必须用相应词表和分词器。

```python
def pack(premise, hypothesis, width):
    first = ["[CLS]", *premise, "[SEP]"]
    second = [*hypothesis, "[SEP]"]
    valid = len(first) + len(second)
    if valid > width:
        raise ValueError("reserve three special tokens")
    pad = width - valid
    tokens = first + second + ["[PAD]"] * pad
    segments = [0] * len(first) + [1] * len(second) + [0] * pad
    return tokens, segments, valid

p, h = ["cats", "sleep"], ["animals", "sleep"]
tokens, segments, valid = pack(p, h, 8)
assert tokens == ["[CLS]", "cats", "sleep", "[SEP]",
                  "animals", "sleep", "[SEP]", "[PAD]"]
assert segments == [0, 0, 0, 0, 1, 1, 1, 0]
assert valid == 7 and len(tokens) == len(segments) == 8
assert pack(p, h, 7)[0] == tokens[:7]
try:
    pack(p, h, 6)
except ValueError as exc:
    assert str(exc) == "reserve three special tokens"
else:
    raise AssertionError("overflow not detected")

labels = ("entailment", "contradiction", "neutral")
scores = [2.0, -1.0, 0.5]  # 手造的单样本分数，不是模型输出
assert len(scores) == len(labels) == 3
print(valid, labels[max(range(len(scores)), key=scores.__getitem__)])
```

Python 3.12.10 下输出 `7 entailment`。有效长度 7 包括特殊标记但不包括填充。分段编号 `0` 也用于第一段，不能靠它区分填充；实际编码时还需要把词元转为 ID，并用有效长度或注意力掩码排除填充。示例的类别排列是显式约定，接入已有模型时应读取其标签映射。

## 真正微调时还差什么

D2L 的分类器取编码器的 `[:, 0, :]`，通过预训练模型的隐藏层变换，再接三分类输出层。对每一对前提和假设，用真实关系标签计算分类交叉熵。全量微调更新预训练参数和新分类头；若冻结编码器只训练分类头，就应单独说明训练设置。

上面的自检只覆盖输入布局、长度边界与类别读取，没有加载权重、训练 SNLI 或评估准确率。做实验时应另记数据划分、模型与分词器版本、最大长度、冻结范围和评估指标。

回到概念：[自监督学习与四种下游输出](/2022/08/16/NLP自监督学习/) · [BERT 编码器和预训练](/2022/08/16/深度学习-李沐-第十四节-BERT_%20Bidirectional%20Encoder%20Representations%20from%20Transformers/)。
