// Pure solvers. No DOM, so every number the games show can be tested.

export const rand = (n) => Math.floor(Math.random() * n);
export const die = (sides = 6) => 1 + rand(sides);
export const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Three rolls: value of the game with `rolls` rolls left and nothing in hand.
export function rerollValue(rolls) {
  let v = 0;
  for (let i = 0; i < rolls; i++) {
    let total = 0;
    for (let f = 1; f <= 6; f++) total += Math.max(f, v);
    v = total / 6;
  }
  return v;
}

// Roll or bank: 1-5 adds to the pot, 6 wipes it out.
// Rolling from pot s is worth (5s + 15) / 6 if you bank next, so stop at 15.
const bankMemo = new Map();
export const bankRoll = (pot) => {
  let t = 0;
  for (let f = 1; f <= 5; f++) t += bankValue(pot + f);
  return t / 6;
};
export function bankValue(pot) {
  if (pot >= 15) return pot;
  if (!bankMemo.has(pot)) bankMemo.set(pot, Math.max(pot, bankRoll(pot)));
  return bankMemo.get(pot);
}

// Red and black: expected future gain from drawing one more card, then playing perfectly.
const deckMemo = new Map();
export function deckDraw(red, black) {
  const n = red + black;
  if (!n) return 0;
  let v = 0;
  if (red) v += (red / n) * (1 + deckValue(red - 1, black));
  if (black) v += (black / n) * (-1 + deckValue(red, black - 1));
  return v;
}
export function deckValue(red, black) {
  const key = red * 100 + black;
  if (!deckMemo.has(key)) deckMemo.set(key, Math.max(0, deckDraw(red, black)));
  return deckMemo.get(key);
}

// Race to a target adding 1..max. Returns the winning move, or 0 if there is none.
export const raceMove = (total, target = 100, max = 10) => (target - total) % (max + 1);

// Coins in a line: best (mover - other) margin from every sub-line.
export function coinMargin(coins) {
  const memo = new Map();
  const f = (i, j) => {
    if (i > j) return 0;
    const k = i * 64 + j;
    if (!memo.has(k)) memo.set(k, Math.max(coins[i] - f(i + 1, j), coins[j] - f(i, j - 1)));
    return memo.get(k);
  };
  return f(0, coins.length - 1);
}
export function coinMove(coins) {
  if (coins.length < 2) return 'left';
  const left = coins[0] - coinMargin(coins.slice(1));
  const right = coins.at(-1) - coinMargin(coins.slice(0, -1));
  return left >= right ? 'left' : 'right';
}

// Twelve balls: 24 possibilities (which ball, heavy or light).
export const ballStates = (n = 12) =>
  Array.from({ length: n }, (_, i) => [{ ball: i, heavy: true }, { ball: i, heavy: false }]).flat();
export function weigh(states, left, right) {
  const out = { left: [], right: [], even: [] };
  for (const s of states) {
    const side = left.includes(s.ball) ? 'left' : right.includes(s.ball) ? 'right' : null;
    if (!side) out.even.push(s);
    else out[s.heavy ? side : side === 'left' ? 'right' : 'left'].push(s); // the side that goes down
  }
  return out;
}

// Eggs: fewest drops that always settle n unknown floors.
const eggMemo = new Map();
export function eggDrops(eggs, floors) {
  if (floors <= 0) return 0;
  if (eggs <= 0) return Infinity;
  if (eggs === 1) return floors;
  const key = eggs * 1000 + floors;
  if (!eggMemo.has(key)) {
    let best = Infinity;
    for (let k = 1; k <= floors; k++)
      best = Math.min(best, 1 + Math.max(eggDrops(eggs - 1, k - 1), eggDrops(eggs, floors - k)));
    eggMemo.set(key, best);
  }
  return eggMemo.get(key);
}

// Penney's game, by Conway's leading numbers.
const leading = (a, b) => {
  let v = 0;
  for (let k = 1; k <= a.length; k++) if (a.slice(-k) === b.slice(0, k)) v += 2 ** (k - 1);
  return v;
};
export function penneyWin(mine, theirs) {
  const me = leading(theirs, theirs) - leading(theirs, mine);
  const them = leading(mine, mine) - leading(mine, theirs);
  return me / (me + them);
}
export const penneyReply = (seq) => (seq[1] === 'H' ? 'T' : 'H') + seq.slice(0, 2);

// Best of n in random order: chance of landing the best if you skip the first r.
export function skipWin(r, n) {
  if (r === 0) return 1 / n;
  let s = 0;
  for (let i = r + 1; i <= n; i++) s += 1 / (i - 1);
  return (r / n) * s;
}
export function bestSkip(n) {
  let best = 0;
  for (let r = 1; r < n; r++) if (skipWin(r, n) > skipWin(best, n)) best = r;
  return best;
}

// Making markets. Half the time the trader has seen the next reveal, which moves fair value
// by one of `moves` ({ d, p }). Otherwise they are a customer on a random side who pays up to
// `urgency` over fair value. The bid and the ask earn separately, so each is optimized alone.
export const DICE = { count: 5, urgency: 3, start: [10, 20], range: [5, 30] };
export const CARDS = { count: 4, urgency: 7, start: [20, 40], range: [4, 52] };
export const diceFair = (seen) => seen.reduce((a, b) => a + b, 0) + 3.5 * (DICE.count - seen.length);
export const diceMoves = () => [1, 2, 3, 4, 5, 6].map((f) => ({ d: f - 3.5, p: 1 / 6 }));

const sideEV = (edge, moves, urgency) =>
  0.5 * moves.reduce((t, m) => t - Math.max(0, m.d - edge) * m.p, 0) +
  0.25 * edge * Math.min(1, Math.max(0, 1 - edge / urgency));
const flip = (moves) => moves.map((m) => ({ d: -m.d, p: m.p }));
export const quoteEV = (bid, ask, fair, moves = diceMoves(), urgency = DICE.urgency) =>
  sideEV(ask - fair, moves, urgency) + sideEV(fair - bid, flip(moves), urgency);
export function bestQuote(fair, moves = diceMoves(), urgency = DICE.urgency) {
  const reach = urgency + Math.max(...moves.map((m) => Math.abs(m.d)));
  let ask = null, bid = null;
  for (let x = Math.ceil(fair * 2) / 2; x <= fair + reach; x += 0.5) {
    const ev = sideEV(x - fair, moves, urgency);
    if (!ask || ev > ask.ev + 1e-12) ask = { x, ev };
  }
  for (let x = Math.floor(fair * 2) / 2; x >= fair - reach; x -= 0.5) {
    const ev = sideEV(fair - x, flip(moves), urgency);
    if (!bid || ev > bid.ev + 1e-12) bid = { x, ev };
  }
  return { bid: bid.x, ask: ask.x, ev: bid.ev + ask.ev };
}
// One trade against a quote. `value` is fair value once the next reveal is known.
// Returns 1 if the trader buys from you, -1 if they sell to you, 0 for no trade.
export function trader(bid, ask, fair, value, urgency) {
  if (rand(2)) return value > ask ? 1 : value < bid ? -1 : 0;
  const u = Math.random() * urgency;
  return rand(2) ? (ask - fair <= u ? 1 : 0) : fair - bid <= u ? -1 : 0;
}

// Cards worth 1 to 13 from a full deck, given the ones already seen.
const left = (seen) => {
  const n = Array(14).fill(4);
  for (const c of seen) n[c]--;
  return n;
};
export function cardFair(seen) {
  const n = left(seen), total = n.reduce((t, k, v) => (v ? t + k * v : t), 0);
  return seen.reduce((a, b) => a + b, 0) + ((CARDS.count - seen.length) * total) / (52 - seen.length);
}
export function cardMoves(seen) {
  const n = left(seen), fair = cardFair(seen);
  return n.flatMap((k, v) => (v && k ? [{ d: cardFair([...seen, v]) - fair, p: k / (52 - seen.length) }] : []));
}
export const cardName = (v) => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' })[v] ?? String(v);

// The best offer: chance of winning if you pass on the first `seen` and play perfectly after.
export function offerContinue(seen, n) {
  let best = 0;
  for (let r = seen; r < n; r++) best = Math.max(best, skipWin(r, n));
  return best;
}
// What one choice costs, in chance of winning. `i` counts from 1.
export const offerLoss = (i, isBest, took, n) => {
  const take = isBest ? i / n : 0, pass = offerContinue(i, n);
  return Math.max(0, took ? pass - take : take - pass);
};

// Ace, king, queen. Ranks: 2 ace, 1 king, 0 queen.
export const AKQ = { bluff: 1 / 3, call: 1 / 3 };
export const akqMistake = (card, role, aggressive) =>
  role === 'first'
    ? card === 2 && !aggressive ? 'You checked an ace. Betting it can only win more.'
      : card === 1 && aggressive ? 'You bet a king. Only an ace calls, and a queen was already losing.' : null
    : card === 2 && !aggressive ? 'You folded an ace, which can’t lose.'
      : card === 0 && aggressive ? 'You called with a queen, which can’t win.' : null;

// Goal suit: chance each suit is the goal, from how many of each you can see.
export const SUITS = ['spades', 'clubs', 'hearts', 'diamonds'];
export const partner = (s) => s ^ 1; // spades with clubs, hearts with diamonds
const choose = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return k > n ? 0 : c; };
export const goalDecks = () => [0, 1, 2, 3].flatMap((long) => [0, 1, 2, 3].filter((s) => s !== long).map((short) =>
  ({ goal: partner(long), sizes: [0, 1, 2, 3].map((s) => (s === long ? 12 : s === short ? 8 : 10)) })));
export function goalOdds(seen) {
  const odds = [0, 0, 0, 0];
  for (const { goal, sizes } of goalDecks()) odds[goal] += sizes.reduce((t, n, s) => t * choose(n, seen[s]), 1);
  const sum = odds.reduce((a, b) => a + b, 0);
  return odds.map((x) => x / sum);
}
export function dealGoal(cards) {
  const deck = goalDecks()[rand(12)];
  const seen = [0, 0, 0, 0];
  for (const s of shuffle(deck.sizes.flatMap((n, i) => Array(n).fill(i))).slice(0, cards)) seen[s]++;
  return { goal: deck.goal, seen };
}

// Scores run from 0 to 100 and grade decisions, not luck.
export const clamp = (x) => Math.round(Math.min(100, Math.max(0, x)));
export const fromLoss = (lost, scale) => clamp(100 * (1 - lost / scale));
// Dice rounds are five hands, so one obvious or lucky roll can't settle the score. `lost` is the
// expected value given up over the whole round, and `LOSS` is the amount that scores zero.
export const HANDS = 5;
export const LOSS = { 'three-rolls': 3, 'roll-or-bank': 6 };
export const betScore = (bets, p) => {
  const top = growth(kelly(p), p);
  return clamp((100 * bets.reduce((t, f) => t + Math.max(0, growth(f, p) / top), 0)) / bets.length);
};
// A range scores 100 if the high is within 10% of the low, less as it widens, 0 if it misses.
export const rangeScore = (lo, hi, truth) => (truth < lo || truth > hi ? 0 : clamp(Math.max(25, 100 - 28 * Math.max(0, Math.log2(hi / lo) - 0.1375))));

// Kelly fraction for an even-money bet, and log growth per flip at fraction f.
export const kelly = (p) => Math.max(0, 2 * p - 1);
export const growth = (f, p) => (f >= 1 ? -Infinity : p * Math.log(1 + f) + (1 - p) * Math.log(1 - f));

// A track's score averages the games you've played. The level also needs half the track tried,
// so one good round can't read as ready.
export function track(scores) {
  const tried = scores.filter((x) => x != null), total = scores.length;
  const score = tried.length ? Math.round(tried.reduce((a, b) => a + b, 0) / tried.length) : 0;
  const level = !tried.length ? 'Not started' : tried.length < total / 2 ? 'Getting started' : score >= 85 ? 'Interview ready' : score >= 65 ? 'Strong' : score >= 40 ? 'Improving' : 'Building';
  return { score, tried: tried.length, total, level };
}
