# Vibe Learning

[中文](README.md) · [Live demo](https://starkingd.github.io/vibe-learning/) · [Setup and controls](docs/guide.md) · [Changes](CHANGELOG.md)

Vibe Learning turns a question into an illustrated lesson. Take a fan apart, open a switch, or change how fast parcels arrive at a sorting line. Ask about a step and add the follow-up to the original explanation.

<p align="center">
  <a href="https://starkingd.github.io/vibe-learning/#stack"><picture>
    <source media="(max-width: 640px)" srcset="docs/images/cover-mobile.svg">
    <img src="docs/images/cover.svg" width="100%" alt="A fan separated into five layers. Open the interactive view to explore the blades and motor.">
  </picture></a>
</p>

## Try the three built-in animations

- **[Explore a structure](https://starkingd.github.io/vibe-learning/#stack)** — Separate the fan, then select a part to see what it does.
- **[Trace a cause](https://starkingd.github.io/vibe-learning/#trace)** — Open the switch and follow the change from the coil to the paper clip.
- **[Find a bottleneck](https://starkingd.github.io/vibe-learning/#flow)** — Raise arrivals to 150%. How many parcels now pile up per hour?

All three are free and open source. The Chinese demos use the same SVG player as the app with preset data. No login or model calls are needed. In the [Moon lesson](https://starkingd.github.io/vibe-learning/moon.html), try slowing the Moon by 20% and select **加入主线** to add the new orbit to the lesson.

## Ask your own question

Install Git and Node.js 18 or newer and sign in to one of the supported command-line assistants. With Codex CLI, run the following on Windows, macOS or Linux.

```bash
git clone https://github.com/starkingd/vibe-learning.git
cd vibe-learning
node serve.mjs --agent codex
```

Open [the local app](http://127.0.0.1:4178/) if the browser does not open automatically. No npm install is needed. Try asking “Show how a browser validates a cached file. Draw the first request, expiration and the 304 response in one diagram.”

- Choose **动画 → 升级版 → Agent 自动选择 → 应用** or [start in structure mode](http://127.0.0.1:4178/?animation=stack). The agent returns diagram data and text together. The browser draws the animation without a second model request. The original diagram mode remains the default.
- Optional third-party tools such as teardown are installed separately, have their own licenses and take an additional model call per scene. The app saves the explanation before that work starts. [Animation guide](docs/animation.md)
- Replace `codex` with `claude`, `gemini`, `agy`, `opencode` or `dsh` for another assistant.
- Use **追问这一步** to ask about a step. Drag a follow-up back into the diagram, preview the result and decide whether to keep it.
- Use **演示** to present, arrow keys to move between steps and Esc to return. Stop the local service with `node serve.mjs stop`.

The interface and detailed documentation are in Chinese. Lessons are stored separately by assistant in `~/.vibe-learning/<agent>/` by default. The selected CLI may send prompts and relevant files to a remote model and consume account credits. Review [source access](docs/guide.md#从本地项目开始) before connecting a project.

Based on [kyonefq/vibe-learning](https://github.com/kyonefq/vibe-learning), with thanks to [Tasihi89/vibe-learning](https://github.com/Tasihi89/vibe-learning) and the CLI adapter contributors. [MIT](LICENSE).
