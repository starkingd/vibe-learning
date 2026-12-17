# Vibe Learning · 双模式学习页

本版在 [kyonefq/vibe-learning](https://github.com/kyonefq/vibe-learning) 的跨平台版本上增加网页和演示双模式，保留原项目的 MIT 许可与署名。

- 网页模式将翻步按钮固定在输入框上方，切换步骤时居中显示新增内容。
- 点击「演示」逐页阅读，长图支持「聚焦」和「全图」。返回网页时保留当前步骤。
- 点击「上一幅图」「下一幅图」跳过中间文字和剩余动画。演示中用左右箭头翻页，按 Shift 加左右箭头切图，按 Esc 返回网页。

## 连续追问

主对话和侧栏在生成回答时都能继续发消息。新问题立即出现在当前对话里，可单独撤回。默认等当前回答完成，再把同一位置积累的补充按顺序交给模型一起回答。点击「合并重答」会停止当前生成，把原问题和补充一起重新提交。手动停止后可点「继续回答」。

等待中的消息保存在当前标签页里，刷新或关闭页面可能丢失。完成回答后，原消息及其顺序随回答保存。

## 把追问放回原来的动画

1. 选中动画中的文字，在侧栏连续追问。已有的追问也可以使用。
2. 问完后按住「拖入动画」，把整条支线拖到原图或步骤编号上。松开后，模型会把问题、转折和结论整理成一段分步动画。也可以在支线整页点击「总结拓展过程，带回主线」。
3. 翻阅预览，核对每一步的来源轮次，用「对照原版」查看原内容。「调整」可改步骤和选取的问答，也可以选择「按原问答播放」。只拖单条时默认播放该条原问答。
4. 点击「保存并替换」后，动画播完会接回主线。在图中或演示顶栏点击「切换版本」，可以选回原版或其他版本。

保存后新增的追问不会自动改动旧版本。删除来源后会显示原步骤。

## 汇总成一条完整动画

1. 在顶栏点击「汇总」。项目首页默认选中原始问答、批注和复述。在分支页默认选中当前页和它下面的批注。可以逐页勾选其他来源，也可以写下想重点讲清的问题。
2. 点击「生成动画」。页面会按因果和先后关系整理材料，沿用主线的分步图格式。预览时点击「下一步」或按左右键，可连续浏览多幅图。
3. 点击「保存为新页」，在目录的「整理页」和地图里都能找到它。新页可以独立演示、继续追问和再做汇总。「查看来源」回到原页。

汇总使用所选页面的问答和图解摘录，长回答会截短。原对话和批注保留在来源页。整理页保存当时的结果，后续对话不会改动它。项目再次汇总时默认跳过此前的整理页，避免重复。

## 运行本版本

先安装 Node.js 18 或更高版本并登录所用的 Agent CLI。以 Codex 为例，在仓库外执行以下命令。

~~~sh
git clone https://github.com/starkingd/vibe-learning.git
cd vibe-learning
node serve.mjs --agent codex
~~~

学习记录保存在本机的 ~/.vibe-learning/ 目录下，仓库只包含程序、文档和测试。以下是上游项目的说明，其在线安装命令下载的是上游版本。

---

# Vibe Learning（跨平台 · 多 Agent Skill 版）

> 本仓库基于原项目 [**Tasihi89/vibe-learning**](https://github.com/Tasihi89/vibe-learning)（MIT License）改造与增强。
> 原版仅支持 macOS + Claude Code；本衍生版在保留原版极简界面、零第三方 npm 依赖和本地隐私特性的前提下，定位为**纯粹的跨平台多 Agent Skill**，支持 **Windows / macOS / Linux** 以及主流 Agent CLI。

想学什么，写一句话。AI 回答你的时候，会一边讲一边把背后的道理画成一张分步 SVG 图：有哪几样东西、它们怎么连、背后是哪条规律。

![首页：写一句想学的](docs/images/home.png)

![一步步翻的图：每页出一个变化，讲它的话就画在旁边](docs/images/step.png)

![翻到最后，整张图连起来](docs/images/answer.png)

---

## 设计原则（相比原版的变化）

1. **纯粹的 Agent Skill，不做成独立桌面软件**：
   - 不在网页里做 Agent 下拉框，也不编造任何模型列表。
   - **在哪个 Agent 里唤醒这个 Skill，就用哪个 Agent 和它当前对话的模型**：在 Claude Code 里用就走 Claude Code，在 Antigravity / Codex / Gemini CLI / OpenCode 里用就走对应工具。
   - 同一个 Agent 里换了模型再唤醒 Skill，后台服务会检测到运行配置变化并自动平滑重启，无缝跟随新模型。
2. **数据按 Agent 各自隔离，互不串库**：
   - 默认分别存放在 `~/.vibe-learning/<agent>/`（如 `~/.vibe-learning/claude/`、`~/.vibe-learning/agy/`、`~/.vibe-learning/codex/` 等），谁的记录归谁，清晰干净。
3. **三端跨平台（Windows / macOS / Linux）**：
   - 统一平台层 `platform.mjs`（三端打开浏览器、Windows 隐藏黑框后台运行、进程树清理、防 Windows 文件锁重命名重试、三端自动挂载 Skill）。
   - 提供 `install.sh`（macOS / Linux）与 `install.ps1`（Windows PowerShell）一键安装脚本，以及 GitHub Actions 三端矩阵 CI。
4. **顺手修复原版与社区已知问题**：
   - **修复 SVG `<use href="#id">` 图形空白 Bug**：原版 `DOMPurify` 默认配置会删掉 `<use>` 标签，导致模型用 `<defs>` + `<use>` 复用图形时画布出现大片空白；现安全放行内部 `#id` 引用（仍拦截外部链接）。
   - Claude Code 适配器改用 `--setting-sources ''` 替代已废弃的 `--safe-mode`。

---

## 支持的 Agent CLI

| Agent ID | 对应工具 | 说明 |
|---|---|---|
| `claude` | [Claude Code](https://claude.com/claude-code) | 原版默认，支持细粒度工具白名单沙箱 |
| `agy` | Antigravity CLI (`agy`) | 原生流式 NDJSON + `--sandbox` 权限隔离 |
| `codex` | OpenAI Codex CLI (`codex`) | 通过 `codex exec --json` 调用，沙箱隔离 |
| `gemini` | Google Gemini CLI (`gemini`) | 通过 `--output-format stream-json` 调用 |
| `opencode` | [OpenCode](https://opencode.ai) | 开源跨平台；只有 DeepSeek / OpenAI 兼容 API Key 或本地 Ollama 时推荐用它，自带工具调用 |
| `dsh` | DeepSeek Harness (`dsh`) | 自动扫描并选用支持当前渠道的无头 profile，通过官方 `--patch` 复用已有登录态与 `llm-pi-ai` 供应商；若无头 profile 缺第三方渠道插件，由 DSH 在唤醒 Skill 前自动补装或按提示运行 `dsh plugin --profile headless add <包名>` |

> **关于画图质量**：分步 SVG 图对模型的指令服从度要求很高（需同时输出合法 JSON、算准坐标并按 `<g data-step>` / `<g data-say>` 分层）。如果遇到翻页后图为空白或排版错乱，请在你的 Agent 对话中切换到更强的模型后重新唤醒本 Skill。

---

## 安装与使用

### 方式一：直接添加为 Skill（最推荐，Win / Mac / Linux 通用，需 Node.js >= 18）

本项目零第三方 npm 依赖、`SKILL.md` 就在根目录，可直接通过通用 `skills` 命令一键安装到你正在使用的 Agent（Claude Code / Antigravity / Codex / Gemini CLI / OpenCode）：

```bash
npx skills add kyonefq/vibe-learning -g
```

> Windows 若在 PowerShell 中连 GitHub 超时，先临时设置本机代理（如 `$env:HTTPS_PROXY="http://127.0.0.1:7890"`）或开启 TUN 模式后再执行。

### 方式二：一键脚本安装（适合尚未安装 Node.js 的环境）

**macOS / Linux：**
```bash
curl -fsSL https://raw.githubusercontent.com/kyonefq/vibe-learning/main/install.sh | bash
```

**Windows（PowerShell）：**
```powershell
irm https://raw.githubusercontent.com/kyonefq/vibe-learning/main/install.ps1 | iex
```

安装脚本会自动检查 Node.js（低于 18 会下载独立便携版，不动系统），并将本仓库挂载到本机已存在的 Agent `skills/` 目录中。

### 方式三：手动克隆挂载（Node.js >= 18）

```bash
git clone https://github.com/kyonefq/vibe-learning.git ~/.vibe-learning/skill
node ~/.vibe-learning/skill/setup.mjs
```

### 怎么启动

直接在你正在使用的 Agent 对话里说：
- **「打开 Vibe Learning」** 或 **「用 vibe-learning 学 XXX」**

Agent 会读取 `SKILL.md`，拉起本地服务并打开浏览器学习页，且自动跟随你当前正在使用的 Agent 与模型。

**手动命令行启动（调试用）：**
```bash
node serve.mjs --agent agy [--model <真实模型ID>] [--effort high]
node serve.mjs stop
```

---

## 安全边界说明

- **数据完全本地化**：所有学习记录只保存在 `~/.vibe-learning/<agent>/`。
- **权限差异**：Claude Code 与 `agy` 支持较细粒度的文件读写限制（默认仅允许读本项目目录与 `sources`，仅允许往 `files/` 写入，禁用终端命令）；其他 CLI 适配器遵循各自原生沙箱策略。

---

## 开发与测试

```bash
npm test   # 运行离线模拟 CLI 单元测试、Skill 挂载测试与服务热切测试（零 Token 消耗）
```

---

## 致谢与开源协议

- 感谢原作者 [Tasihi89/vibe-learning](https://github.com/Tasihi89/vibe-learning) 设计的学习体验、分步 SVG 规范与极简架构。
- 跨平台与多 Agent 适配过程中，参考了上游仓库社区 PR 及衍生实践的思路与踩坑经验（包括 PR #10、#12、#14、#19、#22 及社区 DSH 适配实践）。
- 本项目沿用原仓库的 **MIT License**，详见 [LICENSE](LICENSE)。
