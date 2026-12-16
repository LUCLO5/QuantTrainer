import { die, shuffle, rerollValue, bankRoll, bankValue, deckDraw, deckValue, skipWin, bestSkip, offerLoss, fromLoss } from '@lib/math.js';
import { h, paint, btn, row, say, big, facts, dieFace, num, signed, money, pct, count } from '../ui.js';

const ink = 'fill="#fffef8" stroke="#17324d" stroke-width="2"', dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#17324d"/>`;

const threeRolls = {
  id: 'three-rolls',
  icon: `<rect x="5" y="5" width="34" height="34" rx="7" ${ink}/>${dot(14, 14)}${dot(22, 22)}${dot(30, 30)}`,
  score: { kind: 'avg', label: 'Your average', fmt: money, perfect: money(rerollValue(3)) },
  play(stage, done) {
    let rolls = 0, face = 0, lost = 0; const slips = [];
    const judge = (kept) => {
      const next = rerollValue(3 - rolls);
      if (kept ? face < next : face > next) lost += Math.abs(face - next);
      if (kept ? face < next : face > next) slips.push(kept
        ? `You kept a ${face} with ${count(3 - rolls, 'roll')} left. Rolling again was worth ${money(next)}.`
        : `You gave up a ${face} with ${count(3 - rolls, 'roll')} left. Rolling again was only worth ${money(next)}.`);
    };
    const end = (kept) => {
      if (kept) judge(true);
      draw(true);
      done({ score: fromLoss(lost, 1.5), value: face, good: !slips.length, headline: `${money(face)}. ${slips.length ? 'Not how the math plays it' : 'Played perfectly'}`, notes: slips.length ? slips : ['Every choice was the right one, whatever the dice did.'] });
    };
    const roll = () => { if (rolls) judge(false); face = die(); rolls++; if (rolls === 3) end(false); else draw(); };
    const draw = (over) => paint(stage, dieFace(face, 'new'), say(!rolls ? 'Three rolls available.' : over ? `You take ${money(face)}.` : `You have a ${face}. ${count(3 - rolls, 'roll')} left.`),
      over ? null : row(rolls ? btn(`Keep ${money(face)}`, () => end(true), { k: 'keep' }) : null, btn(rolls ? 'Roll again' : 'Roll', roll, { main: true, k: 'roll' })));
    draw();
  },
};

const rollOrBank = {
  id: 'roll-or-bank',
  icon: `<rect x="5" y="5" width="34" height="34" rx="7" fill="#b8322a" stroke="#17324d" stroke-width="2"/>${[14, 22, 30].map((y) => `<circle cx="15" cy="${y}" r="3.2" fill="#fffef8"/><circle cx="29" cy="${y}" r="3.2" fill="#fffef8"/>`).join('')}`,
  score: { kind: 'avg', label: 'Your average', fmt: money, perfect: money(bankValue(0)) },
  play(stage, done) {
    let pot = 0, last = 0, lost = 0; const slips = [];
    const end = (bust) => {
      draw(true, bust);
      done({ score: fromLoss(lost, 3), value: bust ? 0 : pot, good: !slips.length, headline: bust ? `A six. You lose the pot` : `You bank ${money(pot)}`,
        notes: slips.length ? [slips[0]] : [bust ? 'Every roll was right, and you were unlucky. A six comes up 1 time in 6.' : 'Every choice was the right one.'] });
    };
    const roll = () => {
      if (pot > 15) lost += pot - bankRoll(pot);
      if (pot > 15) slips.push(`You rolled with ${money(pot)} in the pot. One more roll was worth ${money(bankRoll(pot))} on average, so banking was better.`);
      last = die(); if (last === 6) return end(true); pot += last; draw();
    };
    const bank = () => { if (pot < 15) lost += bankValue(pot) - pot; if (pot < 15) slips.push(`You banked at ${money(pot)}. Playing on was worth ${money(bankValue(pot))} on average.`); end(false); };
    const draw = (over, bust) => paint(stage, dieFace(last, bust ? 'new bust' : 'new'), big(money(bust ? 0 : pot)), say(over ? (bust ? `The pot was ${money(pot)}.` : 'Banked.') : 'In the pot'),
      over ? null : row(pot ? btn('Bank it', bank) : null, btn('Roll', roll, { main: true })));
    draw();
  },
};

const redBlack = {
  id: 'red-and-black',
  icon: `<rect x="4" y="8" width="20" height="29" rx="3" ${ink}/><rect x="19" y="8" width="20" height="29" rx="3" ${ink}/><circle cx="12" cy="22" r="4" fill="#17324d"/><circle cx="29" cy="22" r="4.5" fill="#b8322a"/>`,
  score: { kind: 'avg', label: 'Your average', fmt: money, perfect: money(deckValue(26, 26)) },
  play(stage, done) {
    const deck = shuffle([...Array(52).keys()]).map((c) => ({ red: c < 26, label: ['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'][c % 13] + (c < 13 ? '♥' : c < 26 ? '♦' : c < 39 ? '♠' : '♣') }));
    let i = 0, score = 0, red = 26, black = 26, lost = 0, worst = null;
    const slip = (cost, text) => { if (cost > 1e-9) { lost += cost; if (!worst || cost > worst.cost) worst = { cost, text }; } };
    const end = () => {
      draw(true);
      done({ score: fromLoss(lost, deckValue(26, 26)), value: score, good: lost < 0.02, headline: `You finish at ${signed(score)} dollars`.replace(/([+−]?)(\d+) dollars/, (_, s, n) => `${s}$${n}`),
        notes: worst ? [worst.text, `Your choices cost ${money(lost)} in expected value.`] : ['Every choice was the right one. The rest was the shuffle.'] });
    };
    const turn = () => {
      slip(-deckDraw(red, black), `Your biggest slip: drawing at ${signed(score)} with ${red} red and ${black} black left. Another card lost ${money(-deckDraw(red, black))} on average.`);
      const c = deck[i++]; c.red ? (red--, score++) : (black--, score--); i === 52 ? end() : draw();
    };
    const stop = () => { const v = deckValue(red, black); slip(v, `You stopped with ${red} red and ${black} black left. Playing on was worth another ${money(v)}.`); end(); };
    const draw = (over) => {
      const c = deck[i - 1];
      paint(stage, h('div', { class: `card ${c ? (c.red ? 'red' : '') : 'back'}`, role: 'img', 'aria-label': c ? c.label : 'Face-down deck' }, c?.label ?? ''),
        big(score ? signed(score).replace(/(\d)/, '$$$1') : '$0'), facts([['Red left', red], ['Black left', black]]),
        over ? null : row(btn('Stop', stop), btn('Turn a card', turn, { main: true })));
    };
    draw();
  },
};

const OFFERS = 20;
const bestOffer = {
  id: 'best-offer',
  icon: `<path d="M7 13h30v22H7z" ${ink}/><path d="M7 13l15 13 15-13" fill="none" stroke="#17324d" stroke-width="2"/>`,
  score: { kind: 'win', label: 'You won', perfect: pct(skipWin(bestSkip(OFFERS), OFFERS)) },
  play(stage, done) {
    const size = 10 ** (2 + Math.random() * 3);
    const offers = [...new Set(Array.from({ length: 60 }, () => Math.ceil(size * Math.random() ** 1.5) + 10))].slice(0, OFFERS);
    while (offers.length < OFFERS) offers.push(Math.max(...offers) + 1 + offers.length);
    const list = shuffle(offers), top = Math.max(...list); let i = 0, lost = 0;
    const judge = (took) => { lost += offerLoss(i + 1, list[i] === Math.max(...list.slice(0, i + 1)), took, OFFERS); };
    const $ = (x) => `$${x.toLocaleString('en-US')}`;
    const take = () => {
      judge(true);
      const got = list[i], win = got === top, skip = bestSkip(OFFERS), bar = Math.max(...list.slice(0, skip));
      const j = list.findIndex((x, n) => n >= skip && x > bar);
      draw(true);
      done({ score: fromLoss(lost, skipWin(bestSkip(OFFERS), OFFERS)), value: +win, good: win, headline: win ? `${$(got)} was the best of all ${OFFERS}` : `The best was ${$(top)}, at number ${list.indexOf(top) + 1}`,
        notes: [win ? `You took number ${i + 1}.` : `You took ${$(got)} at number ${i + 1}.`, j < 0 ? `Skipping the first ${skip} would have lost this one, because the best was among them.` : `Skipping the first ${skip} would have taken ${$(list[j])} at number ${j + 1}${list[j] === top ? ', the winner' : ''}.`] });
    };
    const draw = (over) => {
      const best = i ? Math.max(...list.slice(0, i)) : 0, last = i === OFFERS - 1;
      paint(stage, big($(list[i])), say(`Offer ${i + 1} of ${OFFERS}. ${!i ? 'Nothing to compare it with yet.' : list[i] > best ? 'The best so far.' : `Lower than the ${$(best)} you passed on.`}`),
        over ? null : row(last ? null : btn('Pass', () => { judge(false); i++; draw(); }), btn(last ? 'Take the last one' : 'Take it', take, { main: true, k: 'take' })));
    };
    draw();
  },
};

export const stopping = [threeRolls, rollOrBank, redBlack, bestOffer];
