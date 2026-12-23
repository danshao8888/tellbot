# Tellbot · 猜拳读心机

**[Play a match ↗](https://danshao8888.github.io/tellbot/)** · Works offline · No accounts or API keys

How long can you play rock, paper, scissors without giving yourself away? Race a learning bot to seven wins. Try repeating 1 → 2 → 3, then reverse the pattern. Click a past round to inspect the forecast the bot used at that moment.

[![Tellbot's arcade console, move buttons and prediction panel](preview.png)](https://danshao8888.github.io/tellbot/)

## What the bot knows

[model.js](model.js) builds a plan before the player clicks. Only the **previous** rounds inform it. After revealing both moves, the model updates its scores and commits to its next choice. The game runs locally, so a curious player can inspect the code. The lock is a sequencing guarantee inside the game.

Five predictors vote on the next human move. One models overall frequencies, three condition on the last 1, 2 or 3 moves, and one models how players switch after a particular result. Each looks back up to 48 target moves and adds 0.5 to each count.

- **Learn** · For predictor i, update its score as `sᵢ ← 0.9 × sᵢ + log pᵢ(observed move)`. Softmax converts scores into mixture weights. Discounting lets a predictor recover when the player switches habits.
- **Act** · Maximize `P(win) − P(loss)` under the mixture, breaking ties at random. If rock has probability 0.5, scissors 0.4 and paper 0.1, rock scores +0.3 while paper scores +0.1.
- **Inspect** · Each round retains the original probabilities and weights. Looking back never reruns inference with future data.

## Reproduce

Open `index.html` directly. Tests and the seeded experiment use only Node.js 22+.

```sh
node --test
node benchmark.js
```

Each row starts a fresh model for 1,000 uninterrupted rounds. Lower log loss means more probability assigned to the observed moves. A constant uniform forecast scores about 1.099.

| Simulated opponent | Bot wins | Draws | Losses | Mean log loss |
| --- | ---: | ---: | ---: | ---: |
| Always rock | 999 | 1 | 0 | 0.025 |
| Repeating cycle | 997 | 3 | 0 | 0.054 |
| Reverse cycle halfway | 994 | 6 | 0 | 0.067 |
| Seeded uniform random | 339 | 334 | 327 | 1.125 |

The predictable policies are useful sanity checks. The random run shows a cost of fitting noise. These synthetic sequences cannot establish a win rate against people.

## 中文玩法

先赢七局获胜，平局不计分。可点击图标或按 1、2、3 出拳。右侧显示机器人在该轮开始前对你出拳的预测。点历史记录可以复盘。先循环出拳，再突然换顺序，观察哪种策略的权重上升。刷新会清空本局记录。
