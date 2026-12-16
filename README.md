# QuantTrainer

Classic quant finance interview games, scored on your decisions instead of your luck. Play in a browser or inside Claude.

**Play now: https://luclo5.github.io/QuantTrainer/**

- **19 games and drills:** dice and card games, market making, bet sizing, three-card poker, probability questions, number sequences, mental math and more
- **8 firm tracks:** Jane Street, Citadel Securities, Optiver, SIG, IMC, DRW, Five Rings and Akuna, each with a mock interview and its sources
- **Search and settings:** find any game by name or topic, switch between light and dark, and reset your scores
- **Scoring:** every round is graded from 0 to 100 against perfect play, with averages by skill and by firm
- **A Claude plugin:** the same games, with Claude as your interviewer

## Play inside Claude

In Claude Code, run:

```
/plugin marketplace add LUCLO5/QuantTrainer
/plugin install quanttrainer@quanttrainer
```

Then ask for what you want ("give me a Jane Street mock interview") or call a skill:

| Skill | Track |
| --- | --- |
| `/quanttrainer:general` | All 19 games |
| `/quanttrainer:jane-street` | Jane Street |
| `/quanttrainer:citadel` | Citadel Securities |
| `/quanttrainer:optiver` | Optiver |
| `/quanttrainer:sig` | Susquehanna (SIG) |
| `/quanttrainer:imc` | IMC Trading |
| `/quanttrainer:drw` | DRW |
| `/quanttrainer:five-rings` | Five Rings |
| `/quanttrainer:akuna` | Akuna Capital |

A small script deals the cards, rolls the dice and keeps score, so Claude never makes up a result. It needs Node 18 or later. Your scores stay on your computer in `~/.quanttrainer`.

## How scoring works

- A round scores 100 if every decision was right, even if you were unlucky. Mistakes cost points by how much expected value they gave up. Drills score by right answers.
- A game's score is the average of your last five rounds.
- A track's score averages the games you've played and shows how many you've tried. You need to try half of a track before it gets a level.
- Most games open with the interview question itself, such as "What is this game worth?" Your answer is graded after the round. In a mock interview it counts for a quarter of each round.

The levels (40 improving, 65 strong, 85 interview ready) are this project's own and don't come from any firm.

## About the firm tracks

Each track separates what the firm has published from what candidates or prep sites have reported, and links to both. The questions are classics worded from scratch. None are leaked or confidential.

QuantTrainer is an independent study project. It is not affiliated with, endorsed by or sponsored by any firm it names. Interview formats change, so check with your recruiter.

## Work on it

```
npm install
npm run dev     # local site
npm test        # math, every game, the plugin and the skills
npm run build   # writes the site to docs/
```

| Folder | What's there |
| --- | --- |
| `plugins/quanttrainer/lib` | The math, questions, firm tracks and game engine, shared by the site and the plugin |
| `plugins/quanttrainer/skills` | One skill per track, written by `node scripts/build-skills.mjs` |
| `app/` | The website source |
| `docs/` and `index.html` | The built website. Run the build to change them, don't edit them by hand |

## Credits

**Interface**
- [Rare UI](https://rareui.com) by Swami Malode: Animated Counter for scores, Bounce Sidebar for the menu, and Web Search, adapted into the game search. These files are in `app/src/components/rare-ui` under their own license (MIT with the Commons Clause and an attribution requirement), not this repo's.
- [shadcn/ui](https://ui.shadcn.com) (MIT): component patterns
- [Radix Primitives](https://www.radix-ui.com) (MIT): accordion, dialog, progress, switch and segmented control
- [Liquid Glass React](https://github.com/rdev/liquid-glass-react) by Max Rovensky: reference for bending light at the edge of a panel. The lens here is our own code.
- [RareUI](https://rareui.in) by Swapnil Kalambe, a different library with a similar name: inspired the floating tab bar and the press-and-hold button, built from scratch here
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines): design principles
- [ios-haptics](https://github.com/tijnjh/ios-haptics), [Motion](https://motion.dev), [Lucide](https://lucide.dev), [Inter](https://rsms.me/inter/), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com) and [Vite](https://vite.dev)

**The book**
- *A Practical Guide to Quantitative Finance Interviews* by Xinfeng Zhou inspired the project. None of its text is used here. If QuantTrainer helps you, buy the book.

**Ideas behind the games**
- Penney's game (Walter Penney, 1969), with odds by John Conway's method
- The Kelly criterion (J. L. Kelly Jr., 1956)
- [Figgie](https://figgie.com/how-to-play), invented at Jane Street, which inspired Goal suit

Firm sources are listed on each track and on the site's Credits page. Licenses for bundled packages are in [`docs/third-party-licenses.md`](docs/third-party-licenses.md).

Made by [Lucian Lonsdale](https://lucianlonsdale.xyz) with Claude. MIT licensed, except the Rare UI components noted above. Not financial advice.
