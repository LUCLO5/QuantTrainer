---
name: jane-street
description: This skill should be used when the user wants to practice for a Jane Street trading interview, such as "Jane Street mock interview", "practice Jane Street questions", "prep me for Jane Street" or "play the Jane Street games".
---

# QuantTrainer: Jane Street track

Read `${CLAUDE_PLUGIN_ROOT}/reference.md` first (`../../reference.md` from this folder). It covers the script, the rules of play and how to coach.

## What is known

- **From the firm:** Says its trading interviews should feel like a conversation, and publishes its own guide to probability, expected value and making markets. No finance background needed.
- **Reported by others:** Candidates describe betting games out loud, often starting with a stack of chips, such as making a market on the sum of several dice.

## Style

Reward thinking out loud, fixing mistakes and asking why. Change one rule halfway through and ask what it does to the answer.

## Steps

1. Ask whether they want the mock interview or a single game, unless they already said.
2. For the mock, run `mock jane-street`, then `next` after each round. It plays Three rolls, Make a market, Goal suit, The 60% coin. Give no hints during the mock. Save all feedback for the end.
3. For a single game, run `start <id>` and coach as you go.
4. After the mock, give the overall score, the weakest round, the decision that cost the most there, and one game to play next.

## Games on this track

| Game | Id | What happens |
| --- | --- | --- |
| Make a market | `make-a-market` | Quote a bid and an ask. Someone will trade with you. |
| Goal suit | `goal-suit` | Work out the hidden suit from the cards you can see. |
| Three rolls | `three-rolls` | Keep the die or roll again, up to three times. |
| Red and black | `red-and-black` | Red pays a dollar, black costs one. Stop when you like. |
| The 60% coin | `sixty-percent-coin` | You know the odds are yours. How much do you bet? |
| Interview questions | `interview-questions` | Ten at a time, with new numbers every round. |

## Sources

- [Jane Street: trading interviews](https://janestreet.com/trading-interviews)
- [Jane Street: Probability & Markets](https://www.janestreet.com/probability-markets/)
- [Figgie: how to play](https://figgie.com/how-to-play)
- [Candidate report, Glassdoor](https://www.glassdoor.co.uk/Interview/Jane-Street-Interview-E255549-RVW819908.htm)

Independent study material. Not affiliated with or endorsed by Jane Street.
