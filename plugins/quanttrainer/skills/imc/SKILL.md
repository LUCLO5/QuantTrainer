---
name: imc
description: This skill should be used when the user wants to practice for a IMC Trading trading interview, such as "IMC Trading mock interview", "practice IMC Trading questions", "prep me for IMC Trading" or "play the IMC Trading games".
---

# QuantTrainer: IMC Trading track

Read `${CLAUDE_PLUGIN_ROOT}/reference.md` first (`../../reference.md` from this folder). It covers the script, the rules of play and how to coach.

## What is known

- **From the firm:** No detailed public description was found when this was written.
- **Reported by others:** Candidates describe online cognitive games, brainteasers and market-making games, including one that starts from a rough estimate.

## Style

Start from an estimate, turn it into a market, then trade against it and ask how the candidate would manage the position.

## Steps

1. Ask whether they want the mock interview or a single game, unless they already said.
2. For the mock, run `mock imc`, then `next` after each round. It plays Mental math, Estimate a range, Make a market, Two eggs. Give no hints during the mock. Save all feedback for the end.
3. For a single game, run `start <id>` and coach as you go.
4. After the mock, give the overall score, the weakest round, the decision that cost the most there, and one game to play next.

## Games on this track

| Game | Id | What happens |
| --- | --- | --- |
| Estimate a range | `estimate-range` | Give a low and a high you’d stand behind. |
| Make a market | `make-a-market` | Quote a bid and an ask. Someone will trade with you. |
| Number sequences | `number-sequences` | Spot the rule and give the next number. |
| Mental math | `mental-math` | Beat the clock. Wrong answers cost a point. |
| Two eggs | `two-eggs` | Find the highest safe floor in as few drops as you can. |
| Twelve balls | `twelve-balls` | One is heavier or lighter. Find it in three weighings. |

## Sources

- [Candidate report, Glassdoor (1)](https://www.glassdoor.ca/Interview/IMC-Trading-Interview-E278100-RVW100401237.htm)
- [Candidate report, Glassdoor (2)](https://www.glassdoor.co.uk/Interview/IMC-Trading-Interview-E278100-RVW81462119.htm)
- [Quantt: online assessments by firm](https://www.quantt.co.uk/resources/quant-online-assessments-guide)

Independent study material. Not affiliated with or endorsed by IMC Trading.
