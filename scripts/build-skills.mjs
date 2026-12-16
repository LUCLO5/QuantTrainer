// Writes one skill per firm from the firm list, so the plugin and the site never disagree.
import { mkdirSync, writeFileSync } from 'node:fs';
import { firms } from '../plugins/quanttrainer/lib/firms.js';
import { games } from '../plugins/quanttrainer/lib/games.js';

const dir = new URL('../plugins/quanttrainer/skills/', import.meta.url);
const write = (id, text) => { mkdirSync(new URL(`${id}/`, dir), { recursive: true }); writeFileSync(new URL(`${id}/SKILL.md`, dir), text); };
const table = (ids) => `| Game | Id | What happens |\n| --- | --- | --- |\n${ids.map((id) => `| ${games[id].title} | \`${id}\` | ${games[id].short} |`).join('\n')}`;
const FIRST = 'Read `${CLAUDE_PLUGIN_ROOT}/reference.md` first (`../../reference.md` from this folder). It covers the script, the rules of play and how to coach.';

write('general', `---
name: general
description: This skill should be used when the user wants to play or practice classic quant interview games that aren't tied to one firm, such as "quiz me on probability", "play a quant game", "practice market making", "give me a brainteaser", "mental math practice", "twelve balls puzzle", "what's my QuantTrainer score" or "open QuantTrainer".
---

# QuantTrainer: general practice

Run any of the ${Object.keys(games).length} games as a friendly interviewer.

${FIRST}

## Steps

1. If the player named a game or a skill, start the closest match. If not, offer three: one quick (\`three-rolls\`), one trading (\`make-a-market\`) and one drill (\`interview-questions\`).
2. Run \`start <id>\`, ask the opening question and lock in the answer with \`reply\`, then play one move at a time with \`do\`.
3. Debrief, then suggest what to play next. If they have scores, run \`scores\` and pick something weak or untried.

## Games

${table(Object.keys(games))}

If the player names a firm, use that firm's skill: ${firms.map((f) => f.name).join(', ')}.
`);

for (const f of firms) write(f.id, `---
name: ${f.id}
description: This skill should be used when the user wants to practice for a ${f.name} trading interview, such as "${f.name} mock interview", "practice ${f.name} questions", "prep me for ${f.name}" or "play the ${f.name} games".
---

# QuantTrainer: ${f.name} track

${FIRST}

## What is known

- **From the firm:** ${f.official ?? 'No detailed public description was found when this was written.'}
- **Reported by others:** ${f.reported}
${f.note ? `- **Note:** ${f.note}\n` : ''}
## Style

${f.coach}

## Steps

1. Ask whether they want the mock interview or a single game, unless they already said.
2. For the mock, run \`mock ${f.id}\`, then \`next\` after each round. It plays ${f.mock.map((id) => games[id].title).join(', ')}. Give no hints during the mock. Save all feedback for the end.
3. For a single game, run \`start <id>\` and coach as you go.
4. After the mock, give the overall score, the weakest round, the decision that cost the most there, and one game to play next.

## Games on this track

${table(f.games)}

## Sources

${f.sources.map(([n, u]) => `- [${n}](${u})`).join('\n')}

Independent study material. Not affiliated with or endorsed by ${f.name}.
`);
console.log(`Wrote ${firms.length + 1} skills.`);
