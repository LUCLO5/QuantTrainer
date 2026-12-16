import { die, shuffle, quoteEV, bestQuote, trader, DICE, CARDS, diceFair, diceMoves, cardFair, cardMoves, cardName, kelly, fromLoss, betScore, rangeScore, clamp } from '@lib/math.js';
import { drawFacts } from '@lib/questions.js';
import { buzz } from '../haptics.js';
import { h, paint, btn, row, say, p, big, facts, dieFace, playingCard, num, signed, money, pct } from '../ui.js';

// One market-making game, played on dice or on cards.
const marketGame = ({ id, rules, reveal, fairOf, movesOf, piece, what }) => ({
  id,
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
    // Two prices on one line: drag either handle, type a number, or nudge by a half.
    const prices = () => {
      const [lo, hi] = rules.range, half = (x) => Math.round(x * 2) / 2, at = (x) => ((x - lo) / (hi - lo)) * 100;
      const side = (key, name) => {
        const isBid = key === 'bid', get = () => (isBid ? bid : ask);
        const set = (x) => { const v = half(x), was = get(); if (!Number.isNaN(v)) { if (isBid) bid = Math.min(Math.max(v, lo), ask - 0.5); else ask = Math.max(Math.min(v, hi), bid + 0.5); } if (get() !== was) buzz('detent'); sync(); };
        const box = h('input', { type: 'text', inputmode: 'decimal', id: key, 'data-k': key, autocomplete: 'off', onfocus: () => box.select(), onchange: () => set(box.value.trim() === '' ? NaN : Number(box.value)), onkeydown: (e) => { const d = { ArrowUp: 0.5, ArrowDown: -0.5 }[e.key]; if (d) { e.preventDefault(); set(get() + d); } if (e.key === 'Enter') { e.preventDefault(); set(Number(box.value)); box.select(); } } });
        const slide = h('input', { type: 'range', min: lo, max: hi, step: 0.5, 'aria-label': `${name}, slider`, 'data-k': `${key}-slide`, oninput: () => set(Number(slide.value)) });
        const nudge = (d) => { const b = btn(d < 0 ? '−½' : '+½', () => set(get() + d), { k: key + d }); b.setAttribute('aria-label', `${d < 0 ? 'Lower' : 'Raise'} ${isBid ? 'your bid' : 'your ask'} by a half`); return b; };
        return { get, box, slide, el: h('div', { class: 'step' }, h('label', { for: key }, name), row(nudge(-0.5), box, nudge(0.5))) };
      };
      const b = side('bid', 'You buy at'), a = side('ask', 'You sell at'), fill = h('i', {}), width = h('p', { class: 'under', 'aria-live': 'polite' }, '');
      const sync = () => { for (const x of [b, a]) { x.box.value = String(x.get()); x.slide.value = x.get(); } fill.style.left = `${at(bid)}%`; fill.style.right = `${100 - at(ask)}%`; width.textContent = `${num(ask - bid)} wide`; b.slide.style.zIndex = bid > (lo + hi) / 2 ? 3 : 2; };
      sync();
      return h('div', { class: 'quote' }, b.el, a.el, h('div', { class: 'duo' }, fill, b.slide, a.slide, h('span', {}, num(lo)), h('span', {}, num(hi))), width);
    };
    const draw = (over) => paint(stage, row(items.map((v, i) => piece(i < seen ? v : 0, i === seen - 1, i))), say(log),
      facts([['Contracts', signed(pos, 0)], ['Cash', signed(cash)]]),
      over ? null : prices(),
      over ? null : btn(`Quote round ${seen + 1} of ${rules.count}`, quote, { main: true, k: 'quote' }));
    draw();
  },
});
const market = marketGame({
  id: 'make-a-market', rules: DICE, fairOf: diceFair, movesOf: diceMoves, reveal: () => Array.from({ length: DICE.count }, () => die()),
  piece: (v, isNew) => dieFace(v, isNew ? 'sm new' : 'sm'), what: (v) => `The next die is a ${v}.`,
});
const cards = marketGame({
  id: 'card-market', rules: CARDS, fairOf: cardFair, movesOf: cardMoves, reveal: () => shuffle(Array.from({ length: 52 }, (_, i) => (i % 13) + 1)).slice(0, CARDS.count),
  piece: (v, isNew, i) => playingCard(v ? cardName(v) : null, '♠♥♣♦'[i], { isNew, small: true }), what: (v) => `The next card is ${cardName(v)}${v > 10 || v === 1 ? `, worth ${v}` : ''}.`,
});

const P = 0.6, FLIPS = 25, K = kelly(P);
const coinBet = {
  id: 'sixty-percent-coin',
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
        over ? null : h('div', { style: 'width:100%' }, label, h('input', { id: 'bet', type: 'range', min: 0, max: 100, step: 1, value: Math.round(f * 100), 'data-k': 'bet', oninput: (e) => { f = e.target.value / 100; buzz('detent'); label.textContent = `Bet ${pct(f)}: ${money(cash * f)}`; b.disabled = !f; } })), over ? null : b);
    };
    draw();
  },
};

const ROUND = 6;
const estimate = {
  id: 'estimate-range',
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
