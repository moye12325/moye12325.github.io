---
description: "在 Windows Terminal 里配置 PowerShell 7 和 Oh My Posh：找到当前宿主的 $PROFILE，备份后合并提示符设置，排查字体缺字和启动报错，并能恢复原配置。"
title: Windows Terminal + PowerShell 7 + Oh My Posh 美化折腾记
date: 2025-12-01 11:58:00
updated: 2026-12-25 10:59:15
categories: [工具配置]
tags: ['PowerShell', 'Windows Terminal', 'Oh My Posh', '终端美化']
---

我第一次折腾提示符时，想的是换个主题，结果先碰上了两个问题：打开新标签页后配置不生效，彩色分隔符中间还夹着问号。后来发现，这两件事得分开查。**Windows Terminal 管字体和显示，PowerShell 启动时加载配置，Oh My Posh 负责生成提示符。**

这次把旧记录改成一套可以回退的步骤，针对 **Windows 本机的 PowerShell 7**，不适用于 WSL 里的 Linux Shell。2026-12-25 核对环境：Windows Terminal 1.25.3131.0、PowerShell 7.6.11、WinGet 1.30.320。备份和恢复在临时文件上测试；Oh My Posh 部分对照[官方 Windows 安装说明](https://ohmyposh.dev/docs/installation/windows)和 [v33.4.4 发布页](https://github.com/JanDeDobbeleer/oh-my-posh/releases/tag/v33.4.4)，没有在这台机器上重装或实测渲染。

## 先认清当前标签页

在 [Windows Terminal](https://learn.microsoft.com/en-us/windows/terminal/install) 里打开 **PowerShell** 标签页。不要只看标签名，运行：

```powershell
$PSVersionTable.PSVersion
$Host.Name
$PROFILE.CurrentUserCurrentHost
Get-Command pwsh, oh-my-posh -CommandType Application -ErrorAction SilentlyContinue |
    Select-Object Name, Source
```

如果版本显示 `5.1`，当前仍是 Windows PowerShell。已装 PowerShell 7 就运行 `pwsh`，再查一遍；找不到 `pwsh` 才需要安装。下面两条命令**只执行缺少的那一条**，确认 WinGet 显示的包名和来源后再继续：

```powershell
winget install --id Microsoft.PowerShell --exact --source winget
winget install --id JanDeDobbeleer.OhMyPosh --exact --source winget
```

安装后重新打开 Terminal，进入 PowerShell 7，再运行 `oh-my-posh version`。如果命令仍找不到，先核对应用是否安装、终端是否读取了新的 PATH，不要反复改启动脚本。已有安装需要升级时，先完成下文备份，再按[微软的 PowerShell 安装说明](https://learn.microsoft.com/en-us/powershell/scripting/install/install-powershell-on-windows?view=powershell-7.6)或对应安装渠道升级。

## 改配置前，先备份

PowerShell 7 控制台的当前用户配置通常在 `Documents\PowerShell\Microsoft.PowerShell_profile.ps1`。Windows PowerShell 5.1 用的是 `Documents\WindowsPowerShell`，VS Code 的 PowerShell 扩展宿主也可能使用另一份文件。文档目录还可能被重定向，所以**以目标窗口的 `$PROFILE.CurrentUserCurrentHost` 输出为准**，不要照抄别人的绝对路径。参见微软的 [PowerShell 配置文件说明](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_profiles?view=powershell-7.6)。

在目标窗口执行下面这段，先保留这个窗口，等新窗口验证完再关。已有文件只做备份，不写入内容；没有文件才新建。若报错，先停下来检查路径和权限。

```powershell
$profilePath = $PROFILE.CurrentUserCurrentHost
$backup = $null
if (Test-Path -LiteralPath $profilePath -PathType Leaf) {
    $backup = "$profilePath.$(Get-Date -Format 'yyyyMMdd-HHmmss-fff').bak"
    [IO.File]::Copy($profilePath, $backup, $false)
    "备份位置：$backup"
} else {
    [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($profilePath)) | Out-Null
    New-Item -ItemType File -Path $profilePath -ErrorAction Stop | Out-Null
    "新建文件：$profilePath"
}
```

记下实际备份位置。如果你还维护着自定义主题 JSON，升级前把它也单独备份；上面只复制了启动脚本。备份可能包含私人配置，不要上传到公开仓库。

## 只合并一段初始化代码

先用 `Get-Command oh-my-posh -CommandType Application` 确认路径指向你安装并信任的程序。运行 `notepad $profilePath`，搜索 `oh-my-posh init`。已有这一行就修改原位置，没有才在末尾添加。保留原有的别名、模块和快捷键，不要拿示例覆盖整个文件。

```powershell
if (Get-Command oh-my-posh -CommandType Application -ErrorAction SilentlyContinue) {
    oh-my-posh init pwsh | Invoke-Expression
}
```

这里的 `Invoke-Expression` 会执行本机程序生成的初始化代码，不能把来源不明的脚本交给它。先按[官方 Shell 配置](https://ohmyposh.dev/docs/installation/shell)试默认提示符，无需先装 `posh-git` 或重装 `PSReadLine`。保存后另开一个相同的 PowerShell 7 标签页，看是否有启动错误、提示符是否变化。

想换主题时，再按[主题配置说明](https://ohmyposh.dev/docs/installation/customize)给原来的 `init pwsh` 加 `--config`，指向自己保存的主题文件。例如，只有 `Test-Path -LiteralPath "$HOME/mytheme.omp.json"` 返回 `True` 时，才把原来的初始化行换成：

```powershell
oh-my-posh init pwsh --config "$HOME/mytheme.omp.json" | Invoke-Expression
```

别再加第二条初始化命令，也不要假设每种安装方式都有 `$env:POSH_THEMES_PATH`。

## 有颜色，但图标变成方框或问号

![旧版提示符局部：时间和耗时旁的符号显示为问号](/images/qiniu/20251201115836486.png)

这是旧截图。单凭菱形或问号不能认定是主题设计。先按 [Oh My Posh 字体说明](https://ohmyposh.dev/docs/installation/fonts)安装支持所需字形的 Nerd Font，例如 `oh-my-posh font install meslo`。然后到 **Windows Terminal → 设置 → 当前 PowerShell 配置文件 → 外观 → 字体**，选刚装好的字体并保存。只装字体、不在[对应配置文件的外观设置](https://learn.microsoft.com/en-us/windows/terminal/customize-settings/profile-appearance)里选用，当前窗口可能仍用原字体。

如果只在某个主题出问题，先切回默认提示符对比。如果只是看不到 Git 分支，进仓库运行 `git status -sb`，确认当前目录和分支，再看主题有没有 Git 段。分支操作见 [Git 常用命令速查](/2025/12/04/Git常用命令/)。

## 新窗口报错，怎么撤回

如果旧窗口还在，优先用它恢复。如果已经关了，从 Terminal 打开 `pwsh -NoProfile`，确认当前宿主和路径与原来一致，再把 `$profilePath` 设为原文件的完整路径，把 `$backup` 设为刚才记下的备份完整路径。

- **原来有配置**：先核实两个路径，下面的操作会用备份覆盖当前文件。若刚刚还有其他改动，先另存或手工合并。

```powershell
if ($backup -and (Test-Path -LiteralPath $backup -PathType Leaf)) {
    [IO.File]::Copy($backup, $profilePath, $true)
} else {
    throw '找不到备份，请核对路径。'
}
```

- **原来没有配置**：没有备份是正常的。用编辑器只移除刚添加的初始化段，保留其他内容。

最后另开普通标签页复查。如果受组织策略限制无法加载脚本，先向管理员确认，不要为了换提示符绕过策略。其他环境问题见[开发环境排错指南](/guides/dev-environment/)。
