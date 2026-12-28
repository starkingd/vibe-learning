# 可选动画与 Vibe 图表

在首页或学习页点输入框下的「动画」。新标签页默认基础版，保留原有 SVG 与分步讲解。升级版默认由当前 Agent 按图选择。也能点选一个 Skill，看它的互动样例，再点「应用」。选择只在当前标签页生效，已发出的问题保留发送时的选择。

## 三种内置动画

三种都免费，开箱即用。免安装试用 [风扇拆解](https://starkingd.github.io/vibe-learning/#stack)、[电磁铁](https://starkingd.github.io/vibe-learning/#trace) 或 [包裹分拣](https://starkingd.github.io/vibe-learning/#flow)。下方的本机链接需要先[启动学习页](guide.md#快速开始)。

默认让 Agent 给每幅图挑一个。它直接在写讲解的同时给出各环节、部件或工序的数据。浏览器据此绘制和计算，不需要安装额外工具，也没有第二轮模型调用。每种有 2 到 6 项。点标题下的按钮，预览和学习页使用同一套绘图程序。

- [追因果](http://127.0.0.1:4178/?demo=animation&preview=trace)　切换开关，对照电流、磁场和回形针。只在明确中断传递时画断点。
- [拆结构](http://127.0.0.1:4178/?demo=animation&preview=stack)　按层拆开风扇，选中扇叶看它怎样推动空气。示意图表达结构关系，原图保留具体外形。
- [看流量](http://127.0.0.1:4178/?demo=animation&preview=flow)　改变投入量，查看串行工序的负荷和每小时新增积压。模型假设各站可以排队、没有损耗。

## 手动选用其他工具

展开「其他工具与图表」可以使用独立图表和本机安装的第三方工具。它们不会被自动选中。第三方工具的许可和附带素材需分别核对。TinyCharts Free 及其作品仅限个人非商业使用，不随仓库分发，也不得把个人学习页、图纸或其截图用于商业展示。

[动画面板](http://127.0.0.1:4178/?demo=animation)可以放大、还原和重新播放。样例来自各个包的示例源码或原生规格，使用各自的工具在安装时构建。样例保留原来的界面语言。换样例、操作和回放不会调用模型。

- [微缩工厂](http://127.0.0.1:4178/?demo=animation&preview=factory-skill)　拖动旋转，点工位改变生产条件。
- [涡扇发动机](http://127.0.0.1:4178/?demo=animation&preview=machine-skill)　点 Cut away 观察剖面，点 Explode 分离部件，拖动 Throttle 改变推力。
- [街机](http://127.0.0.1:4178/?demo=animation&preview=anatomy)　观察投币进入机身，再看接线和屏幕怎样响应。

选择原版后提问或重绘，会在常规回答之外，每幅图再调用一次当前模型。复杂作品可能要等几分钟。构建失败时允许模型根据报错再修复一次。失败会显示在图旁，原图仍可读。预览和保存的作品会在本机项目目录中占用磁盘空间。

## 在已有页面上试

1. 在一幅分步图或单图下点「升级动画」。有增强效果的图显示「换个 Skill」。
2. 选择自动或指定技能，点「生成预览」。不满意可以重新选择，关掉预览不会改原图。
3. 点「保存动画」，新版会收在原图下，不再追加一条问答。原图标题旁会亮起「看动画」。点它用大窗播放，有多版时可在窗内切换。点「关闭」或按 Esc 回到原来的阅读位置。原文和批注不变。

## 动画选项

| 选项 | 适合的问题 | 学习页里的效果 |
| --- | --- | --- |
| [TinyCharts](https://april-zhu.com/tinycharts/) | 咖啡从原料到杯中要经历什么 | 原版手绘套件与交互图纸。公开免费版，个人非商业用途 |
| [teardown](https://github.com/elvarofficial/teardown) | 小风扇有哪些部件 | 三维示意，可转动视角、选择零件和沿装配轴拆分 |
| [factory-skill](https://github.com/AirsupHQ/factory-skill) | 哪个工位会排队 | 原版三维工厂，仿真、物流、工位与实时读数 |
| [machine-skill](https://github.com/AirsupHQ/machine-skill) | 主动轮如何驱动从动轮 | 原版 LabKit 建模、材质、剖切、物理读数与调速 |
| [SeeCode](https://github.com/Aryanutkarsh/SeeCode) | 缓存未命中后请求怎么走 | 原生 JSON 规格、布局、校验、标注和播放 |
| [anatomy](https://github.com/wheresryan22/anatomy) | 器物内部各层怎样配合 | 原版等距绘图库、零件、剖层和动态交互 |
| [anima](https://github.com/Garinmckayl/anima) | 神经信号向哪里走 | 结构、局部信号和剖面示意 |
| Vibe 图表 | 100 件商品按 60、30、10 分流 | [28 种中文图表](../motion/charts.json)，单独选图、播放、点选、按条件分支、查看逻辑、编辑预览、导出 SVG 和 JSON |

Vibe 图表依据 [TinyCharts 的公开图表目录](https://april-zhu.com/tinycharts/#gallery)独立实现，不含 Pro 的代码、模板或素材。每幅图适合 2 到 8 个对象。点「修改数据」可编辑当前数据，导出 JSON 后也可粘贴回同类图继续改。修改仅留在本次预览，刷新或离开前可导出。SVG 保存当前选中的画面。图表逻辑只呈现输入里提供的关系，不能据此推定真实世界的因果。

## 安装与实现范围

基础版、三种内置动画和自研图表随应用提供。原版互动动画需单独安装。准备 Node.js 22 或更新版本、npm 和 Python 3.9 或更新版本，进入 Vibe Learning 目录后运行以下命令，再重启服务。

```sh
python motion/install.py
```

默认安装六个带 MIT 主许可的包。仅供个人非商业学习时，可显式运行 `python motion/install.py --personal-tinycharts` 加装 TinyCharts Free。重复构建其样例用 `node motion/gallery.mjs tinycharts`。

安装器读取作者发布的完整技能目录，在写入前核对清单中的路径和每个文件的摘要。安装到 `~/.vibe-learning/animation-skills`，已有文件发生冲突时停止。指定目录用 `--dest`，启动服务时将 `VIBE_LEARNING_MOTION_HOME` 设为同一目录。TinyCharts 的构建会用 Python，必要时可用 `VL_PYTHON` 指定解释器。只需重新生成预览时运行 `node motion/gallery.mjs`。

手动选第三方工具时，开始逐图制作前，页面会先把完整讲解和原图保存到本机。制作完成后，结果写回同一条回答。制作期间可以点「保留讲解和原图，停止动画制作」，稍后再从单图升级。每幅原版动画另开一次制作调用，带入该 Skill 完整的 SKILL.md、对应参考、原生代码范例或接口说明，以及这幅图的教学内容。模型交付原生制作文件。TinyCharts 使用 build.py，SeeCode 使用 renderSpec，工厂使用原版构建程序和仿真引擎，机械用原版 LabKit 和对应版本的 Three.js，teardown 使用原版工具库、着色器和离线外壳，anatomy 和 anima 用各自的 kit 构建独立 HTML。

第三方作品只在学习页记录编号。新编写的构建脚本在隔离的 QuickJS 中使用内存文件，浏览器端模块通过受限的依赖列表打包。完整场景在独立沙箱里播放，外网资源、父页面数据和本机路径不可直接读取。三维场景依赖 WebGL 2。失败时可重绘，旧版数据仍可播放。

这里接入的是互动 HTML 制作。原版独立录屏、发布、打印、外部资源下载和浏览器自动化流程不在学习页里启动。模型生成的作品与样例可能有差异，尤其是复杂机械的细节和运动关系。教学示意不能代替工程验证。

旧图使用的产线引擎来自 [AirsupHQ/factory-skill 的 des.js](https://github.com/AirsupHQ/factory-skill/blob/9fde7554e6a30e77ea1008dec08f2ba8d8d37f27/runtime/des.js)，保留[原许可](../vendor/factory-LICENSE.txt)。第三方完整包、许可和生成的作品保存在本机。
