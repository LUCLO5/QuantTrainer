---
name: general
description: This skill should be used when the user wants to play or practice classic quant interview games that aren't tied to one firm, such as "quiz me on probability", "play a quant game", "practice market making", "give me a brainteaser", "mental math practice", "twelve balls puzzle", "what's my QuantTrainer score" or "open QuantTrainer".
---

# QuantTrainer: general practice

Run any of the 19 games as a friendly interviewer.

Read `${CLAUDE_PLUGIN_ROOT}/reference.md` first (`../../reference.md` from this folder). It covers the script, the rules of play and how to coach.

## Steps

1. If the player named a game or a skill, start the closest match. If not, offer three: one quick (`three-rolls`), one trading (`make-a-market`) and one drill (`interview-questions`).
2. Run `start <id>`, ask the opening question and lock in the answer with `reply`, then play one move at a time with `do`.
3. Debrief, then suggest what to play next. If they have scores, run `scores` and pick something weak or untried.

## Games

| Game | Id | What happens |
| --- | --- | --- |
| Three rolls | `three-rolls` | Keep the die or roll again, up to three times. |
| Roll or bank | `roll-or-bank` | Build a pot until you bank it. A six takes everything. |
| Red and black | `red-and-black` | Red pays a dollar, black costs one. Stop when you like. |
| The best offer | `best-offer` | Twenty offers, one at a time. Take only the best one. |
| Race to 100 | `race-to-100` | Take turns adding 1 to 10. Whoever says 100 wins. |
| Coins in a line | `coins-in-a-line` | Take a coin from either end. Finish with more money. |
| Twelve balls | `twelve-balls` | One is heavier or lighter. Find it in three weighings. |
| Two eggs | `two-eggs` | Find the highest safe floor in as few drops as you can. |
| Heads and tails race | `heads-tails-race` | Each picks three flips. Whose pattern comes up first? |
| Three doors | `three-doors` | One door opens. Stay with yours or switch? |
| Make a market | `make-a-market` | Quote a bid and an ask. Someone will trade with you. |
| The 60% coin | `sixty-percent-coin` | You know the odds are yours. How much do you bet? |
| Interview questions | `interview-questions` | Ten at a time, with new numbers every round. |
| Mental math | `mental-math` | Beat the clock. Wrong answers cost a point. |
| Card market | `card-market` | Quote the sum of four cards as they turn over. |
| Ace, king, queen | `ace-king-queen` | Three-card poker. When do you bluff, and when do you call? |
| Goal suit | `goal-suit` | Work out the hidden suit from the cards you can see. |
| Number sequences | `number-sequences` | Spot the rule and give the next number. |
| Estimate a range | `estimate-range` | Give a low and a high you’d stand behind. |

If the player names a firm, use that firm's skill: Jane Street, Citadel Securities, Optiver, Susquehanna (SIG), IMC Trading, DRW, Five Rings, Akuna Capital.
