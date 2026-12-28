# Vibe Learning 使用指南

[返回仓库首页](../README.md) · [连接项目](#从本地项目开始) · [图解与追问](#从一个问题到一堂课) · [切换工具](#接入你的-agent) · [演示快捷键](#常用操作)

## 快速开始

可以先[在线试用三套免费互动动画](https://starkingd.github.io/vibe-learning/)，也可以[学习月球轨道的三步图解](https://starkingd.github.io/vibe-learning/moon.html)。在本机提出自己的问题时，选择「动画」里的「升级版」，即可自动选图或指定一种。详见[动画说明](animation.md)。

支持 **Windows、macOS 和 Linux**。准备好 **Git、Node.js 18+**，并先登录一个[支持的 Agent](#接入你的-agent)。以 Codex 为例，在终端运行以下命令即可启动，无需安装 npm 依赖。

```bash
git clone https://github.com/starkingd/vibe-learning.git
cd vibe-learning
node serve.mjs --agent codex
```

浏览器会自动打开 [本机学习页](http://127.0.0.1:4178/)。输入一个问题，按 <kbd>Enter</kbd> 开始。需要停止后台服务时，在仓库目录运行 `node serve.mjs stop`。

<details>
<summary><strong>预览应用首页</strong> · 亮色与暗色随系统切换</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/home-dark.png">
  <img src="images/home.png" width="100%" alt="Vibe Learning 首页，输入想弄懂的问题，或从下方的学习项目继续">
</picture>

</details>

<details>
<summary><strong>想在 Agent 对话里直接唤醒？</strong></summary>

在已经克隆的仓库目录运行 `node setup.mjs`。它会为检测到的 Agent 建立 Skill 目录链接。保留这个仓库目录，之后可以直接说「打开 Vibe Learning」或「用 Vibe Learning 学轨道运动」。

如果已有同名的普通目录，脚本会跳过它。已有的同名符号链接可能被改为指向当前仓库。详见 [Skill 说明](../SKILL.md) 和 [挂载逻辑](../platform.mjs)。

</details>

<details>
<summary><strong>还没有 Node.js？</strong> 使用安装脚本</summary>

脚本会检查 Node.js，必要时下载便携版，并尝试挂载 Skill。以下命令指定本仓库，适用于首次安装。已有其他版本时，优先使用上面的克隆方式，在独立目录里运行。

**Windows · PowerShell**

```powershell
$env:VIBE_LEARNING_REPO = "starkingd/vibe-learning"
Invoke-WebRequest "https://raw.githubusercontent.com/starkingd/vibe-learning/main/install.ps1" -OutFile "install.ps1"
.\install.ps1
```

**macOS · Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/starkingd/vibe-learning/main/install.sh -o install.sh
VIBE_LEARNING_REPO=starkingd/vibe-learning bash install.sh
```

运行前可先查看 [Windows 安装脚本](../install.ps1) 或 [macOS / Linux 安装脚本](../install.sh)。

</details>

## 从本地项目开始

在首页点 **连接本地项目**，选择文件夹或粘贴绝对路径。已有学习记录会直接打开，首页写到一半的问题会带进输入框。也可以在学习页顶部添加更多项目。

如果你已经在项目目录里，直接运行下面的命令，把脚本路径换成 Vibe Learning 的实际安装位置。

```bash
node "/path/to/vibe-learning/serve.mjs" --agent codex --project .
```

在 Codex 学习页里，点输入框下方的 **＋** 添加目录，点旁边的权限名称调整范围。主线和各条追问共用这个学习项目的设置。

| 源码权限 | Vibe Learning 可以提供的资料 |
| --- | --- |
| 关闭读取 | 停用本地源码工具，历史问答和已有资料路径仍保留 |
| 仅项目（默认） | 新连接的目录和你勾选的资料。旧项目首次使用时，请勾选需要读取的路径 |
| 完全访问 | 可跨目录按需读取本机普通源码和文本，仍受系统权限和文件过滤限制 |

点 **最近读取** 可查看本次服务启动后最近 20 次尝试的文件和行号。切换范围会撤销当前回答的读取凭证，已发送的片段无法收回。

> 每次提问只按需取文件片段。读取的内容会交给当前模型。外部资料可能诱导模型读取无关文件，敏感信息过滤也可能遗漏。此设置只管理 Vibe Learning 的源码工具，其他 CLI 工具仍遵循各自配置。断开项目会保留原文件和历史问答。

## 从一个问题到一堂课

> 月亮一直受到地球引力，为什么没有掉到地面上？

![月球轨道示例，左边的图一步步画出速度方向、地球引力和弯曲轨迹，右边追问把速度减半会发生什么](images/orbit.png)

| 想做什么 | 在学习页里这样做 |
| --- | --- |
| **看清一个变化** | 从左侧「本页动画」按名称跳转，窄屏或演示时点「动画目录」。点「下一步」，看月球原来的运动方向、地球引力和弯曲轨迹依次出现。说明紧挨着变化，已讲过的内容逐渐变淡。 |
| **沿着疑问追下去** | 点「追问这一步」或选中「向前运动」，在侧栏问「把速度减半会怎样？」。AI 回答时可以继续补充，或点「合并重答」让它带着补充重新讲。 |
| **改写原来的一步** | 按住「拖入动画」，把整条支线拖回原步骤。先看展开版怎样接上前后两步，再点「保存并替换」。之后仍可切换版本、恢复原图。 |
| **整理成一堂课** | 点「汇总」，选择主线与相关批注，写下希望讲清的重点。预览后点「保存为新页」，得到一页独立的动画，来源对话仍保留。 |

项目首页默认汇总原始问答、批注和复述。打开某条批注再汇总，默认只选择这条支线及其子页。整理页可以继续追问，也可以从目录或地图重新打开。

> [!TIP]
> 想检验自己是否真的懂了？点回答右上角的「复述」，先用自己的话讲一遍，再让 AI 画出你的理解，找出还没讲通的地方。

## 接入你的 Agent

使用 Codex 和 GPT 时，点提问框里的模型名或强度即可调整。选择从下一次生成开始生效，首页开题、侧栏追问和动画汇总都使用该标签页的设置。点「恢复默认」回到启动配置，其他模型不显示此控件。

将启动命令中 `--agent` 后的值换成你正在使用的工具。模型和推理强度可以通过 `--model`、`--effort` 指定，具体支持情况取决于对应适配器。

| 工具 | 参数 | 工具 | 参数 |
| --- | --- | --- | --- |
| Codex CLI | `codex` | Claude Code | `claude` |
| Gemini CLI | `gemini` | Antigravity CLI | `agy` |
| OpenCode | `opencode` | DeepSeek Harness | `dsh` |

**记录与隐私**　学习记录默认分开保存在 `~/.vibe-learning/<agent>/`。提问、生成动画和汇总时，相关材料会交给所选 CLI 处理。数据是否发送到远端、可访问哪些文件，取决于该工具的模型、配置和权限。

**并行追问**　主线与不同分支可以同时回答，各自独立停止。同一分支的补充会合并到下一轮。侧栏只带当前引用、近期问答和相关背景，节省重复输入。待回答消息临时保存在当前标签页，关闭或刷新可能丢失。汇总使用所选问答和图解的摘录，长回答会截短，保存前可以对照来源。

## 常用操作

| 操作 | 网页模式 | 演示模式 |
| --- | --- | --- |
| 翻一步 | 底部「上一步」「下一步」 | <kbd>←</kbd> / <kbd>→</kbd> |
| 切换整幅图 | 「上一幅图」「下一幅图」 | <kbd>Shift</kbd> + <kbd>←</kbd> / <kbd>→</kbd> |
| 切换阅读方式 | 顶栏「演示」 | <kbd>Esc</kbd> 返回网页，保留当前步骤 |
| 查看长图 | 翻步时自动居中 | 「聚焦」或「全图」 |

<details>
<summary><strong>开发、测试与项目结构</strong></summary>

- [首页](../home.html) 和 [学习页](../template.html) 负责提问、图解、批注和演示。
- [本机服务](../serve.mjs) 通过 [适配器](../adapters) 调用 Agent。
- [回答格式](../answer-spec.md) 定义分步动画，[数据结构](../schema.md) 说明项目如何保存，[设计记录](design.md) 解释交互选择。

运行 `npm test` 可执行离线测试。已安装 Chrome 时，还可以对现有学习项目做页面检查，将末尾的项目目录换为本机实际路径。

```bash
npm test
node check.mjs /path/to/learning-project
```

</details>


## 常见问题

**浏览器没有自动弹出怎么办？**　打开终端输出的本机地址。默认端口是 4178。如果已被其他程序占用，在启动前设置环境变量 `VIBE_LEARNING_PORT`，之后用同一个端口停止服务。

**打开后没有之前的项目？**　先确认启动命令里的 `--agent` 和上次一致。默认情况下每种工具的记录分开保存。若曾设置 `VIBE_LEARNING_HOME` 或 `--home`，请确认仍指向同一目录。

**怎样更新？**　用 Git 克隆的用户可在仓库里运行 `git status`，确认工作区干净后运行 `git pull --ff-only`，再用原来的启动命令打开。先保存未发出的追问。
