<p align="center">
  <a href="https://starkingd.github.io/vibe-learning/"><picture>
    <source media="(max-width: 640px)" srcset="docs/images/cover-mobile.svg">
    <img src="docs/images/cover.svg" width="100%" alt="Vibe Learning · 让 AI 边讲边画，哪一步都能追问。点击体验月球轨道图解。">
  </picture></a>
</p>

<p align="center">
  <a href="https://starkingd.github.io/vibe-learning/"><strong>在线试学</strong></a> · <a href="#快速开始">启动</a> · <a href="docs/guide.md">指南</a> · <a href="CHANGELOG.md">更新</a> · <a href="README.en.md">English</a>
</p>

**Vibe Learning** 让 AI 画出分步图解。你可以随时追问，把解释插回原图。

## 月亮为什么没撞上地球？

[打开三步图解](https://starkingd.github.io/vibe-learning/)，翻到第 2 步，点 **「速度慢两成，会撞上地球吗？」**。看完新的轨道，点 **「加入主线」**，三步讲解就变成了四步。

<p align="center">
  <a href="https://starkingd.github.io/vibe-learning/"><picture>
    <source media="(max-width: 640px)" srcset="docs/images/lesson-mobile.png">
    <img src="docs/images/lesson.png" width="100%" alt="月球轨道互动样例的第二步，蓝色箭头表示初速度，黄色弧线表示实际轨迹，可以继续追问">
  </picture></a>
</p>

在线样例使用预设讲解，无需登录，也不调用模型。**本机版可以自由提问**，还能读你选定的项目、保留多个图解版本，把讨论整理成独立的演示页。

## 快速开始

准备 Git、Node.js 18+ 和一个已登录的命令行 AI 工具。Windows、macOS 和 Linux 都可以运行。以 Codex CLI 为例，无需安装 npm 依赖。

```bash
git clone https://github.com/starkingd/vibe-learning.git
cd vibe-learning
node serve.mjs --agent codex
```

浏览器会打开[本机学习页](http://127.0.0.1:4178/)。输入下面的问题，按 <kbd>Enter</kbd> 开始。

> 浏览器已经保存了网页，为什么还会收到 304？请把第一次请求、缓存过期和重新验证画在同一张图上。

换工具时，把最后一行里的 `codex` 换成 `claude`、`gemini`、`agy`、`opencode` 或 `dsh`。停止服务用 `node serve.mjs stop`。[查看安装脚本和工具配置](docs/guide.md#快速开始)

## 在本机继续学

- **换一种动画**　输入框下的「动画」可保留基础版，也可以让 Agent 按图选择或手动指定。追因果、拆结构、看流量三种动画随讲解生成，无需额外调用模型。三维工厂、涡扇发动机等第三方工具可单独安装。旧图点「升级动画」先预览再另存。[安装与试用](docs/animation.md)

- **看不懂某一步**　点「追问这一步」引用完整解说，或只选中一个词。把侧栏里的回答拖回原图，预览前后衔接，再决定要不要替换。随时可以恢复原版。
- **想读懂项目**　点「连接本地项目」，选一个目录，问“从点击提交到写入文件，代码经过了哪些函数？” 使用 Codex 时可在「最近读取」检查引用过的文件与行号。[查看读取范围](docs/guide.md#从本地项目开始)
- **准备讲给别人听**　点「复述」检验自己的理解，再用「汇总」选取主线和批注。保存成新页后，点「演示」，用 <kbd>←</kbd> <kbd>→</kbd> 逐步讲解。[演示快捷键](docs/guide.md#常用操作)

<details>
<summary><strong>查看本机版的图解和追问侧栏</strong></summary>

![本机学习页，图解右侧是引用原句的追问卡片，可将这条支线拖入动画](docs/images/orbit.png)

</details>

学习记录默认按工具保存在 `~/.vibe-learning/<agent>/`。提问时，相关材料会交给所选工具处理，可能发送到远端并消耗额度。连接项目之前请检查[资料与权限](docs/guide.md#从本地项目开始)。

## 最近更新

- **2026-12-26**　[月球轨道样例](https://starkingd.github.io/vibe-learning/) 可以直接翻步、插入追问和恢复原版。
- **2026-12-17**　[多条追问可以同时回答](https://github.com/starkingd/vibe-learning/commit/7936634e76ea9aa4a8ac5a675c07b5f89a2ee588)，Codex 也支持[按项目控制源码读取](https://github.com/starkingd/vibe-learning/commit/682b34ff8518999f143087931e463ad7a9a01351)。

[全部更新](CHANGELOG.md) · [反馈一次没讲清的图解](https://github.com/starkingd/vibe-learning/issues/new) · [设计记录](docs/design.md) · [回答格式](answer-spec.md) · [数据结构](schema.md)

---

想追溯上面 304 示例的原文？可以在 [Read Is All You Need](https://starkingd.github.io/read-is-all-you-need/#s3) 试读 MDN 的缓存验证章节。

基于 [kyonefq/vibe-learning](https://github.com/kyonefq/vibe-learning) 的跨平台多 Agent 版本开发，感谢 [Tasihi89/vibe-learning](https://github.com/Tasihi89/vibe-learning) 的分步图解和学习交互设计，以及社区对 CLI 适配的贡献。沿用 [MIT 许可](LICENSE)。
