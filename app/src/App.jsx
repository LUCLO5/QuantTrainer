import { useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { Dialog } from 'radix-ui';
import { Building2, ChartNoAxesColumn, Check, ChevronLeft, Copy, ExternalLink, Info, Menu, Play, Settings2, X } from 'lucide-react';
import { groups, openers } from '@lib/games.js';
import { gradeOpener, OPENER_POINTS } from '@lib/questions.js';
import { firms, credits, DISCLAIMER } from '@lib/firms.js';
import { games, byId } from './games/index.js';
import { addAnswer, addRound, clearAll, gameScore, level, recordOf, streak, trackOf, useProgress } from './store.js';
import { setPref, still, usePrefs } from './prefs.js';
import { buzz } from './haptics.js';
import { Bar, Button, Count, Fold, HoldButton, List, Modal, ModalClose, Ring, Score, Section, Segmented, Tile, Tiles, Toggle, cn } from './components/ui.jsx';
import { Glass } from './components/glass.jsx';
import { Hero } from './components/Hero.jsx';
import { FirmMark, GameIcon } from './components/icons.jsx';
import { BounceSidebar } from './components/rare-ui/bounce-sidebar.tsx';
import { GameSearch } from './components/rare-ui/game-search.jsx';

const SITE = 'https://lucianlonsdale.xyz', REPO = 'https://github.com/LUCLO5/QuantTrainer';
const TABS = [['practice', 'Practice', Play], ['firms', 'Firms', Building2], ['progress', 'Progress', ChartNoAxesColumn], ['settings', 'Settings', Settings2]];
// Everything in the app, in sidebar order. Groups fold, and the one you're in is always open at first.
const MENU_GROUPS = [
  ...Object.entries(groups).map(([k, name]) => ({ name, items: games.filter((g) => g.group === k).map((g) => ({ label: g.title, href: `#${g.id}` })) })),
  { name: 'Firms', items: [{ label: 'All firms', href: '#firms' }, ...firms.map((f) => ({ label: f.name, href: `#firm-${f.id}` }))] },
];
const menuFor = (open, toggle) => [
  { label: 'Practice', href: '#practice' }, { label: 'Progress', href: '#progress' }, { label: 'Settings', href: '#settings' },
  ...MENU_GROUPS.flatMap(({ name, items }) => [{ label: name, heading: true, open: open.has(name), onToggle: () => toggle(name) }, ...(open.has(name) ? items : [])]),
];
// Other names people know these by.
const ALSO = {
  'three-rolls': 'dice die reroll expected value optimal stopping', 'roll-or-bank': 'dice die pig bust expected value', 'red-and-black': 'cards deck optimal stopping', 'best-offer': 'secretary problem marriage 37%',
  'race-to-100': 'nim game theory', 'coins-in-a-line': 'game theory dynamic programming', 'twelve-balls': 'weighing scale balance puzzle brainteaser', 'two-eggs': 'egg drop building floors puzzle brainteaser',
  'heads-tails-race': 'penney coin flip sequence', 'three-doors': 'monty hall probability', 'ace-king-queen': 'akq poker bluff game theory cards', 'goal-suit': 'figgie cards bayes deduction', 'make-a-market': 'market making bid ask spread dice trading',
  'card-market': 'market making bid ask spread cards trading', 'sixty-percent-coin': 'kelly criterion bet sizing betting', 'estimate-range': 'fermi estimation confidence interval guesstimate', 'interview-questions': 'probability brainteaser options bayes expected value quiz',
  'number-sequences': 'patterns numberlogic series', 'mental-math': 'arithmetic 80 in 8 speed',
};
const INDEX = [
  ...games.map((g) => ({ id: g.id, title: g.title, note: groups[g.group], href: `#${g.id}`, icon: <GameIcon g={g} small />, text: `${g.title} ${g.short} ${groups[g.group]} ${g.group} ${ALSO[g.id]}`.toLowerCase() })),
  ...firms.map((f) => ({ id: f.id, title: f.name, note: 'Firm', href: `#firm-${f.id}`, icon: <FirmMark f={f} small />, text: `${f.name} firm mock interview`.toLowerCase() })),
];
// Every word has to match. Titles that start with the search come first, then other title matches.
function search(text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean), t = text.trim().toLowerCase();
  const rank = (x) => { const n = x.title.toLowerCase(); return n.startsWith(t) ? 0 : n.includes(t) ? 1 : 2; };
  return INDEX.filter((x) => words.every((w) => x.text.includes(w))).sort((a, b) => (t ? rank(a) - rank(b) : 0));
}
const go = (hash) => { location.hash = hash; };

const Title = ({ children }) => <h1 tabIndex={-1} className="page-title">{children}</h1>;
const Lede = ({ children }) => <p className="mt-3 max-w-[58ch] text-[19px] leading-snug text-muted-foreground">{children}</p>;
const Back = ({ to, children }) => <Button as="a" href={`#${to}`} variant="link" size="link" className="-ml-2 w-fit"><ChevronLeft aria-hidden className="size-5" />{children}</Button>;
const GameTile = ({ g, s }) => <Tile href={`#${g.id}`} icon={<GameIcon g={g} />} title={g.title} sub={g.short} end={<Score value={gameScore(s, g.id)} />} />;
const Out = ({ name, url, className }) => <a href={url} target="_blank" rel="noreferrer" className={cn('inline-flex min-h-9 items-center gap-1.5 text-link underline-offset-4 hover:underline', className)}>{name}<ExternalLink aria-hidden className="size-3.5 shrink-0" /></a>;

const HowScoring = ({ trigger }) => (
  <Modal title="How scoring works" trigger={trigger}>
    <p>Each round is graded from 0 to 100 on your decisions, not your luck. Lose to bad luck after the right choice and you still score 100.</p>
    <p>A game’s score is the average of your last five rounds. Your overall and firm scores average the games you’ve played, and you need to try half of them before you get a level.</p>
    <p>The opening question is marked right, close or off. It counts only in mock interviews, where it’s a quarter of each round.</p>
    <p>40 is improving, 65 is strong and 85 is interview ready. Those cutoffs are ours, not any firm’s.</p>
  </Modal>
);

const INSTALL = '/plugin marketplace add LUCLO5/QuantTrainer\n/plugin install quanttrainer@quanttrainer';
function Plugin() {
  const [copied, setCopied] = useState(null);
  const copy = async () => { try { await navigator.clipboard.writeText(INSTALL); setCopied('Copied'); } catch { setCopied('Select the text to copy it'); } setTimeout(() => setCopied(null), 2500); };
  return (
    <Section title="Play inside Claude">
      <div className="panel grid grid-cols-1 gap-6 p-6 lg:grid-cols-2 lg:items-center lg:p-8">
        <div><p className="text-[19px] font-semibold tracking-tight">Claude can run the interview for you.</p><p className="mt-2 text-muted-foreground">Add the free plugin in Claude Code, then ask for a game or a mock interview for a firm.</p></div>
        <div className="min-w-0">
          <pre className="select-all whitespace-pre-wrap break-words rounded-2xl bg-raised p-4 font-mono text-[14px] leading-relaxed">{INSTALL}</pre>
          <Button variant="secondary" className="mt-3" onClick={copy}>{copied === 'Copied' ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}<span aria-live="polite">{copied ?? 'Copy commands'}</span></Button>
        </div>
      </div>
    </Section>
  );
}

function Practice({ s }) {
  const t = trackOf(s);
  const next = [...games].sort((a, b) => (gameScore(s, a.id) ?? 50) - (gameScore(s, b.id) ?? 50))[0];
  return (
    <>
      <Hero t={t} days={streak(s)} next={next} />
      {Object.entries(groups).map(([key, name]) => { const list = games.filter((g) => g.group === key); return <Section key={key} title={name}><Tiles cols={list.length === 3 ? 'lg:grid-cols-3' : undefined}>{list.map((g) => <GameTile key={g.id} g={g} s={s} />)}</Tiles></Section>; })}
      <Plugin />
    </>
  );
}

const Firms = ({ s }) => (
  <>
    <Title>Firms</Title>
    <Lede>Games matched to what each firm has published or candidates have reported, with a mock interview for each.</Lede>
    <div className="mt-8"><Tiles>{firms.map((f) => <Tile key={f.id} href={`#firm-${f.id}`} icon={<FirmMark f={f} />} title={f.name} sub={`${f.games.length} games, ${f.mock.length}-round mock`} end={<Score value={trackOf(s, f.games).tried ? trackOf(s, f.games).score : null} />} />)}</Tiles></div>
    <p className="mt-8 max-w-[80ch] px-1 text-[15px] text-muted-foreground">{DISCLAIMER}</p>
  </>
);

function Firm({ f, s, startMock }) {
  const t = trackOf(s, f.games);
  return (
    <div className="firm-grid">
      <header><Back to="firms">Firms</Back><div className="mt-2 flex items-center gap-4"><FirmMark f={f} big /><Title>{f.name}</Title></div></header>
      <aside className="panel p-6">
        <div className="flex items-center gap-5"><Ring value={t.score} label={`${f.name} score`} size={96} /><div><p className="text-[19px] font-semibold tracking-tight">{t.level}</p><p className="text-[15px] text-muted-foreground">{t.tried} of {t.total} games tried</p></div></div>
        <Button size="lg" className="mt-6 w-full" onClick={() => startMock(f)}>Start mock interview</Button>
        <p className="mt-3 text-center text-[15px] text-muted-foreground">{f.mock.length} rounds back to back, one try each</p>
      </aside>
      <div>
        <Section title="What to expect" className="mt-4">
          <div className="max-w-[68ch] space-y-5 px-1">
            {f.official && <div><h3 className="font-semibold">From the firm</h3><p className="mt-1">{f.official}</p></div>}
            <div><h3 className="font-semibold">Reported by others</h3><p className="mt-1">{f.reported}</p></div>
            {f.note && <p className="text-muted-foreground">{f.note}</p>}
          </div>
        </Section>
        <Section title="Games"><Tiles cols="">{f.games.map((id) => <GameTile key={id} g={byId[id]} s={s} />)}</Tiles></Section>
        <Section title="Sources"><ul className="px-1">{f.sources.map(([n, u]) => <li key={u}><Out name={n} url={u} /></li>)}</ul></Section>
        <p className="mt-8 px-1 text-[15px] text-muted-foreground">{DISCLAIMER}</p>
      </div>
    </div>
  );
}

const yours = (g, r) => (!r.plays ? '–' : g.score.kind === 'win' ? `${Math.round((100 * r.total) / r.plays)}%` : g.score.fmt(g.score.kind === 'best' ? r.best : r.total / r.plays));

const GRADE = { right: ['Right', 'text-good'], close: ['Close', 'text-warn'], off: ['Not quite', 'text-bad'], skip: ['Skipped', 'text-muted-foreground'] };

// The interview question itself, answered before the game starts. It's graded after the round.
function Opener({ o, onDone }) {
  const [text, setText] = useState(''), [bad, setBad] = useState(false);
  const lock = (x) => { const grade = gradeOpener(o, x); if (grade) onDone({ grade, text: x }); else setBad(true); };
  return (
    <div className="stage opener">
      <p className="text-[15px] text-muted-foreground">Answer first, then play</p>
      <h2 id="opener-q" className="max-w-[26ch] text-[24px] font-semibold leading-tight tracking-[-.025em] sm:text-[28px]">{o.q}</h2>
      {o.options ? <div className="grid w-full max-w-[26rem] gap-2">{o.options.map((x) => <button key={x} type="button" className="btn" onClick={() => lock(x)}>{x}</button>)}</div> : (
        <form className="row" onSubmit={(e) => { e.preventDefault(); lock(text); }}>
          <input type="text" id="opener" aria-labelledby="opener-q" aria-describedby="opener-hint" autoComplete="off" spellCheck="false" enterKeyHint="go" value={text} onChange={(e) => { setText(e.target.value); setBad(false); }} />
          <button type="submit" className="btn main">Lock in answer</button>
        </form>
      )}
      <p id="opener-hint" aria-live="polite" className={bad ? 'no' : 'sr-only'}>{bad ? `Type a number, like ${o.pct ? '25% or 1/4' : '4.50 or 9/2'}.` : 'A fraction, percent or decimal all work.'}</p>
      <button type="button" className="min-h-11 cursor-pointer px-3 text-link underline-offset-4 hover:underline" onClick={() => onDone({ grade: 'skip' })}>Skip and play</button>
    </div>
  );
}

// The rules: full length until play starts, then two lines on phones with a way to reopen them.
function Rules({ text, open, setOpen }) {
  return (
    <div className="rules mt-3 max-w-[62ch] sm:mt-4">
      <p id="rules" data-open={open} className="leading-relaxed">{text}</p>
      <button type="button" aria-expanded={open} aria-controls="rules" onClick={() => setOpen(!open)} className="-ml-1 min-h-11 cursor-pointer px-1 font-medium text-link">{open ? 'Show less' : 'Read the full rules'}</button>
    </div>
  );
}

function Game({ g, s, mock, onMock }) {
  const o = openers[g.id], stage = useRef(null), result = useRef(null);
  const [asking, setAsking] = useState(() => !!o && (!!mock || !s.answers[g.id])), [reply, setReply] = useState(null);
  const [round, setRound] = useState(0), [out, setOut] = useState(null), [rules, setRules] = useState(() => asking || !recordOf(s, g.id).plays);
  useEffect(() => {
    if (asking) return undefined;
    setOut(null);
    let live = true; // a timed game can end just as you leave it
    const stop = g.play(stage.current, (x) => {
      if (!live) return;
      const rec = addRound(g.id, x), answer = round === 0 ? reply : null;
      if (answer && answer.grade !== 'skip') addAnswer(g.id, answer.grade === 'right');
      setTimeout(() => buzz(x.score >= 85 ? 'good' : 'done'), 650); // once the last move has landed
      setOut({ ...x, answer, notes: [...(x.notes ?? []), ...(g.after?.(rec) ?? [])] });
    });
    return () => { live = false; stop?.(); };
  }, [g, round, asking]); // eslint-disable-line
  const smooth = () => (still() ? 'auto' : 'smooth');
  useEffect(() => { if (out) result.current?.scrollIntoView({ block: 'nearest', behavior: smooth() }); }, [out]);
  const focusStage = () => requestAnimationFrame(() => { stage.current?.scrollIntoView({ block: 'nearest' }); stage.current?.querySelector('button:not(:disabled), input')?.focus({ preventScroll: true }); });
  const begin = (x) => { setReply(x); setAsking(false); setRules(false); scrollTo({ top: 0, behavior: smooth() }); focusStage(); };
  const again = () => { setRules(false); setRound((n) => n + 1); focusStage(); };
  const rec = recordOf(s, g.id), used = firms.filter((f) => f.games.includes(g.id)), last = mock && mock.i === mock.ids.length - 1;
  const sealed = asking || (reply && reply.grade !== 'skip' && !out && round === 0); // don't show the answer beside the question
  // In a mock, the opening answer is a quarter of the round.
  const mark = out && (mock && o ? Math.round(0.75 * out.score + 0.25 * OPENER_POINTS[out.answer.grade]) : out.score);
  return (
    <div className="game-grid" data-group={g.group}>
      <header className="side">
        {mock ? (
          <div className="flex items-center justify-between gap-4">
            <p className="font-semibold">{mock.name}, round {mock.i + 1} of {mock.ids.length}</p>
            <Modal title="End this interview?" trigger={<Button variant="link" size="link">End</Button>}
              actions={<><ModalClose asChild><Button variant="secondary">Keep going</Button></ModalClose><ModalClose asChild><Button onClick={() => onMock('quit')}>End interview</Button></ModalClose></>}>
              <p>Finished rounds stay in your scores, but you won’t get an interview result.</p>
            </Modal>
          </div>
        ) : <div className="back-row"><Back to="practice">Practice</Back></div>}
        <div className="title-row flex items-center gap-4"><GameIcon g={g} big /><h1 tabIndex={-1} className="text-[26px] font-bold leading-[1.1] tracking-[-.035em] sm:text-[30px]">{g.title}</h1></div>
        <Rules text={g.ask} open={rules} setOpen={setRules} />
      </header>
      <div className="play">
        {asking ? <Opener o={o} onDone={begin} /> : <div ref={stage} className="stage" />}
        <div ref={result} aria-live="polite" className="scroll-mb-4">
          {out && (
            <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }} className="panel mt-4 p-5 sm:p-7">
              <div className="flex items-center gap-5"><Ring value={mark} size={92} label="Round score" /><h2 className="text-[24px] font-semibold leading-tight tracking-[-.025em]">{out.headline}</h2></div>
              {out.answer && <div className="mt-5 max-w-[64ch] rounded-2xl bg-raised p-4"><p className="font-semibold"><span className={GRADE[out.answer.grade][1]}>{GRADE[out.answer.grade][0]}</span>{out.answer.text && `: you answered ${out.answer.text}`}</p><p className="mt-0.5">{o.say}</p></div>}
              <div className="mt-5 max-w-[64ch] space-y-2.5">{out.notes.map((t) => <p key={t}>{t}</p>)}</div>
              {mock ? <Button className="mt-6" onClick={() => onMock(mark)}>{last ? 'See your result' : `Next: ${byId[mock.ids[mock.i + 1]].title}`}</Button>
                : <div className="mt-6 flex flex-wrap gap-2.5"><Button onClick={again}>Play again</Button><HowScoring trigger={<Button variant="secondary">How scoring works</Button>} /></div>}
            </motion.section>
          )}
        </div>
      </div>
      {!mock && (
        <div className="side space-y-4">
          <dl className="panel grid grid-cols-3 py-4 text-center">
            {[['Rounds', <Count key="n" value={rec.plays} />], [g.score.label, yours(g, rec)], [g.score.perfectLabel ?? 'Perfect play', sealed ? 'Hidden' : g.score.perfect]].map(([k, v]) => <div key={k} className="border-l border-border px-2 first:border-0"><dt className="text-[14px] text-muted-foreground">{k}</dt><dd className="text-[18px] font-semibold tabular-nums tracking-tight">{v}</dd></div>)}
          </dl>
          {!asking && <Fold title="Show the answer">{g.answer.map((t) => <p key={t}>{t}</p>)}</Fold>}
          {used.length > 0 && <div className="px-1 pt-2"><h2 className="mb-2.5 text-[15px] text-muted-foreground">Used on these tracks</h2><div className="flex flex-wrap gap-2">{used.map((f) => <Button key={f.id} as="a" href={`#firm-${f.id}`} variant="secondary" className="px-4 text-[15px]">{f.name}</Button>)}</div></div>}
        </div>
      )}
    </div>
  );
}

function MockResult({ m, onMock }) {
  const avg = Math.round(m.scores.reduce((a, b) => a + b, 0) / m.scores.length), weak = m.ids[m.scores.indexOf(Math.min(...m.scores))];
  return (
    <>
      <Title>{m.name} mock</Title>
      <div className="panel mt-8 flex flex-wrap items-center gap-x-8 gap-y-5 p-6 sm:p-8"><Ring value={avg} label="Interview score" size={132} /><div className="min-w-0 flex-1"><p className="text-[28px] font-semibold tracking-[-.03em]">{level(avg)}</p><p className="text-muted-foreground">{avg === 100 ? 'Every decision was right.' : `Work on ${byId[weak].title} next.`}</p></div>
        <div className="flex w-full flex-wrap gap-2.5 lg:w-auto"><Button onClick={() => onMock('again')}>Run it again</Button><Button variant="secondary" onClick={() => { onMock('quit'); go(`firm-${m.id}`); }}>Back to {m.name}</Button></div></div>
      <Section title="Rounds"><Tiles>{m.ids.map((id, i) => <Tile key={id} href={`#${id}`} onClick={() => onMock('quit')} icon={<GameIcon g={byId[id]} />} title={byId[id].title} end={<Score value={m.scores[i]} />} />)}</Tiles></Section>
    </>
  );
}

// The last rounds, oldest first. Each bar is one round.
function History({ rounds }) {
  const xs = rounds.slice(0, 30).reverse();
  return (
    <div role="img" aria-label={`Your last ${xs.length} scores: ${xs.map((r) => r.score).join(', ')}`} className="flex h-40 items-end gap-1.5">
      {xs.map((r) => <span key={r.t} title={`${byId[r.id]?.title ?? 'Round'}: ${r.score}`} className="max-w-8 flex-1 rounded-t-[5px] bg-linear-to-t from-[#0a6cff] to-[#4cbcf5]" style={{ height: `${Math.max(3, r.score)}%` }} />)}
    </div>
  );
}

function ProgressPage({ s }) {
  const t = trackOf(s), rounds = Object.values(s.games).reduce((t, r) => t + r.plays, 0), recent = s.recent.filter((r) => byId[r.id]);
  return (
    <>
      <Title>Progress</Title>
      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="panel flex flex-wrap items-center gap-5 p-5 sm:gap-6 sm:p-8"><Ring value={t.score} label="Overall score" size={116} />
          <div className="min-w-0"><p className="text-[26px] font-semibold leading-tight tracking-[-.03em]">{t.level}</p><p className="mt-1 text-muted-foreground">{t.tried} of {t.total} games tried<br />{rounds} {rounds === 1 ? 'round' : 'rounds'}<br />{streak(s)}-day streak</p>
            <HowScoring trigger={<Button variant="link" size="link" className="text-[15px]"><Info aria-hidden className="size-4" />How scoring works</Button>} /></div></div>
        <div className="panel space-y-4 p-6 sm:p-8">{Object.entries(groups).map(([k, name]) => { const x = trackOf(s, games.filter((g) => g.group === k).map((g) => g.id)); return <div key={k}><div className="mb-1.5 flex justify-between text-[15px]"><span>{name} <span className="text-muted-foreground">({x.tried} of {x.total})</span></span><span className="font-semibold tabular-nums">{x.tried ? x.score : '–'}</span></div><Bar value={x.score} label={name} /></div>; })}
          <p className="border-t border-border pt-4 text-[15px]">Opening questions right: <b className="font-semibold">{Object.keys(openers).filter((id) => s.answers[id]).length} of {Object.keys(openers).length}</b></p></div>
      </div>
      {recent.length ? <>
        <Section title="Recent scores"><div className="panel p-6"><History rounds={recent} /></div></Section>
        <Section title="Recent rounds"><Tiles>{recent.slice(0, 8).map((r) => <Tile key={r.t} href={`#${r.id}`} icon={<GameIcon g={byId[r.id]} />} title={byId[r.id].title} sub={new Date(r.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} end={<Score value={r.score} />} />)}</Tiles></Section>
      </> : <div className="panel mt-4 p-8 text-center"><p className="text-muted-foreground">Finish a round and your scores show up here.</p><Button as="a" href="#three-rolls" className="mt-4">Play Three rolls</Button></div>}
    </>
  );
}

function SettingsPage({ s }) {
  const p = usePrefs(), [cleared, setCleared] = useState(false), rounds = Object.values(s.games).reduce((t, r) => t + r.plays, 0);
  return (
    <div className="mx-auto max-w-[40rem]">
      <Title>Settings</Title>
      <Section title="Appearance" className="mt-8">
        <Segmented label="Theme" value={p.theme} onChange={(v) => setPref('theme', v)} options={[['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]} />
        <div className="panel mt-4 divide-y divide-border px-5">
          <Toggle title="Liquid Glass" sub="Turn off for solid panels that are easier to read." checked={p.glass} onChange={(v) => setPref('glass', v)} />
          <Toggle title="Animations" sub="Dice rolls, card deals and moving numbers." checked={p.motion} onChange={(v) => setPref('motion', v)} />
          <Toggle title="Haptics" sub="Feel dice, cards and buttons on Android. On iPhone, game buttons tick when you tap them." checked={p.haptics} onChange={(v) => setPref('haptics', v)} />
        </div>
      </Section>
      <Section title="Scores">
        <div className="panel p-5"><p aria-live="polite">{cleared && !rounds ? 'Your scores are cleared.' : rounds ? `${rounds} ${rounds === 1 ? 'round' : 'rounds'} saved in this browser. Resetting can’t be undone.` : 'No scores saved yet.'}</p>
          {rounds > 0 && <div className="mt-4"><HoldButton holding="Keep holding" onDone={() => { clearAll(); setCleared(true); }}>Hold to reset all scores</HoldButton></div>}</div>
      </Section>
      <Section title="About">
        <List>{[['Made by Lucian Lonsdale', 'lucianlonsdale.xyz', SITE], ['Source code', 'GitHub', REPO]].map(([a, b, u]) => <li key={u} className="flex items-center justify-between gap-4 py-3"><span>{a}</span><Out name={b} url={u} /></li>)}
          <li className="flex items-center justify-between gap-4 py-3"><span>Tools, book and sources</span><a href="#credits" className="inline-flex min-h-9 items-center text-link underline-offset-4 hover:underline">Credits</a></li></List>
      </Section>
    </div>
  );
}

const Credits = () => (
  <div className="mx-auto max-w-[46rem]">
    <Back to="settings">Settings</Back>
    <Title>Credits</Title>
    <Lede>Made by <a href={SITE} target="_blank" rel="noreferrer" className="text-link underline-offset-4 hover:underline">Lucian Lonsdale</a> with Claude, using these tools and ideas.</Lede>
    {credits.map((c) => <Section key={c.title} title={c.title}><List>{c.items.map(([n, u, d]) => <li key={n} className="py-3.5"><p className="font-semibold">{u ? <Out name={n} url={u} /> : n}</p><p className="text-[15px] text-muted-foreground">{d}</p></li>)}</List></Section>)}
    <Section title="Firm sources"><List>{firms.map((f) => <li key={f.id} className="py-3.5"><p className="font-semibold">{f.name}</p><ul>{f.sources.map(([n, u]) => <li key={u} className="text-[15px]"><Out name={n} url={u} /></li>)}</ul></li>)}</List></Section>
    <p className="mt-8 px-1 text-[15px] text-muted-foreground">{DISCLAIMER} Not financial advice. The code is open source under the MIT license, except the Rare UI components, which keep their own.</p>
  </div>
);

const Nav = ({ tab }) => (
  <Glass as="nav" radius={32} rim={16} bend={34} blur={14} aria-label="Main" className="nav">
    {TABS.map(([id, name, Icon]) => (
      <a key={id} href={`#${id}`} aria-current={tab === id ? 'page' : undefined}>
        {tab === id && <motion.span layoutId="nav" transition={{ type: 'spring', bounce: 0.22, duration: 0.5 }} className="pill" />}
        <Icon aria-hidden className="relative size-[19px]" strokeWidth={2.1} /><span className="relative">{name}</span>
      </a>
    ))}
  </Glass>
);

function SideMenu({ hash, onPick }) {
  const href = `#${hash || 'practice'}`, home = MENU_GROUPS.find((x) => x.items.some((i) => i.href === href))?.name;
  const [open, setOpen] = useState(() => new Set(home ? [home] : []));
  useEffect(() => { if (home) setOpen((o) => (o.has(home) ? o : new Set([...o, home]))); }, [home]);
  const items = menuFor(open, (name) => setOpen((o) => { const n = new Set(o); if (!n.delete(name)) n.add(name); return n; }));
  return <BounceSidebar items={items} value={items.findIndex((x) => x.href === href)} onChange={onPick} dotColor="var(--link)" aria-label="All pages" />;
}

const Sidebar = ({ hash }) => (
  <Glass as="nav" radius={28} rim={14} bend={26} blur={18} aria-label="Sidebar" className="sidebar">
    <a href="#practice" className="mb-4 block px-1 text-[19px] font-bold tracking-[-.03em]">QuantTrainer</a>
    <div className="sidebar-scroll"><SideMenu hash={hash} /></div>
  </Glass>
);

// The same sidebar, in a drawer on tablets. Phones have the tab bar and search instead.
function Drawer({ hash }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="glass round-btn" aria-label="Open menu"><Menu aria-hidden className="size-5" /></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fade fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content aria-describedby={undefined} className="sheet drawer">
          <div className="mb-4 flex items-center justify-between"><Dialog.Title className="px-1 text-[21px] font-bold tracking-[-.03em]">QuantTrainer</Dialog.Title><Dialog.Close className="round-btn bg-track" aria-label="Close menu"><X aria-hidden className="size-5" /></Dialog.Close></div>
          <div className="sidebar-scroll"><SideMenu hash={hash} onPick={() => setTimeout(() => setOpen(false), 260)} /></div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const Footer = () => (
  <footer className="mt-16 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-border px-1 pt-6 text-[15px] text-muted-foreground">
    <span className="mr-auto">Made by <Out name="Lucian Lonsdale" url={SITE} className="font-medium" /></span>
    <span>Components by <Out name="Rare UI" url="https://rareui.com" /></span><Out name="GitHub" url={REPO} /><a href="#credits" className="inline-flex min-h-9 items-center text-link underline-offset-4 hover:underline">Credits</a>
  </footer>
);

export default function App() {
  const s = useProgress(), prefs = usePrefs(), [hash, setHash] = useState(() => location.hash.slice(1)), [mock, setMock] = useState(null);
  const main = useRef(null), first = useRef(true);
  useEffect(() => { const f = () => setHash(location.hash.slice(1)); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);

  const firm = firms.find((f) => `firm-${f.id}` === hash), tab = TABS.some(([id]) => id === hash) ? hash : firm || mock ? 'firms' : hash === 'credits' ? 'settings' : 'practice';
  const startMock = (f) => setMock({ id: f.id, name: f.name, ids: f.mock, i: 0, scores: [] });
  const onMock = (x) => { if (x === 'quit') setMock(null); else if (x === 'again') setMock((m) => ({ ...m, i: 0, scores: [] })); else setMock((m) => ({ ...m, i: m.i + 1, scores: [...m.scores, x] })); };
  useEffect(() => { setMock(null); }, [hash]);

  const playing = mock && mock.i < mock.ids.length ? byId[mock.ids[mock.i]] : null, game = playing ?? (mock ? null : byId[hash]);
  const view = mock ? `mock-${mock.i}` : hash;
  useEffect(() => {
    scrollTo(0, 0);
    document.title = game ? `${game.title} | QuantTrainer` : firm ? `${firm.name} | QuantTrainer` : 'QuantTrainer: quant interview games';
    if (first.current) first.current = false; else main.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [view]); // eslint-disable-line
  const pages = { firms: <Firms s={s} />, progress: <ProgressPage s={s} />, settings: <SettingsPage s={s} />, credits: <Credits /> };
  return (
    <MotionConfig reducedMotion={prefs.motion ? 'user' : 'always'}>
      <div className={game ? 'playing' : undefined}>
        <Sidebar hash={mock ? `firm-${mock.id}` : hash} />
        <Nav tab={tab} />
        <main ref={main} className="page" style={game ? { paddingBottom: '3rem' } : undefined}>
          <div className="page-in">
          {!mock && <div className="topbar" data-game={!!game}><Drawer hash={hash} /><GameSearch search={search} className="min-w-0 flex-1" /></div>}
          {game ? <Game key={view} g={game} s={s} mock={playing ? mock : null} onMock={onMock} /> : mock ? <MockResult m={mock} onMock={onMock} /> : firm ? <Firm f={firm} s={s} startMock={startMock} /> : pages[hash] ?? <Practice s={s} />}
          {!game && <Footer />}
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
