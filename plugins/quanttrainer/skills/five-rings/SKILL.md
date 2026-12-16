---
name: five-rings
description: This skill should be used when the user wants to practice for a Five Rings trading interview, such as "Five Rings mock interview", "practice Five Rings questions", "prep me for Five Rings" or "play the Five Rings games".
---

# QuantTrainer: Five Rings track

Read `${CLAUDE_PLUGIN_ROOT}/reference.md` first (`../../reference.md` from this folder). It covers the script, the rules of play and how to coach.

## What is known

- **From the firm:** No detailed public description was found when this was written.
- **Reported by others:** Candidates describe one long probability question with many parts, card games, and analyzing how a game turns out.

## Style

Stay on one problem and keep extending it. Ask for the general case after every specific answer.

## Steps

1. Ask whether they want the mock interview or a single game, unless they already said.
2. For the mock, run `mock five-rings`, then `next` after each round. It plays Three rolls, Roll or bank, Red and black, Interview questions. Give no hints during the mock. Save all feedback for the end.
3. For a single game, run `start <id>` and coach as you go.
4. After the mock, give the overall score, the weakest round, the decision that cost the most there, and one game to play next.

## Games on this track

| Game | Id | What happens |
| --- | --- | --- |
| Red and black | `red-and-black` | Red pays a dollar, black costs one. Stop when you like. |
| Three rolls | `three-rolls` | Keep the die or roll again, up to three times. |
| Roll or bank | `roll-or-bank` | Build a pot until you bank it. A six takes everything. |
| The best offer | `best-offer` | Twenty offers, one at a time. Take only the best one. |
| Interview questions | `interview-questions` | Ten at a time, with new numbers every round. |

## Sources

- [Candidate reports, Glassdoor (1)](https://www.glassdoor.com/Interview/Five-Rings-Interview-E375785-RVW91772844.htm)
- [Candidate reports, Glassdoor (2)](https://www.glassdoor.sg/Interview/Five-Rings-Interview-E375785-RVW78331210.htm)

Independent study material. Not affiliated with or endorsed by Five Rings.
