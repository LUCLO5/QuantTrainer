import { die, shuffle, rerollValue, bankRoll, bankValue, deckDraw, deckValue, skipWin, bestSkip, offerLoss, fromLoss, HANDS, LOSS } from '@lib/math.js';
import { h, paint, btn, row, say, big, facts, dieFace, playingCard, num, signed, money, pct, count } from '../ui.js';


// Both dice games play five hands to a round, so one roll can't settle the score.
const note = (slips) => (slips.length ? slips.sort((a, b) => b.cost - a.cost).slice(0, 2).map((x) => x.text) : ['Every choice was the right one, whatever the dice did.']);
const tally = (hand, total) => facts([['Hand', `${hand} of ${HANDS}`], ['Won so far', money(total)]]);
const finish = (done, id, total, lost, slips) => done({ score: fromLoss(lost, LOSS[id]), value: total / HANDS, good: !slips.length, headline: `You average ${money(total / HANDS)} a hand`, notes: note(slips) });

const threeRolls = {
  id: 'three-rolls',
  score: { kind: 'avg', label: 'Your average', fmt: money, perfect: money(rerollValue(3)) },
  play(stage, done) {
    let hand = 1, total = 0, lost = 0, rolls = 0, face = 0; const slips = [];
    const judge = (kept) => {
      const next = rerollValue(3 - rolls), cost = kept ? next - face : face - next;
      if (cost > 1e-9) { lost += cost; slips.push({ cost, text: `You ${kept ? 'kept' : 'gave up'} a ${face} with ${count(3 - rolls, 'roll')} left. Rolling again was ${kept ? '' : 'only '}worth ${money(next)}.` }); }
    };
    const end = (kept) => { if (kept) judge(true); total += face; draw(true, kept); if (hand === HANDS) finish(done, 'three-rolls', total, lost, slips); };
    const next = () => { hand++; rolls = face = 0; draw(); };
    const roll = () => { if (rolls) judge(false); face = die(); rolls++; if (rolls === 3) end(false); else draw(); };
    const draw = (over, kept) => paint(stage, tally(hand, total), dieFace(face, kept ? '' : 'new'), say(!rolls ? 'Three rolls available.' : over ? `You take ${money(face)}.` : `You have a ${face}. ${count(3 - rolls, 'roll')} left.`),
      over ? (hand < HANDS ? btn('Next hand', next, { main: true, k: 'roll' }) : null) : row(rolls ? btn(`Keep ${money(face)}`, () => end(true), { k: 'keep' }) : null, btn(rolls ? 'Roll again' : 'Roll', roll, { main: true, k: 'roll' })));
    draw();
  },
};

const rollOrBank = {
  id: 'roll-or-bank',
  score: { kind: 'avg', label: 'Your average', fmt: money, perfect: money(bankValue(0)) },
  play(stage, done) {
    let hand = 1, total = 0, lost = 0, pot = 0, last = 0; const slips = [];
    const slip = (cost, text) => { if (cost > 1e-9) { lost += cost; slips.push({ cost, text }); } };
    const end = (bust) => { if (!bust) total += pot; draw(true, bust); if (hand === HANDS) finish(done, 'roll-or-bank', total, lost, slips); };
    const next = () => { hand++; pot = last = 0; draw(); };
    const roll = () => {
      if (pot > 15) slip(pot - bankRoll(pot), `You rolled with ${money(pot)} in the pot. One more roll was worth ${money(bankRoll(pot))} on average, so banking was better.`);
      last = die(); if (last === 6) return end(true); pot += last; draw();
    };
    const bank = () => { slip(bankValue(pot) - pot, `You banked at ${money(pot)}. Playing on was worth ${money(bankValue(pot))} on average.`); end(false); };
    const draw = (over, bust) => paint(stage, tally(hand, total), dieFace(last, bust ? 'new bust' : over ? '' : 'new'), big(money(bust ? 0 : pot)), say(over ? (bust ? (pot ? `A six. The ${money(pot)} pot is gone.` : 'A six right away. Nothing this hand.') : `Banked ${money(pot)}.`) : 'In the pot'),
      over ? (hand < HANDS ? btn('Next hand', next, { main: true, k: 'Roll' }) : null) : row(pot ? btn('Bank it', bank) : null, btn('Roll', roll, { main: true })));
    draw();
  },
};

const redBlack = {
  id: 'red-and-black',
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
      paint(stage, playingCard(c?.label.slice(0, -1), c?.label.slice(-1), { isNew: !!c && (!over || i === 52), deck: !c || i < 52 }),
        big(score ? signed(score).replace(/(\d)/, '$$$1') : '$0'), facts([['Red left', red], ['Black left', black]]),
        over ? null : row(btn('Stop', stop), btn('Turn a card', turn, { main: true })));
    };
    draw();
  },
};

const OFFERS = 20;
const bestOffer = {
  id: 'best-offer',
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
