---
description: "用 Java 按位统计数位差，解释为什么每次加上已见个数减去同位同值个数，以及为什么答案要用 long；附 Python 枚举对照测试。"
title: LeetCode3153. 所有数对中数位差之和
date: 2024-08-30 10:50:37
updated: 2026-12-25 16:16:29
categories: [数据结构与算法]
tags: ['Git', 'Java', 'LeetCode']
---
给定一组十进制位数相同的正整数，求所有下标对 `i < j` 的数位差之和。这里的差指**有几个位置的数字不同**，不是两个数相减。例如 19 和 10 只差一个位置，19 和 20 差两个位置。

## 先手算一遍：每一列可以独立计数

以 `[13, 23, 12]` 为例。逐对比较，13 和 23 差一位，13 和 12 差一位，23 和 12 差两位，合计 4。换个顺序，依次读入每个数，只跟前面的数比较：

| 当前值 | 前面有几个数 | 个位新增 | 十位新增 | 累计 |
| --- | ---: | ---: | ---: | ---: |
| 13 | 0 | 0 | 0 | 0 |
| 23 | 1 | 1 − 1 = 0 | 1 − 0 = 1 | 1 |
| 12 | 2 | 2 − 0 = 2 | 2 − 1 = 1 | 4 |

读到 12 时，前两个数的个位都是 3，没有一个是 2，所以个位贡献 2。十位已有一个 1，只贡献 1。

## Java：先结算，再记入当前数字

`seen[pos][digit]` 表示之前有多少个数在该位上也是这个数字。读到下标 `k` 时，恰有 `k` 个更早的下标，减掉相同的就是不同的。每对下标只在读到较晚的那个数时比较一次，不需要再除以二。

```java
class Solution {
    public long sumDigitDifferences(int[] nums) {
        int width = Integer.toString(nums[0]).length();
        int[][] seen = new int[width][10];
        long answer = 0L;
        for (int k = 0; k < nums.length; k++) {
            int x = nums[k];
            for (int pos = 0; pos < width; pos++) {
                int digit = x % 10;
                answer += k - seen[pos][digit];
                seen[pos][digit]++;
                x /= 10;
            }
        }
        return answer;
    }
}
```

设数组长度为 `n`，每个数有 `m` 位。时间复杂度是 `O(n × m)`，额外空间是 `O(10 × m)`。按位统计不会改动输入数组。这里依赖题设的等长正整数条件，不为不同长度的数约定前导零。

**答案为什么用 long？** 如果有 50,000 个 1 和 50,000 个 2，仅这一位就有 `50,000 × 50,000 = 2,500,000,000` 个不同对，超出了 Java 有符号 `int` 的最大值。一次新增量能放进 `int`，不代表总和也能。

## Java：小样本的枚举基准

题目允许最多 100,000 个数，每个数小于十亿。下面的双循环要做 `O(n² × m)` 的工作，只适合小输入，用它来检查计数方法即可。

```java
class Reference {
    static long sumDigitDifferences(int[] nums) {
        long total = 0L;
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {
                int a = nums[i], b = nums[j];
                while (a > 0) {
                    if (a % 10 != b % 10) total++;
                    a /= 10;
                    b /= 10;
                }
            }
        }
        return total;
    }
}
```

## 用 Python 把两种算法对照起来

枚举时直接比较字符串，计数时用整数拆位，避免两边共用同一段拆位逻辑。下面穷举 4 个候选数构成的长度为 2 到 5 的数组，包含重复值和个位为零的情况。最后的大数组只跑计数版，期望值用上面的乘法得到。

```python
from itertools import combinations, product


def reference(nums):
    return sum(a != b for x, y in combinations(nums, 2)
               for a, b in zip(str(x), str(y)))


def count(nums):
    seen = [[0] * 10 for _ in str(nums[0])]
    total = 0
    for k, x in enumerate(nums):
        for row in seen:
            x, digit = divmod(x, 10)
            total += k - row[digit]
            row[digit] += 1
    return total


assert count([13, 23, 12]) == 4
assert count([10] * 4) == 0
for size in range(2, 6):
    for nums in product([10, 12, 20, 23], repeat=size):
        assert count(nums) == reference(nums), nums
assert count([1] * 50_000 + [2] * 50_000) == 2_500_000_000
```

正常运行没有输出。若把计数更新挪到累加之前，当前数就会和自己比较，第一组断言就会失败。
