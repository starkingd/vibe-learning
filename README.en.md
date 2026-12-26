# Vibe Learning

[中文](README.md) · [Try the orbital lesson](https://starkingd.github.io/vibe-learning/) · [Setup and controls](docs/guide.md) · [Changes](CHANGELOG.md)

Use your AI coding assistant to explain a concept one diagram at a time. Pause at a confusing step, ask a follow-up, then weave the explanation back into the original diagram. You can also present the discussion as a new lesson.

<p align="center">
  <a href="https://starkingd.github.io/vibe-learning/"><picture>
    <source media="(max-width: 640px)" srcset="docs/images/lesson-mobile.png">
    <img src="docs/images/lesson.png" width="100%" alt="An orbital diagram showing the difference between the Moon’s initial direction and its curved path">
  </picture></a>
</p>

**Try it without an account.** The [Chinese-language demo](https://starkingd.github.io/vibe-learning/) uses a scripted lesson. Go to step 2 with the right arrow. Choose the first follow-up to slow the Moon by 20%. Select **加入主线** to add the elliptical orbit to the lesson. **恢复原版** restores the three original steps.

## Ask your own question

Install Git and Node.js 18 or newer and sign in to one of the supported command-line assistants. With Codex CLI, run the following on Windows, macOS or Linux.

```bash
git clone https://github.com/starkingd/vibe-learning.git
cd vibe-learning
node serve.mjs --agent codex
```

Open [the local app](http://127.0.0.1:4178/) if the browser does not open automatically. No npm install is needed. Try asking “Show how a browser validates a cached file. Draw the first request, expiration and the 304 response in one diagram.”

- Replace `codex` with `claude`, `gemini`, `agy`, `opencode` or `dsh` for another assistant.
- Use **追问这一步** to ask about a step. Drag a follow-up back into the diagram, preview the result and decide whether to keep it.
- Use **演示** to present, arrow keys to move between steps and Esc to return. Stop the local service with `node serve.mjs stop`.

The interface and detailed documentation are in Chinese. Lessons are stored separately by assistant in `~/.vibe-learning/<agent>/` by default. The selected CLI may send prompts and relevant files to a remote model and consume account credits. Review [source access](docs/guide.md#从本地项目开始) before connecting a project.

Based on [kyonefq/vibe-learning](https://github.com/kyonefq/vibe-learning), with thanks to [Tasihi89/vibe-learning](https://github.com/Tasihi89/vibe-learning) and the CLI adapter contributors. [MIT](LICENSE).
