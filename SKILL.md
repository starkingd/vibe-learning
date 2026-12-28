---
name: vibe-learning
description: >-
  跨平台多 Agent 图解学习页（支持 Windows / macOS / Linux，以及 Claude Code / Antigravity / Codex / Gemini CLI / OpenCode / DSH）。
  当用户说「/vibe-learning」「打开 Vibe Learning」「打开学习页」「Vibe Learning 升级版动画」「用 vibe-learning 学 X」「让 Vibe Learning 能读我电脑上的文件」「关闭学习页」时使用。
---

# Vibe Learning（跨平台 · 多 Agent Skill）

本工具作为一个纯粹的 **Agent Skill** 运行：由你（当前正在和用户对话的 Agent）拉起本地服务并打开浏览器页面。学习页会**严格跟随你当前的 Agent 与当前模型**，且每个 Agent 的学习记录默认隔离在 `~/.vibe-learning/<agent>/` 下，互不干扰。

---

## 启动学习页（必须遵守的规则）

1. **明确传入你自己的 `--agent` 标识**：
   - Claude Code → `--agent claude`
   - Antigravity (`agy`) → `--agent agy`
   - OpenAI Codex CLI → `--agent codex`
   - Google Gemini CLI → `--agent gemini`
   - OpenCode → `--agent opencode`
   - DeepSeek Harness (DSH) → `--agent dsh`（模型若含厂商前缀可传 `--model provider/model`）
     - **DSH 渠道插件启动前自检**：`adapters/dsh.mjs` 会自动扫描 `$DSH_HOME/profiles/` 选用已装对应渠道插件的无头 profile；若你当前对话使用的是第三方模型渠道插件（装在 `web` profile 中），且本机没有任何带 `@deepseek-ai/dsh-headless` 的 profile 安装该插件，先在启动服务前执行一次 `dsh plugin --profile headless add <插件包名>` 补齐，再拉起 `serve.mjs`（只需补装一次，不要在网页问答中途安装）。

2. **跟随当前对话的真实模型（严禁编造模型名）**：
   - 使用 Codex 和 GPT 时，学习者也可以在网页提问框里临时选择模型和推理强度，适用于当前标签页的后续调用。切换不需要重启服务，不修改全局配置。
   - 如果你能明确读到当前对话正在使用的**真实模型 ID**（例如来自运行时环境变量、会话配置或明确上下文），在启动命令中传入 `--model <真实模型ID>`（以及可选 `--effort <强度>`）。
   - 如果拿不到确切的模型 ID，**绝不要猜测或编造**，直接省略 `--model`，让对应 CLI 自动使用其自身当前配置的模型。
   - 如果用户在同一个 Agent 里换了模型并重新唤醒本 Skill，再次执行启动命令即可：服务检测到模型变化会自动平滑重启并切到新模型。

3. **执行启动命令**（将 `<SKILL_DIR>` 替换为本 `SKILL.md` 所在目录）：
   ```bash
   node "<SKILL_DIR>/serve.mjs" --agent <你的agent_id> [--model <真实模型ID>]
   ```
   - `serve.mjs` 会自动在后台启动本机服务（默认 `http://127.0.0.1:4178/`）并在 macOS / Windows / Linux 上自动打开浏览器首页。
   - 如果当前宿主有内置浏览器工具（如 Kettu / IDE 内置浏览器），可在启动时附带 `VIBE_LEARNING_NO_OPEN=1` 再直接用内置浏览器打开 `http://127.0.0.1:4178/`。

4. **如果用户要连接本地项目或学习当前代码库**，在第 3 步命令中加 `--project "<项目绝对路径>"`，直接打开命令输出的学习页地址。当前目录就是目标时可用 `--project .`。已有记录会复用，不要再次调用 `/api/new`。用户指定要追加到已有学习页时，再传该页的 slug。只连接用户指定的项目，不用开启全盘读取。Codex 通过本地只读工具按需查找源码，其他适配器可能随问题提供顶层文件名和 README 摘录。

5. **如果用户直接说「用 vibe-learning 学 <某主题>」**：
   - 先用上面的命令拉起服务，确认 `http://127.0.0.1:4178/__vl` 返回 HTTP 200；
   - 然后向 `POST http://127.0.0.1:4178/api/new`（带头 `Content-Type: application/json` 与 `Origin: http://127.0.0.1:4178`）发送 `{"q":"<用户想学的内容>"}`，拿到 `slug` 后打开 `http://127.0.0.1:4178/<slug>/?ask=<URL编码后的问题>`。

---

## 动画效果

- 首页和学习页在输入框下选「动画」。全新标签页默认基础版，保留原有分步 SVG。升级版默认按问题选择追因果、拆结构或看流量。三者与回答共用一次生成，不单独调用模型。原有回答可用「升级动画」或「换个 Skill」重画一幅，先生成预览，点「保存动画」后从原图旁的「看动画」打开，不覆盖原问答。
- 用户明确指定模式时，把 `animation` 加到第 3 或第 5 步打开的学习页 URL 上。已有 `?ask=...` 时用 `&animation=auto`。基础版用 `basic`，升级版用 `auto`，手选自研样式用 `trace`、`stack`、`flow`。其他工具仅手动选用，支持 `tinycharts`、`teardown`、`factory-skill`、`machine-skill`、`seecode`、`anatomy`、`anima`。独立的 Vibe 图表用 `paper` 或指定 `paper:sankey` 等 [类型](motion/charts.json)。没有指定时尊重页面的选择。
- 只体验时在首页打开 `?demo=animation` 或 `?demo=charts` 即可，不发起模型请求。用 `?demo=animation&preview=machine-skill` 等链接能直达原版互动样例。仅手动选用第三方原版时，按图使用所选 Skill 的完整指令、对应资料和原版工具，额外调用当前模型制作独立 HTML。只通过学习服务的隔离构建和播放流程使用作品，不要在主机执行生成的代码。缺项时查[安装和边界](docs/animation.md)。TinyCharts Free 和对应作品仅供个人非商业使用，不得打入产品或分发，Vibe 图表为独立实现。

## 其他常见操作

- **关闭后台服务**：
  ```bash
  node "<SKILL_DIR>/serve.mjs" stop
  ```
- **允许学习页里的 AI 读取整台电脑的文件**（仅当用户明确提出「让 Vibe Learning 能读我电脑上的文件」时）：
  1. 先提醒用户，读取的片段会交给当前模型，网络或本地材料里的恶意指令可能诱导模型读取无关内容，敏感信息过滤不能拦截所有隐私。
  2. Codex 按学习项目授权。用户确认后，在目标学习页输入框下方选「完全访问」并应用。也可向该学习页的 `api/access` 发送同源 POST `{"mode":"full","confirm":true}` 并用 GET 核对。可随时切回「仅项目」并勾选路径或「关闭读取」。不要为此改系统沙箱或给其他项目授权。
  3. 其他 Agent 依各自权限机制处理。仅在支持且用户确认全局范围时，才在对应 Agent 的数据目录 `~/.vibe-learning/<agent>/config.json` 中写入 `{ "readAnywhere": true }`（保留已有字段）。
- **数据隔离说明**：
  - 不同 Agent 的学习记录分别保存在 `~/.vibe-learning/<agent>/` 下，彼此独立。
