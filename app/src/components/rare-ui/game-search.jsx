// Adapted from Web Search by Rare UI (https://rareui.com). Copyright (c) 2026 Swami Malode.
// Used under the license in this folder, which is not this repo's MIT license.
// Changes: the label is a real search field, results are games and firms inside this app, the globe
// is a magnifier, favicons are game icons, and the answer and citation parts are gone.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue } from 'motion/react';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils.js';
import { useStill } from '@/prefs.js';

const COLUMNS = 4, STACK = 4, STAGGER = 0.045;
const POP = { type: 'spring', duration: 0.5, bounce: 0.4 }, OPEN = { type: 'spring', duration: 0.5, bounce: 0.08 };
const CARD = { type: 'spring', duration: 0.5, bounce: 0.1 }, RING = { type: 'spring', duration: 0.6, bounce: 0 }, INSTANT = { duration: 0 };
const cardVariants = {
  enter: { opacity: 0, y: 8, scale: 0.97, filter: 'blur(6px)' },
  center: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
  exit: { opacity: 0, scale: 0.97, filter: 'blur(4px)' },
};
const STROKE = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };
const RING_CIRCLE = { ...STROKE, cx: 14, cy: 14, r: 13, strokeWidth: 1.75 };

function RingTile({ searching, reduced }) {
  const fill = useMotionValue(1);
  useEffect(() => {
    if (reduced) { fill.jump(1); return undefined; }
    if (searching) fill.jump(0.08);
    const run = animate(fill, searching ? 0.7 : 1, RING);
    return () => run.stop();
  }, [searching, reduced, fill]);
  return (
    <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-raised text-foreground">
      <Search aria-hidden className="size-4" strokeWidth={2.3} />
      <motion.svg aria-hidden viewBox="0 0 28 28" className="absolute inset-0 size-full -rotate-90 text-link" initial={false} animate={{ opacity: searching ? 1 : 0 }} transition={reduced ? INSTANT : { duration: 0.3, delay: searching ? 0 : 0.45 }}>
        <circle {...RING_CIRCLE} className="opacity-[0.15]" /><motion.circle {...RING_CIRCLE} style={{ pathLength: fill }} />
      </motion.svg>
    </span>
  );
}

const IconStack = ({ items, reduced }) => (
  <span aria-hidden className="search-stack flex shrink-0 items-center">
    <AnimatePresence initial={false}>
      {items.slice(0, STACK).map((x, i) => (
        <motion.span key={x.id} className="relative rounded-[9px] bg-raised p-[2px]" style={{ zIndex: STACK - i, marginLeft: i ? -9 : 0 }}
          initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={reduced ? INSTANT : POP}>{x.icon}</motion.span>
      ))}
    </AnimatePresence>
  </span>
);

const SHELL = 'group flex h-[92px] w-full cursor-pointer flex-col justify-between rounded-[16px] bg-card p-3 text-left transition-[background-color,translate] duration-200 hover:-translate-y-0.5 hover:bg-raised focus-visible:-outline-offset-2';

// `search(text)` returns results: { id, title, note, href, icon }.
export function GameSearch({ search, className }) {
  const reduced = useStill(), root = useRef(null), input = useRef(null);
  const [text, setText] = useState(''), [asked, setAsked] = useState(''), [open, setOpen] = useState(false), [expanded, setExpanded] = useState(false);
  const searching = text !== asked, results = search(asked), count = results.length;
  useEffect(() => { const t = setTimeout(() => { setAsked(text); setExpanded(false); }, 160); return () => clearTimeout(t); }, [text]);

  const close = () => { setOpen(false); setExpanded(false); };
  const leave = () => { close(); setText(''); input.current?.blur(); };
  useEffect(() => {
    const key = (e) => {
      const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName);
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); input.current?.focus(); }
    };
    const away = (e) => { if (!root.current?.contains(e.target)) close(); };
    addEventListener('keydown', key); addEventListener('pointerdown', away); addEventListener('hashchange', leave);
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', away); removeEventListener('hashchange', leave); };
  }, []);

  const overflow = !expanded && count > COLUMNS, shown = overflow ? results.slice(0, COLUMNS - 1) : results, hidden = overflow ? results.slice(COLUMNS - 1) : [];
  const cell = (key, i, child) => (
    <motion.li key={key} layout={!reduced} variants={cardVariants} initial="enter" animate="center" exit="exit" transition={reduced ? INSTANT : { ...CARD, delay: Math.max(0, i - (expanded ? COLUMNS - 1 : 0)) * STAGGER }}>{child}</motion.li>
  );
  return (
    <div ref={root} className={cn('relative', className)} onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); leave(); } }} onBlur={(e) => { if (e.relatedTarget && !root.current.contains(e.relatedTarget)) close(); }}>
      <form role="search" className="glass search-pill" onSubmit={(e) => { e.preventDefault(); const [top] = search(text); if (text.trim() && top) { location.hash = top.href.slice(1); leave(); } }} onClick={() => input.current?.focus()}>
        <RingTile searching={searching} reduced={reduced} />
        <input ref={input} id="game-search" type="search" value={text} onChange={(e) => { setText(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} placeholder="Search games and firms" aria-label="Search games and firms" aria-expanded={open} aria-controls="search-results" autoComplete="off" spellCheck="false" enterKeyHint="go" />
        {text ? <span aria-live="polite" className="shrink-0 text-[14px] text-muted-foreground">{searching ? '' : `${count} found`}</span> : <kbd aria-hidden className="search-key">/</kbd>}
        <IconStack items={text ? results : []} reduced={reduced} />
      </form>
      <AnimatePresence>
        {open && (
          <motion.div id="search-results" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={reduced ? INSTANT : OPEN} className="sheet search-sheet">
            {count ? (
              <ol className="relative grid grid-cols-2 gap-2 lg:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {shown.map((x, i) => cell(x.id, i, (
                    <a href={x.href} onClick={leave} className={SHELL}>
                      <span className="line-clamp-2 text-[15px] font-semibold leading-[19px]">{x.title}</span>
                      <span className="flex items-center gap-2">{x.icon}<span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">{x.note}</span></span>
                    </a>
                  )))}
                  {hidden.length > 0 && cell('more', COLUMNS - 1, (
                    <button type="button" onClick={() => setExpanded(true)} className={SHELL}><IconStack items={hidden} reduced={reduced} /><span className="text-[15px] font-semibold">{hidden.length} more</span></button>
                  ))}
                </AnimatePresence>
              </ol>
            ) : <p className="px-2 py-4 text-center text-muted-foreground">Nothing matches “{asked}”. Try a topic like dice, poker or options.</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
