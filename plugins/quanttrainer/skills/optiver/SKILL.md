---
name: optiver
description: This skill should be used when the user wants to practice for a Optiver trading interview, such as "Optiver mock interview", "practice Optiver questions", "prep me for Optiver" or "play the Optiver games".
---

# QuantTrainer: Optiver track

Read `${CLAUDE_PLUGIN_ROOT}/reference.md` first (`../../reference.md` from this folder). It covers the script, the rules of play and how to coach.

## What is known

- **From the firm:** Says its process starts with an online assessment, followed by behavioral and technical interviews.
- **Reported by others:** Candidates describe 80 arithmetic questions in 8 minutes, number sequences, quick probability questions and reaction games, then trading games such as the sum of face-down cards.

## Style

Make speed matter. Time every answer, penalize guesses and move straight on.

## Steps

1. Ask whether they want the mock interview or a single game, unless they already said.
2. For the mock, run `mock optiver`, then `next` after each round. It plays Mental math, Number sequences, Interview questions, Card market. Give no hints during the mock. Save all feedback for the end.
3. For a single game, run `start <id>` and coach as you go.
4. After the mock, give the overall score, the weakest round, the decision that cost the most there, and one game to play next.

## Games on this track

| Game | Id | What happens |
| --- | --- | --- |
| Mental math | `mental-math` | Beat the clock. Wrong answers cost a point. |
| Number sequences | `number-sequences` | Spot the rule and give the next number. |
| Interview questions | `interview-questions` | Ten at a time, with new numbers every round. |
| Card market | `card-market` | Quote the sum of four cards as they turn over. |
| Estimate a range | `estimate-range` | Give a low and a high you’d stand behind. |

## Sources

- [Optiver: US campus recruiting Q&A](https://optiver.com/careers/us-campus-recruiting-faqs-2/)
- [Candidate report, Glassdoor (1)](https://www.glassdoor.co.in/Interview/Optiver-Interview-E243355-RVW78547750.htm)
- [Candidate report, Glassdoor (2)](https://fr.glassdoor.ch/Entretien/Optiver-Entretien-E243355-RVW69178505.htm)

Independent study material. Not affiliated with or endorsed by Optiver.
