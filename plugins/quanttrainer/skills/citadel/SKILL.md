---
name: citadel
description: This skill should be used when the user wants to practice for a Citadel Securities trading interview, such as "Citadel Securities mock interview", "practice Citadel Securities questions", "prep me for Citadel Securities" or "play the Citadel Securities games".
---

# QuantTrainer: Citadel Securities track

Read `${CLAUDE_PLUGIN_ROOT}/reference.md` first (`../../reference.md` from this folder). It covers the script, the rules of play and how to coach.

## What is known

- **From the firm:** No detailed public description was found when this was written.
- **Reported by others:** Candidates describe a timed online test on probability, then interviews with market-making games, such as the sum of two dice or the price of a bottle of water.
- **Note:** Citadel Securities (the market maker) and Citadel (the hedge fund) are separate firms. This track follows the market maker.

## Style

Keep a fast, businesslike pace. Ask for a two-sided price on everything, then move the facts and ask for a new one.

## Steps

1. Ask whether they want the mock interview or a single game, unless they already said.
2. For the mock, run `mock citadel`, then `next` after each round. It plays Interview questions, Make a market, Estimate a range, Roll or bank. Give no hints during the mock. Save all feedback for the end.
3. For a single game, run `start <id>` and coach as you go.
4. After the mock, give the overall score, the weakest round, the decision that cost the most there, and one game to play next.

## Games on this track

| Game | Id | What happens |
| --- | --- | --- |
| Make a market | `make-a-market` | Quote a bid and an ask. Someone will trade with you. |
| Estimate a range | `estimate-range` | Give a low and a high you’d stand behind. |
| Interview questions | `interview-questions` | Ten at a time, with new numbers every round. |
| Roll or bank | `roll-or-bank` | Build a pot until you bank it. A six takes everything. |
| The 60% coin | `sixty-percent-coin` | You know the odds are yours. How much do you bet? |

## Sources

- [Candidate reports, Glassdoor (1)](https://www.glassdoor.com/Interview/Citadel-Securities-Interview-E1443495-RVW70806010.htm)
- [Candidate reports, Glassdoor (2)](https://www.glassdoor.com/Interview/Citadel-Securities-Interview-E1443495-RVW40293816.htm)
- [TraderMath: Citadel Securities guide](https://www.tradermath.org/articles/citadel-securities-interview-guide)

Independent study material. Not affiliated with or endorsed by Citadel Securities.
