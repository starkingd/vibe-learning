<p align="center">
  <a href="https://starkingd.github.io/vibe-learning/#stack"><picture>
    <source media="(max-width: 640px)" srcset="docs/images/cover-mobile.svg">
    <img src="docs/images/cover.svg" width="100%" alt="Vibe Learning · 让 AI 边讲边画，哪一步都能追问。点击拆开风扇，逐层查看部件。">
  </picture></a>
</p>

<p align="center">
  <a href="https://starkingd.github.io/vibe-learning/#stack"><strong>在线试动画</strong></a> · <a href="https://starkingd.github.io/vibe-learning/moon.html">月球轨道课</a> · <a href="#快速开始">在本机提问</a> · <a href="docs/guide.md">指南</a> · <a href="CHANGELOG.md">更新</a> · <a href="README.en.md">English</a>
</p>

**Vibe Learning** 让 AI 边讲边画。打开一幅图，换个条件，看结果怎么变。遇到没懂的一步，还可以追问，把回答插回原图。

## 先试三道题

| 互动图解 | 动手试一试 | 留意什么 |
| --- | --- | --- |
| [拆结构 · 电风扇](https://starkingd.github.io/vibe-learning/#stack) | 点「完全拆开」，再点图里的扇叶 | 电机提供转矩，倾斜的扇叶推动空气。 |
| [追因果 · 电磁铁](https://starkingd.github.io/vibe-learning/#trace) | 切到「断开电路」，选中回形针 | 电流、磁场和吸力是怎样依次变化的？ |
| [看流量 · 包裹分拣](https://starkingd.github.io/vibe-learning/#flow) | 把投入从 100% 调到 150% | 每小时多收 45 件，为什么发出量仍是 60 件？ |

三种动画**全部免费开源**，在线演示用预设数据，浏览器实时绘制。无需登录，也不消耗模型额度。

[试一节完整的月球轨道课 →](https://starkingd.github.io/vibe-learning/moon.html) 翻到第 2 步，追问「速度慢两成，会撞上地球吗？」，点「加入主线」，三步讲解就变成了四步。

## 快速开始

准备 Git、Node.js 18+ 和一个已登录的命令行 AI 工具。Windows、macOS 和 Linux 都可以运行。以 Codex CLI 为例，无需安装 npm 依赖。

```bash
git clone https://github.com/starkingd/vibe-learning.git
cd vibe-learning
node serve.mjs --agent codex
```

打开[本机学习页](http://127.0.0.1:4178/)，默认沿用基础图解。点「动画」→「升级版」→「Agent 自动选择」→「应用」，也可直接[选好拆结构](http://127.0.0.1:4178/?animation=stack)再提问。

> 一台电风扇从护网到电机有哪些部件？把它拆开，讲清楚哪个部件出力，哪个部件送风。

**为什么更快？** 自动模式只从这三种动画中选。模型在同一次回答里写好讲解和绘图数据，浏览器负责绘制。切换条件、拆开零件、调整投入都在本机完成。模型生成讲解仍需时间，使用的命令行工具可能消耗额度。

换工具时，把最后一行里的 `codex` 换成 `claude`、`gemini`、`agy`、`opencode` 或 `dsh`。停止服务用 `node serve.mjs stop`。[查看安装脚本和工具配置](docs/guide.md#快速开始)

## 在本机继续学

- **换一种动画**　旧图点「升级动画」先预览，再决定是否保存。手动选择第三方 3D 工具会逐图调用模型，可能要等几分钟。制作前先保存讲解和原图。[动画选项和第三方许可](docs/animation.md)
- **看不懂某一步**　点「追问这一步」引用完整解说，或只选中一个词。把侧栏里的回答拖回原图，预览前后衔接，再决定要不要替换。随时可以恢复原版。
- **想读懂项目**　点「连接本地项目」，选一个目录，问“从点击提交到写入文件，代码经过了哪些函数？” 使用 Codex 时可在「最近读取」检查引用过的文件与行号。[查看读取范围](docs/guide.md#从本地项目开始)
- **准备讲给别人听**　点「复述」检验自己的理解，再用「汇总」选取主线和批注。保存成新页后，点「演示」，用 <kbd>←</kbd> <kbd>→</kbd> 逐步讲解。[演示快捷键](docs/guide.md#常用操作)

<details>
<summary><strong>查看本机版的图解和追问侧栏</strong></summary>

![本机学习页，图解右侧是引用原句的追问卡片，可将这条支线拖入动画](docs/images/orbit.png)

</details>

学习记录默认按工具保存在 `~/.vibe-learning/<agent>/`。提问时，相关材料会交给所选工具处理，可能发送到远端并消耗额度。连接项目之前请检查[资料与权限](docs/guide.md#从本地项目开始)。

## 最近更新

- **2026-12-28**　[三种互动动画](https://starkingd.github.io/vibe-learning/) 随讲解生成。重新进入项目时，可以接着看上次操作的图和步骤。
- **2026-12-26**　[月球轨道样例](https://starkingd.github.io/vibe-learning/moon.html) 可以直接翻步、插入追问和恢复原版。
- **2026-12-17**　[多条追问可以同时回答](https://github.com/starkingd/vibe-learning/commit/7936634e76ea9aa4a8ac5a675c07b5f89a2ee588)，Codex 也支持[按项目控制源码读取](https://github.com/starkingd/vibe-learning/commit/682b34ff8518999f143087931e463ad7a9a01351)。

[全部更新](CHANGELOG.md) · [反馈一次没讲清的图解](https://github.com/starkingd/vibe-learning/issues/new) · [设计记录](docs/design.md) · [回答格式](answer-spec.md) · [数据结构](schema.md)

---

想从技术原文开始学？可以在 [Read Is All You Need](https://starkingd.github.io/read-is-all-you-need/#s3) 试读 MDN 的缓存验证章节。

基于 [kyonefq/vibe-learning](https://github.com/kyonefq/vibe-learning) 的跨平台多 Agent 版本开发，感谢 [Tasihi89/vibe-learning](https://github.com/Tasihi89/vibe-learning) 的分步图解和学习交互设计，以及社区对 CLI 适配的贡献。沿用 [MIT 许可](LICENSE)。
