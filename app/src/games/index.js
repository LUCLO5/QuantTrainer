import { games as text } from '@lib/games.js';
import { stopping } from './stopping.js';
import { strategy } from './strategy.js';
import { trading } from './trading.js';
import { drills } from './drills.js';

export const games = [...stopping, ...strategy, ...trading, ...drills].map((g) => ({ ...text[g.id], ...g }));
export const byId = Object.fromEntries(games.map((g) => [g.id, g]));
