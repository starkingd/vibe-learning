# Vibe Learning 更新记录

[返回首页](README.md) · [在线试学](https://starkingd.github.io/vibe-learning/) · [查看完整提交历史](https://github.com/starkingd/vibe-learning/commits/main/)

## 2026-12-28

- **三套内置动画，全部免费。** [拆结构](https://starkingd.github.io/vibe-learning/#stack)可以拆合部件，[追因果](https://starkingd.github.io/vibe-learning/#trace)可以切换条件，[看流量](https://starkingd.github.io/vibe-learning/#flow)可以重算负荷和积压。点图中的对象就能切换讲解。线上和本机使用同一个播放器。
- **随讲解一起画。** 选「Agent 自动选择」或手动指定其中一种，浏览器直接绘制回答里的数据。原有基础图解仍是默认选项。另有 [28 种图表和可选的第三方工具](docs/animation.md)。
- **先保存讲解和原图。** 选择耗时的外部动画时，原图会先写入本机项目，制作完成后更新同一条回答。从首页重新进入时可恢复上次操作的图和步骤。

## 2026-12-26

**可以先学一小节，再决定是否安装。** [月球轨道互动样例](https://starkingd.github.io/vibe-learning/moon.html) 有三步主线和两条可插入的追问。比较减速和停止的结果，试着把其中一个讲解加入主线，再恢复原版。页面不会调用模型或读取本机学习数据。[样例实现](https://github.com/starkingd/vibe-learning/commit/5031ae98ef496201040cf2abad695ad822c18e65)

## 2026-12-17

- **追问不打断主线。** [整步引用](https://github.com/starkingd/vibe-learning/commit/b8069c443e0aae02e7b409a60537d76439ed3fca)保留多行解说。不同分支[可以同时回答和单独停止](https://github.com/starkingd/vibe-learning/commit/7936634e76ea9aa4a8ac5a675c07b5f89a2ee588)，同一分支里的补充会排到下一轮。
- **把疑问变成课程的一部分。** [将追问拖进原图](https://github.com/starkingd/vibe-learning/commit/f5ebb39edef6241d90e6cbc5b6a964f51b70b9be)，预览后保存，必要时[切回上一版](https://github.com/starkingd/vibe-learning/commit/185bd97d888b861921833e1db7e18d96ebc5b1c0)。也能[把多条讨论汇总成独立的新页](https://github.com/starkingd/vibe-learning/commit/c2e1995d855f99708f0a7bb523cbe46caed3fc81)。
- **看代码时知道模型读了什么。** [从首页或终端连接项目](https://github.com/starkingd/vibe-learning/commit/6883a73375dcc611243e61b9599c54d4eff8937b)。在 Codex 下可[限定目录、查看最近的读取或关闭访问](https://github.com/starkingd/vibe-learning/commit/682b34ff8518999f143087931e463ad7a9a01351)。
- **讲解时更容易定位。** 按[动画名称跳转](https://github.com/starkingd/vibe-learning/commit/a0440a20669ee6707976920cfe15384a261db065)，用[演示模式居中当前步骤](https://github.com/starkingd/vibe-learning/commit/e2fa68e9d91f079c567428cdf5f59bf70b88e36b)，正文里的[数学公式也可以直接排版](https://github.com/starkingd/vibe-learning/commit/7cc5b2587cdbe2186a2b0689f0382befaf542c27)。
- **按问题调整模型。** 在 Codex 的 GPT 会话里[选择模型与推理强度](https://github.com/starkingd/vibe-learning/commit/e67f5487c56e86ddd83c698c56a1b70c6153e424)，从下一次生成开始生效。
