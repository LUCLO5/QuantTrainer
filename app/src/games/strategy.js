import { rand, raceMove, coinMargin, coinMove, ballStates, weigh, eggDrops, penneyWin, penneyReply, fromLoss, clamp, shuffle, AKQ, akqMistake, SUITS, goalOdds, dealGoal } from '@lib/math.js';
import { h, paint, btn, row, say, big, p, facts, num, pct, count } from '../ui.js';

const ink = 'fill="#fffef8" stroke="#17324d" stroke-width="2"';
const gold = 'fill="#d9a93c" stroke="#17324d" stroke-width="2"';
const list = (xs) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;

const race = {
  id: 'race-to-100',
  icon: `<rect x="4" y="16" width="36" height="12" ${ink}/><rect x="5" y="17" width="22" height="10" fill="#17324d"/>`,
  score: { kind: 'win', label: 'You won', perfect: '100%' },
  play(stage, done) {
    let total = 0, log = '', slip = null;
    const end = (me) => { draw(true); done({ score: me ? 100 : 0, value: +me, good: me, headline: me ? 'You reach 100. You win' : 'The computer reaches 100',
      notes: me ? ['Once you control the 1, 12, 23… ladder, nobody can take it back.'] : [slip ?? 'Going second against a perfect opponent can’t be won. Whoever goes first has it.'] }); };
    const computer = () => { const m = raceMove(total) || 1 + rand(Math.min(10, 100 - total)); total += m; log = `The computer adds ${m}.`; total === 100 ? end(false) : draw(); };
    const move = (m) => { const best = raceMove(total); if (best && best !== m && !slip) slip = `Your chance was at ${total}: adding ${best} to make ${total + best} wins from there. You added ${m}.`; total += m; total === 100 ? end(true) : computer(); };
    const draw = (over) => paint(stage, big(String(total)), h('div', { class: 'track', role: 'presentation' }, h('i', { style: `width:${total}%` })), say(log || 'You start. Add how much?'),
      over ? null : h('div', { class: 'picks' }, Array.from({ length: 10 }, (_, i) => btn(`${i + 1}`, () => move(i + 1), { disabled: total + i + 1 > 100 }))));
    paint(stage, p('The total is 0.'), row(btn('You go first', () => draw()), btn('Computer goes first', () => { slip = null; computer(); })));
  },
};

const coins = {
  id: 'coins-in-a-line',
  icon: `<circle cx="10" cy="22" r="7" ${gold}/><circle cx="22" cy="22" r="7" ${gold}/><circle cx="34" cy="22" r="7" ${gold}/>`,
  score: { kind: 'avg', label: 'Left behind', fmt: (x) => `${num(x, 1)}¢`, perfect: '0¢' },
  play(stage, done) {
    let line = Array.from({ length: 8 }, () => 1 + rand(50)), me = 0, them = 0, log = 'Take either end.', worst = null;
    const best = coinMargin(line);
    const take = (side) => {
      const value = (s) => { const rest = s === 'left' ? line.slice(1) : line.slice(0, -1); return (s === 'left' ? line[0] : line.at(-1)) - coinMargin(rest); };
      const cost = coinMargin(line) - value(side);
      if (cost > (worst?.cost ?? 0)) worst = { cost, text: `Your costliest turn: with ${line.join(', ')} on the table you took the ${side === 'left' ? line[0] : line.at(-1)}. Taking the ${side === 'left' ? line.at(-1) : line[0]} was ${cost}¢ better.` };
      me += side === 'left' ? line.shift() : line.pop();
      const s = coinMove(line), c = s === 'left' ? line.shift() : line.pop(); them += c; log = `The computer takes ${c}.`;
      if (line.length) return draw();
      draw(); const left = best - (me - them);
      done({ score: fromLoss(left, 40), value: left, good: left === 0, headline: me > them ? `You win ${me}¢ to ${them}¢` : me === them ? `Tied at ${me}¢` : `You lose ${them}¢ to ${me}¢`,
        notes: left ? [worst.text, `Perfect play wins this line by ${best}¢.`] : [`That’s the most anyone could win from this line.`] });
    };
    const draw = () => paint(stage, facts([['You', `${me}¢`], ['Computer', `${them}¢`]]),
      row(line.map((v, i) => i === 0 || i === line.length - 1
        ? h('button', { type: 'button', class: 'coin', 'data-k': i ? 'right' : 'left', 'aria-label': `Take the ${i ? 'right' : 'left'} coin, ${v} cents`, onclick: () => take(i ? 'right' : 'left') }, `${v}`)
        : h('div', { class: 'coin' }, `${v}`))), say(log));
    draw();
  },
};

const balls = {
  id: 'twelve-balls',
  icon: `<path d="M22 8v28M8 14h28M14 36h16" stroke="currentColor" stroke-width="2.5" fill="none"/><circle cx="9" cy="23" r="6" ${ink}/><circle cx="35" cy="23" r="6" ${ink}/>`,
  score: { kind: 'win', label: 'Solved', perfect: '100%' },
  play(stage, done) {
    let states = ballStates(), place = Array(12).fill(''), n = 0, tilt = '', guess = null, naming = false; const log = [], sizes = [24];
    const on = (side) => place.flatMap((x, i) => (x === side ? [i] : []));
    const doWeigh = () => {
      const out = weigh(states, on('left'), on('right'));
      const result = Object.keys(out).sort((a, b) => out[b].length - out[a].length)[0];
      states = out[result]; n++; sizes.push(states.length); tilt = result;
      log.push(`${on('left').map((i) => i + 1).join(', ')} against ${on('right').map((i) => i + 1).join(', ')}: ${result === 'even' ? 'balanced' : `${result} side drops`}`);
      if (n === 3) naming = true;
      draw();
    };
    const answer = (heavy) => {
      const win = states.length === 1 && states[0].ball === guess && states[0].heavy === heavy;
      const truth = states.find((s) => !(s.ball === guess && s.heavy === heavy)) ?? states[0];
      draw(true);
      done({ score: win ? 100 : clamp(50 * (1 - Math.log(states.length) / Math.log(24))), value: +win, good: win, headline: win ? `Ball ${guess + 1} is ${heavy ? 'heavy' : 'light'}. Solved in ${count(n, 'weighing')}` : `It was ball ${truth.ball + 1}, ${truth.heavy ? 'heavy' : 'light'}`,
        notes: [`Possibilities left after each weighing: ${sizes.join(', then ')}. The ideal is 24, then 8, then 3, then 1.`, win ? null : states.length > 1 ? `${states.length} answers still fit what you saw, so there was nothing to prove yours.` : 'The weighings had narrowed it to one answer. Retrace them and you’ll find it.'].filter(Boolean) });
    };
    const ball = (i) => h('button', { type: 'button', class: 'ball', 'data-k': `b${i}`, 'aria-pressed': naming ? String(guess === i) : null, 'aria-label': `Ball ${i + 1}${naming ? '' : place[i] ? `, on the ${place[i]}` : ', on the table'}`,
      onclick: () => { if (naming) guess = i; else { tilt = ''; place[i] = { '': 'left', left: 'right', right: '' }[place[i]]; } draw(); } }, `${i + 1}`);
    const draw = (over) => {
      const l = on('left').length, r = on('right').length, all = [...Array(12).keys()];
      paint(stage,
        naming ? null : h('div', { class: `scale tilt-${tilt}` }, h('div', { class: 'post' }), h('div', { class: 'beam' }), h('div', { class: 'pans' }, h('div', { class: 'pan' }, on('left').map(ball)), h('div', { class: 'pan' }, on('right').map(ball)))),
        naming ? (over ? null : say('Which ball is it?')) : say(tilt ? (tilt === 'even' ? 'It balances.' : `The ${tilt} side drops.`) : 'Tap a ball to put it on the left. Tap again for the right, and again to take it off.'),
        over ? null : row(all.filter((i) => naming || !place[i]).map(ball)),
        log.length ? h('ol', { class: 'log' }, log.map((t) => h('li', {}, t))) : null,
        over ? null : naming ? row(btn('It’s heavy', () => answer(true), { disabled: guess === null }), btn('It’s light', () => answer(false), { disabled: guess === null }))
          : row(n ? btn('Name the ball', () => { naming = true; draw(); }) : null, on('left').length + on('right').length ? btn('Clear', () => { place.fill(''); tilt = ''; draw(); }) : null,
            btn(`Weigh (${3 - n} left)`, doWeigh, { main: true, k: 'weigh', disabled: !l || l !== r || !!tilt })));
    };
    draw();
  },
};

const eggs = {
  id: 'two-eggs',
  icon: `<path d="M22 5c7 0 12 11 12 19a12 12 0 0 1-24 0C10 16 15 5 22 5z" ${ink}/><path d="M11 22l5 4 5-5 5 5 7-5" stroke="#17324d" stroke-width="2" fill="none"/>`,
  score: { kind: 'win', label: 'Done in 14', perfect: '14 drops' },
  play(stage, done) {
    let lo = 0, hi = 101, left = 2, n = 0, log = 'Tap a floor to drop the first egg.', slip = null;
    const drop = (k) => {
      const before = n + eggDrops(left, hi - lo - 1), ifBreak = eggDrops(left - 1, k - lo - 1), ifSafe = eggDrops(left, hi - k - 1), breaks = ifBreak >= ifSafe;
      n++;
      const after = n + Math.max(ifBreak, ifSafe);
      if (!slip && before <= 14 && after > 14) slip = after === Infinity ? `The mistake was floor ${k}: with one egg left you can’t skip any floors.` : `You lost the 14-drop guarantee at floor ${k}. From there the worst case is ${after}.`;
      if (breaks) { hi = k; left--; } else lo = k;
      log = `Floor ${k}: ${breaks ? 'it breaks.' : 'it survives.'}`;
      const unknown = hi - lo - 1;
      if (!unknown) { draw(true); return done({ score: clamp(100 - 5 * Math.max(0, n - 14)), value: +(n <= 14), good: n <= 14, headline: `${lo ? `Floor ${lo} is the highest safe floor` : 'No floor is safe'}. ${count(n, 'drop')}`, notes: [n <= 14 ? 'Nobody can guarantee fewer than 14.' : slip] }); }
      if (!left) { draw(true); return done({ score: 0, value: 0, good: false, headline: 'Out of eggs', notes: [`The answer could still be anything from floor ${lo} to floor ${hi - 1}.`, slip].filter(Boolean) }); }
      draw();
    };
    const draw = (over) => paint(stage, facts([['Eggs left', left], ['Drops', n]]), say(log),
      h('div', { class: 'floors' }, Array.from({ length: 10 }, (_, r) => Array.from({ length: 10 }, (_, c) => 91 - r * 10 + c)).flat().map((k) =>
        h('button', { type: 'button', 'data-k': `f${k}`, class: k <= lo ? 'safe' : k >= hi ? 'breaks' : null, disabled: over || k <= lo || k >= hi, 'aria-label': `Floor ${k}${k <= lo ? ', safe' : k >= hi ? ', breaks' : ''}`, onclick: () => drop(k) }, `${k}`))));
    draw();
  },
};

const ALL = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'];
const penney = {
  id: 'heads-tails-race',
  icon: `<circle cx="16" cy="22" r="12" ${gold}/><circle cx="28" cy="22" r="12" fill="#c9d3d8" stroke="#17324d" stroke-width="2"/><text x="28" y="27" text-anchor="middle" font-size="14" font-weight="700" fill="#17324d">T</text>`,
  score: { kind: 'win', label: 'You won', perfect: 'Pick second', perfectLabel: 'Best plan' },
  play(stage, done) {
    let second = false, mine = '', theirs = '', me = 0, them = 0, seq = '', log = '';
    const choose = (last) => {
      second = last;
      if (second) theirs = ALL[rand(8)];
      paint(stage, say(second ? `The computer picks ${theirs}. Your pick?` : 'You pick first. The computer will answer.'), h('div', { class: 'choices' }, ALL.filter((s) => s !== theirs).map((s) => btn(s, () => { mine = s; theirs ||= penneyReply(s); draw(); }))));
    };
    const flip = () => {
      seq = ''; do seq += 'HT'[rand(2)]; while (!seq.endsWith(mine) && !seq.endsWith(theirs));
      const win = seq.endsWith(mine); win ? me++ : them++; log = win ? 'Yours came up first.' : 'The computer’s came up first.';
      if (me < 5 && them < 5) return draw();
      draw(true); const odds = penneyWin(mine, theirs);
      done({ score: clamp((100 * odds) / (second ? penneyWin(penneyReply(theirs), theirs) : 2 / 3)), value: +(me === 5), good: me === 5, headline: me === 5 ? `You win ${me} to ${them}` : `You lose ${them} to ${me}`, notes: [`${mine} beats ${theirs} in ${pct(odds, 1)} of races.`, odds < 0.5 ? 'You were the underdog from the moment you picked.' : odds === 0.5 ? 'That matchup is even.' : 'You had the better sequence.'] });
    };
    const draw = (over) => paint(stage, facts([[`You: ${mine}`, me], [`Computer: ${theirs}`, them]]), seq ? h('p', { class: 'seq', 'aria-label': `Flips: ${seq.split('').join(' ')}` }, seq) : null, say(log || 'First to five.'), over ? null : btn('Flip until someone wins', flip, { main: true, k: 'flip' }));
    paint(stage, p('Do you want to choose your sequence first or second?'), row(btn('First', () => choose(false)), btn('Second', () => choose(true))));
  },
};

const doors = {
  id: 'three-doors',
  icon: [4, 17, 30].map((x, i) => `<rect x="${x}" y="9" width="10" height="26" fill="${i === 1 ? '#d9a93c' : '#2d4f6e'}" stroke="#17324d" stroke-width="2"/>`).join(''),
  score: { kind: 'win', label: 'You won', perfect: '67%' },
  after: (rec) => { const e = rec.extra ?? {}; const line = (k, name) => e[k] ? `${name}: won ${e[`${k}Won`] ?? 0} of ${e[k]}.` : null; return [[line('switch', 'When you switch'), line('stay', 'When you stay')].filter(Boolean).join(' ')]; },
  play(stage, done) {
    const prize = rand(3); let pick = null, shown = null, over = false;
    const choose = (i) => { pick = i; const free = [0, 1, 2].filter((d) => d !== i && d !== prize); shown = free[rand(free.length)]; draw(); };
    const end = (sw) => { if (sw) pick = 3 - pick - shown; over = true; const win = pick === prize; draw(); const k = sw ? 'switch' : 'stay';
      done({ score: sw ? 100 : 50, value: +win, good: win, headline: win ? `You ${sw ? 'switched' : 'stayed'} and won` : `You ${sw ? 'switched' : 'stayed'} and lost`, extra: { [k]: 1, [`${k}Won`]: +win } }); };
    const draw = () => paint(stage, h('div', { class: 'doors' }, [0, 1, 2].map((i) => {
      const open = over || i === shown;
      return h('button', { type: 'button', 'data-k': `d${i}`, disabled: pick !== null, class: `door ${i === pick ? 'picked' : ''} ${open ? (i === prize ? 'open car' : 'open') : ''}`, 'aria-label': `Door ${i + 1}${open ? (i === prize ? ', prize' : ', empty') : ''}${i === pick ? ', your pick' : ''}`, onclick: () => choose(i) }, open ? (i === prize ? 'Prize' : 'Empty') : `${i + 1}`);
    })), say(pick === null ? 'Pick a door.' : over ? `The prize was behind door ${prize + 1}.` : `Door ${shown + 1} is empty. Stay with door ${pick + 1}, or switch to door ${3 - pick - shown + 1}?`),
      pick !== null && !over ? row(btn('Stay', () => end(false)), btn('Switch', () => end(true))) : null);
    draw();
  },
};

const NAMES = ['queen', 'king', 'ace'], FACES = ['Q', 'K', 'A'];
const cardEl = (c, label) => h('div', {}, h('div', { class: `card ${c === null ? 'back' : 'new'}`, role: 'img', 'aria-label': c === null ? 'Face-down card' : NAMES[c] }, c === null ? '' : FACES[c]), h('p', { class: 'under' }, label));
const akq = {
  id: 'ace-king-queen',
  icon: `<rect x="5" y="9" width="17" height="26" rx="3" ${ink}/><rect x="22" y="9" width="17" height="26" rx="3" ${ink}/><text x="13.5" y="27" text-anchor="middle" font-size="13" font-weight="700" fill="#17324d">A</text><text x="30.5" y="27" text-anchor="middle" font-size="13" font-weight="700" fill="#17324d">Q</text>`,
  score: { kind: 'avg', label: 'Avg result', fmt: (x) => `${x < 0 ? '−' : '+'}$${num(Math.abs(x), 1)}`, perfect: 'Even' },
  play(stage, done) {
    const HANDS = 10; let n = 0, net = 0, me, them, log = ''; const slips = []; const queens = [0, 0], kings = [0, 0];
    const settle = (win, size, text) => { net += win ? size : -size; log = `${text} You ${win ? 'win' : 'lose'} $${size}.`; n++; show(true); };
    const act = (go) => {
      const first = n % 2 === 0, bad = akqMistake(me, first ? 'first' : 'second', go); if (bad) slips.push(bad);
      if (first) {
        if (me === 0) { queens[1]++; queens[0] += go; }
        if (!go) return settle(me > them, 1, `They show the ${NAMES[them]}.`);
        const calls = them === 2 || (them === 1 && Math.random() < AKQ.call);
        return calls ? settle(me > them, 2, `They call with the ${NAMES[them]}.`) : settle(true, 1, 'They fold.');
      }
      if (me === 1) { kings[1]++; kings[0] += go; }
      return go ? settle(me > them, 2, `They show the ${NAMES[them]}.`) : settle(false, 1, 'You fold.');
    };
    const show = (over) => {
      const first = (over ? n - 1 : n) % 2 === 0;
      paint(stage, facts([['Hand', `${over ? n : n + 1} of ${HANDS}`], ['You’re up', `${net < 0 ? '−' : ''}$${Math.abs(net)}`]]),
        h('div', { class: 'row' }, cardEl(me, 'You'), cardEl(over && !/They fold|You fold/.test(log) ? them : null, 'Opponent')), say(log),
        over ? btn(n === HANDS ? 'See your score' : 'Next hand', n === HANDS ? end : deal, { main: true, k: 'next' })
          : first ? row(btn('Check', () => act(false)), btn('Bet $1', () => act(true), { main: true })) : row(btn('Fold', () => act(false)), btn('Call $1', () => act(true), { main: true })));
    };
    const deal = () => {
      [me, them] = shuffle([0, 1, 2]);
      if (n % 2 === 0) { log = 'You act first.'; return show(false); }
      const bets = them === 2 || (them === 0 && Math.random() < AKQ.bluff);
      if (bets) { log = 'They bet $1.'; return show(false); }
      settle(me > them, 1, `They check and show the ${NAMES[them]}.`);
    };
    const end = () => {
      const uniq = [...new Set(slips)];
      paint(stage, big(`${net < 0 ? '−' : '+'}$${Math.abs(net)}`));
      done({ score: clamp(100 - 20 * slips.length), value: net, good: !slips.length, headline: slips.length ? `${count(slips.length, 'clear mistake')} in ${HANDS} hands` : 'No clear mistakes',
        notes: [...uniq, queens[1] ? `You bluffed ${queens[0]} of ${queens[1]} queens. The balanced rate is 1 in 3.` : null, kings[1] ? `You called with ${kings[0]} of ${kings[1]} kings. The balanced rate is 1 in 3.` : null, 'Bluffs and king calls don’t affect your score, because ten hands is too few to judge a rate.'].filter(Boolean) });
    };
    deal();
  },
};

const SUIT = ['♠', '♣', '♥', '♦'];
const goalSuit = {
  id: 'goal-suit',
  icon: `<rect x="9" y="6" width="26" height="33" rx="4" ${ink}/><text x="22" y="30" text-anchor="middle" font-size="20" fill="#b8322a">♦</text>`,
  score: { kind: 'avg', label: 'Best picks', fmt: (x) => `${num(x, 1)} of 5`, perfect: '5 of 5' },
  play(stage, done) {
    const DEALS = 5; let n = 0, best = 0, hits = 0, sum = 0, last = ''; let deal;
    const next = () => { deal = dealGoal(10 + rand(3) * 4); draw(null); };
    const pick = (s) => {
      const odds = goalOdds(deal.seen), top = Math.max(...odds), ok = odds[s] > top - 1e-9; best += ok; hits += s === deal.goal; sum += odds[s] / top; n++;
      last = `${ok ? 'The best pick.' : `The best pick was ${SUITS[odds.indexOf(top)]}, at ${pct(top)}.`} ${SUITS[s][0].toUpperCase()}${SUITS[s].slice(1)} had a ${pct(odds[s])} chance. The goal was ${SUITS[deal.goal]}.`;
      draw(odds);
    };
    const draw = (odds) => paint(stage, facts([['Deal', `${odds ? n : n + 1} of ${DEALS}`], ['Cards seen', deal.seen.reduce((a, b) => a + b)]]),
      h('div', { class: 'suits' }, deal.seen.map((k, s) => h('button', { type: 'button', class: `suit ${s > 1 ? 'red' : ''}`, disabled: !!odds, 'data-k': `s${s}`, 'aria-label': `${SUITS[s]}, ${k} seen`, onclick: () => pick(s) },
        h('span', { class: 'sym' }, SUIT[s]), h('b', {}, String(k)), h('span', {}, odds ? pct(odds[s]) : 'seen')))),
      say(odds ? last : 'Which suit is the goal?'), odds ? btn(n === DEALS ? 'See your score' : 'Next deal', n === DEALS ? end : next, { main: true, k: 'next' }) : null);
    const end = () => { paint(stage, big(`${best} of ${DEALS}`)); done({ score: clamp((100 * sum) / DEALS), value: best, good: best >= 4, headline: `You made the best pick ${best} of ${DEALS} times`, notes: [`The goal suit was actually there ${count(hits, 'time')}. Good picks still miss, so judge the choice and not the result.`, `Remember the pairs: spades with clubs, hearts with diamonds.`] }); };
    next();
  },
};

export const strategy = [race, coins, balls, eggs, penney, doors, akq, goalSuit];
