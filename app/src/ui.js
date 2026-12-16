// Small DOM helpers and the pieces every game shares.
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v; // only ever our own static markup
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((x) => x != null && x !== false));
  return el;
}

// Redraw the stage without losing keyboard focus: buttons are matched by data-k.
export function paint(stage, ...nodes) {
  const key = stage.contains(document.activeElement) ? document.activeElement.dataset.k : null;
  stage.replaceChildren(...nodes.flat().filter(Boolean));
  if (key) stage.querySelector(`[data-k="${key}"]:not(:disabled)`)?.focus({ preventScroll: true });
}

export const btn = (label, onclick, { main, disabled, k = label } = {}) =>
  h('button', { type: 'button', class: main ? 'btn main' : 'btn', onclick, disabled, 'data-k': k }, label);
export const row = (...kids) => h('div', { class: 'row' }, ...kids);
export const p = (text, cls) => h('p', { class: cls }, text);
export const say = (text) => h('p', { 'aria-live': 'polite' }, text);
export const big = (text) => h('p', { class: 'big' }, text);
export const facts = (pairs) => h('div', { class: 'facts' }, pairs.map(([k, v]) => h('div', {}, h('span', {}, k), h('b', {}, String(v)))));

const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
export function dieFace(n, cls = '') {
  if (!n) return h('div', { class: `die blank ${cls}`, role: 'img', 'aria-label': 'Not rolled yet' }, '?');
  return h('div', { class: `die ${cls}`, role: 'img', 'aria-label': `Die showing ${n}` },
    PIPS[n].map((c) => h('i', { style: `grid-area:${Math.ceil(c / 3)}/${((c - 1) % 3) + 1}` })));
}

export const num = (x, d = 2) => String(+x.toFixed(d)).replace('-', '−');
export const money = (x) => (x < 0 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const signed = (x, d = 2) => (x > 0 ? '+' : '') + num(x, d);
export const pct = (x, d = 0) => `${num(x * 100, d)}%`;
export const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
