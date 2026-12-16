import { clamp } from '@lib/math.js';
import { drawQuestions, drawSequences, isRight, readAnswer, arithmetic } from '@lib/questions.js';
import { h, paint, btn, row, say, p, big, facts, num } from '../ui.js';

const ROUND = 10;
const shown = (a) => num(a, Math.abs(a) < 1 ? 4 : 2);
const interview = {
  id: 'interview-questions',
  icon: '<path d="M6 7h32v23H20l-8 8v-8H6z" fill="#fffef8" stroke="#17324d" stroke-width="2"/><path d="M12 15h20M12 22h13" stroke="#17324d" stroke-width="2.5"/>',
  score: { kind: 'avg', label: 'Your average', fmt: (x) => `${num(x, 1)} of 10`, perfect: '10 of 10' },
  play(stage, done) {
    const qs = drawQuestions(ROUND); let i = 0, right = 0;
    const askIt = () => {
      const q = qs[i];
      const input = h('input', { type: 'text', id: 'ans', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'go', 'aria-describedby': 'hint' });
      const hint = h('p', { id: 'hint', class: 'no', 'aria-live': 'polite', hidden: true }, 'Type a number, like 1/4, 25% or 0.25.');
      const reveal = (text) => {
        const ok = text !== null && isRight(text, q); right += ok;
        const next = btn(i === ROUND - 1 ? 'See your score' : 'Next question', () => { i++; i < ROUND ? askIt() : end(); }, { main: true });
        paint(stage, h('p', { class: 'q' }, q.q), h('p', { class: ok ? 'ok' : 'no', role: 'status' }, ok ? `Right: ${shown(q.a)}` : text === null ? `The answer is ${shown(q.a)}` : `You said ${text.trim()}. The answer is ${shown(q.a)}`), p(q.why, 'why'), next);
        next.focus({ preventScroll: true });
      };
      paint(stage, p(`Question ${i + 1} of ${ROUND}`), h('p', { class: 'q' }, q.q),
        h('form', { class: 'row', onsubmit: (e) => { e.preventDefault(); if (!readAnswer(input.value).length) { hint.hidden = false; input.focus(); } else reveal(input.value); } },
          h('label', { for: 'ans' }, 'Answer'), input, h('button', { type: 'submit', class: 'btn main' }, 'Check')), hint, btn('I don’t know', () => reveal(null)));
      if (i) input.focus({ preventScroll: true });
    };
    const end = () => { paint(stage, big(`${right} of ${ROUND}`)); done({ score: right * 10, value: right, good: right >= 7 ? true : undefined, headline: `${right} of ${ROUND} right`, notes: [right === ROUND ? 'A clean sheet.' : 'Play again for a new set. The numbers change, so learn the method.'] }); };
    askIt();
  },
};

const sprint = {
  id: 'mental-math',
  icon: '<circle cx="22" cy="24" r="15" fill="#fffef8" stroke="#17324d" stroke-width="2"/><path d="M22 24V14M22 24l7 4M18 5h8" stroke="#17324d" stroke-width="2.5" fill="none"/>',
  score: { kind: 'best', label: 'Your best', fmt: (x) => `${num(x, 1)}/min`, perfect: '10/min', perfectLabel: 'Full marks' },
  play(stage, done) {
    let timer = null;
    const run = (minutes, limit) => {
      const start = performance.now(), end = start + minutes * 60000; let right = 0, wrong = 0, skipped = 0, q, note = '', over = false;
      const clock = h('b', {}, ''); const tick = () => { const s = Math.max(0, Math.ceil((end - performance.now()) / 1000)); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) finish(); };
      const finish = () => {
        if (over) return; over = true; clearInterval(timer);
        const used = Math.min(minutes, (performance.now() - start) / 60000), score = right - wrong, n = right + wrong;
        paint(stage, big(`${num(score)} points`));
        done({ score: clamp((10 * score) / minutes), value: score / minutes, headline: `${num(score)} points: ${right} right, ${wrong} wrong${skipped ? `, ${skipped} skipped` : ''}`, notes: [n ? `About ${num((used * 60) / n, 1)} seconds per answer.` : 'No answers this time.'] });
      };
      const next = () => { if (over) return; if (limit && right + wrong + skipped >= limit) return finish(); q = arithmetic(); draw(); };
      const draw = () => paint(stage, h('div', { class: 'facts' }, h('div', {}, h('span', {}, 'Time'), clock), h('div', {}, h('span', {}, 'Points'), h('b', {}, num(right - wrong))), limit ? h('div', {}, h('span', {}, 'Question'), h('b', {}, `${right + wrong + skipped + 1} of ${limit}`)) : null),
        big(q.q), h('div', { class: 'choices' }, q.options.map((o, i) => btn(num(o, 4), () => { if (performance.now() >= end) return finish(); if (o === q.a) { right++; note = ''; } else { wrong++; note = `${q.q} = ${num(q.a, 4)}`; } next(); }, { k: `o${i}` }))),
        h('p', { class: note ? 'no' : '', role: 'status' }, note || 'Pick the answer.'), btn('Skip', () => { skipped++; note = ''; next(); }));
      next(); tick(); timer = setInterval(tick, 200);
    };
    paint(stage, p('The clock starts as soon as you choose.'), row(btn('One minute', () => run(1)), btn('80 in 8 minutes', () => run(8, 80))));
    return () => clearInterval(timer);
  },
};

const sequences = {
  id: 'number-sequences',
  icon: '<g fill="#17324d" font-size="13" font-weight="700" text-anchor="middle"><circle cx="9" cy="22" r="7" fill="#fffef8" stroke="#17324d" stroke-width="2"/><circle cx="35" cy="22" r="7" fill="#d9a93c" stroke="#17324d" stroke-width="2"/><path d="M18 22h8M23 19l3 3-3 3" fill="none" stroke="currentColor" stroke-width="2"/><text x="35" y="27">?</text></g>',
  score: { kind: 'avg', label: 'Your average', fmt: (x) => `${num(x, 1)} of 8`, perfect: '8 of 8' },
  play(stage, done) {
    const qs = drawSequences(8), start = performance.now(); let i = 0, right = 0;
    const ask = () => {
      const q = qs[i], input = h('input', { type: 'text', id: 'seq', autocomplete: 'off', inputmode: 'text', enterkeyhint: 'go' }), hint = h('p', { class: 'no', hidden: true, 'aria-live': 'polite' }, 'Type a whole number.');
      const reveal = (x) => { const ok = x === q.a; right += ok; i++; const next = btn(i === qs.length ? 'See your score' : 'Next', () => (i < qs.length ? ask() : end()), { main: true });
        paint(stage, h('p', { class: 'seq' }, `${q.terms.map((t) => num(t)).join(', ')}, ${num(q.a)}`), h('p', { class: ok ? 'ok' : 'no', role: 'status' }, ok ? 'Right' : `It’s ${num(q.a)}${x === null ? '' : `, not ${num(x)}`}`), p(q.why), next); next.focus({ preventScroll: true }); };
      paint(stage, p(`Sequence ${i + 1} of ${qs.length}`), h('p', { class: 'seq' }, `${q.terms.map((t) => num(t)).join(', ')}, ?`),
        h('form', { class: 'row', onsubmit: (e) => { e.preventDefault(); const [x] = readAnswer(input.value); if (x === undefined) hint.hidden = false; else reveal(x); } }, h('label', { for: 'seq' }, 'Next'), input, h('button', { type: 'submit', class: 'btn main' }, 'Check')), hint, btn('Skip', () => reveal(null)));
      if (i) input.focus({ preventScroll: true });
    };
    const end = () => { const s = (performance.now() - start) / 1000 / qs.length; paint(stage, big(`${right} of 8`)); done({ score: clamp((100 * right) / 8), value: right, good: right >= 6 ? true : undefined, headline: `${right} of 8 right`, notes: [`About ${num(s, 0)} seconds each. Timed tests usually give you about a minute.`] }); };
    ask();
  },
};

export const drills = [interview, sequences, sprint];
