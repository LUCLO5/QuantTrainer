import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../plugins/quanttrainer/lib/math.js';
import { questions, drawSequences, facts, isRight, readAnswer, arithmetic, drawQuestions } from '../plugins/quanttrainer/lib/questions.js';

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);
const mean = (n, f) => { let t = 0; for (let i = 0; i < n; i++) t += f(); return t / n; };
const N = 200000;

test('three rolls is worth 14/3', () => {
  near(M.rerollValue(1), 3.5); near(M.rerollValue(2), 4.25); near(M.rerollValue(3), 14 / 3);
});
test('roll or bank: stop at 15, and the value matches simulation', () => {
  assert.ok(M.bankRoll(14) > 14); near(M.bankRoll(15), 15, 1e-9); assert.ok(M.bankRoll(16) < 16 + 1e-9);
  near(mean(N, () => { let s = 0; while (s < 15) { const d = M.die(); if (d === 6) return 0; s += d; } return s; }), M.bankValue(0), 0.08);
});
test('red and black deck is worth 2.62', () => {
  near(M.deckValue(26, 26), 2.6245, 1e-3); near(M.deckValue(1, 1), 0.5);
  near(M.deckValue(2, 2), 2 / 3);
});
test('race to 100: every winning move leaves the opponent lost', () => {
  assert.equal(M.raceMove(0), 1); assert.equal(M.raceMove(89), 0);
  for (let t = 0; t < 100; t++) { const m = M.raceMove(t); if (m) assert.equal(M.raceMove(t + m), 0); }
});
test('coins: first player never loses with an even count', () => {
  for (let i = 0; i < 2000; i++) {
    const c = Array.from({ length: 8 }, () => M.die(50)); assert.ok(M.coinMargin(c) >= 0);
    let a = 0, b = 0, line = [...c], me = true;
    while (line.length) { const x = M.coinMove(line) === 'left' ? line.shift() : line.pop(); me ? a += x : b += x; me = !me; }
    assert.equal(a - b, M.coinMargin(c));
  }
});
test('twelve balls: 4 v 4 splits 24 into 8, 8, 8', () => {
  const o = M.weigh(M.ballStates(), [0, 1, 2, 3], [4, 5, 6, 7]);
  assert.deepEqual([o.left.length, o.right.length, o.even.length], [8, 8, 8]);
  // Left goes down only if a left ball is heavy or a right ball is light.
  assert.ok(o.left.every((s) => (s.ball < 4) === s.heavy));
});
test('eggs: 14 drops for 2 eggs and 100 floors', () => {
  assert.equal(M.eggDrops(2, 100), 14); assert.equal(M.eggDrops(1, 100), 100); assert.equal(M.eggDrops(2, 105), 14); assert.equal(M.eggDrops(2, 106), 15);
});
test("Penney's game matches simulation, and the reply is always a favorite", () => {
  near(M.penneyWin('THH', 'HHH'), 7 / 8); near(M.penneyWin('THH', 'HHT'), 3 / 4);
  const all = [...Array(8).keys()].map((i) => i.toString(2).padStart(3, '0').replace(/0/g, 'H').replace(/1/g, 'T'));
  for (const a of all) {
    const b = M.penneyReply(a), p = M.penneyWin(b, a);
    assert.ok(p >= 2 / 3 - 1e-9);
    assert.equal(Math.max(...all.filter((x) => x !== a).map((x) => M.penneyWin(x, a))), p);
    near(mean(40000, () => { let s = ''; for (;;) { s = (s + 'HT'[M.rand(2)]).slice(-3); if (s === b) return 1; if (s === a) return 0; } }), p, 0.015);
  }
});
test('best of 20: skip 7', () => {
  assert.equal(M.bestSkip(20), 7); near(M.skipWin(7, 20), 0.3842, 1e-3); assert.equal(M.bestSkip(100), 37);
  near(mean(N, () => { const a = M.shuffle([...Array(20).keys()]); const b = Math.max(...a.slice(0, 7)); return (a.slice(7).find((x) => x > b) ?? -1) === 19 ? 1 : 0; }), M.skipWin(7, 20), 0.006);
});
test('market making: EV matches simulation and the best quote is fair ± 2', () => {
  const q = M.bestQuote(17.5); assert.deepEqual([q.bid, q.ask], [15.5, 19.5]); near(q.ev, 0.25, 1e-9);
  for (const [b, a] of [[16.5, 18.5], [14, 18], [18.5, 20]]) near(mean(N, () => {
    const f = M.die(), v = 14 + f;
    if (M.rand(2)) return v > a ? a - v : v < b ? v - b : 0;
    const u = Math.random() * M.DICE.urgency;
    return M.rand(2) ? (a - 17.5 <= u ? a - v : 0) : (17.5 - b <= u ? v - b : 0);
  }), M.quoteEV(b, a, 17.5), 0.015);
});
test('kelly on a 60% coin is 20%', () => {
  near(M.kelly(0.6), 0.2); for (const f of [0, 0.1, 0.19, 0.21, 0.4]) assert.ok(M.growth(f, 0.6) < M.growth(0.2, 0.6));
});

test('questions agree with simulation', () => {
  const flip = () => M.rand(2);
  near(mean(N, () => { let run = 0, n = 0; while (run < 3) { n++; run = flip() ? run + 1 : 0; } return n; }), questions.headsInARow(3).a, 0.15);
  near(mean(N, () => { let p = 0, n = 0; for (;;) { n++; const x = flip(); if (p && !x) return n; p = x; } }), questions.headThenTail().a, 0.04);
  near(mean(N, () => { const s = new Set(); let n = 0; while (s.size < 8) { n++; s.add(M.die(8)); } return n; }), questions.everyFace(8).a, 0.12);
  near(mean(N, () => { const a = Array.from({ length: 4 }, flip); return new Set(a).size === 1 ? 1 : 0; }), questions.ants(4).a, 0.005);
  near(mean(N, () => { const [x, y] = [Math.random(), Math.random()].sort(); return x < .5 && y - x < .5 && 1 - y < .5 ? 1 : 0; }), questions.brokenStick().a, 0.006);
  near(mean(N, () => Math.abs(Math.random() - Math.random()) * 60 <= 15 ? 1 : 0), questions.meeting(15).a, 0.006);
  near(mean(N, () => { let x = 3; while (x && x < 7) x += flip() ? 1 : -1; return x ? 1 : 0; }), questions.ruin(3, 7).a, 0.006);
  near(mean(N, () => Math.max(M.die(8), M.die(8))), questions.maxOfTwo(8).a, 0.03);
  const deck = [...Array(52).keys()];
  near(mean(40000, () => M.shuffle(deck).findIndex((c) => c < 4) + 1), questions.firstAce(0).a, 0.2);
  near(mean(40000, () => M.shuffle(deck).findIndex((c) => c < 13) + 1), questions.firstAce(1).a, 0.08);
  near(mean(40000, () => M.shuffle(deck.slice(0, 10)).filter((x, i) => x === i).length), questions.hats(10).a, 0.03);
  near(mean(N, () => { let loops = 0; for (let k = 4; k; k--) if (!M.rand(2 * k - 1)) loops++; return loops; }), questions.noodles(4).a, 0.02);
  near(mean(N, () => { const p = Array.from({ length: 4 }, Math.random).sort(); return p.some((x, i) => (i ? 1 - x + p[i - 1] : p[3] - p[0]) <= .5) ? 1 : 0; }), questions.semicircle(4).a, 0.006);
  near(mean(20000, () => { // last seat
    const free = new Set([...Array(50).keys()]); free.delete(M.rand(50));
    for (let i = 1; i < 49; i++) free.delete(free.has(i) ? i : [...free][M.rand(free.size)]);
    return free.has(49) ? 1 : 0; }), questions.lastSeat(50).a, 0.015);
  let heads = 0, trick = 0; while (heads < 8000) { const t = !M.rand(10); if (t || !M.rand(16)) { heads++; trick += t; } }
  near(trick / heads, questions.trickCoin(10, 4).a, 0.025);
});
test('questions with exact checks', () => {
  assert.equal(questions.trailingZeros(100).a, 24); assert.equal(questions.trailingZeros(125).a, 31);
  assert.equal(questions.clock(3, 15).a, 7.5); assert.equal(questions.clock(11, 10).a, 85);
  for (const up of [3, 4, 5]) for (const depth of [20, 30, 40]) { let h = 0, d = 0; for (;;) { d++; h += up; if (h >= depth) break; h -= 2; } assert.equal(questions.snail(up, depth).a, d); }
  near(questions.minCorrelation([0.8, 0.6]).a, 0, 1e-12); assert.equal(questions.parity(105, 100, 17).a, 12);
  near(questions.twoAssets(20, 0).a, 14.142, 1e-3); near(questions.atmOption(100, 20, 1).a, 8, 1e-9);
});
test('estimates accept the exact Black-Scholes value', () => {
  const cdf = (x) => { let s = 0; const n = 2000; for (let i = 0; i < n; i++) { const z = (x / n) * (i + .5); s += Math.exp(-z * z / 2); } return .5 + s * x / n / Math.sqrt(2 * Math.PI); };
  for (const S of [50, 100, 200]) for (const v of [10, 20, 30, 40]) for (const t of [.25, 1, 4]) {
    const d = v / 100 * Math.sqrt(t) / 2; assert.ok(isRight(String(S * (cdf(d) - cdf(-d))), questions.atmOption(S, v, t)), `${S} ${v} ${t}`);
  }
  assert.ok(isRight('2', questions.dailyMove(32)));
});
test('answers can be typed as fractions, percents or decimals', () => {
  for (const s of ['1/4', '0.25', '.25', '25%', ' 25 % ']) assert.ok(isRight(s, { a: 0.25 }), s);
  assert.ok(isRight('-0.28', { a: -0.28 })); assert.ok(isRight('14.1%', { a: 14.142, tol: 0.15 }));
  for (const s of ['', 'abc', '1/0', '0.3', '/']) assert.ok(!isRight(s, { a: 0.25 }), s);
  assert.deepEqual(readAnswer('$1,000'), [1000]);
});
test('every question is well formed', () => {
  for (let i = 0; i < 300; i++) for (const x of drawQuestions(22)) { assert.ok(Number.isFinite(x.a) && x.q && x.why, x.q); assert.ok(!/NaN|undefined/.test(x.q + x.why), x.q + x.why); assert.ok(isRight(String(+x.a.toFixed(2)), x), x.q); }
});
test('arithmetic has four different choices and one right answer', () => {
  for (let i = 0; i < 20000; i++) {
    const { q, a, options } = arithmetic(); assert.equal(new Set(options).size, 4); assert.ok(options.includes(a));
    const [x, op, y] = q.split(' '); near({ '+': +x + +y, '−': x - y, '×': x * y, '÷': x / y }[op], a, 1e-4);
  }
});

test('card market: fair value, and quote EV matches simulation', () => {
  near(M.cardFair([]), 28); near(M.cardFair([13, 13, 13, 13]), 52);
  near(M.cardMoves([]).reduce((t, m) => t + m.p * m.d, 0), 0, 1e-9);
  const seen = [13, 2], fair = M.cardFair(seen), moves = M.cardMoves(seen), best = M.bestQuote(fair, moves, M.CARDS.urgency);
  const deck = M.shuffle(Array.from({ length: 52 }, (_, i) => (i % 13) + 1)); for (const c of seen) deck.splice(deck.indexOf(c), 1);
  const ev = mean(N, () => { const next = M.cardFair([...seen, deck[M.rand(deck.length)]]), side = M.trader(best.bid, best.ask, fair, next, M.CARDS.urgency); return side > 0 ? best.ask - next : side < 0 ? next - best.bid : 0; });
  near(ev, best.ev, 0.03);
  for (let b = 10; b < fair; b++) for (let a = Math.ceil(fair); a < 50; a++) assert.ok(M.quoteEV(b, a, fair, moves, M.CARDS.urgency) <= best.ev + 1e-9);
});
test('goal suit odds match simulation', () => {
  const odds = M.goalOdds([5, 2, 2, 1]), tally = [0, 0, 0, 0]; let n = 0;
  for (let i = 0; i < 600000; i++) { const d = M.dealGoal(10); if (d.seen.join() === '5,2,2,1') { tally[d.goal]++; n++; } }
  assert.ok(n > 2000); odds.forEach((x, i) => near(tally[i] / n, x, 0.035));
});
test('ace-king-queen: balanced rates leave the opponent indifferent', () => {
  const { bluff, call } = M.AKQ;
  near((bluff / (1 + bluff)) * 3 - (1 / (1 + bluff)) * 1, 0); // calling with a king: win 3 or lose 1
  near(0.5 * -1 + 0.5 * (2 * (1 - call) - call), 0); // bluffing a queen against an ace or a king
});
test('best offer: following the plan costs nothing', () => {
  for (let i = 1; i <= 20; i++) { assert.ok(M.offerLoss(i, true, i > 7, 20) < 1e-9, `at ${i}`); assert.ok(M.offerLoss(i, false, false, 20) < 1e-9); }
  assert.ok(M.offerLoss(1, true, true, 20) > 0.3);
});
test('scores stay between 0 and 100', () => {
  assert.equal(M.betScore(Array(25).fill(0.2), 0.6), 100); assert.equal(M.betScore([1], 0.6), 0);
  assert.equal(M.fromLoss(0, 3), 100); assert.equal(M.fromLoss(9, 3), 0);
  assert.equal(M.rangeScore(200, 210, 204), 100); assert.equal(M.rangeScore(10, 20, 30), 0); assert.ok(M.rangeScore(1, 1e6, 30) >= 25);
});
test('sequences and facts are well formed', () => {
  for (let i = 0; i < 2000; i++) for (const q of drawSequences(10)) { assert.ok(q.terms.length >= 5 && [...q.terms, q.a].every(Number.isSafeInteger) && !/undefined|NaN/.test(q.why)); }
  assert.ok(facts.every((f) => f.a > 0)); assert.equal(facts.find((f) => /poker hands/.test(f.q)).a, (52 * 51 * 50 * 49 * 48) / 120);
  assert.equal(facts.find((f) => /chessboard/.test(f.q)).a, [1, 2, 3, 4, 5, 6, 7, 8].reduce((t, k) => t + k * k, 0));
});
