// Interview questions with fresh numbers every time, worded from scratch.
// Each returns { q, a, why } and optionally tol (absolute) for estimates.
import { rand, shuffle } from './math.js';

const pick = (...xs) => xs[rand(xs.length)];
const r = (x, d = 2) => String(+x.toFixed(d));
const times = { 0.25: 'three months', 1: 'one year', 4: 'four years' };

export const questions = {
  headsInARow(n = pick(2, 3, 4)) {
    return { q: `You flip a fair coin until you see ${n} heads in a row. How many flips do you expect to need?`, a: 2 ** (n + 1) - 2,
      why: `Let E(k) be the expected flips for k in a row. Once you have k−1, one more flip finishes half the time and otherwise you start over, so E(k) = 2E(k−1) + 2. That gives 2, 6, 14, 30.` };
  },
  headThenTail() {
    return { q: `You flip a fair coin until you see heads followed immediately by tails. How many flips do you expect to need?`, a: 4,
      why: `Two flips on average to get the first heads, then two more on average to get a tails. More heads in between don't set you back, which is why this is faster than waiting for two heads (6).` };
  },
  everyFace(n = pick(4, 6, 8)) {
    let a = 0; for (let k = 1; k <= n; k++) a += n / k;
    return { q: `You roll a fair ${n}-sided die until every face has shown up at least once. How many rolls do you expect?`, a,
      why: `With k faces still missing, a new one takes ${n}/k rolls on average. Add them up: ${n} × (1 + 1/2 + … + 1/${n}) = ${r(a)}.` };
  },
  lastSeat(n = pick(50, 100, 200)) {
    return { q: `${n} passengers board a ${n}-seat plane in order. The first lost his ticket and sits at random. Everyone after takes their own seat, or a random free one if it's taken. What is the chance the last passenger gets their own seat?`, a: 0.5,
      why: `The shuffle ends the moment someone sits in seat 1 or in the last passenger's seat. Those two seats are equally likely to go first at every step, so it's 1/2 for any plane size.` };
  },
  ants(n = pick(3, 4, 5)) {
    return { q: `One ant sits on each corner of a ${n}-sided polygon. Each picks a direction at random and walks along the edge. What is the chance that no two collide?`, a: 2 / 2 ** n,
      why: `They only avoid each other if all go clockwise or all go counterclockwise: 2 of the ${2 ** n} combinations.` };
  },
  brokenStick() {
    return { q: `You break a stick at two points chosen uniformly at random. What is the chance the three pieces form a triangle?`, a: 0.25,
      why: `No piece can be longer than half the stick. Draw the two break points on a unit square and the region that works has area 1/4.` };
  },
  meeting(w = pick(10, 15, 20, 30)) {
    const a = 1 - (1 - w / 60) ** 2;
    return { q: `Two people each arrive at a random time between 5 and 6. Each waits ${w} minutes, then leaves. What is the chance they meet?`, a,
      why: `Plot the arrival times on a square. They miss each other in two corner triangles with combined area (1 − ${w}/60)², so the answer is 1 − ${r((1 - w / 60) ** 2, 3)} = ${r(a, 3)}.` };
  },
  ruin(have = pick(2, 3, 4, 6), goal = have + pick(3, 4, 6, 8)) {
    return { q: `You have $${have} and bet $1 at a time on a fair coin until you reach $${goal} or go broke. What is the chance you reach $${goal}?`, a: have / goal,
      why: `The game is fair, so your expected final money equals what you started with: ${goal} × p = ${have}, so p = ${have}/${goal}.` };
  },
  trailingZeros(n = pick(50, 75, 100, 125, 200)) {
    let a = 0; for (let p = 5; p <= n; p *= 5) a += Math.floor(n / p);
    return { q: `How many zeros are at the end of ${n}! (${n} factorial)?`, a,
      why: `Every trailing zero needs a 5 (there are always enough 2s). Count multiples of 5, then 25, then 125: ${a}.` };
  },
  clock(h = 1 + rand(11), m = pick(10, 15, 20, 30, 40, 45)) {
    const d = Math.abs(30 * h + m / 2 - 6 * m), a = Math.min(d, 360 - d);
    return { q: `What is the smaller angle, in degrees, between the clock hands at ${h}:${m}?`, a,
      why: `The minute hand is at ${6 * m}°. The hour hand has moved on to ${30 * h + m / 2}°, half a degree per minute. The gap is ${a}°.` };
  },
  maxOfTwo(n = pick(6, 8, 10)) {
    let a = 0; for (let k = 1; k <= n; k++) a += k * (2 * k - 1) / n ** 2;
    return { q: `You roll two fair ${n}-sided dice and get paid the higher one. What is a fair price for the game?`, a,
      why: `The higher die is k in 2k−1 of the ${n ** 2} outcomes. Sum k(2k−1)/${n ** 2} to get ${r(a)}.` };
  },
  firstAce(c = pick(0, 1)) {
    const [name, k] = [['ace', 4], ['heart', 13]][c];
    return { q: `You turn over cards from a shuffled 52-card deck one at a time. On average, how many do you turn over to reach the first ${name}, counting that card?`, a: 53 / (k + 1),
      why: `The ${k} ${name}s split the other ${52 - k} cards into ${k + 1} groups of equal average size, ${52 - k}/${k + 1}. Add one for the ${name} itself: 53/${k + 1} = ${r(53 / (k + 1))}.` };
  },
  trickCoin(n = pick(10, 50, 100), k = pick(4, 5, 6)) {
    const a = 2 ** k / (2 ** k + n - 1);
    return { q: `A jar holds ${n} coins. One has heads on both sides and the rest are fair. You draw one at random and flip ${k} heads in a row. What is the chance you hold the two-headed coin?`, a,
      why: `Bayes: the two-headed coin always gives ${k} heads, a fair one does 1 time in ${2 ** k}. So the chance is 1 ÷ (1 + ${n - 1}/${2 ** k}) = ${2 ** k}/${2 ** k + n - 1} = ${r(a, 3)}.` };
  },
  hats(n = pick(10, 50, 100)) {
    return { q: `${n} people throw their hats in a pile and each takes one at random. How many people do you expect to get their own hat back?`, a: 1,
      why: `Each person has a 1/${n} chance and there are ${n} people. Expectations add even though the events aren't independent, so it's 1 for any group size.` };
  },
  noodles(n = pick(3, 4, 5)) {
    let a = 0; for (let k = 1; k <= n; k++) a += 1 / (2 * k - 1);
    return { q: `A bowl holds ${n} noodles. You keep tying two random loose ends together until none are left. How many loops do you expect?`, a,
      why: `With k noodles left, your first end has 2k−1 possible partners and one of them closes a loop. Add 1/(2k−1) for k = 1 to ${n}: ${r(a, 3)}.` };
  },
  semicircle(n = pick(3, 4, 5)) {
    return { q: `You place ${n} points at random on a circle. What is the chance they all fit inside some half of it?`, a: n / 2 ** (n - 1),
      why: `Pick one point to be the furthest counterclockwise. The other ${n - 1} must all be in the half circle after it: (1/2)^${n - 1}. Only one point can play that role, so multiply by ${n}.` };
  },
  snail(up = pick(3, 4, 5), depth = pick(20, 30, 40)) {
    const a = Math.ceil((depth - up) / (up - 2)) + 1;
    return { q: `A snail is at the bottom of a ${depth}-foot well. Each day it climbs ${up} feet and each night it slides back 2. On which day does it get out?`, a,
      why: `It gains ${up - 2} a day, but the final day has no slide. It needs to start a day at ${depth - up} feet or higher, which takes ${a - 1} full days. It's out on day ${a}.` };
  },
  atmOption(S = pick(50, 100, 200), v = pick(10, 20, 30, 40), t = pick(0.25, 1, 4)) {
    const a = 0.4 * S * v / 100 * Math.sqrt(t);
    return { q: `Estimate an at-the-money call: stock at $${S}, volatility ${v}%, expiry in ${times[t]}, zero interest rate. Do it in your head.`, a, tol: a * 0.035,
      why: `The shortcut is 0.4 × S × σ × √T = 0.4 × ${S} × ${v / 100} × ${Math.sqrt(t)} = ${r(a)}. It's very close to Black-Scholes at the money.` };
  },
  parity(S = pick(95, 100, 105, 110), K = pick(95, 100, 105), C = pick(16, 17, 18)) {
    return { q: `Stock at $${S}, no dividends, zero interest rate. The $${K} call trades at $${C}. What should the $${K} put cost?`, a: C - S + K,
      why: `Put-call parity with zero rates: C − P = S − K. So P = ${C} − ${S} + ${K} = ${C - S + K}. Any other price is free money.` };
  },
  twoAssets(v = pick(10, 20, 30), p = pick(0, 0.5, -0.5)) {
    const a = v * Math.sqrt((1 + p) / 2);
    return { q: `Two stocks each have ${v}% volatility and a correlation of ${p}. What is the volatility, in percent, of a 50/50 portfolio?`, a, tol: 0.15,
      why: `Variance is ¼σ² + ¼σ² + ½ρσ² = σ²(1 + ρ)/2. Take the square root: ${v} × √${(1 + p) / 2} = ${r(a, 1)}%.` };
  },
  minCorrelation([x, y] = pick([0.8, 0.6], [0.8, 0.8], [0.6, 0.6])) {
    return { q: `A and B have correlation ${x}. B and C have correlation ${y}. What is the lowest possible correlation between A and C?`, a: x * y - Math.sqrt((1 - x * x) * (1 - y * y)),
      why: `Treat correlations as cosines of angles. The extreme is the two angles added together: xy − √((1−x²)(1−y²)) = ${r(x * y)} − ${r(Math.sqrt((1 - x * x) * (1 - y * y)))}.` };
  },
  dailyMove(v = pick(16, 32, 48, 64)) {
    const a = v / Math.sqrt(252);
    return { q: `A stock has ${v}% annualized volatility. Roughly what percent is a one standard deviation daily move?`, a, tol: a * 0.03,
      why: `Volatility scales with the square root of time. There are about 252 trading days and √252 ≈ 16, so divide by 16: about ${v / 16}%.` };
  },
};

export const drawQuestions = (n) => shuffle(Object.values(questions)).slice(0, n).map((f) => f());

// Accepts 0.25, 1/4, 25%, $3.50 and 1,000. Returns every reasonable reading.
export function readAnswer(text) {
  const s = text.replace(/[$,\s°]/g, '').replace(/−/g, '-');
  const m = s.match(/^(-?\d*\.?\d+)(?:\/(\d*\.?\d+))?(%?)$/);
  if (!m || Number(m[2]) === 0) return [];
  const x = Number(m[1]) / (m[2] ? Number(m[2]) : 1);
  return m[3] ? [x / 100, x] : [x];
}
export const isRight = (text, { a, tol }) =>
  readAnswer(text).some((x) => Math.abs(x - a) <= (tol ?? Math.max(0.0051, Math.abs(a) * 0.004)) + 1e-9);

// Number sequences. Each returns { terms, a, why }.
const run = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const rules = [
  () => { const s = rand(20) - 5, d = pick(3, 4, 6, 7, 8, 9, -3, -4, -7); return { all: run(6, (i) => s + d * i), why: `Each term ${d > 0 ? 'adds' : 'subtracts'} ${Math.abs(d)}.` }; },
  () => { const s = 1 + rand(9), a = 1 + rand(5), b = pick(1, 2, 3); return { all: run(7, (i) => s + a * i + (b * i * (i - 1)) / 2), why: `The gaps start at ${a} and grow by ${b} each time.` }; },
  () => { const s = 1 + rand(4), m = pick(2, 3), c = pick(1, 2, -1, 3); const t = [s + 1]; while (t.length < 6) t.push(t.at(-1) * m + c); return { all: t, why: `Multiply by ${m}, then ${c > 0 ? 'add' : 'subtract'} ${Math.abs(c)}.` }; },
  () => { const t = [1 + rand(5), 2 + rand(6)]; while (t.length < 7) t.push(t.at(-1) + t.at(-2)); return { all: t, why: 'Each term is the sum of the two before it.' }; },
  () => { const t = [1 + rand(3), 2 + rand(4)]; while (t.length < 6) t.push(2 * t.at(-1) + t.at(-2)); return { all: t, why: 'Double the last term and add the one before it.' }; },
  () => { const k = pick(-2, -1, 1, 2, 3), o = 1 + rand(4); return { all: run(6, (i) => (i + o) ** 2 + k), why: `Squares, ${k > 0 ? 'plus' : 'minus'} ${Math.abs(k)}: the next is ${6 + o - 1}² ${k > 0 ? '+' : '−'} ${Math.abs(k)}.` }; },
  () => { const k = pick(-1, 1, 2), o = 1 + rand(2); return { all: run(6, (i) => (i + o) ** 3 + k), why: `Cubes, ${k > 0 ? 'plus' : 'minus'} ${Math.abs(k)}.` }; },
  () => { const a = 1 + rand(9), b = 20 + rand(20), d = pick(2, 3, 4), e = pick(3, 5, 6); return { all: run(8, (i) => (i % 2 ? b - e * ((i - 1) / 2) : a + d * (i / 2))), why: `Two sequences woven together: one adds ${d}, the other subtracts ${e}.` }; },
  () => { const t = [1 + rand(5)], m = pick(2, 3), c = pick(2, 3, 4); while (t.length < 7) t.push(t.length % 2 ? t.at(-1) * m : t.at(-1) + c); return { all: t, why: `Alternate: multiply by ${m}, then add ${c}.` }; },
  () => { const s = 2 + rand(5); let x = s; return { all: run(6, (i) => (i ? (x *= i) : x)), why: 'Multiply by 1, then 2, then 3, and so on.' }; },
];
export const drawSequences = (n) => shuffle(rules).slice(0, n).map((f) => { const { all, why } = f(); return { terms: all.slice(0, -1), a: all.at(-1), why }; });

// Things to estimate. Fixed, well-documented quantities only.
export const facts = [
  ['seconds in a 365-day year', 31536000, ''], ['squares of every size on a chessboard', 204, ''], ['keys on a standard piano', 88, ''],
  ['bones in an adult human body', 206, ''], ['member states of the United Nations', 193, ''], ['named elements in the periodic table', 118, ''],
  ['height of Mount Everest', 8849, 'meters'], ['height of Mount Kilimanjaro', 5895, 'meters'], ['height of the Eiffel Tower with its antennas', 330, 'meters'],
  ['average distance from the Earth to the Moon', 384400, 'km'], ['Earth’s circumference at the equator', 40075, 'km'], ['diameter of the Sun', 1392000, 'km'],
  ['total length of the Golden Gate Bridge', 2737, 'meters'], ['length of a marathon', 42195, 'meters'], ['speed of sound in air at 20°C', 343, 'meters per second'],
  ['minutes in a week', 10080, ''], ['distinct five-card poker hands from one deck', 2598960, ''], ['ways to order six books on a shelf', 720, ''],
  ['minimum volume of an Olympic swimming pool (50 × 25 × 2 meters)', 2500, 'cubic meters'], ['weight of a US nickel', 5, 'grams'],
  ['depth of Lake Baikal at its deepest', 1642, 'meters'], ['melting point of gold', 1064, '°C'], ['dots on a standard pair of dice', 42, ''],
  ['time for sunlight to reach the Earth', 499, 'seconds'],
].map(([q, a, unit]) => ({ q, a, unit }));
export const drawFacts = (n) => shuffle(facts).slice(0, n);

// Mental arithmetic: one question with four choices.
const fix = (x) => +x.toFixed(4);
export function arithmetic() {
  const dec = () => (1 + rand(99)) / pick(1, 10, 10);
  const kind = pick('+', '-', '×', '×', '÷');
  let x, y, a;
  if (kind === '+' || kind === '-') {
    x = fix(dec() + rand(90)); y = fix(dec() + rand(40));
    a = kind === '+' ? x + y : x - y;
  } else if (kind === '×') {
    x = fix((2 + rand(48)) / pick(1, 1, 10)); y = fix((3 + rand(17)) / pick(1, 1, 10)); a = x * y;
  } else {
    y = 2 + rand(18); a = (2 + rand(48)) / pick(1, 1, 10); x = fix(a * y);
  }
  a = fix(a);
  const step = Number.isInteger(a) ? 1 : 10 ** -String(a).split('.')[1].length;
  const wrong = new Set();
  const offsets = shuffle([1, -1, 2, -2, 10, -10, 9, -9, 20, -20]);
  for (const o of offsets) { if (wrong.size === 3) break; wrong.add(fix(a + o * step)); }
  return { q: `${x} ${kind === '-' ? '−' : kind} ${y}`, a, options: shuffle([a, ...wrong]) };
}

// Grades an answer to a game's opening question: 'right', 'close', 'off', or null if unreadable.
export function gradeOpener(o, text) {
  if (o.options) return o.a.some((x) => x.toLowerCase() === String(text).trim().toLowerCase()) ? 'right' : 'off';
  const xs = readAnswer(String(text)).flatMap((x) => (o.pct && x > 1 ? [x / 100] : [x]));
  if (!xs.length) return null;
  const miss = Math.min(...xs.flatMap((x) => o.a.map((a) => Math.abs(x - a)))) - 1e-9;
  return miss <= o.tol ? 'right' : miss <= o.near ? 'close' : 'off';
}
export const OPENER_POINTS = { right: 100, close: 50, off: 0, skip: 0 };
