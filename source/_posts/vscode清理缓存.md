---
description: "VS Code 窗口空白、GPU 渲染异常或启动故障时，如何区分可重建缓存和用户数据？本文说明 Windows、macOS、Linux 的缓存路径与安全边界，避免误删设置、扩展和工作区状态。"
title: VS Code 清理缓存指南：Windows、macOS、Linux 安全步骤
date: 2025-11-25 14:15:07
updated: 2026-12-22 12:00:00
categories: [开发工具]
tags: ['VSCode', 'Windows', 'macOS', 'Linux', '缓存']
---

VS Code 窗口卡顿或升级后显示异常时，先试命令面板中的 `Developer: Reload Window`。如果是升级后的空白窗口，可以用 `code --disable-gpu` 检查 GPU 加速是否相关。确认要清理前，先保存文件并完全退出 VS Code。

**缓存和用户数据不是一回事。** `Cache`、`Code Cache` 等通常可再生成；设置、扩展、工作区状态和扩展数据不应统称“缓存”。不要删除整个 `Code`、`User`、`.vscode` 或扩展目录来尝试提速。

## 按症状选择最小措施

| 情况 | 建议操作 |
| --- | --- |
| 一个窗口或扩展暂时无响应 | 运行 `Developer: Reload Window`；检查开发者工具错误 |
| 更新后窗口空白或渲染异常 | 重启；用 `code --disable-gpu` 作对照；确认后才单独检查 `GPUCache` |
| 启动异常且已排除扩展 | 完全退出程序后，逐个检查下面列出的应用缓存目录 |
| 怀疑扩展问题 | 暂时运行 `code --disable-extensions`，再逐个排查扩展；不删除整个扩展安装目录 |

VS Code 官方 FAQ 提到：若升级后窗口空白，可以检查并删除 `GPUCache`，也可尝试 `--disable-gpu`。[VS Code 官方 FAQ](https://code.visualstudio.com/docs/supporting/faq) 清缓存不是所有卡顿问题的通用解法。

## 各平台缓存目录

请先完全退出 VS Code，在文件管理器中打开对应位置，并只删除确认存在且与故障相关的缓存子目录。Stable、Insiders、便携模式或使用 `--user-data-dir` 的实例可能使用不同目录。

- **Windows**：`%APPDATA%\Code\Cache`、`%APPDATA%\Code\CachedData`、`%APPDATA%\Code\Code Cache`、`%APPDATA%\Code\GPUCache`。
- **macOS**：`~/Library/Application Support/Code/Cache`、`CachedData`、`Code Cache`、`GPUCache`。
- **Linux**：`~/.config/Code/Cache`、`CachedData`、`Code Cache`、`GPUCache`。

若只怀疑 GPU 渲染，先只处理 `GPUCache`。如不确定数据目录，先在 VS Code 执行 `code --locate-user-data-dir` 查看目录，再核对其用途；不要假定自定义启动方式也使用默认路径。[VS Code 命令行文档](https://code.visualstudio.com/docs/configure/command-line)

## 不要误删的目录

- `User/settings.json`、键盘快捷键、代码片段和用户配置不是临时缓存。
- `User/workspaceStorage` 保存工作区关联状态；`User/globalStorage` 可能包含扩展数据和本地状态。随意清理可能丢失工作区信息、扩展数据或会话状态。
- `%USERPROFILE%\.vscode\extensions`（macOS/Linux：`~/.vscode/extensions`）是已安装扩展，不是通用缓存目录；先禁用扩展定位问题。
- 项目里的 `.vscode/` 常包含调试配置、任务和工作区设置，删除它不会清理全局应用缓存。
- 删除完整用户数据目录可能造成设置、配置、状态或扩展丢失。确需重置时先按官方说明备份。[VS Code 备份与同步文档](https://code.visualstudio.com/docs/configure/settings-sync)

清理后重启并检查原问题是否仍能复现。如没有改善，记录 VS Code 版本、系统、复现步骤和启用的扩展，再按问题调查；不要反复清空所有目录。

## 常见问题

### VS Code 缓存需要定期清理吗？

通常不需要。缓存会在需要时重新生成；只在出现空白窗口、渲染异常等具体症状时，先按上面的步骤检查，不要把定期删除缓存当作提速维护。

### 清理缓存会删除设置或扩展吗？

只清理明确的 `Cache`、`Code Cache` 或 `GPUCache` 子目录，与删除整个用户数据目录不同。不要删除 `User`、`globalStorage`、`workspaceStorage` 或扩展目录来代替缓存清理；这些位置可能保存设置、工作区状态或扩展数据。

### 找不到文中的缓存路径怎么办？

Stable、Insiders、便携版、Snap/Flatpak 和使用 `--user-data-dir` 的实例可能使用不同目录。先运行 `code --locate-user-data-dir` 查看当前实例的数据目录，再确认其中具体子目录的用途；不要直接套用另一种安装方式的路径。

## 延伸阅读

- [WSL2 中 Git TLS 握手失败的排查指南](</2025/06/09/WSL2 中 `git pull` 失败的 TLS 握手错误排查与解决/>)
- [开发环境与 Git 排错指南](/guides/dev-environment/)
