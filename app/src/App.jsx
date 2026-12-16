import { useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { Dialog } from 'radix-ui';
import { Building2, ChartNoAxesColumn, Check, ChevronLeft, Copy, ExternalLink, Info, Menu, Play, Settings2, X } from 'lucide-react';
import { groups } from '@lib/games.js';
import { firms, credits, DISCLAIMER } from '@lib/firms.js';
import { games, byId } from './games/index.js';
import { addRound, clearAll, gameScore, level, recordOf, streak, trackScore, useProgress } from './store.js';
import { setPref, still, usePrefs } from './prefs.js';
import { Bar, Button, Count, Fold, HoldButton, List, Modal, ModalClose, Ring, Score, Section, Segmented, Tile, Tiles, Toggle, cn } from './components/ui.jsx';
import { Glass } from './components/glass.jsx';
import { Hero } from './components/Hero.jsx';
import { FirmMark, GameIcon } from './components/icons.jsx';
import { BounceSidebar } from './components/rare-ui/bounce-sidebar.tsx';
import { GameSearch } from './components/rare-ui/game-search.jsx';

const SITE = 'https://lucianlonsdale.xyz', REPO = 'https://github.com/LUCLO5/QuantTrainer';
const TABS = [['practice', 'Practice', Play], ['firms', 'Firms', Building2], ['progress', 'Progress', ChartNoAxesColumn], ['settings', 'Settings', Settings2]];
// Everything in the app, in sidebar order.
const MENU = [
  { label: 'Practice', href: '#practice' }, { label: 'Progress', href: '#progress' }, { label: 'Settings', href: '#settings' },
  ...Object.entries(groups).flatMap(([k, name]) => [{ label: name, heading: true }, ...games.filter((g) => g.group === k).map((g) => ({ label: g.title, href: `#${g.id}` }))]),
  { label: 'Firms', heading: true }, { label: 'All firms', href: '#firms' }, ...firms.map((f) => ({ label: f.name, href: `#firm-${f.id}` })),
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
    <p>Each round is graded from 0 to 100 on your decisions, not your luck. Roll a six after the right choice and you still score 100.</p>
    <p>A game’s score is the average of your last five rounds. Your overall and firm scores average every game in the track, so games you haven’t tried count as zero.</p>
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
  const score = trackScore(s);
  const next = [...games].sort((a, b) => (gameScore(s, a.id) ?? 50) - (gameScore(s, b.id) ?? 50))[0];
  return (
    <>
      <Hero score={score} name={score ? level(score) : 'Ready when you are'} days={streak(s)} next={next} />
      {Object.entries(groups).map(([key, name]) => { const list = games.filter((g) => g.group === key); return <Section key={key} title={name}><Tiles cols={list.length === 3 ? 'lg:grid-cols-3' : undefined}>{list.map((g) => <GameTile key={g.id} g={g} s={s} />)}</Tiles></Section>; })}
      <Plugin />
    </>
  );
}

const Firms = ({ s }) => (
  <>
    <Title>Firms</Title>
    <Lede>Games matched to what each firm has published or candidates have reported, with a mock interview for each.</Lede>
    <div className="mt-8"><Tiles>{firms.map((f) => <Tile key={f.id} href={`#firm-${f.id}`} icon={<FirmMark f={f} />} title={f.name} sub={`${f.games.length} games, ${f.mock.length}-round mock`} end={<Score value={trackScore(s, f.games) || null} />} />)}</Tiles></div>
    <p className="mt-8 max-w-[80ch] px-1 text-[15px] text-muted-foreground">{DISCLAIMER}</p>
  </>
);

function Firm({ f, s, startMock }) {
  const x = trackScore(s, f.games);
  return (
    <div className="firm-grid">
      <header><Back to="firms">Firms</Back><div className="mt-2 flex items-center gap-4"><FirmMark f={f} big /><Title>{f.name}</Title></div></header>
      <aside className="panel p-6">
        <div className="flex items-center gap-5"><Ring value={x} label={`${f.name} score`} size={96} /><div><p className="text-[19px] font-semibold tracking-tight">{level(x)}</p><p className="text-[15px] text-muted-foreground">Average of {f.games.length} games</p></div></div>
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

function Game({ g, s, mock, onMock }) {
  const stage = useRef(null), result = useRef(null), [round, setRound] = useState(0), [out, setOut] = useState(null);
  useEffect(() => {
    setOut(null);
    let live = true; // a timed game can end just as you leave it
    const stop = g.play(stage.current, (r) => { if (!live) return; const rec = addRound(g.id, r); setOut({ ...r, notes: [...(r.notes ?? []), ...(g.after?.(rec) ?? [])] }); });
    return () => { live = false; stop?.(); };
  }, [g, round]);
  useEffect(() => { if (out) result.current?.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' }); }, [out]);
  const again = () => { setRound((n) => n + 1); requestAnimationFrame(() => { stage.current?.scrollIntoView({ block: 'nearest' }); stage.current?.querySelector('button:not(:disabled), input')?.focus({ preventScroll: true }); }); };
  const rec = recordOf(s, g.id), used = firms.filter((f) => f.games.includes(g.id)), last = mock && mock.i === mock.ids.length - 1;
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
        ) : <Back to="practice">Practice</Back>}
        <div className="mt-2 flex items-center gap-4"><GameIcon g={g} big /><h1 tabIndex={-1} className="text-[30px] font-bold leading-[1.1] tracking-[-.035em]">{g.title}</h1></div>
        <p className="mt-4 max-w-[62ch] leading-relaxed">{g.ask}</p>
      </header>
      <div className="play">
        <div ref={stage} className="stage" />
        <div ref={result} aria-live="polite" className="scroll-mb-4">
          {out && (
            <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }} className="panel mt-4 p-5 sm:p-7">
              <div className="flex items-center gap-5"><Ring value={out.score} size={92} label="Round score" /><h2 className="text-[24px] font-semibold leading-tight tracking-[-.025em]">{out.headline}</h2></div>
              <div className="mt-5 max-w-[64ch] space-y-2.5">{out.notes.map((t) => <p key={t}>{t}</p>)}</div>
              {mock ? <Button className="mt-6" onClick={() => onMock(out.score)}>{last ? 'See your result' : `Next: ${byId[mock.ids[mock.i + 1]].title}`}</Button>
                : <div className="mt-6 flex flex-wrap gap-2.5"><Button onClick={again}>Play again</Button><HowScoring trigger={<Button variant="secondary">How scoring works</Button>} /></div>}
            </motion.section>
          )}
        </div>
      </div>
      {!mock && (
        <div className="side space-y-4">
          <dl className="panel grid grid-cols-3 py-4 text-center">
            {[['Rounds', <Count key="n" value={rec.plays} />], [g.score.label, yours(g, rec)], [g.score.perfectLabel ?? 'Perfect play', g.score.perfect]].map(([k, v]) => <div key={k} className="border-l border-border px-2 first:border-0"><dt className="text-[14px] text-muted-foreground">{k}</dt><dd className="text-[18px] font-semibold tabular-nums tracking-tight">{v}</dd></div>)}
          </dl>
          <Fold title="Show the answer">{g.answer.map((t) => <p key={t}>{t}</p>)}</Fold>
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
  const score = trackScore(s), rounds = Object.values(s.games).reduce((t, r) => t + r.plays, 0), recent = s.recent.filter((r) => byId[r.id]);
  return (
    <>
      <Title>Progress</Title>
      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="panel flex flex-wrap items-center gap-5 p-5 sm:gap-6 sm:p-8"><Ring value={score} label="Overall score" size={116} />
          <div className="min-w-0"><p className="text-[26px] font-semibold leading-tight tracking-[-.03em]">{level(score)}</p><p className="mt-1 text-muted-foreground">{rounds} {rounds === 1 ? 'round' : 'rounds'}<br />{streak(s)}-day streak</p>
            <HowScoring trigger={<Button variant="link" size="link" className="text-[15px]"><Info aria-hidden className="size-4" />How scoring works</Button>} /></div></div>
        <div className="panel space-y-4 p-6 sm:p-8">{Object.entries(groups).map(([k, name]) => { const x = trackScore(s, games.filter((g) => g.group === k).map((g) => g.id)); return <div key={k}><div className="mb-1.5 flex justify-between text-[15px]"><span>{name}</span><span className="font-semibold tabular-nums">{x}</span></div><Bar value={x} label={name} /></div>; })}</div>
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

const SideMenu = ({ hash, onPick }) => <BounceSidebar items={MENU} value={MENU.findIndex((x) => x.href === `#${hash || 'practice'}`)} onChange={onPick} dotColor="var(--link)" aria-label="All pages" />;

const Sidebar = ({ hash }) => (
  <Glass as="nav" radius={28} rim={14} bend={26} blur={18} aria-label="Sidebar" className="sidebar">
    <a href="#practice" className="mb-4 block px-1 text-[19px] font-bold tracking-[-.03em]">QuantTrainer</a>
    <div className="sidebar-scroll"><SideMenu hash={hash} /></div>
  </Glass>
);

// The same sidebar, in a drawer on phones and tablets.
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
          {!mock && <div className="topbar"><Drawer hash={hash} /><GameSearch search={search} className="min-w-0 flex-1" /></div>}
          {game ? <Game key={view} g={game} s={s} mock={playing ? mock : null} onMock={onMock} /> : mock ? <MockResult m={mock} onMock={onMock} /> : firm ? <Firm f={firm} s={s} startMock={startMock} /> : pages[hash] ?? <Practice s={s} />}
          {!game && <Footer />}
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
