---
name: sig
description: This skill should be used when the user wants to practice for a Susquehanna (SIG) trading interview, such as "Susquehanna (SIG) mock interview", "practice Susquehanna (SIG) questions", "prep me for Susquehanna (SIG)" or "play the Susquehanna (SIG) games".
---

# QuantTrainer: Susquehanna (SIG) track

Read `${CLAUDE_PLUGIN_ROOT}/reference.md` first (`../../reference.md` from this folder). It covers the script, the rules of play and how to coach.

## What is known

- **From the firm:** Says traders learn probability, odds and game theory by regularly playing strategic games with senior traders.
- **Reported by others:** Candidates describe probability and expected value questions with a strong lean toward game theory, and being asked whether they play poker.

## Style

Ask what the other player is thinking. After every answer, ask how it changes against a smarter or a weaker opponent.

## Steps

1. Ask whether they want the mock interview or a single game, unless they already said.
2. For the mock, run `mock sig`, then `next` after each round. It plays Interview questions, Ace, king, queen, Coins in a line, The 60% coin. Give no hints during the mock. Save all feedback for the end.
3. For a single game, run `start <id>` and coach as you go.
4. After the mock, give the overall score, the weakest round, the decision that cost the most there, and one game to play next.

## Games on this track

| Game | Id | What happens |
| --- | --- | --- |
| Ace, king, queen | `ace-king-queen` | Three-card poker. When do you bluff, and when do you call? |
| Coins in a line | `coins-in-a-line` | Take a coin from either end. Finish with more money. |
| Race to 100 | `race-to-100` | Take turns adding 1 to 10. Whoever says 100 wins. |
| Heads and tails race | `heads-tails-race` | Each picks three flips. Whose pattern comes up first? |
| The 60% coin | `sixty-percent-coin` | You know the odds are yours. How much do you bet? |
| Interview questions | `interview-questions` | Ten at a time, with new numbers every round. |

## Sources

- [SIG: trading careers](https://sig.com/careers/trading/)
- [SIG: campus trading program](https://sig.com/campus-programs/trading/)
- [Candidate report, Glassdoor](https://www.glassdoor.co.in/Interview/Susquehanna-International-Group-Interview-E24446-RVW101165338.htm)

Independent study material. Not affiliated with or endorsed by Susquehanna (SIG).
