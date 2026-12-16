---
name: akuna
description: This skill should be used when the user wants to practice for a Akuna Capital trading interview, such as "Akuna Capital mock interview", "practice Akuna Capital questions", "prep me for Akuna Capital" or "play the Akuna Capital games".
---

# QuantTrainer: Akuna Capital track

Read `${CLAUDE_PLUGIN_ROOT}/reference.md` first (`../../reference.md` from this folder). It covers the script, the rules of play and how to coach.

## What is known

- **From the firm:** No detailed public description was found when this was written.
- **Reported by others:** Prep sites describe an eight-minute math test early on and a live trading game later. Public detail is thin, so treat this track as a starting point.

## Style

Open with speed, then slow down for options intuition and a market-making game.

## Steps

1. Ask whether they want the mock interview or a single game, unless they already said.
2. For the mock, run `mock akuna`, then `next` after each round. It plays Mental math, Interview questions, Make a market. Give no hints during the mock. Save all feedback for the end.
3. For a single game, run `start <id>` and coach as you go.
4. After the mock, give the overall score, the weakest round, the decision that cost the most there, and one game to play next.

## Games on this track

| Game | Id | What happens |
| --- | --- | --- |
| Mental math | `mental-math` | Beat the clock. Wrong answers cost a point. |
| Number sequences | `number-sequences` | Spot the rule and give the next number. |
| Make a market | `make-a-market` | Quote a bid and an ask. Someone will trade with you. |
| Interview questions | `interview-questions` | Ten at a time, with new numbers every round. |

## Sources

- [techinterview.org: prop trading articles](https://www.techinterview.org/post/tag/prop-trading/)

Independent study material. Not affiliated with or endorsed by Akuna Capital.
