#!/usr/bin/env node
// QuantTrainer in a terminal: deals, referees and scores the games so nobody has to make up a roll.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { games, openers } from '../lib/games.js';
import { track } from '../lib/math.js';
import { gradeOpener } from '../lib/questions.js';
import { firms, DISCLAIMER } from '../lib/firms.js';
import { engine, play, Oops } from '../lib/engine.js';

const DIR = process.env.QUANTTRAINER_HOME || join(homedir(), '.quanttrainer'), FILE = join(DIR, 'state.json');
const load = () => { try { return { scores: {}, ...JSON.parse(readFileSync(FILE, 'utf8')) }; } catch { return { scores: {} }; } };
const save = (s) => { mkdirSync(DIR, { recursive: true }); writeFileSync(FILE, JSON.stringify(s)); };
const fail = (t) => { console.error(t); process.exit(1); };
const HELP = `Commands:
  list [firm]      games, for everyone or for one firm
  start <game>     deal a game
  reply <answer>   answer the opening question, or: reply skip
  do <move>        make a move
  show             show the table again
  mock <firm>      start a mock interview
  next             next round of the mock
  answer <game>    the worked solution
  scores           your scores
  quit             drop the current game or mock
Firms: ${firms.map((f) => f.id).join(', ')}`;

const [cmd, ...args] = process.argv.slice(2), s = load();
const gameId = (x) => (games[x] ? x : fail(`No game called "${x ?? ''}". Games: ${Object.keys(games).join(', ')}`));
const firmOf = (x) => firms.find((f) => f.id === x) ?? fail(`No firm called "${x ?? ''}". Firms: ${firms.map((f) => f.id).join(', ')}`);
const avg = (xs) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
const of = (id) => (s.scores[id]?.length ? avg(s.scores[id].slice(-5)) : null);
const opening = (id) => { const o = openers[id]; return `First, the question: ${o.q}${o.options ? ` Choices: ${o.options.join('; ')}.` : ''} Use: reply <answer>, or reply skip`; };
const deal = (id) => { s.game = { id, state: engine[id].start(), reply: openers[id] ? null : { grade: 'none' } }; save(s); console.log(`${games[id].title}\n${games[id].ask}\n\n${openers[id] ? opening(id) : engine[id].show(s.game.state)}`); };

switch (cmd) {
  case 'list': {
    const f = args[0] && firmOf(args[0]);
    if (f) console.log(`${f.name}\n${f.official ? `From the firm: ${f.official}\n` : ''}Reported by others: ${f.reported}\n${f.note ? `${f.note}\n` : ''}Mock interview: ${f.mock.join(', ')}\n`);
    for (const id of f ? f.games : Object.keys(games)) console.log(`${id} | ${games[id].title} | ${games[id].short}${of(id) === null ? '' : ` | score ${of(id)}`}`);
    if (f) console.log(`\nSources:\n${f.sources.map(([n, u]) => `- ${n}: ${u}`).join('\n')}\n\n${DISCLAIMER}`);
    break;
  }
  case 'start': { const id = gameId(args[0]); delete s.mock; deal(id); break; }
  case 'mock': { const f = firmOf(args[0]); s.mock = { firm: f.id, i: 0, scores: [] }; console.log(`${f.name} mock interview, round 1 of ${f.mock.length}\n`); deal(f.mock[0]); break; }
  case 'next': {
    if (!s.mock) fail('No mock interview is running. Start one with: mock <firm>');
    if (s.game) fail('Finish this round first.');
    const f = firmOf(s.mock.firm);
    if (s.mock.i >= f.mock.length) fail('That mock is finished.');
    console.log(`${f.name} mock interview, round ${s.mock.i + 1} of ${f.mock.length}\n`); deal(f.mock[s.mock.i]); break;
  }
  case 'show': if (!s.game) fail('No game is running.'); console.log(s.game.reply ? engine[s.game.id].show(s.game.state) : opening(s.game.id)); break;
  case 'reply': {
    if (!s.game) fail('No game is running. Start one with: start <game>');
    if (s.game.reply) fail('The opening question is already answered. Make a move with: do <move>');
    const text = args.join(' ').trim(), grade = text.toLowerCase() === 'skip' ? 'skip' : gradeOpener(openers[s.game.id], text);
    if (!grade) fail('Give a number, or say skip. Nothing changed.');
    s.game.reply = { grade, text }; save(s);
    console.log(`${grade === 'skip' ? 'Skipped' : 'Locked in'}. It gets graded after the round.\n\n${engine[s.game.id].show(s.game.state)}`); break;
  }
  case 'do': {
    if (!s.game) fail('No game is running. Start one with: start <game>');
    if (!s.game.reply) fail(`${opening(s.game.id)}. Nothing changed.`);
    const { id, state, reply } = s.game;
    try { console.log(play(id, state, args.join(' '))); } catch (e) { if (e instanceof Oops) fail(`${e.message} Nothing changed.`); throw e; }
    if (state.done) {
      (s.scores[id] ??= []).push(state.done.score); s.scores[id] = s.scores[id].slice(-20); delete s.game;
      console.log(`\nRound over. Score: ${state.done.score} of 100. Average of your last five: ${of(id)}.`);
      if (openers[id]) console.log(`Opening question: ${{ right: `"${reply.text}" is right.`, close: `"${reply.text}" is close.`, off: `"${reply.text}" is off.`, skip: 'skipped.' }[reply.grade]} ${openers[id].say}`);
      if (s.mock) {
        const f = firmOf(s.mock.firm); s.mock.scores.push(state.done.score); s.mock.i++;
        if (s.mock.i < f.mock.length) console.log(`Mock: ${f.mock.length - s.mock.i} to go. Run: next`);
        else { console.log(`Mock interview over. ${f.mock.map((g, i) => `${games[g].title} ${s.mock.scores[i]}`).join(', ')}. Overall: ${avg(s.mock.scores)} of 100.`); delete s.mock; }
      }
    }
    save(s); break;
  }
  case 'answer': { const g = games[gameId(args[0])]; console.log(`${g.title}\n\n${g.answer.join('\n\n')}`); break; }
  case 'scores': {
    const ids = Object.keys(s.scores);
    if (!ids.length) { console.log('No finished rounds yet.'); break; }
    for (const id of ids) console.log(`${games[id].title}: ${of(id)} (${s.scores[id].length} recent rounds)`);
    for (const f of firms) { const t = track(f.games.map(of)); console.log(`${f.name} track: ${t.score} of 100, ${t.tried} of ${t.total} games tried (${t.level})`); }
    break;
  }
  case 'quit': delete s.game; delete s.mock; save(s); console.log('Stopped.'); break;
  default: console.log(HELP);
}
