// The games as text, one move at a time. State is plain JSON so it can be saved between moves.
// Each game: start() -> state, show(state) -> text, move(state, words) -> text.
// A move that can't be read throws Oops. A finished game sets state.done = { score, text }.
import * as M from './math.js';
import { drawQuestions, drawSequences, drawFacts, isRight, readAnswer, arithmetic } from './questions.js';

export class Oops extends Error {}
const $ = (x) => `${x < 0 ? '-' : ''}$${Math.abs(x).toFixed(2)}`;
const n2 = (x, d = 2) => String(+x.toFixed(d));
const pct = (x, d = 0) => `${n2(x * 100, d)}%`;
const finish = (s, score, text) => { s.done = { score, text }; return text; };
const oneOf = (w, map, help) => { for (const [k, words] of Object.entries(map)) if (words.includes(w)) return k; throw new Oops(help); };
const whole = (w, lo, hi, help) => { const x = Number(w); if (!Number.isInteger(x) || x < lo || x > hi) throw new Oops(help); return x; };
const number = (w) => { const x = Number(String(w ?? '').replace(/[$,%]/g, '')); return w === undefined || w === '' || Number.isNaN(x) ? null : x; };

const G = {};

// Five hands to a round. `over` banks this hand's money and deals the next, or ends the round.
const nextHand = (s, id, won, said, show) => {
  s.total += won; s.hand++;
  if (s.hand < M.HANDS) { Object.assign(s, { rolls: 0, face: 0, pot: 0 }); return `${said} ${show(s)}`; }
  const worst = s.slips.sort((a, b) => b.cost - a.cost).slice(0, 2).map((x) => x.text);
  return finish(s, M.fromLoss(s.lost, M.LOSS[id]), `${said} You average ${$(s.total / M.HANDS)} a hand. ${worst.join(' ') || 'Every choice was right.'}`);
};
const slip = (s, cost, text) => { if (cost > 1e-9) { s.lost += cost; s.slips.push({ cost, text }); } };

G['three-rolls'] = {
  start: () => ({ hand: 0, total: 0, rolls: 0, face: 0, lost: 0, slips: [] }),
  show: (s) => `Hand ${s.hand + 1} of ${M.HANDS}. ${s.rolls ? `You have a ${s.face}. Rolls left: ${3 - s.rolls}. Moves: keep, roll` : 'Three rolls available. Moves: roll'}`,
  move(s, [w]) {
    const go = oneOf(w, { keep: ['keep', 'stop', 'stay'], roll: ['roll', 'again', 'reroll'] }, 'Say keep or roll.');
    if (!s.rolls && go === 'keep') throw new Oops('Roll first.');
    if (s.rolls) { const next = M.rerollValue(3 - s.rolls); slip(s, go === 'keep' ? next - s.face : s.face - next, `With a ${s.face} and ${3 - s.rolls} left, rolling again was worth ${$(next)}, so you should ${go === 'keep' ? 'roll' : 'keep'}.`); }
    if (go === 'roll') { s.face = M.die(); s.rolls++; if (s.rolls < 3) return this.show(s); }
    return nextHand(s, 'three-rolls', s.face, `You take ${$(s.face)}${go === 'roll' ? ' on the last roll' : ''}.`, this.show);
  },
};

G['roll-or-bank'] = {
  start: () => ({ hand: 0, total: 0, pot: 0, lost: 0, slips: [] }),
  show: (s) => `Hand ${s.hand + 1} of ${M.HANDS}. Pot: ${$(s.pot)}. Moves: roll${s.pot ? ', bank' : ''}`,
  move(s, [w]) {
    const go = oneOf(w, { roll: ['roll', 'again'], bank: ['bank', 'stop', 'keep'] }, 'Say roll or bank.');
    if (go === 'bank') {
      if (!s.pot) throw new Oops('There is nothing to bank yet. Roll first.');
      const v = M.bankValue(s.pot); slip(s, v - s.pot, `Banking at ${$(s.pot)} was early. Playing on was worth ${$(v)}.`);
      return nextHand(s, 'roll-or-bank', s.pot, `You bank ${$(s.pot)}.`, this.show);
    }
    if (s.pot > 15) { const v = M.bankRoll(s.pot); slip(s, s.pot - v, `Rolling with ${$(s.pot)} was too greedy. One more roll was worth ${$(v)}.`); }
    const d = M.die();
    if (d === 6) return nextHand(s, 'roll-or-bank', 0, s.pot ? `You roll a 6 and lose the ${$(s.pot)} pot.` : 'You roll a 6 right away and get nothing.', this.show);
    s.pot += d;
    return `You roll a ${d}. ${this.show(s)}`;
  },
};

const score = (x) => (x > 0 ? `up $${x}` : x < 0 ? `down $${-x}` : 'even');
G['red-and-black'] = {
  start: () => ({ deck: M.shuffle([...Array(52).keys()]).map((c) => c < 26), i: 0, net: 0, lost: 0, worst: null }),
  left: (s) => { const red = s.deck.slice(s.i).filter(Boolean).length; return [red, 52 - s.i - red]; },
  show(s) { const [r, b] = this.left(s); return `You are ${score(s.net)}. Left in the deck: ${r} red, ${b} black. Moves: draw (or draw 3), stop`; },
  move(s, [w, k]) {
    const go = oneOf(w, { draw: ['draw', 'card', 'turn', 'hit'], stop: ['stop', 'quit'] }, 'Say draw or stop.');
    const slip = (cost, text) => { if (cost > 1e-9) { s.lost += cost; if (!s.worst || cost > s.worst.cost) s.worst = { cost, text }; } };
    const end = (how) => finish(s, M.fromLoss(s.lost, M.deckValue(26, 26)), `${how} You finish ${score(s.net)}. ${s.worst ? `Biggest slip: ${s.worst.text}` : 'Every choice was right.'}`);
    if (go === 'stop') { const [r, b] = this.left(s), v = M.deckValue(r, b); slip(v, `stopping with ${r} red and ${b} black left gave up ${$(v)}.`); return end('You stop.'); }
    const turned = [];
    for (let j = 0; j < (k ? whole(k, 1, 10, 'Draw between 1 and 10 at a time.') : 1) && s.i < 52; j++) {
      const [r, b] = this.left(s), v = M.deckDraw(r, b); slip(-v, `drawing at ${score(s.net)} with ${r} red and ${b} black left cost ${$(-v)}.`);
      const red = s.deck[s.i++]; s.net += red ? 1 : -1; turned.push(red ? 'red' : 'black');
    }
    return s.i === 52 ? end(`${turned.join(', ')}. That was the last card.`) : `${turned.join(', ')}. ${this.show(s)}`;
  },
};

G['best-offer'] = {
  N: 20,
  start() { const size = 10 ** (2 + Math.random() * 3), set = new Set(); while (set.size < this.N) set.add(Math.ceil(size * Math.random() ** 1.5) + 10); return { list: M.shuffle([...set]), i: 0, lost: 0 }; },
  show(s) { const best = Math.max(0, ...s.list.slice(0, s.i)), x = s.list[s.i]; return `Offer ${s.i + 1} of ${this.N}: $${x}. ${!s.i ? 'Nothing to compare it with yet.' : x > best ? 'The best so far.' : `Best you passed on: $${best}.`} Moves: take${s.i < this.N - 1 ? ', pass' : ''}`; },
  move(s, [w]) {
    const took = oneOf(w, { take: ['take', 'accept', 'yes'], pass: ['pass', 'skip', 'no', 'next'] }, 'Say take or pass.') === 'take' || s.i === this.N - 1;
    s.lost += M.offerLoss(s.i + 1, s.list[s.i] === Math.max(...s.list.slice(0, s.i + 1)), took, this.N);
    if (!took) { s.i++; return this.show(s); }
    const top = Math.max(...s.list), r = M.bestSkip(this.N);
    return finish(s, M.fromLoss(s.lost, M.skipWin(r, this.N)), `You take $${s.list[s.i]}. ${s.list[s.i] === top ? 'That was the best of all 20.' : `The best was $${top}, at number ${s.list.indexOf(top) + 1}.`} The winning plan: skip the first ${r}, then take the first offer that beats them all.`);
  },
};

G['race-to-100'] = {
  start: () => ({ total: 0, begun: false, slip: null }),
  show: (s) => (s.begun ? `Total: ${s.total}. Moves: a number from 1 to ${Math.min(10, 100 - s.total)}` : 'Total: 0. Do you want to go first or second? Moves: first, second'),
  bot(s) { const m = M.raceMove(s.total) || 1 + M.rand(Math.min(10, 100 - s.total)); s.total += m; return s.total === 100 ? finish(s, 0, `I add ${m} and reach 100. ${s.slip ?? 'Going second against perfect play can’t be won.'}`) : `I add ${m}. ${this.show(s)}`; },
  move(s, [w]) {
    if (!s.begun) { const go = oneOf(w, { first: ['first', 'me', '1'], second: ['second', 'you', '2'] }, 'Say first or second.'); s.begun = true; return go === 'first' ? this.show(s) : this.bot(s); }
    const m = whole(w, 1, Math.min(10, 100 - s.total), `Add a whole number from 1 to ${Math.min(10, 100 - s.total)}.`), best = M.raceMove(s.total);
    if (best && best !== m && !s.slip) s.slip = `Your chance was at ${s.total}: adding ${best} wins from there.`;
    s.total += m;
    return s.total === 100 ? finish(s, 100, 'You reach 100 and win.') : `You make it ${s.total}. ${this.bot(s)}`;
  },
};

G['coins-in-a-line'] = {
  start: () => { const line = Array.from({ length: 8 }, () => M.die(50)); return { line, best: M.coinMargin(line), me: 0, them: 0, worst: null }; },
  show: (s) => `Coins: ${s.line.join(' ')}. You ${s.me}, me ${s.them}. Moves: left, right`,
  move(s, [w]) {
    const side = oneOf(w, { left: ['left', 'l'], right: ['right', 'r'] }, 'Say left or right.'), l = s.line;
    const value = side === 'left' ? l[0] - M.coinMargin(l.slice(1)) : l.at(-1) - M.coinMargin(l.slice(0, -1)), cost = M.coinMargin(l) - value;
    if (cost > (s.worst?.cost ?? 0)) s.worst = { cost, text: `Taking the ${side} coin from ${l.join(' ')} cost you ${cost}.` };
    const a = side === 'left' ? l.shift() : l.pop(); s.me += a;
    const b = M.coinMove(l) === 'left' ? l.shift() : l.pop(); s.them += b;
    const said = `You take ${a}, I take ${b}.`;
    if (l.length) return `${said} ${this.show(s)}`;
    return finish(s, M.fromLoss(s.best - (s.me - s.them), 40), `${said} Final: you ${s.me}, me ${s.them}. ${s.worst ? `${s.worst.text} Perfect play wins this line by ${s.best}.` : 'Nobody could have done better with this line.'}`);
  },
};

G['twelve-balls'] = {
  start: () => ({ states: M.ballStates(), log: [], sizes: [24] }),
  show: (s) => `Weighings left: ${3 - s.log.length}.${s.log.length ? ` So far: ${s.log.join('; ')}.` : ''} Moves: ${s.log.length < 3 ? '"weigh 1 2 3 v 4 5 6", or ' : ''}"answer 7 heavy"`,
  move(s, [w, ...rest]) {
    if (w === 'answer') {
      const b = whole(rest[0], 1, 12, 'Name a ball from 1 to 12, then heavy or light.') - 1, heavy = oneOf(rest[1], { heavy: ['heavy'], light: ['light'] }, 'Say heavy or light.') === 'heavy';
      const win = s.states.length === 1 && s.states[0].ball === b && s.states[0].heavy === heavy, t = s.states.find((x) => x.ball !== b || x.heavy !== heavy) ?? s.states[0];
      return finish(s, win ? 100 : M.clamp(50 * (1 - Math.log(s.states.length) / Math.log(24))), `${win ? 'Solved.' : `It was ball ${t.ball + 1}, ${t.heavy ? 'heavy' : 'light'}.`} Possibilities left after each weighing: ${s.sizes.join(', ')}. The ideal is 24, 8, 3, 1.`);
    }
    if (w !== 'weigh') throw new Oops('Say "weigh 1 2 v 3 4" or "answer 7 heavy".');
    if (s.log.length === 3) throw new Oops('No weighings left. Name the ball.');
    const at = rest.findIndex((x) => ['v', 'vs', 'against'].includes(x)), side = (xs) => xs.map((x) => whole(x, 1, 12, 'Balls are numbered 1 to 12.') - 1), L = side(rest.slice(0, at)), R = side(rest.slice(at + 1));
    if (at < 1 || L.length !== R.length || new Set([...L, ...R]).size !== L.length * 2) throw new Oops('Put the same number of different balls on each side, like "weigh 1 2 v 3 4".');
    const out = M.weigh(s.states, L, R), res = Object.keys(out).sort((a, b) => out[b].length - out[a].length)[0];
    s.states = out[res]; s.sizes.push(s.states.length); s.log.push(`${L.map((x) => x + 1)} v ${R.map((x) => x + 1)} ${res === 'even' ? 'balanced' : `${res} side dropped`}`);
    return `${res === 'even' ? 'It balances.' : `The ${res} side drops.`} ${this.show(s)}`;
  },
};

G['two-eggs'] = {
  start: () => ({ lo: 0, hi: 101, eggs: 2, n: 0, slip: null }),
  show: (s) => `Eggs: ${s.eggs}. Drops: ${s.n}. ${s.lo ? `Safe up to ${s.lo}. ` : ''}${s.hi < 101 ? `Breaks from ${s.hi}. ` : ''}Moves: a floor from ${s.lo + 1} to ${s.hi - 1}`,
  move(s, [w]) {
    const k = whole(w, s.lo + 1, s.hi - 1, `Pick a floor from ${s.lo + 1} to ${s.hi - 1}.`), before = s.n + M.eggDrops(s.eggs, s.hi - s.lo - 1), br = M.eggDrops(s.eggs - 1, k - s.lo - 1), ok = M.eggDrops(s.eggs, s.hi - k - 1), breaks = br >= ok, worst = ++s.n + Math.max(br, ok);
    if (!s.slip && before <= 14 && worst > 14) s.slip = worst === Infinity ? `Floor ${k} was the mistake: with one egg left you can’t skip floors.` : `Floor ${k} lost the 14-drop guarantee. The worst case became ${worst}.`;
    if (breaks) { s.hi = k; s.eggs--; } else s.lo = k;
    const said = `Floor ${k}: it ${breaks ? 'breaks' : 'survives'}.`;
    if (s.hi - s.lo === 1) return finish(s, M.clamp(100 - 5 * Math.max(0, s.n - 14)), `${said} The highest safe floor is ${s.lo || 'none'}, found in ${s.n} drops. ${s.slip ?? 'Nobody can guarantee fewer than 14.'}`);
    if (!s.eggs) return finish(s, 0, `${said} No eggs left, and it could be any floor from ${s.lo} to ${s.hi - 1}. ${s.slip ?? ''}`);
    return `${said} ${this.show(s)}`;
  },
};

const SEQ = ['hhh', 'hht', 'hth', 'htt', 'thh', 'tht', 'tth', 'ttt'];
G['heads-tails-race'] = {
  start: () => ({ stage: 'order', mine: '', theirs: '', me: 0, them: 0 }),
  show: (s) => (s.stage === 'order' ? 'Choose your sequence first or second? Moves: first, second' : s.stage === 'pick' ? `${s.theirs ? `I pick ${s.theirs}. ` : ''}Your three flips? Moves: like HTH` : `You ${s.mine} ${s.me}, me ${s.theirs} ${s.them}. Moves: flip`),
  move(s, [w]) {
    if (s.stage === 'order') { s.second = oneOf(w, { first: ['first'], second: ['second'] }, 'Say first or second.') === 'second'; if (s.second) s.theirs = SEQ[M.rand(8)].toUpperCase(); s.stage = 'pick'; return this.show(s); }
    if (s.stage === 'pick') { if (!SEQ.includes(w) || w.toUpperCase() === s.theirs) throw new Oops('Pick three flips such as HTH, different from mine.'); s.mine = w.toUpperCase(); s.theirs ||= M.penneyReply(s.mine); s.stage = 'race'; return `You have ${s.mine}, I have ${s.theirs}. First to 5. Moves: flip`; }
    if (w !== 'flip') throw new Oops('Say flip.');
    const said = [];
    while (s.me < 5 && s.them < 5) { let q = ''; do q += 'HT'[M.rand(2)]; while (!q.endsWith(s.mine) && !q.endsWith(s.theirs)); q.endsWith(s.mine) ? s.me++ : s.them++; said.push(`${q} (${q.endsWith(s.mine) ? 'you' : 'me'})`); }
    const odds = M.penneyWin(s.mine, s.theirs), top = s.second ? M.penneyWin(M.penneyReply(s.theirs), s.theirs) : 2 / 3;
    return finish(s, M.clamp((100 * odds) / top), `Races: ${said.join(', ')}. ${s.me === 5 ? 'You win' : 'I win'} ${Math.max(s.me, s.them)} to ${Math.min(s.me, s.them)}. ${s.mine} beats ${s.theirs} ${pct(odds, 1)} of the time.${s.second ? ` The best reply to ${s.theirs} was ${M.penneyReply(s.theirs)}.` : ' Choosing second is better: every sequence has one that beats it.'}`);
  },
};

G['three-doors'] = {
  start: () => ({ prize: M.rand(3), pick: null, shown: null }),
  show: (s) => (s.pick === null ? 'Three doors, one prize. Moves: 1, 2, 3' : `You picked door ${s.pick + 1}. I open door ${s.shown + 1} and it is empty. Moves: stay, switch`),
  move(s, [w]) {
    if (s.pick === null) { s.pick = whole(w, 1, 3, 'Pick door 1, 2 or 3.') - 1; const f = [0, 1, 2].filter((d) => d !== s.pick && d !== s.prize); s.shown = f[M.rand(f.length)]; return this.show(s); }
    const sw = oneOf(w, { stay: ['stay', 'keep'], switch: ['switch', 'swap'] }, 'Say stay or switch.') === 'switch', last = sw ? 3 - s.pick - s.shown : s.pick;
    return finish(s, sw ? 100 : 50, `The prize was behind door ${s.prize + 1}. You ${last === s.prize ? 'win' : 'lose'}. Switching wins 2 times in 3, staying 1 in 3.`);
  },
};

const marketGame = (rules, fairOf, movesOf, reveal, name, what) => ({
  start: () => ({ items: reveal(), seen: 0, pos: 0, cash: 0, cost: 0, top: 0, worst: null }),
  show: (s) => `${s.seen ? `${what} so far: ${s.items.slice(0, s.seen).map(name).join(', ')}. ` : ''}Still hidden: ${rules.count - s.seen}. Position ${s.pos}, cash ${n2(s.cash)}. Moves: "quote 15 20" (your bid, then your ask)`,
  move(s, words) {
    const [bid, ask] = words.filter((w) => w !== 'quote').map(number);
    if (bid == null || ask == null || bid >= ask || bid < 0 || ask > 100) throw new Oops('Give a bid and a higher ask, like "quote 15 20".');
    const known = s.items.slice(0, s.seen), fair = fairOf(known), mv = movesOf(known), best = M.bestQuote(fair, mv, rules.urgency), lost = Math.max(0, best.ev - M.quoteEV(bid, ask, fair, mv, rules.urgency));
    s.cost += lost; s.top += best.ev;
    if (lost > (s.worst?.lost ?? best.ev * 0.2)) s.worst = { lost, text: `Weakest quote: ${bid} at ${ask} with fair value ${n2(fair)}. Best was ${best.bid} at ${best.ask}.` };
    const side = M.trader(bid, ask, fair, fairOf(s.items.slice(0, s.seen + 1)), rules.urgency);
    if (side > 0) { s.pos--; s.cash += ask; } else if (side < 0) { s.pos++; s.cash -= bid; }
    const said = `${side > 0 ? `I buy at ${ask}.` : side < 0 ? `I sell at ${bid}.` : 'No trade.'} Next: ${name(s.items[s.seen++])}.`;
    if (s.seen < rules.count) return `${said} ${this.show(s)}`;
    const total = s.items.reduce((a, b) => a + b);
    return finish(s, M.fromLoss(s.cost, s.top * 1.25), `${said} The sum is ${total} and your profit is ${n2(s.cash + s.pos * total)}. ${s.worst?.text ?? 'Your quotes were close to the best available.'} Luck aside, your quotes were worth ${n2(s.top - s.cost)}; perfect ones were worth ${n2(s.top)}.`);
  },
});
G['make-a-market'] = marketGame(M.DICE, M.diceFair, M.diceMoves, () => Array.from({ length: M.DICE.count }, () => M.die()), String, 'Dice');
G['card-market'] = marketGame(M.CARDS, M.cardFair, M.cardMoves, () => M.shuffle(Array.from({ length: 52 }, (_, i) => (i % 13) + 1)).slice(0, M.CARDS.count), (v) => (v > 10 || v === 1 ? `${M.cardName(v)} (${v})` : String(v)), 'Cards');

G['sixty-percent-coin'] = {
  start: () => ({ cash: 100, ref: 100, bets: [] }),
  show: (s) => `You have ${$(s.cash)}. Flip ${s.bets.length + 1} of 25. Moves: "bet 10%" or "bet 10% x5" for several flips`,
  move(s, words) {
    const w = words.filter((x) => x !== 'bet'), f = number(w[0]) === null ? NaN : number(w[0]) / 100, times = w[1] ? whole(String(w[1]).replace('x', ''), 1, 25, 'Repeat between 1 and 25 flips, like x5.') : 1;
    if (!(f >= 0 && f <= 1)) throw new Oops('Bet between 0% and 100% of your money, like "bet 20%".');
    const said = [];
    for (let i = 0; i < times && s.bets.length < 25 && s.cash >= 0.01; i++) { const h = Math.random() < 0.6; s.cash *= h ? 1 + f : 1 - f; s.ref *= h ? 1.2 : 0.8; s.bets.push(f); said.push(h ? 'H' : 'T'); }
    const broke = s.cash < 0.01;
    if (s.bets.length < 25 && !broke) return `${said.join(' ')}. ${this.show(s)}`;
    const avg = s.bets.reduce((a, b) => a + b) / s.bets.length;
    return finish(s, broke ? 0 : M.betScore(s.bets, 0.6), `${said.join(' ')}. You finish with ${$(s.cash)}${broke ? ', broke with the odds in your favor' : ''}. Betting 20% every time on the same flips gives ${$(s.ref)}. You bet ${pct(avg)} on average; the Kelly bet is 20%.`);
  },
};

const C = ['queen', 'king', 'ace'];
G['ace-king-queen'] = {
  start() { const s = { n: 0, net: 0, slips: [], log: '' }; this.deal(s); return s; },
  deal(s) {
    while (s.n < 10) {
      [s.me, s.them] = M.shuffle([0, 1, 2]); s.first = s.n % 2 === 0;
      if (s.first) return;
      if (s.them === 2 || (s.them === 0 && Math.random() < M.AKQ.bluff)) return;
      this.settle(s, s.me > s.them, 1, `Hand ${s.n + 1}: you had the ${C[s.me]}. I check and show the ${C[s.them]}.`);
    }
  },
  settle(s, win, size, text) { s.net += win ? size : -size; s.n++; s.log += `${text} You ${win ? 'win' : 'lose'} $${size}. `; },
  show: (s) => `${s.log}Hand ${s.n + 1} of 10, you are ${score(s.net)}. You have the ${C[s.me]}. ${s.first ? 'You act first. Moves: bet, check' : 'I bet $1. Moves: call, fold'}`,
  move(s, [w]) {
    const go = s.first ? oneOf(w, { y: ['bet'], n: ['check'] }, 'Say bet or check.') === 'y' : oneOf(w, { y: ['call'], n: ['fold'] }, 'Say call or fold.') === 'y', bad = M.akqMistake(s.me, s.first ? 'first' : 'second', go);
    if (bad) s.slips.push(bad);
    s.log = '';
    if (s.first && go) (s.them === 2 || (s.them === 1 && Math.random() < M.AKQ.call)) ? this.settle(s, s.me > s.them, 2, `I call with the ${C[s.them]}.`) : this.settle(s, true, 1, 'I fold.');
    else if (s.first) this.settle(s, s.me > s.them, 1, `You check. I show the ${C[s.them]}.`);
    else go ? this.settle(s, s.me > s.them, 2, `I show the ${C[s.them]}.`) : this.settle(s, false, 1, 'You fold.');
    this.deal(s);
    if (s.n < 10) return this.show(s);
    return finish(s, M.clamp(100 - 20 * s.slips.length), `${s.log}You finish ${score(s.net)}. ${[...new Set(s.slips)].join(' ') || 'No clear mistakes.'} Balanced play bluffs a queen 1 time in 3 and calls with a king 1 time in 3.`);
  },
};

G['goal-suit'] = {
  start: () => ({ n: 0, sum: 0, best: 0, deal: M.dealGoal(12) }),
  show: (s) => `Deal ${s.n + 1} of 5. You see ${s.deal.seen.map((k, i) => `${k} ${M.SUITS[i]}`).join(', ')}. Moves: spades, clubs, hearts, diamonds`,
  move(s, [w]) {
    const i = M.SUITS.findIndex((x) => x === w || x.slice(0, -1) === w); if (i < 0) throw new Oops('Name a suit.');
    const odds = M.goalOdds(s.deal.seen), top = Math.max(...odds), ok = odds[i] > top - 1e-9; s.sum += odds[i] / top; s.best += ok; s.n++;
    const said = `${ok ? 'The best pick.' : `The best pick was ${M.SUITS[odds.indexOf(top)]}.`} Chances: ${odds.map((x, j) => `${M.SUITS[j]} ${pct(x)}`).join(', ')}. The goal was ${M.SUITS[s.deal.goal]}.`;
    if (s.n === 5) return finish(s, M.clamp(20 * s.sum), `${said} You made the best pick ${s.best} of 5 times.`);
    s.deal = M.dealGoal(10 + M.rand(3) * 4);
    return `${said} ${this.show(s)}`;
  },
};

// Question rounds. Answers are kept in the state, so they are only shown after a reply.
const quiz = (count, draw, text, check, reveal, score, summary) => ({
  start: () => ({ qs: draw(count), i: 0, pts: 0, t: Date.now() }),
  show: (s) => `${s.i + 1} of ${count}. ${text(s.qs[s.i])}`,
  move(s, words) {
    const q = s.qs[s.i], r = words[0] === 'skip' ? 0 : check(q, words); s.pts += r; s.i++;
    const said = `${r ? 'Right.' : 'Not quite.'} ${reveal(q, r)}`;
    return s.i < count ? `${said}\n${this.show(s)}` : finish(s, score(s), `${said} ${summary(s)}`);
  },
});
const answer = (words) => { const t = words.join(' '); if (!readAnswer(t).length) throw new Oops('Give a number, like 1/4, 25% or 0.25, or say skip.'); return t; };
G['interview-questions'] = quiz(10, drawQuestions, (q) => q.q, (q, w) => +isRight(answer(w), q), (q) => `Answer: ${n2(q.a, 4)}. ${q.why}`, (s) => s.pts * 10, (s) => `You got ${s.pts} of 10.`);
G['number-sequences'] = quiz(8, drawSequences, (q) => `${q.terms.join(', ')}, ?`, (q, w) => +(readAnswer(answer(w))[0] === q.a), (q) => `Answer: ${q.a}. ${q.why}`, (s) => M.clamp(12.5 * s.pts), (s) => `You got ${s.pts} of 8.`);
G['mental-math'] = quiz(10, (n) => Array.from({ length: n }, arithmetic), (q) => q.q, (q, w) => +(Math.abs(readAnswer(answer(w))[0] - q.a) < 1e-9), (q) => `${q.q} = ${q.a}.`, (s) => s.pts * 10, (s) => `You got ${s.pts} of 10 in ${Math.round((Date.now() - s.t) / 1000)} seconds, including chat time. The website version runs against a real clock.`);
G['estimate-range'] = quiz(6, drawFacts, (q) => `${q.q[0].toUpperCase()}${q.q.slice(1)}${q.unit ? `, in ${q.unit}` : ''}? Moves: a low and a high, like "200 400"`,
  (q, w) => { const [a, b] = w.filter((x) => !['to', '-'].includes(x)).map(number); if (!(a > 0 && b >= a)) throw new Oops('Give a low and a high, like "200 400".'); return M.rangeScore(a, b, q.a); },
  (q, r) => `It is ${q.a.toLocaleString('en-US')}${q.unit ? ` ${q.unit}` : ''}. That range scores ${r}.`, (s) => M.clamp(s.pts / 6), () => 'Aim to have the answer inside your range about 4 times in 5.');

export const engine = G;
export function play(id, state, text) {
  return G[id].move(state, String(text).toLowerCase().replace(/[;:!?"']/g, ' ').replace(/,(?=\d{3}\b)/g, '').replace(/,/g, ' ').trim().split(/\s+/));
}
