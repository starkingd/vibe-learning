# 可选动画与 Vibe 图表

在首页或学习页打开输入框下的「动画」。基础版按原协议画图。选择升级版后，默认让当前 Agent 按图选择。点具体选项可以先看演示，再点「应用」。选择只保存在当前标签页，发出的问题按发送时的选择执行。只有发问和点击「生成预览」才会调用当前模型，切换菜单、播放示例和导出图表均在本地完成。

## 在已有页面上试

1. 在一幅分步图或单图下点「升级动画」。有增强效果的图显示「换个 Skill」。
2. 选择自动或指定技能，点「生成预览」。不满意可以重新选择，关掉预览不会改原图。
3. 点「加入本页」，新版作为独立问答保存。原图、原文、批注和历史版本继续保留。

## 动画选项

| 选项 | 适合的问题 | 学习页里的效果 |
| --- | --- | --- |
| [TinyCharts](https://april-zhu.com/tinycharts/) | 咖啡从原料到杯中要经历什么 | 依据状态、事件与条件画手绘场景。只用作者公开免费版，个人非商业用途 |
| [teardown](https://github.com/elvarofficial/teardown) | 小风扇有哪些部件 | 三维示意，可转动视角、选择零件和沿装配轴拆分 |
| [factory-skill](https://github.com/AirsupHQ/factory-skill) | 哪个工位会排队 | 原项目离散事件引擎驱动串行产线。选择工位可改变并行台数 |
| [machine-skill](https://github.com/AirsupHQ/machine-skill) | 主动轮如何驱动从动轮 | 以共同相位驱动旋转与往复，调速、暂停、复位 |
| [SeeCode](https://github.com/Aryanutkarsh/SeeCode) | 缓存未命中后请求怎么走 | 节点、主路径、描边与流向 |
| [anatomy](https://github.com/wheresryan22/anatomy) | 器物内部各层怎样配合 | 等距图、叠放顺序与分层运动 |
| [anima](https://github.com/Garinmckayl/anima) | 神经信号向哪里走 | 结构、局部信号和剖面示意 |
| Vibe 图表 | 100 件商品按 60、30、10 分流 | [28 种中文图表](../motion/charts.json)，单独选图、播放、点选、按条件分支、查看逻辑、编辑预览、导出 SVG 和 JSON |

Vibe 图表依据 [TinyCharts 的公开图表目录](https://april-zhu.com/tinycharts/#gallery)独立实现，不含 Pro 的代码、模板或素材。每幅图适合 2 到 8 个对象。点「修改数据」可编辑当前数据，导出 JSON 后也可粘贴回同类图继续改。修改仅留在本次预览，刷新或离开前可导出。SVG 保存当前选中的画面。图表逻辑只呈现输入里提供的关系，不能据此推定真实世界的因果。

## 安装与实现范围

自研图表和基础版随应用提供。七个可选技能只需在本机安装一次。进入 Vibe Learning 目录，使用 Python 3 运行以下命令，再重新启动服务。

```sh
python motion/install.py
```

安装器从作者公开地址读取七份 `SKILL.md` 和许可文件，校验已审核版本的 SHA-256，放在 `~/.vibe-learning/animation-skills/<id>/`，不执行上游安装脚本。需要换目录时，安装器使用 `--dest`，服务使用 `VIBE_LEARNING_MOTION_HOME` 指向同一个位置。服务启动时检查文件。已变更或缺失的文件不会参与自动选择。

升级时，服务只把选定技能经核对的绘图段落和适配说明送给现有 Agent。自动模式同时提供可用选项，模型按每幅图返回实际选择和理由。渲染使用本地白名单动作、SVG 和三维投影。页面不执行外来 HTML、任意脚本或上游建站与录屏工作流。机械与产线是教学示意，尺寸、节拍和位置取决于题目与模型，不能代替工程验证。三维结构缺失时仍显示原始图解并说明。

产线引擎来自 [AirsupHQ/factory-skill 的 des.js](https://github.com/AirsupHQ/factory-skill/blob/9fde7554e6a30e77ea1008dec08f2ba8d8d37f27/runtime/des.js)，保留[原许可](../vendor/factory-LICENSE.txt)。其余第三方技能原文留在各自的本地安装目录。
