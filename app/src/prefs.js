// Settings, kept in this browser. The page reads them from attributes on <html>.
import { useMemo, useSyncExternalStore } from 'react';

const KEY = 'quanttrainer-settings', base = { theme: 'system', motion: true, glass: true, haptics: true };
const read = () => { try { return { ...base, theme: localStorage.getItem('quanttrainer-theme') ?? 'system', ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return base; } };
let prefs = read();
const listeners = new Set();
const apply = () => {
  const d = document.documentElement.dataset;
  if (prefs.theme !== 'system') d.theme = prefs.theme; else if (d.pref) delete d.theme; // leave a theme set by the host page alone
  if (prefs.theme !== 'system') d.pref = '1'; else delete d.pref;
  d.motion = prefs.motion ? 'on' : 'off'; d.glass = prefs.glass ? 'on' : 'off';
};
apply();
export const setPref = (k, v) => { prefs = { ...prefs, [k]: v }; try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* this visit only */ } apply(); listeners.forEach((f) => f()); };
export const getPrefs = () => prefs;
export const usePrefs = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => prefs);
export const useStill = () => { const p = usePrefs(), q = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)'), []); return !p.motion || q.matches; };
export const still = () => !prefs.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
