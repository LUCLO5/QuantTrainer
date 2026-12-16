import { die, shuffle, quoteEV, bestQuote, trader, DICE, CARDS, diceFair, diceMoves, cardFair, cardMoves, cardName, kelly, fromLoss, betScore, rangeScore, clamp } from '@lib/math.js';
import { drawFacts } from '@lib/questions.js';
import { h, paint, btn, row, say, p, big, facts, dieFace, num, signed, money, pct } from '../ui.js';

// One market-making game, played on dice or on cards.
const marketGame = ({ id, icon, rules, reveal, fairOf, movesOf, piece, what }) => ({
  id, icon,
  score: { kind: 'avg', label: 'Avg profit', fmt: (x) => signed(x), perfect: `+${num(bestQuote(fairOf([]), movesOf([]), rules.urgency).ev * rules.count)}` },
  play(stage, done) {
    const items = reveal(), total = items.reduce((a, b) => a + b);
    let seen = 0, [bid, ask] = rules.start, pos = 0, cash = 0, log = 'Set your two prices.', cost = 0, top = 0, worst = null;
    const quote = () => {
      const known = items.slice(0, seen), fair = fairOf(known), moves = movesOf(known), best = bestQuote(fair, moves, rules.urgency), lost = best.ev - quoteEV(bid, ask, fair, moves, rules.urgency);
      cost += lost; top += best.ev;
      if (lost > (worst?.lost ?? best.ev * 0.2)) worst = { lost, text: `Your weakest quote: ${num(bid)} at ${num(ask)} with fair value at ${num(fair)}. ${fair <= bid || fair >= ask ? 'Fair value was outside your prices.' : Math.abs((bid + ask) / 2 - fair) >= 1 ? 'It wasn’t centered on fair value.' : ask - bid < best.ask - best.bid ? 'It was tight enough to get picked off.' : 'It was too wide to get paid by customers.'} The best quote was ${num(best.bid)} at ${num(best.ask)}.` };
      const side = trader(bid, ask, fair, fairOf(items.slice(0, seen + 1)), rules.urgency);
      if (side > 0) { pos--; cash += ask; } else if (side < 0) { pos++; cash -= bid; }
      log = `${side > 0 ? `The trader buys from you at ${num(ask)}.` : side < 0 ? `The trader sells to you at ${num(bid)}.` : 'No trade.'} ${what(items[seen])}`;
      seen++;
      if (seen < rules.count) return draw();
      const pnl = cash + pos * total; draw(true);
      done({ score: fromLoss(cost, top * 1.25), value: pnl, good: cost < top * 0.4, headline: `The sum is ${total}. You ${pnl > 0 ? 'make' : pnl < 0 ? 'lose' : 'break even'}${pnl ? ` ${num(Math.abs(pnl))}` : ''}`,
        notes: [worst?.text ?? 'Your quotes were close to the best available all game.', `Luck aside, your quotes were worth ${signed(top - cost)} points. Perfect quotes were worth ${signed(top)}.`] });
    };
    const step = (name, get, set, ok) => h('div', { class: 'step', role: 'group', 'aria-label': name }, h('span', {}, name), h('b', { 'aria-live': 'polite' }, num(get())),
      row([-1, -0.5, 0.5, 1].map((d) => { const b = btn(`${d < 0 ? '−' : '+'}${Math.abs(d) === 1 ? '1' : '½'}`, () => { set(get() + d); draw(); }, { disabled: !ok(get() + d), k: name + d }); b.setAttribute('aria-label', `${d < 0 ? 'Lower' : 'Raise'} by ${Math.abs(d)}`); return b; })));
    const draw = (over) => paint(stage, row(items.map((v, i) => piece(i < seen ? v : 0, i === seen - 1))), say(log),
      facts([['Contracts', signed(pos, 0)], ['Cash', signed(cash)]]),
      over ? null : h('div', { class: 'quote' }, step('You buy at', () => bid, (v) => { bid = v; }, (v) => v >= 0 && v < ask), step('You sell at', () => ask, (v) => { ask = v; }, (v) => v <= 60 && v > bid)),
      over ? null : btn(`Quote round ${seen + 1} of ${rules.count}`, quote, { main: true, k: 'quote' }));
    draw();
  },
});
const market = marketGame({
  id: 'make-a-market', rules: DICE, fairOf: diceFair, movesOf: diceMoves, reveal: () => Array.from({ length: DICE.count }, () => die()),
  icon: `<rect x="4" y="10" width="16" height="24" rx="2" fill="#fffef8" stroke="#17324d" stroke-width="2"/><rect x="24" y="10" width="16" height="24" rx="2" fill="#17324d" stroke="#17324d" stroke-width="2"/><path d="M8 22h8M28 22h8" stroke="#b8322a" stroke-width="3"/>`,
  piece: (v, isNew) => dieFace(v, isNew ? 'sm new' : 'sm'), what: (v) => `The next die is a ${v}.`,
});
const cards = marketGame({
  id: 'card-market', rules: CARDS, fairOf: cardFair, movesOf: cardMoves, reveal: () => shuffle(Array.from({ length: 52 }, (_, i) => (i % 13) + 1)).slice(0, CARDS.count),
  icon: `<rect x="5" y="9" width="17" height="26" rx="3" fill="#17324d" stroke="#17324d" stroke-width="2"/><rect x="18" y="9" width="17" height="26" rx="3" fill="#fffef8" stroke="#17324d" stroke-width="2"/><path d="M26.5 17v10M21.5 22h10" stroke="#b8322a" stroke-width="3"/>`,
  piece: (v, isNew) => h('div', { class: `card sm ${v ? (isNew ? 'new' : '') : 'back'}`, role: 'img', 'aria-label': v ? `Card worth ${v}` : 'Face-down card' }, v ? cardName(v) : ''), what: (v) => `The next card is ${cardName(v)}${v > 10 || v === 1 ? `, worth ${v}` : ''}.`,
});

const P = 0.6, FLIPS = 25, K = kelly(P);
const coinBet = {
  id: 'sixty-percent-coin',
  icon: `<path d="M5 35L15 26l7 5L39 9" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="39" cy="9" r="4" fill="#d9a93c" stroke="#17324d" stroke-width="2"/>`,
  score: { kind: 'avg', label: 'Average bet', fmt: (x) => pct(x), perfect: pct(K) },
  play(stage, done) {
    const bets = []; let cash = 100, ref = 100, n = 0, f = 0.1, sum = 0, high = 0, log = '', last = ''; const path = [100], refs = [100];
    const flip = () => {
      const heads = Math.random() < P, stake = cash * f;
      bets.push(f); sum += f; high = Math.max(high, f); n++; cash += heads ? stake : -stake; ref *= heads ? 1 + K : 1 - K; path.push(cash); refs.push(ref);
      last = heads ? 'H' : 'T'; log = `${heads ? 'Heads. You win' : 'Tails. You lose'} ${money(stake)}.`;
      if (n < FLIPS && cash >= 0.01) return draw();
      const avg = sum / n, broke = cash < 0.01; draw(true);
      done({ score: broke ? 0 : betScore(bets, P), value: avg, good: !broke && Math.abs(avg - K) <= 0.06 && high < 0.4, headline: broke ? `Broke after ${n} flips, with the odds in your favor` : `You finish with ${money(cash)}`,
        notes: [`Betting 20% every time on the same flips would have left ${money(ref)}.`, `You bet ${pct(avg)} on average and ${pct(high)} at most. ${high >= 0.4 ? 'Anything over 39% shrinks your money in the long run.' : avg < K - 0.06 ? 'That’s safe, but slower than it could be.' : avg > K + 0.06 ? 'That’s more risk than the edge supports.' : 'That’s right around the Kelly bet.'}`] });
    };
    const chart = () => {
      const W = 300, H = 110, lg = (x) => Math.log10(Math.max(1, x)), vals = [...path, ...refs].map(lg), a = Math.min(...vals) - 0.05, b = Math.max(...vals) + 0.05;
      const pts = (xs) => xs.map((v, i) => `${(4 + (i / FLIPS) * (W - 8)).toFixed(1)},${(H - 4 - ((lg(v) - a) / (b - a)) * (H - 8)).toFixed(1)}`).join(' ');
      return h('div', { style: 'display:contents', html: `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Your money against a steady 20% bet"><polyline points="${pts(refs)}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/><polyline points="${pts(path)}" fill="none" stroke="var(--link)" stroke-width="2.5"/></svg>` });
    };
    const draw = (over) => {
      const label = h('label', { for: 'bet' }, `Bet ${pct(f)}: ${money(cash * f)}`);
      const b = btn(`Flip ${n + 1} of ${FLIPS}`, flip, { main: true, k: 'flip', disabled: !f });
      paint(stage, last ? h('div', { class: `coin new ${last === 'T' ? 'tails' : ''}`, 'aria-hidden': 'true' }, last) : null, big(money(cash)), say(log || 'Choose your bet, then flip.'),
        over ? chart() : null, over ? p('Solid line: you. Dashed line: betting 20% every time.') : null,
        over ? null : h('div', { style: 'width:100%' }, label, h('input', { id: 'bet', type: 'range', min: 0, max: 100, step: 1, value: Math.round(f * 100), 'data-k': 'bet', oninput: (e) => { f = e.target.value / 100; label.textContent = `Bet ${pct(f)}: ${money(cash * f)}`; b.disabled = !f; } })), over ? null : b);
    };
    draw();
  },
};

const ROUND = 6;
const estimate = {
  id: 'estimate-range',
  icon: `<rect x="4" y="16" width="36" height="13" rx="2" fill="#d9a93c" stroke="#17324d" stroke-width="2"/><path d="M11 16v6M18 16v8M25 16v6M32 16v8" stroke="#17324d" stroke-width="2"/>`,
  score: { kind: 'avg', label: 'Avg hits', fmt: (x) => `${num(x, 1)} of 6`, perfect: 'About 5' , perfectLabel: 'Well judged' },
  play(stage, done) {
    const qs = drawFacts(ROUND); let i = 0, hits = 0, sum = 0; const read = (x) => Number(x.value.replace(/[,\s]/g, '')), f = (x) => x.toLocaleString('en-US');
    const ask = () => {
      const q = qs[i], box = (id) => h('input', { type: 'text', inputmode: 'decimal', id, autocomplete: 'off' }), lo = box('lo'), hi = box('hi');
      const hint = h('p', { class: 'no', 'aria-live': 'polite', hidden: true }, 'Enter two positive numbers, the low one first.');
      const check = (e) => {
        e.preventDefault(); const a = read(lo), b = read(hi);
        if (!(a > 0 && b >= a)) { hint.hidden = false; return; }
        const pts = rangeScore(a, b, q.a), hit = q.a >= a && q.a <= b; hits += hit; sum += pts; i++;
        const next = btn(i === ROUND ? 'See your score' : 'Next', () => (i < ROUND ? ask() : end()), { main: true });
        paint(stage, h('p', { class: 'q' }, title(q)), h('p', { class: hit ? 'ok' : 'no', role: 'status' }, `${hit ? 'Inside' : 'Outside'} your range. It’s ${f(q.a)}${q.unit ? ` ${q.unit}` : ''}.`), p(hit ? `${f(a)} to ${f(b)} scores ${pts}.` : `You said ${f(a)} to ${f(b)}. A miss scores 0.`), next);
        next.focus({ preventScroll: true });
      };
      paint(stage, p(`Quantity ${i + 1} of ${ROUND}`), h('p', { class: 'q' }, title(q)), h('form', { class: 'range', onsubmit: check }, h('label', { for: 'lo' }, 'Low', lo), h('label', { for: 'hi' }, 'High', hi), h('button', { type: 'submit', class: 'btn main' }, 'Lock it in')), hint);
      if (i) lo.focus({ preventScroll: true });
    };
    const title = (q) => `${q.q[0].toUpperCase()}${q.q.slice(1)}${q.unit ? `, in ${q.unit}` : ''}`;
    const end = () => { paint(stage, big(`${hits} of ${ROUND}`)); done({ score: clamp(sum / ROUND), value: hits, good: hits === 4 || hits === 5 || (hits === 6 && sum / ROUND > 60), headline: `${hits} of ${ROUND} inside your range`, notes: [hits === 6 ? 'All six. Next time, try tighter ranges.' : hits >= 4 ? 'That’s about what 80% ranges should give you.' : 'Your ranges were too tight for how much you knew. Widen them until a miss surprises you.'] }); };
    ask();
  },
};

export const trading = [market, cards, coinBet, estimate];
