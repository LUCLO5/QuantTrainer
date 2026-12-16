// Progress is kept in this browser only. Storage can be blocked, so fall back to this visit.
import { useSyncExternalStore } from 'react';
import { track } from '@lib/math.js';
import { games } from './games/index.js';

const KEY = 'quanttrainer';
const empty = { games: {}, answers: {}, days: [], recent: [] };
const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.games) return { ...empty, ...saved };
    const old = JSON.parse(localStorage.getItem('edge')); // scores from before the rename
    if (old) return { ...empty, games: Object.fromEntries(Object.entries(old).map(([k, v]) => [k, { scores: [], ...v }])) };
  } catch { /* blocked or unreadable */ }
  return empty;
};
let state = load();
const listeners = new Set();
const save = (next) => { state = next; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* this visit only */ } listeners.forEach((f) => f()); };
export const useProgress = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => state);

const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const recordOf = (s, id) => s.games[id] ?? { plays: 0, total: 0, best: null, scores: [] };
export function addRound(id, { value, score, extra }) {
  const old = recordOf(state, id), rec = { ...old, plays: old.plays + 1, total: old.total + value, best: old.best == null ? value : Math.max(old.best, value), scores: [...old.scores, score].slice(-20), extra: { ...old.extra } };
  for (const [k, v] of Object.entries(extra ?? {})) rec.extra[k] = (rec.extra[k] ?? 0) + v;
  save({ ...state, games: { ...state.games, [id]: rec }, days: [...new Set([...state.days, day()])].slice(-400), recent: [{ id, score, t: Date.now() }, ...state.recent].slice(0, 30) });
  return rec;
}
// Opening questions: once right, a game stops asking outside mock interviews.
export const addAnswer = (id, right) => save({ ...state, answers: { ...state.answers, [id]: right || !!state.answers[id] } });
export const clearAll = () => { try { localStorage.removeItem('edge'); } catch { /* nothing there */ } save(empty); };

// A game's score is the average of your last five rounds.
export const gameScore = (s, id) => { const x = recordOf(s, id).scores.slice(-5); return x.length ? Math.round(x.reduce((a, b) => a + b, 0) / x.length) : null; };
export const trackOf = (s, ids = games.map((g) => g.id)) => track(ids.map((id) => gameScore(s, id)));
export const level = (x) => track([x]).level;
export function streak(s) {
  const has = new Set(s.days), d = new Date(); let n = 0;
  if (!has.has(day(d))) d.setDate(d.getDate() - 1); // today still counts as open
  while (has.has(day(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
