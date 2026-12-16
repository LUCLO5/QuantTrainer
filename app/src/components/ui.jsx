// Interface parts, following shadcn/ui's pattern: Radix for behavior, Tailwind for looks.
import { useEffect, useRef, useState } from 'react';
import { cva } from 'class-variance-authority';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Accordion, Dialog, Progress, ToggleGroup } from 'radix-ui';
import { animate, motion } from 'motion/react';
import { ChevronDown, ChevronRight } from 'lucide-react';

export const cn = (...x) => twMerge(clsx(x));

const button = cva('inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,transform] active:scale-[.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none', {
  variants: {
    variant: { primary: 'bg-primary text-white hover:bg-primary-hover', secondary: 'bg-secondary text-foreground hover:bg-border', link: 'text-link hover:underline underline-offset-4 rounded-md' },
    size: { md: 'h-11 px-5 text-base', lg: 'h-12 px-6 text-[17px]', link: 'h-11 px-1 text-[17px] font-normal' },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
});
export const Button = ({ variant, size, className, as: As = 'button', ...props }) => <As {...(As === 'button' ? { type: 'button' } : {})} className={cn(button({ variant, size }), className)} {...props} />;

export const List = ({ className, ...p }) => <ul className={cn('overflow-hidden rounded-[18px] bg-card', className)} {...p} />;
export function Row({ href, icon, title, sub, end, onClick }) {
  return (
    <li className="group/row">
      <a href={href} onClick={onClick} className="flex items-stretch gap-3.5 pl-4 transition-colors hover:bg-secondary focus-visible:-outline-offset-2">
        <span className="flex items-center py-2">{icon}</span>
        <span className="flex min-w-0 flex-1 items-center gap-3 border-b border-border py-3 pr-4 group-last/row:border-transparent">
          <span className="min-w-0 flex-1">
            <span className="block text-[17px] font-semibold leading-snug">{title}</span>
            {sub && <span className="block text-[15px] leading-snug text-muted-foreground">{sub}</span>}
          </span>
          {end}
          <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </span>
      </a>
    </li>
  );
}
export const Section = ({ title, children, className }) => <section className={cn('mt-9', className)}><h2 className="mb-2.5 px-1 text-[22px] font-bold tracking-tight">{title}</h2>{children}</section>;

const tone = (x) => (x >= 65 ? 'text-good' : x >= 40 ? 'text-warn' : 'text-bad');
export const Score = ({ value }) => (value == null ? <span className="text-[15px] text-muted-foreground">New</span> : <span className={cn('text-[17px] font-semibold tabular-nums', tone(value))}><span className="sr-only">Score </span>{value}</span>);

export function Bar({ value, label }) {
  return (
    <Progress.Root value={value} aria-label={label} className="h-1.5 overflow-hidden rounded-full bg-border">
      <Progress.Indicator className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${value}%` }} />
    </Progress.Root>
  );
}

// A ring that fills to a score out of 100.
export function Ring({ value, size = 132, label }) {
  const [shown, setShown] = useState(0), r = 44, c = 2 * Math.PI * r;
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(value); return undefined; }
    const a = animate(0, value, { duration: 0.8, ease: 'easeOut', onUpdate: (x) => setShown(Math.round(x)), onComplete: () => setShown(value) });
    return () => a.stop();
  }, [value]);
  return (
    <div role="img" aria-label={`${label}: ${value} out of 100`} className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="-rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="10" className="stroke-border" />
        {shown > 0 && <circle cx="50" cy="50" r={r} fill="none" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(shown / 100) * c} ${c}`} className="stroke-primary" />}
      </svg>
      <span aria-hidden className="absolute inset-0 grid place-content-center font-bold tabular-nums tracking-tight" style={{ fontSize: size * 0.3 }}>{shown}</span>
    </div>
  );
}

export function Segmented({ value, onChange, options, label }) {
  return (
    <ToggleGroup.Root type="single" value={value} onValueChange={(v) => v && onChange(v)} aria-label={label} className="grid auto-cols-fr grid-flow-col rounded-[11px] bg-secondary p-1">
      {options.map(([v, text]) => (
        <ToggleGroup.Item key={v} value={v} className="relative h-10 cursor-pointer rounded-lg px-3 text-[15px] font-medium">
          {v === value && <motion.span layoutId={`seg-${label}`} transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }} className="absolute inset-0 rounded-lg bg-raised shadow-sm" />}
          <span className="relative">{text}</span>
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

export const Fold = ({ title, children }) => (
  <Accordion.Root type="single" collapsible className="rounded-[18px] bg-card">
    <Accordion.Item value="a">
      <Accordion.Header asChild><h2><Accordion.Trigger className="group flex min-h-13 w-full cursor-pointer items-center justify-between rounded-[18px] px-4 text-left text-[17px] font-semibold">{title}<ChevronDown aria-hidden className="size-5 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" /></Accordion.Trigger></h2></Accordion.Header>
      <Accordion.Content className="fold overflow-hidden"><div className="space-y-3 px-4 pb-4 text-[17px] leading-relaxed">{children}</div></Accordion.Content>
    </Accordion.Item>
  </Accordion.Root>
);

export const Modal = ({ trigger, title, children, actions }) => (
  <Dialog.Root>
    <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fade fixed inset-0 z-50 bg-black/45" />
      <Dialog.Content aria-describedby={undefined} className="fade fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[85dvh] max-w-md -translate-y-1/2 overflow-y-auto rounded-[22px] bg-raised p-6 shadow-2xl">
        <Dialog.Title className="text-[22px] font-bold tracking-tight">{title}</Dialog.Title>
        <div className="mt-3 space-y-3 text-[17px] leading-relaxed">{children}</div>
        <div className="mt-5 flex flex-wrap justify-end gap-2">{actions ?? <Dialog.Close asChild><Button variant="secondary">Done</Button></Dialog.Close>}</div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);
export const ModalClose = Dialog.Close;

// Press and hold to confirm, with pointer or keyboard, so nothing is wiped by a stray tap.
export function HoldButton({ children, holding, onDone }) {
  const [on, setOn] = useState(false), timer = useRef(null);
  const stop = () => { clearTimeout(timer.current); setOn(false); };
  const start = () => { if (on) return; setOn(true); timer.current = setTimeout(() => { setOn(false); onDone(); }, 1200); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const key = (f) => (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) f(); } };
  return (
    <button type="button" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onBlur={stop} onKeyDown={key(start)} onKeyUp={key(stop)} onContextMenu={(e) => e.preventDefault()}
      className="relative h-12 w-full cursor-pointer touch-none select-none overflow-hidden rounded-[14px] bg-card text-[17px] font-semibold text-bad">
      <span aria-hidden className="absolute inset-y-0 left-0 bg-bad/20" style={{ width: on ? '100%' : 0, transition: on ? 'width 1.2s linear' : 'width .2s' }} />
      <span className="relative">{on ? holding : children}</span>
    </button>
  );
}
