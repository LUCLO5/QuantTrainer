// Haptics. Android plays timed patterns. Safari on iPhone has no vibration API and only ticks on a
// real tap, so there each game button carries a hidden system switch that ticks when pressed.
import { hapticTrigger } from 'ios-haptics';
import { getPrefs } from './prefs.js';

// Milliseconds on, off, on… timed to match the animations.
const PATTERN = {
  tap: [8], detent: [5], deal: [16],
  roll: [10, 100, 12, 118, 14, 136, 44, 190, 16], // three tumbles, the landing, then the settle
  chip: [14, 50, 22], flip: [9, 55, 9, 55, 26],
  weigh: [18, 170, 34], door: [16, 80, 28], safe: [18], crack: [36, 30, 70], bust: [10, 100, 12, 118, 14, 136, 90, 50, 120],
  good: [18, 70, 40], done: [26], slam: [95],
};
export function buzz(name) {
  if (!getPrefs().haptics || !navigator.vibrate || navigator.userActivation?.hasBeenActive === false) return;
  navigator.vibrate(PATTERN[name] ?? name);
}
const hand = (n) => Array.from({ length: n * 2 - 1 }, (_, i) => (i % 2 ? 70 : 16));

// What just landed on the table decides what it feels like.
export function feel(stage) {
  const dealt = stage.querySelectorAll('.card.dealt').length;
  if (stage.querySelector('.cube.new.bust')) buzz('bust');
  else if (stage.querySelector('.cube.new')) buzz('roll');
  else if (dealt) buzz(hand(dealt));
  else if (stage.querySelector('.die.sm.new')) buzz('chip');
  else if (stage.querySelector('.coin.new')) buzz('flip');
}
export function tickOnTap(root) {
  if (getPrefs().haptics) root.querySelectorAll('button[type=button]:not(:disabled)').forEach(hapticTrigger);
}
// Every button and link gets a light tap. A game's own pattern, fired right after, replaces it.
export const tapFeedback = () => document.addEventListener('click', (e) => { if (e.target.closest?.('button, a[href], [role=switch]')) buzz('tap'); }, true);
