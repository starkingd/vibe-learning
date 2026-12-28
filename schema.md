# 文件格式

数据目录：`~/.vibe-learning/`（环境变量 `VIBE_LEARNING_HOME` 可以换）。

| 文件 | 谁写 | 内容 |
|---|---|---|
| `profile.json` | 学习者（可选） | `{"learner": "学习者是谁、喜欢怎么学"}`，新开的项目都带上这段；没有就用默认的 |
| `settings.json` | 学习者（可选） | 旧适配器的 `readAnywhere` 设置，效果取决于 CLI。Codex 的本地源码工具独立授权 |
| `_access/<slug>.json` | 本机服务 | Codex 学习项目的权限。mode 取 off、project（默认）或 full，roots 是仅项目模式勾选的绝对路径。临时凭证及最近读取记录只在服务内存中 |
| `server.log` | 服务 | 日志 |
| `<slug>/topic.json` | 首页开项目时服务写，后台开题再补全 | 项目名、学习者、资料在哪、底稿、起步问题 |
| `<slug>/data/qa/<id>.json` | 页面写 | 一次问答 |
| `<slug>/files/` | 页面上的 AI 写 | 学习者让它存下的资料（Markdown） |
| `<slug>/media/`、`<slug>/source/` | 做课程的工具 | 只有课程项目有：笔记里的截图；老师的原话，一块一份 |
| `_course/…` | 做课程的工具 | 只有课程项目有。下划线开头，不算项目 |
| `_deleted/<日期时间>-<slug>/` | 服务 | 首页上删掉的项目，整个挪到这里，首页不再列。挪回数据目录、去掉前面的日期时间就找回来了。下划线开头，不算项目 |
| `_deleted/<slug>-备注/qa/<id>.json` | 服务 | 学习页上删掉的备注（连同挂在它下面的备注），每个问答挪到这里。挪回 `<slug>/data/qa/` 就找回来了 |

学习页不再生成 `index.html`：服务每次打开都用 `template.html` 现场生成。以前留下的 `index.html`、`meta.json` 没用了，留着不影响。

学习者的问答和资料，不改不删，除非学习者要求。改数据前先看清每个文件是谁写的，学习者可能刚在页面上问过。

## topic.json

```jsonc
{
  "schema": 2,
  "slug": "mvs1j7ovsvz",             // 小写字母、数字、连字符；和目录名一样
  "title": "VS Code 怎么用",          // 主题名，短
  "scope": "这次想弄懂什么，一句话",
  "learner": "学习者是谁、会什么、为什么学、喜欢怎么学",
  "sources": [                        // 页面上的 AI 需要事实时去读、去查的地方；路径写绝对路径
    { "path": "/Users/me/Projects/my-site", "note": "他自己的代码，主要逻辑在哪个文件" },
    { "url": "https://code.visualstudio.com/docs", "note": "官方文档" }
  ],
  "brief": "底稿：整理好的事实、数字、学习者自己的情况。页面上的 AI 每次都会读到",
  "starters": ["可以从这里问起的问题，2 到 4 个"],
  "createdAt": "2026-10-27T00:00:00.000Z",
  "preparing": true,                  // 只在刚开的项目上：后台还在起标题、写底稿；写好了就去掉
  "course": {                         // 只有课程项目有（做课程的工具写，公开版不带这个工具）：一门视频课的一集
    "id": "python",                   // 课的 id：同一门课的几集写一样的，首页按它收成一张卡片，这门课的页在 /_course/<id>/
    "name": "某门课", "no": 1, "total": 9, "teacher": "谁讲的",
    "duration": "2:02:28",            // 视频多长
    "video": "/Users/me/Movies/…/01.mp4"  // 视频文件；页面从 <slug>/video 播放，能拖进度条
  }
}
```

通过本地项目入口添加的目录存为 `{ "path": "/absolute/project", "local": true, "note": "…" }`。只有显式添加的目录带 `local: true`，断开时只删除该项。未标记的旧来源可以按路径匹配原学习页，保持原有读取方式。目录内容不写入 topic.json。

不要把密钥、密码等敏感文件加入 `sources`。资料说明不能替代访问控制。

## data/qa/<id>.json：一次问答

```jsonc
{
  "id": "q1a17c555744",               // 和文件名一样
  "at": "2026-10-27T00:00:00.000Z",
  "q": "学习者的问题",
  "thread": "mvqp1x2abc",              // 可选：在哪条备注那一页里；没有就是开头那一页
  "anchor": { "qa": "<问答 id>", "start": 30, "end": 38, "text": "选中的那段" },  // 只有一条备注的第一个问答有：从哪个问答的回答里、哪一段长出来
  "retell": { "qa": "<问答 id>" },      // 只有一页复述的第一个问答有：复述的是哪个回答。复述页也用 thread 记一页，但不挂在原文下面
  "lesson": { "part": "learn", "no": 2, "from": 1260, "to": 3900, "raw": "/…/source/块2 ….md" },
                                       // 只有课程项目的笔记有（做课程的工具写）：part 是 pre（预习）、learn（学）、review（复习）；
                                       // 学的那几块还有第几块、视频里从几秒到几秒、这一块老师原话的文件。笔记不算学习者问的问题
  "near": "<笔记的问答 id>",            // 只在课程项目开头那一页上学习者问的问题上：问的时候正在看笔记的哪一块，回答就接在那一块后面
  "color": "red",                      // 可选，只在带 anchor 或 retell 的那个问答上：学习者给这一页（这条备注）标的颜色，red、pink、coral、orange、brown、sand、lime、green、mint、teal、cyan、sky、indigo、violet、purple、magenta、gray、slate 之一
  "blocks": [                          // 回答本身：text、view、saved，格式见 answer-spec.md。课程的笔记里还有 img、fold 和一步一张图的 steps，见下面
    { "t": "text", "md": "……" },
    { "t": "view", "kind": "flow", "…": "…" }
  ],
  "interrupted": true,                 // 可选：回答中途断了，存下的是收到的部分
  "marks": [                           // 可选：学习者在这个回答里标黄的地方
    { "start": 12, "end": 40, "text": "标记的原文" }  // 在回答文字（textContent）里的位置；对不上时按原文找
  ],
  "qmarks": [                          // 可选：学习者在自己的问题里标黄的地方，位置算在问题文字 q 里
    { "start": 0, "end": 4, "text": "标记的原文" }
  ]
}
```

`blocks` 里复述页上 AI 画的图（`kind: "draw"`），学习者点了「收进思维模型」，会多一个 `"kept": "<收进来的时间>"`，首页的「思维模型」一栏就列这些图；再点一下取消，字段删掉。

分步图可带 `navTitle`，由 Agent 为目录起一个能区分同页其他动画的短名。画布继续用 `title`，避免影响文字批注的位置。未提供短名时，目录依次采用标题、图示说明、首步解说或问题。

一步步翻的图（`kind: "steps"`，「上一步」「下一步」翻）有两种写法。每一页的话有两种放法：`say` 是已经画在图里的那句话的纯文字，页面上不另显示，只给目录、搜索和后面的回答读（边讲边画）；`md` 是旧写法，显示在图上面。

- 页面上的 AI 回答用的：只有一张完整的图，`{"t":"view","kind":"steps","title":"……","alt":"……","steps":[{"say":"第 1 页图里那句话"},{"say":"……"}],"svg":"<svg…>"}`。图里的东西标 `data-step="2"`（第 2 页起出来）或 `data-step="2-3"`（只在第 2 到 3 页），翻到哪页亮到哪；不标的一直在。图里的话包在 `data-say="3"` 里：第 3 页出来，翻过去以后变淡。
- 课程笔记用的（做课程的工具写）：一页一张图，`steps` 里每页带自己的 `svg`：`{"t":"view","kind":"steps","title":"……","alt":"……","steps":[{"svg":"<svg…>","say":"这一页图里那句话"}]}`。前面几页的话变淡，画图时就画好。

课程笔记里另外两种块（只有做课程的工具写，页面上的 AI 不用）：

- `{"t":"img","items":[{"src":"media/文件名.jpg","caption":"说明"}]}`：一排截图，点了看大图。
- `{"t":"fold","kind":"raw"|"quiz","title":"……","md":"……"}`：折起来的一段。raw 是老师原话，quiz 是自测题（标题是题目，点开是答案）。

文字里的时间（`0:41`、`0:41:12`，时:分 或 时:分:秒；`0:21–1:05` 算一个）在课程项目里会变成能点的链接，点了视频跳过去。

一页复述也是 `thread` 相同的一串问答，第一个带 `retell`。它在复述合集下面，不在原文那一页的侧栏里。

一条备注就是 `thread` 相同的一串问答；它挂在 `anchor.qa` 那个问答的回答上，那个问答在哪一页，备注就在哪一页的侧栏里。备注里还能再长备注，一层层下去。

旧版本留下的字段（`topic.json` 的 `root`、`base`；问答里的 `tier`、`focus`、`angles`、`ctx`、`pano`、`extra`；`data/meta/map.json`）页面不再用，留着不影响。问答里的 `extra` 还会接在原回答后面显示。

## 可选动画字段

`POST api/ask` 可带 `animation`。缺省或 `basic` 不添加动画要求。`auto` 由回答模型逐图从 `trace`、`stack`、`flow` 选一种。也可直接指定这三种模式，由浏览器根据 `motion.title` 和 2 到 6 项 `motion.items` 绘制，无需 `artifact`。字段和单位见[各模式说明](motion/lessons)。手选第三方动画时可以额外提供 `animationQuestion` 原问题，回答完成后服务在首次制作状态附带临时 `checkpoint`，供用户中途保留原图。也可传 [技能 id](motion/catalog.json)、`paper` 或 `paper:<类型>`。未识别或未安装的选择返回 `400 invalid_animation`。

`draw` 和 `steps` 保留原有 SVG。选择原版时，回答先给出 `motion.skill`、`why`、制作说明 `brief` 和可选的类型 `type`。服务按图完成制作，最终只保存 `{skill,why,artifact}`。制作或构建失败时记录 `failed` 为 `author` 或 `build`。旧的问答无需迁移。重绘被接受后另存一条问答。

- `artifact` 为完整 HTML 文件的 SHA-256，小写十六进制。文件在当前项目的 `data/animations/<skill>-<artifact>.html`。备份项目时保留这个目录。请求 `GET api/animation/<skill>/<artifact>` 只返回相应且校验通过的文件。样例由 `GET /motion/example/<skill>` 提供。
- 旧版图块仍可读取 `data-motion`、`parts` 和 `stations`。未取得有效的升级规格时可带 `motionFallback`。基础版不请求制作或播放升级作品。
- `paper` 带 `chart`、`unit`、`items`、`links`。[类型表](motion/charts.json)和[数值约定](motion/skills.mjs)由图表代码校验。每项为 `[名称, 数值, 说明, 辅助值]`，有向关系为 `[起点下标, 终点下标, 条件或消息]`，下标从 0 开始。

## 动画版本

从分步图发起的追问，可在原有 anchor 上补充 block 和 step，分别是原回答的块下标和原动画的步骤下标（都从 0 开始）。旧备注缺少它们时，页面尝试从引用位置推断，仍可手动改选。

从「追问这一步」创建的备注另有 `anchor.wholeStep: true` 和 `anchor.stepContext`。后者记录当时的动画名 title、帧序号 position（从 1 开始）、总步数 total、完整解说 summary、图中文字 labels 和前一步解说 previous。原始 start、end 和 text 仍用于定位，切换版本不影响已保存的解说。手动选区不带这些字段。

保存的版本附在原问答上，以下两个字段都可省略。

~~~json
{
  "versions": [
    {"id":"v1","block":1,"step":2,"thread":"thread1","answers":["a1","a2"],"name":"分开看两种情况","at":"2026-12-17T01:00:00.000Z"}
  ],
  "picks":{"1:2":"v1"}
}
~~~

versions 按保存顺序追加。answers 保存同一条备注中所选回答的 ID，按顺序播放它们的文字、图解和动画帧。每个版本只引用原追问，未复制正文。新增追问不影响既有选择。picks 的键由块下标、冒号和原步骤下标组成，值为当前版本 ID。恢复原版只移除对应的键。来源缺失或归属不符时显示原步骤。正文、原动画、划线和标记的坐标仍以原 blocks 为准。

如果多条提问由同一次生成回答，问答可带 messages 数组，元素为 {q, at}。q 为每条原文，at 为发送时间。问答顶层的 q 仍为按顺序用换行连接的文本，便于旧页面读取。生成前的队列仅存于当前标签页。

新生成的总结在 versions 的对应元素上保存 story，值为原生分步图块，含 t、kind、title、alt、svg、steps。每步含 say 和 turns，后者按支线原始问答顺序从 1 计。展示时在原位置展开，原块和锚点不变。

旧版 story 结构为 {title, frames}。frames 为 2 到 6 个画面，每个画面包括 label（阶段）、turns（在来源支线中从 1 开始的问答轮次）、question（本步问题）、note（解说）和 from、via、to（三段图示文字）。生成时校验所有选中轮次均有引用。页面据此生成分步图。没有 story 时按原问答播放。

## 独立整理页

整理页使用一个新 thread。首条问答的 q 是页标题，blocks 是连续的原生分步图。该问答带 synthesis 对象，内含 focus（可选的学习重点）和 pages（用户所选页面的快照索引）。pages 中每项含 id（项目首页用空字符串）、title、answers（回答 ID 列表）。图块的 sources 为从 1 开始的页序号数组，对应 pages。整理页不带原文 anchor，也不复制批注或问题列表。后续追问和标记按普通页面保存。删除来源不影响整理页播放。

可选的 `animationPending: true` 表示这条问答的讲解和原图已保存，额外动画尚未完成。恢复时直接读取 `blocks`。制作完成后使用同一 `id` 和 `at` 更新图块，移除这个字段。它不表示后台任务一定仍在运行。


通过「保存动画」保存的动画问答可以带 `upgradeOf: {qa, block}`。其中 `qa` 是原问答编号，`block` 是从 0 起的原图块索引。新版本仍独立保存，原问答不需要改写。只有旧记录缺少这个字段时，才按同一页中唯一匹配的原图标题查找。
