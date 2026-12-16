---
name: drw
description: This skill should be used when the user wants to practice for a DRW trading interview, such as "DRW mock interview", "practice DRW questions", "prep me for DRW" or "play the DRW games".
---

# QuantTrainer: DRW track

Read `${CLAUDE_PLUGIN_ROOT}/reference.md` first (`../../reference.md` from this folder). It covers the script, the rules of play and how to coach.

## What is known

- **From the firm:** No detailed public description was found when this was written.
- **Reported by others:** Candidates describe betting games on four face-down cards, re-quoting as each one turns over. Prep sites add game theory such as ace-king-queen poker and Penney’s game.

## Style

Follow every game with a probability question about it, and push for the reason behind each price.

## Steps

1. Ask whether they want the mock interview or a single game, unless they already said.
2. For the mock, run `mock drw`, then `next` after each round. It plays Interview questions, Card market, Ace, king, queen, Heads and tails race. Give no hints during the mock. Save all feedback for the end.
3. For a single game, run `start <id>` and coach as you go.
4. After the mock, give the overall score, the weakest round, the decision that cost the most there, and one game to play next.

## Games on this track

| Game | Id | What happens |
| --- | --- | --- |
| Card market | `card-market` | Quote the sum of four cards as they turn over. |
| Ace, king, queen | `ace-king-queen` | Three-card poker. When do you bluff, and when do you call? |
| Heads and tails race | `heads-tails-race` | Each picks three flips. Whose pattern comes up first? |
| Interview questions | `interview-questions` | Ten at a time, with new numbers every round. |
| The best offer | `best-offer` | Twenty offers, one at a time. Take only the best one. |

## Sources

- [Candidate reports, Glassdoor](https://clear.glassdoor.nl/Interview/DRW-Interview-E235115-RVW695199.htm)
- [QuantVault: DRW process](https://quantvault.org/drw-interview-process.html)

Independent study material. Not affiliated with or endorsed by DRW.
