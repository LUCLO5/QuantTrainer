// Interface parts, following shadcn/ui's pattern: Radix for behavior, Tailwind for looks.
import { useEffect, useId, useRef, useState } from 'react';
import { cva } from 'class-variance-authority';
import { Accordion, Dialog, Progress, Switch, ToggleGroup } from 'radix-ui';

import { motion } from 'motion/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils.js';
import { AnimatedCounter } from './rare-ui/animated-counter.tsx';

export { cn };

const button = cva('btn-base inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap cursor-pointer select-none disabled:opacity-40 disabled:pointer-events-none', {
  variants: {
    variant: { primary: 'btn-primary', secondary: 'btn-glass', white: 'btn-white', link: 'text-link hover:underline underline-offset-4 rounded-md' },
    size: { md: 'h-11 px-5 text-base', lg: 'h-12 px-6 text-[17px]', link: 'h-11 px-1 text-[17px] font-medium' },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
});
export const Button = ({ variant, size, className, as: As = 'button', ...props }) => <As {...(As === 'button' ? { type: 'button' } : {})} className={cn(button({ variant, size }), className)} {...props} />;

// A grouped list on phones and a grid of cards on wider screens.
export const Tiles = ({ cols = 'lg:grid-cols-4', children }) => <ul className={cn('tiles sm:grid-cols-2', cols)}>{children}</ul>;
export const Tile = ({ href, onClick, icon, title, sub, end }) => (
  <li className="tile"><a href={href} onClick={onClick}>
    <span className="tile-icon">{icon}</span>
    <span className="tile-body"><span className="tile-title">{title}</span>{sub && <span className="tile-sub">{sub}</span>}</span>
    <span className="tile-end">{end}<ChevronRight aria-hidden className="size-4 text-muted-foreground" /></span>
  </a></li>
);
export const List = ({ className, ...p }) => <ul className={cn('panel divide-y divide-border px-5', className)} {...p} />;
export const Section = ({ title, aside, children, className }) => <section className={cn('mt-12', className)}><div className="mb-4 flex items-baseline justify-between gap-4 px-1"><h2 className="text-[24px] font-semibold tracking-[-.025em]">{title}</h2>{aside}</div>{children}</section>;

export const Score = ({ value }) => (value == null ? <span className="text-[15px] text-muted-foreground">New</span> : <span className={'score-chip'}><span className="sr-only">Score </span><AnimatedCounter value={value} /></span>);

export function Bar({ value, label }) {
  return (
    <Progress.Root value={value} aria-label={label} className="h-2 overflow-hidden rounded-full bg-track">
      <Progress.Indicator className="bar-fill h-full rounded-full" style={{ width: `${value}%` }} />
    </Progress.Root>
  );
}

// A score out of 100: Rare UI's counter rolls up inside a ring that fills with it.
export function Ring({ value, size = 132, label, onDark }) {
  const [shown, setShown] = useState(0), id = useId(), r = 43, c = 2 * Math.PI * r;
  useEffect(() => { const t = setTimeout(() => setShown(value), 60); return () => clearTimeout(t); }, [value]);
  return (
    <div role="img" aria-label={`${label}: ${value} out of 100`} className={cn('ring-score', onDark && 'on-dark')} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="-rotate-90">
        <defs><linearGradient id={id} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5ac8fa" /><stop offset="1" stopColor="#0a6cff" /></linearGradient></defs>
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="11" className="ring-track" />
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="11" strokeLinecap="round" strokeDasharray={`${(shown / 100) * c} ${c}`} stroke={`url(#${id})`} style={{ opacity: shown ? 1 : 0, transition: 'stroke-dasharray 1.1s cubic-bezier(.22, 1, .36, 1), opacity .2s' }} />
      </svg>
      <span aria-hidden className="absolute inset-0 grid place-content-center font-semibold tracking-[-.04em]" style={{ fontSize: size * 0.3 }}><AnimatedCounter value={shown} duration={1} /></span>
    </div>
  );
}
export const Count = ({ value, ...p }) => <AnimatedCounter value={value} {...p} />;

export const Toggle = ({ title, sub, checked, onChange }) => (
  <label className="flex cursor-pointer items-center gap-4 py-4">
    <span className="min-w-0 flex-1"><span className="block font-medium">{title}</span><span className="block text-[15px] text-muted-foreground">{sub}</span></span>
    <Switch.Root checked={checked} onCheckedChange={onChange} className="switch"><Switch.Thumb className="switch-thumb" /></Switch.Root>
  </label>
);

export function Segmented({ value, onChange, options, label }) {
  return (
    <ToggleGroup.Root type="single" value={value} onValueChange={(v) => v && onChange(v)} aria-label={label} className="seg">
      {options.map(([v, text]) => (
        <ToggleGroup.Item key={v} value={v} className="relative h-10 cursor-pointer rounded-full px-4 text-[15px] font-medium">
          {v === value && <motion.span layoutId={`seg-${label}`} transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }} className="seg-thumb absolute inset-0 rounded-full" />}
          <span className="relative">{text}</span>
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

export const Fold = ({ title, children }) => (
  <Accordion.Root type="single" collapsible className="panel">
    <Accordion.Item value="a">
      <Accordion.Header asChild><h2><Accordion.Trigger className="group flex min-h-13 w-full cursor-pointer items-center justify-between rounded-[22px] px-5 text-left text-[17px] font-semibold">{title}<ChevronDown aria-hidden className="size-5 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" /></Accordion.Trigger></h2></Accordion.Header>
      <Accordion.Content className="fold overflow-hidden"><div className="space-y-3 px-5 pb-5 text-[16px] leading-relaxed">{children}</div></Accordion.Content>
    </Accordion.Item>
  </Accordion.Root>
);

export const Modal = ({ trigger, title, children, actions }) => (
  <Dialog.Root>
    <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fade fixed inset-0 z-50 bg-black/40" />
      <Dialog.Content aria-describedby={undefined} className="fade fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[85dvh] sheet max-w-md -translate-y-1/2 overflow-y-auto p-7">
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
      className="relative h-12 w-full cursor-pointer touch-none select-none overflow-hidden rounded-full bg-bad/10 text-[17px] font-semibold text-bad">
      <span aria-hidden className="absolute inset-y-0 left-0 bg-bad/20" style={{ width: on ? '100%' : 0, transition: on ? 'width 1.2s linear' : 'width .2s' }} />
      <span className="relative">{on ? holding : children}</span>
    </button>
  );
}
