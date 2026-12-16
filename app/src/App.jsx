import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Building2, ChartNoAxesColumn, ChevronLeft, ExternalLink, Flame, Heart, Info, Play } from 'lucide-react';
import { groups } from '@lib/games.js';
import { firms, credits, DISCLAIMER } from '@lib/firms.js';
import { games, byId } from './games/index.js';
import { addRound, clearAll, gameScore, level, recordOf, streak, trackScore, useProgress } from './store.js';
import { Bar, Button, Fold, HoldButton, List, Modal, ModalClose, Ring, Row, Score, Section, Segmented, cn } from './components/ui.jsx';

const TABS = [['practice', 'Practice', Play], ['firms', 'Firms', Building2], ['progress', 'Progress', ChartNoAxesColumn], ['credits', 'Credits', Heart]];
const TILE = { Stopping: 'bg-[#dbe9ff]', Strategy: 'bg-[#e7e0ff]', Trading: 'bg-[#d8f3e2]', Drills: 'bg-[#ffe9cc]' };
const go = (hash) => { location.hash = hash; };

const Tile = ({ g, big }) => <span aria-hidden className={cn('grid shrink-0 place-content-center rounded-[11px] text-[#17324d]', TILE[g.group], big ? 'size-14' : 'size-11')} dangerouslySetInnerHTML={{ __html: `<svg width="${big ? 40 : 31}" height="${big ? 40 : 31}" viewBox="0 0 44 44">${g.icon}</svg>` }} />;
const Mark = ({ f, big }) => <span aria-hidden className={cn('grid shrink-0 place-content-center rounded-[11px] bg-foreground font-bold tracking-tight text-background', big ? 'size-14 text-lg' : 'size-11 text-[15px]')}>{f.mark}</span>;
const Title = ({ children }) => <h1 tabIndex={-1} className="text-[34px] font-bold leading-tight tracking-tight sm:text-[44px]">{children}</h1>;
const Back = ({ to, children }) => <Button as="a" href={`#${to}`} variant="link" size="link" className="-ml-2"><ChevronLeft aria-hidden className="size-5" />{children}</Button>;
const GameRow = ({ g, s }) => <Row href={`#${g.id}`} icon={<Tile g={g} />} title={g.title} sub={g.short} end={<Score value={gameScore(s, g.id)} />} />;

const HowScoring = ({ trigger }) => (
  <Modal title="How scoring works" trigger={trigger}>
    <p>Each round is graded from 0 to 100 on your decisions, not your luck. Roll a six after the right choice and you still score 100.</p>
    <p>A game’s score is the average of your last five rounds. Your overall and firm scores average every game in the track, so games you haven’t tried count as zero.</p>
    <p>40 is improving, 65 is strong and 85 is interview ready. Those cutoffs are ours, not any firm’s.</p>
  </Modal>
);

function Practice({ s }) {
  const score = trackScore(s), days = streak(s);
  const next = [...games].sort((a, b) => (gameScore(s, a.id) ?? 50) - (gameScore(s, b.id) ?? 50))[0];
  return (
    <>
      <Title>QuantTrainer</Title>
      <p className="mt-1 text-[19px] text-muted-foreground">Classic quant interview games, scored on your decisions.</p>
      <div className="mt-6 flex items-center gap-5 rounded-[22px] bg-card p-5">
        <Ring value={score} label="Overall score" size={112} />
        <div className="min-w-0">
          <p className="text-[22px] font-bold tracking-tight">{level(score)}</p>
          <p className="flex items-center gap-1.5 text-muted-foreground"><Flame aria-hidden className="size-4" />{days ? `${days}-day streak` : 'Play today to start a streak'}</p>
          <Button as="a" href={`#${next.id}`} className="mt-3 h-auto min-h-11 py-2 text-left leading-tight">Play {next.title}</Button>
        </div>
      </div>
      {Object.entries(groups).map(([key, name]) => <Section key={key} title={name}><List>{games.filter((g) => g.group === key).map((g) => <GameRow key={g.id} g={g} s={s} />)}</List></Section>)}
    </>
  );
}

const Firms = ({ s }) => (
  <>
    <Title>Firms</Title>
    <p className="mt-1 text-[19px] text-muted-foreground">Games matched to what each firm has published or candidates have reported, with a mock interview for each.</p>
    <List className="mt-6">{firms.map((f) => { const x = trackScore(s, f.games); return <Row key={f.id} href={`#firm-${f.id}`} icon={<Mark f={f} />} title={f.name} sub={`${f.games.length} games`} end={<Score value={x || null} />} />; })}</List>
    <p className="mt-5 px-1 text-[15px] text-muted-foreground">{DISCLAIMER}</p>
  </>
);

const Source = ({ name, url }) => <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 text-link hover:underline underline-offset-4">{name}<ExternalLink aria-hidden className="size-3.5 shrink-0" /></a>;

function Firm({ f, s, startMock }) {
  return (
    <>
      <Back to="firms">Firms</Back>
      <div className="mt-2 flex items-center gap-4"><Mark f={f} big /><Title>{f.name}</Title></div>
      <div className="mt-5 rounded-[22px] bg-card p-5">
        <div className="mb-2 flex justify-between font-semibold"><span>{level(trackScore(s, f.games))}</span><span className="tabular-nums">{trackScore(s, f.games)} / 100</span></div>
        <Bar value={trackScore(s, f.games)} label={`${f.name} score`} />
        <Button size="lg" className="mt-5 w-full" onClick={() => startMock(f)}>Start mock interview</Button>
        <p className="mt-2 text-center text-[15px] text-muted-foreground">{f.mock.length} rounds back to back, one try each</p>
      </div>
      <Section title="What to expect">
        <div className="space-y-4 rounded-[18px] bg-card p-5">
          {f.official && <p><b className="font-semibold">From the firm.</b> {f.official}</p>}
          <p><b className="font-semibold">Reported by others.</b> {f.reported}</p>
          {f.note && <p className="text-muted-foreground">{f.note}</p>}
        </div>
      </Section>
      <Section title="Games"><List>{f.games.map((id) => <GameRow key={id} g={byId[id]} s={s} />)}</List></Section>
      <Section title="Sources"><ul className="px-1">{f.sources.map(([n, u]) => <li key={u}><Source name={n} url={u} /></li>)}</ul></Section>
      <p className="mt-6 px-1 text-[15px] text-muted-foreground">{DISCLAIMER}</p>
    </>
  );
}

const yours = (g, r) => (!r.plays ? '–' : g.score.kind === 'win' ? `${Math.round((100 * r.total) / r.plays)}%` : g.score.fmt(g.score.kind === 'best' ? r.best : r.total / r.plays));

function Game({ g, s, mock, onMock }) {
  const stage = useRef(null), result = useRef(null), [round, setRound] = useState(0), [out, setOut] = useState(null);
  useEffect(() => {
    setOut(null);
    let live = true; // a timed game can end just as you leave it
    const stop = g.play(stage.current, (r) => { if (!live) return; const rec = addRound(g.id, r); setOut({ ...r, notes: [...(r.notes ?? []), ...(g.after?.(rec) ?? [])] }); });
    return () => { live = false; stop?.(); };
  }, [g, round]);
  useEffect(() => { if (out) result.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [out]);
  const again = () => { setRound((n) => n + 1); requestAnimationFrame(() => { stage.current?.scrollIntoView({ block: 'nearest' }); stage.current?.querySelector('button:not(:disabled), input')?.focus({ preventScroll: true }); }); };
  const rec = recordOf(s, g.id), used = firms.filter((f) => f.games.includes(g.id)), last = mock && mock.i === mock.ids.length - 1;
  return (
    <>
      {mock ? (
        <div className="flex items-center justify-between gap-4">
          <p className="font-semibold">{mock.name}, round {mock.i + 1} of {mock.ids.length}</p>
          <Modal title="End this interview?" trigger={<Button variant="link" size="link">End</Button>}
            actions={<><ModalClose asChild><Button variant="secondary">Keep going</Button></ModalClose><ModalClose asChild><Button onClick={() => onMock('quit')}>End interview</Button></ModalClose></>}>
            <p>Finished rounds stay in your scores, but you won’t get an interview result.</p>
          </Modal>
        </div>
      ) : <Back to="practice">Practice</Back>}
      <div className="mt-2 flex items-center gap-4"><Tile g={g} big /><Title>{g.title}</Title></div>
      <p className="mt-4 max-w-[62ch] text-[19px] leading-normal">{g.ask}</p>
      <div ref={stage} className="stage mt-5" />
      <div ref={result} aria-live="polite" className="scroll-mb-4">
        {out && (
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-[22px] bg-card p-5">
            <div className="flex items-center gap-4"><Ring value={out.score} size={84} label="Round score" /><h2 className={cn('text-[22px] font-bold leading-snug tracking-tight', out.score >= 85 && 'text-good')}>{out.headline}</h2></div>
            <div className="mt-4 space-y-2">{out.notes.map((t) => <p key={t}>{t}</p>)}</div>
            {mock ? <Button className="mt-5" onClick={() => onMock(out.score)}>{last ? 'See your result' : `Next: ${byId[mock.ids[mock.i + 1]].title}`}</Button>
              : <div className="mt-5 flex flex-wrap gap-2"><Button onClick={again}>Play again</Button><HowScoring trigger={<Button variant="secondary">How scoring works</Button>} /></div>}
          </motion.section>
        )}
      </div>
      {!mock && (
        <>
          <dl className="mt-4 grid grid-cols-3 rounded-[18px] bg-card py-4 text-center">
            {[['Rounds', rec.plays], [g.score.label, yours(g, rec)], [g.score.perfectLabel ?? 'Perfect play', g.score.perfect]].map(([k, v]) => <div key={k} className="border-l border-border px-2 first:border-0"><dt className="text-[14px] text-muted-foreground">{k}</dt><dd className="text-[19px] font-semibold tabular-nums">{v}</dd></div>)}
          </dl>
          <div className="mt-4"><Fold title="Show the answer">{g.answer.map((t) => <p key={t}>{t}</p>)}</Fold></div>
          {used.length > 0 && <Section title="Part of these tracks"><div className="flex flex-wrap gap-2">{used.map((f) => <Button key={f.id} as="a" href={`#firm-${f.id}`} variant="secondary">{f.name}</Button>)}</div></Section>}
        </>
      )}
    </>
  );
}

function MockResult({ m, onMock }) {
  const avg = Math.round(m.scores.reduce((a, b) => a + b, 0) / m.scores.length), weak = m.ids[m.scores.indexOf(Math.min(...m.scores))];
  return (
    <>
      <Title>{m.name} mock</Title>
      <div className="mt-6 flex items-center gap-5 rounded-[22px] bg-card p-5"><Ring value={avg} label="Interview score" size={120} /><div><p className="text-[22px] font-bold tracking-tight">{level(avg)}</p><p className="text-muted-foreground">{avg === 100 ? 'Every decision was right.' : `Work on ${byId[weak].title} next.`}</p></div></div>
      <Section title="Rounds"><List>{m.ids.map((id, i) => <Row key={id} href={`#${id}`} onClick={() => onMock('quit')} icon={<Tile g={byId[id]} />} title={byId[id].title} end={<Score value={m.scores[i]} />} />)}</List></Section>
      <div className="mt-6 flex flex-wrap gap-2"><Button onClick={() => onMock('again')}>Run it again</Button><Button variant="secondary" onClick={() => { onMock('quit'); go(`firm-${m.id}`); }}>Back to {m.name}</Button></div>
    </>
  );
}

function ProgressPage({ s, theme, setTheme }) {
  const score = trackScore(s), rounds = Object.values(s.games).reduce((t, r) => t + r.plays, 0);
  return (
    <>
      <Title>Progress</Title>
      <div className="mt-6 flex items-center gap-5 rounded-[22px] bg-card p-5">
        <Ring value={score} label="Overall score" />
        <div><p className="text-[22px] font-bold tracking-tight">{level(score)}</p><p className="text-muted-foreground">{rounds} {rounds === 1 ? 'round' : 'rounds'} played</p><p className="text-muted-foreground">{streak(s)}-day streak</p>
          <HowScoring trigger={<Button variant="link" size="link" className="whitespace-nowrap text-[15px]"><Info aria-hidden className="size-4" />How scoring works</Button>} /></div>
      </div>
      <Section title="By skill"><div className="space-y-5 rounded-[18px] bg-card p-5">{Object.entries(groups).map(([k, name]) => { const x = trackScore(s, games.filter((g) => g.group === k).map((g) => g.id)); return <div key={k}><div className="mb-1.5 flex justify-between"><span>{name}</span><span className="font-semibold tabular-nums">{x}</span></div><Bar value={x} label={name} /></div>; })}</div></Section>
      <Section title="Recent rounds">{s.recent.length ? <List>{s.recent.slice(0, 8).filter((r) => byId[r.id]).map((r) => <Row key={r.t} href={`#${r.id}`} icon={<Tile g={byId[r.id]} />} title={byId[r.id].title} sub={new Date(r.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} end={<Score value={r.score} />} />)}</List> : <p className="px-1 text-muted-foreground">Finish a round and it shows up here.</p>}</Section>
      <Section title="Appearance"><Segmented label="Appearance" value={theme} onChange={setTheme} options={[['system', 'System'], ['light', 'Light'], ['dark', 'Dark']]} /></Section>
      <Section title="Your data"><p className="mb-3 px-1 text-muted-foreground">Scores are saved in this browser only.</p>{rounds > 0 && <HoldButton holding="Keep holding" onDone={clearAll}>Hold to clear all scores</HoldButton>}</Section>
    </>
  );
}

const Credits = () => (
  <>
    <Title>Credits</Title>
    <p className="mt-1 text-[19px] text-muted-foreground">Made by Lucian Lonsdale with Claude, using these tools and ideas.</p>
    {credits.map((c) => <Section key={c.title} title={c.title}><ul className="divide-y divide-border rounded-[18px] bg-card px-5">{c.items.map(([n, u, d]) => <li key={n} className="py-3.5"><p className="font-semibold">{u ? <Source name={n} url={u} /> : n}</p><p className="text-[15px] text-muted-foreground">{d}</p></li>)}</ul></Section>)}
    <Section title="Firm sources"><ul className="divide-y divide-border rounded-[18px] bg-card px-5">{firms.map((f) => <li key={f.id} className="py-3.5"><p className="font-semibold">{f.name}</p><ul>{f.sources.map(([n, u]) => <li key={u} className="text-[15px]"><Source name={n} url={u} /></li>)}</ul></li>)}</ul></Section>
    <p className="mt-6 px-1 text-[15px] text-muted-foreground">{DISCLAIMER} Not financial advice. The code is open source under the MIT license.</p>
  </>
);

const Nav = ({ tab }) => (
  <nav aria-label="Main" className="glass fixed inset-x-0 bottom-[max(.9rem,env(safe-area-inset-bottom))] z-40 mx-auto flex w-fit rounded-full border border-border p-1 shadow-[0_8px_30px_#0002]">
    {TABS.map(([id, name, Icon]) => (
      <a key={id} href={`#${id}`} aria-current={tab === id ? 'page' : undefined} className={cn('relative flex min-w-[4.9rem] flex-col items-center rounded-full px-3 py-1.5 text-[12px] font-medium', tab === id ? 'text-link' : 'text-muted-foreground')}>
        {tab === id && <motion.span layoutId="nav" transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }} className="absolute inset-0 rounded-full bg-secondary" />}
        <Icon aria-hidden className="relative size-5" /><span className="relative">{name}</span>
      </a>
    ))}
  </nav>
);

const readTheme = () => { try { return localStorage.getItem('quanttrainer-theme') ?? 'system'; } catch { return 'system'; } };

export default function App() {
  const s = useProgress(), [hash, setHash] = useState(() => location.hash.slice(1)), [mock, setMock] = useState(null), [theme, pickTheme] = useState(readTheme);
  const main = useRef(null), first = useRef(true);
  useEffect(() => { const f = () => setHash(location.hash.slice(1)); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const setTheme = (t) => { pickTheme(t); try { localStorage.setItem('quanttrainer-theme', t); } catch { /* this visit only */ } if (t === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; };
  useEffect(() => { if (theme !== 'system') document.documentElement.dataset.theme = theme; }, []); // eslint-disable-line

  const firm = firms.find((f) => `firm-${f.id}` === hash), tab = TABS.some(([id]) => id === hash) ? hash : firm ? 'firms' : 'practice';
  const startMock = (f) => setMock({ id: f.id, name: f.name, ids: f.mock, i: 0, scores: [] });
  const onMock = (x) => { if (x === 'quit') setMock(null); else if (x === 'again') setMock((m) => ({ ...m, i: 0, scores: [] })); else setMock((m) => ({ ...m, i: m.i + 1, scores: [...m.scores, x] })); };
  useEffect(() => { setMock(null); }, [hash]);

  const playing = mock && mock.i < mock.ids.length ? byId[mock.ids[mock.i]] : null, game = playing ?? (mock ? null : byId[hash]);
  const view = mock ? `mock-${mock.i}` : hash;
  useEffect(() => {
    scrollTo(0, 0);
    document.title = game ? `${game.title} | QuantTrainer` : firm ? `${firm.name} | QuantTrainer` : 'QuantTrainer';
    if (first.current) first.current = false; else main.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [view]); // eslint-disable-line
  return (
    <>
      <main ref={main} className={cn("mx-auto max-w-[44rem] px-4 pt-6 sm:pt-12", game ? "pb-12" : "pb-32")}>
        {game ? <Game key={view} g={game} s={s} mock={playing ? mock : null} onMock={onMock} />
          : mock ? <MockResult m={mock} onMock={onMock} />
          : firm ? <Firm f={firm} s={s} startMock={startMock} />
          : hash === 'firms' ? <Firms s={s} /> : hash === 'progress' ? <ProgressPage s={s} theme={theme} setTheme={setTheme} /> : hash === 'credits' ? <Credits /> : <Practice s={s} />}
      </main>
      {!mock && !game && <Nav tab={tab} />}
    </>
  );
}
