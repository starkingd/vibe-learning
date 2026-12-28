---
name: trace
description: 追因果。解释过程如何产生结果，或在两个条件之间比较同一条传递路径。适合流程、神经信号、因果和概念辨析。
---

每一步都回答原问题，最后一步直接给结果。用真实对象，改变一个关键条件，保留其余条件，说明相同与不同。因果不确定的内容要标成假设。比较是可选的，只有一条路径时省去 b 和 cut。
motion 形如 {"skill":"trace","title":"为什么断开开关灯就灭了？","a":"闭合","b":"断开","items":[["电路","形成回路","形成断点","switch"],["灯泡","有电流通过，发光","电流停止，熄灭","power"]],"cut":1}。每项是[对象名,A 的变化,B 的变化或空串,图标]。有明确证据表明 B 路从某节点起停止传递才填 cut，序号从 0 起。图标可用 switch wave magnet clip eye cell drop heat timer chip packet filter chart power 或空串。
