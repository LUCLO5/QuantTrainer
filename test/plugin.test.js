import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as M from '../plugins/quanttrainer/lib/math.js';
import { games, gameIds, groups, openers } from '../plugins/quanttrainer/lib/games.js';
import { firms } from '../plugins/quanttrainer/lib/firms.js';
import { gradeOpener } from '../plugins/quanttrainer/lib/questions.js';
import { engine, play, Oops } from '../plugins/quanttrainer/lib/engine.js';

const pick = (...xs) => xs[M.rand(xs.length)];
const random = {
  'three-rolls': () => pick('roll', 'keep'), 'roll-or-bank': () => pick('roll', 'roll', 'bank'), 'red-and-black': () => pick('draw', 'draw 5', 'draw', 'stop'),
  'best-offer': () => pick('pass', 'pass', 'pass', 'take'), 'race-to-100': (s) => (s.begun ? String(M.die(Math.min(10, 100 - s.total))) : pick('first', 'second')),
  'coins-in-a-line': () => pick('left', 'right'), 'twelve-balls': (s) => (s.log.length < 3 ? pick('weigh 1 2 3 v 4 5 6', 'weigh 1,2,3,4 vs 5,6,7,8', 'answer 3 heavy') : 'answer 4 light'),
  'two-eggs': (s) => String(s.lo + M.die(s.hi - s.lo - 1)), 'heads-tails-race': (s) => (s.stage === 'order' ? pick('first', 'second') : s.stage === 'pick' ? pick('HHH', 'THT', 'tth') : 'flip'),
  'three-doors': (s) => (s.pick === null ? pick('1', '2', '3') : pick('stay', 'switch')), 'make-a-market': () => `quote ${M.die(15)} ${15 + M.die(15)}`, 'card-market': () => `${M.die(25)} ${25 + M.die(15)}`,
  'sixty-percent-coin': () => pick('bet 10%', 'bet 50% x5', '100%', 'bet 0'), 'ace-king-queen': (s) => (s.first ? pick('bet', 'check') : pick('call', 'fold')), 'goal-suit': () => pick('spades', 'hearts', 'clubs', 'diamond'),
  'interview-questions': () => pick('1/4', '50%', 'skip', '12'), 'number-sequences': () => pick('7', '-3', 'skip'), 'mental-math': () => pick('12.5', 'skip'), 'estimate-range': () => pick('100 400', '1,000 to 50,000', 'skip'),
};
// A perfect player for each game, reading the state directly.
const perfect = {
  'three-rolls': (s) => (s.rolls && s.face >= M.rerollValue(3 - s.rolls) ? 'keep' : 'roll'), 'roll-or-bank': (s) => (s.pot >= 15 ? 'bank' : 'roll'),
  'red-and-black': (s) => { const [r, b] = engine['red-and-black'].left(s); return M.deckDraw(r, b) > 1e-12 ? 'draw' : 'stop'; },
  'best-offer': (s) => (s.i >= 7 && s.list[s.i] > Math.max(...s.list.slice(0, s.i)) ? 'take' : 'pass'), 'race-to-100': (s) => (s.begun ? String(M.raceMove(s.total)) : 'first'),
  'coins-in-a-line': (s) => M.coinMove(s.line), 'two-eggs': (s) => { for (let k = s.lo + 1; k < s.hi; k++) if (1 + Math.max(M.eggDrops(s.eggs - 1, k - s.lo - 1), M.eggDrops(s.eggs, s.hi - k - 1)) === M.eggDrops(s.eggs, s.hi - s.lo - 1)) return String(k); },
  'heads-tails-race': (s) => (s.stage === 'order' ? 'second' : s.stage === 'pick' ? M.penneyReply(s.theirs) : 'flip'), 'three-doors': (s) => (s.pick === null ? '2' : 'switch'),
  'make-a-market': (s) => { const q = M.bestQuote(M.diceFair(s.items.slice(0, s.seen))); return `quote ${q.bid} ${q.ask}`; },
  'card-market': (s) => { const k = s.items.slice(0, s.seen), q = M.bestQuote(M.cardFair(k), M.cardMoves(k), M.CARDS.urgency); return `quote ${q.bid} ${q.ask}`; },
  'sixty-percent-coin': () => 'bet 20% x25', 'ace-king-queen': (s) => (s.first ? (s.me === 2 ? 'bet' : 'check') : s.me === 2 ? 'call' : 'fold'),
  'goal-suit': (s) => { const o = M.goalOdds(s.deal.seen); return M.SUITS[o.indexOf(Math.max(...o))]; },
  'interview-questions': (s) => s.qs[s.i].a.toFixed(4), 'number-sequences': (s) => String(s.qs[s.i].a), 'mental-math': (s) => String(s.qs[s.i].a), 'estimate-range': (s) => `${s.qs[s.i].a} ${s.qs[s.i].a}`,
};
const run = (id, player) => {
  let s = engine[id].start();
  assert.ok(engine[id].show(s));
  for (let i = 0; i < 400; i++) {
    s = JSON.parse(JSON.stringify(s)); // must survive being saved
    let text; try { text = play(id, s, player(s)); } catch (e) { if (e instanceof Oops) continue; throw e; }
    assert.ok(text && !/undefined|NaN|Infinity|null/.test(text), `${id}: ${text}`);
    if (s.done) return s.done.score;
  }
  throw new Error(`${id} never ended`);
};

test('the engine covers every game', () => assert.deepEqual(Object.keys(engine).sort(), [...gameIds].sort()));
for (const id of gameIds) test(`${id}: random play ends with a score from 0 to 100`, () => { for (let i = 0; i < 300; i++) { const x = run(id, random[id]); assert.ok(Number.isInteger(x) && x >= 0 && x <= 100, String(x)); } });
for (const id of gameIds.filter((x) => perfect[x])) test(`${id}: perfect play scores 100`, () => { for (let i = 0; i < 60; i++) assert.equal(run(id, perfect[id]), 100); });
test('twelve balls: the published solution always scores 100', () => {
  for (let i = 0; i < 20; i++) {
    const s = engine['twelve-balls'].start(), say = (m) => play('twelve-balls', s, m); say('weigh 1 2 3 4 v 5 6 7 8'); const flip = /right/.test(s.log[0]);
    const [a, b] = flip ? [[5, 6, 7, 8], [1, 2, 3, 4]] : [[1, 2, 3, 4], [5, 6, 7, 8]]; say(`weigh ${a[0]} ${a[1]} ${b[0]} v ${a[2]} ${a[3]} ${b[1]}`);
    const r = s.log[1], pair = /left/.test(r) ? [a[0], a[1]] : /right/.test(r) ? [a[2], a[3]] : [b[2], b[3]]; say(`weigh ${pair[0]} v ${pair[1]}`);
    const t = s.states[0]; say(`answer ${t.ball + 1} ${t.heavy ? 'heavy' : 'light'}`); assert.equal(s.done.score, 100);
  }
});
test('bad input changes nothing', () => {
  for (const id of gameIds) { const s = engine[id].start(), before = JSON.stringify(s); assert.throws(() => play(id, s, 'banana'), Oops, id); assert.equal(JSON.stringify(s), before, id); }
});
test('firm tracks only use games that exist, and cite a source', () => {
  for (const f of firms) { assert.ok([...f.games, ...f.mock].every((g) => games[g]), f.id); assert.ok(f.mock.every((g) => f.games.includes(g)), f.id); assert.ok(f.sources.length && f.sources.every(([, u]) => u.startsWith('https://'))); }
  assert.ok(gameIds.every((id) => groups[games[id].group]));
});
test('every firm has a skill', () => {
  const dir = new URL('../plugins/quanttrainer/skills/', import.meta.url);
  assert.deepEqual(readdirSync(dir).sort(), ['general', ...firms.map((f) => f.id)].sort());
  for (const id of readdirSync(dir)) assert.match(readFileSync(new URL(`${id}/SKILL.md`, dir), 'utf8'), new RegExp(`^---\\nname: ${id}\\n`));
});
test('the command line plays a whole mock interview', () => {
  const home = mkdtempSync(join(tmpdir(), 'qt-')), script = new URL('../plugins/quanttrainer/scripts/qt.mjs', import.meta.url).pathname, env = { ...process.env, QUANTTRAINER_HOME: home };
  const qt = (...a) => execFileSync('node', [script, ...a], { env, encoding: 'utf8' });
  const f = firms.find((x) => x.id === 'jane-street'); let out = qt('mock', f.id);
  for (const [i, id] of f.mock.entries()) {
    if (i) out = qt('next');
    assert.match(out, new RegExp(`round ${i + 1} of ${f.mock.length}`));
    if (openers[id]) { assert.equal(spawnSync('node', [script, 'do', 'roll'], { env }).status, 1); out = qt('reply', String(openers[id].options ? openers[id].a[0] : openers[id].a[0].toFixed(3))); assert.doesNotMatch(out, /right|close/); }
    for (let k = 0; k < 60 && !/Round over/.test(out); k++) { const s = JSON.parse(readFileSync(join(home, 'state.json'))).game.state; out = qt('do', ...perfect[id](s).split(' ')); }
    assert.match(out, /Score: 100 of 100/); if (openers[id]) assert.match(out, /is right\./);
  }
  assert.match(out, /Overall: 100 of 100/); assert.match(qt('scores'), /Jane Street track: 100 of 100, 4 of 6 games tried \(Interview ready\)/);
  assert.equal(spawnSync('node', [script, 'do', 'roll'], { env }).status, 1);
  rmSync(home, { recursive: true });
});

test('opening questions have the answers the math gives', () => {
  const a = (id) => openers[id].a[0], near = (x, y) => assert.ok(Math.abs(x - y) < 1e-3, `${x} ${y}`);
  near(a('three-rolls'), M.rerollValue(3)); near(a('red-and-black'), M.deckValue(26, 26)); near(a('best-offer'), M.bestSkip(20)); near(a('race-to-100'), M.raceMove(0)); near(a('two-eggs'), M.eggDrops(2, 100));
  near(a('make-a-market'), M.diceFair([])); near(a('card-market'), M.cardFair([])); near(a('sixty-percent-coin'), M.kelly(0.6)); near(a('ace-king-queen'), M.AKQ.bluff);
  assert.equal(a('heads-tails-race'), M.penneyReply('HHH')); const odds = M.goalOdds([5, 2, 2, 1]); assert.equal(a('goal-suit').toLowerCase(), M.SUITS[odds.indexOf(Math.max(...odds))]);
  for (const [id, o] of Object.entries(openers)) { assert.ok(games[id], id); assert.ok(o.q && o.say); if (o.options) assert.ok(o.options.includes(o.a[0]), id); }
});
test('opening answers are graded as right, close or off', () => {
  const g = (id, x) => gradeOpener(openers[id], x);
  for (const x of ['4.67', '$4.67', '14/3', '4.7']) assert.equal(g('three-rolls', x), 'right', x);
  assert.equal(g('three-rolls', '4.50'), 'close'); assert.equal(g('three-rolls', '3.5'), 'off'); assert.equal(g('three-rolls', 'lots'), null);
  for (const x of ['20%', '20', '0.2', '1/5']) assert.equal(g('sixty-percent-coin', x), 'right', x);
  for (const x of ['2/3', '67%', '66.7', '0.67']) assert.equal(g('three-doors', x), 'right', x);
  assert.equal(g('sixty-percent-coin', '60%'), 'off'); assert.equal(g('two-eggs', '13'), 'close'); assert.equal(g('twelve-balls', '6'), 'off'); assert.equal(g('goal-suit', 'clubs'), 'right'); assert.equal(g('goal-suit', 'Spades'), 'off');
});
test('track scores skip games nobody has played', () => {
  assert.deepEqual(M.track([90, null, null, null]), { score: 90, tried: 1, total: 4, level: 'Getting started' });
  assert.equal(M.track([90, 88, null, null]).level, 'Interview ready'); assert.equal(M.track([null]).level, 'Not started'); assert.equal(M.track([0, 0]).level, 'Building');
});

test('dice rounds are five hands, so one roll cannot settle the score', () => {
  const s = engine['three-rolls'].start(); let hands = 0;
  while (!s.done) { if (s.rolls === 0) hands++; play('three-rolls', s, 'roll'); if (!s.done && s.rolls) { const before = s.hand; play('three-rolls', s, 'keep'); assert.ok(s.done || s.hand === before + 1); } }
  assert.equal(hands, M.HANDS);
  const b = engine['roll-or-bank'].start(); let n = 0; while (!b.done && n++ < 500) play('roll-or-bank', b, b.pot >= 1 ? 'bank' : 'roll');
  assert.ok(b.done.score < 30, `banking at once every time scored ${b.done.score}`);
});
