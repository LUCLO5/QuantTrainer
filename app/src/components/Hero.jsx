// The opening scene: a dealt table, with the score and the next game on glass above it.
import { useEffect, useRef } from 'react';
import { ArrowRight, Flame } from 'lucide-react';
import { cube, playingCard, h } from '../ui.js';
import { Glass } from './glass.jsx';
import { Button, Ring } from './ui.jsx';

const pieces = [
  ['card c1', () => playingCard('A', '♠')], ['card c2', () => playingCard('K', '♥')], ['card c3', () => playingCard('Q', '♣')],
  ['d1', () => cube(5)], ['d2', () => cube(3)], ['coin1', () => h('div', { class: 'medal' })], ['coin2', () => h('div', { class: 'medal' })],
];
function Table() {
  const ref = useRef(null);
  useEffect(() => { ref.current.replaceChildren(...pieces.map(([cls, make]) => h('div', { class: `prop ${cls.replace('card ', '')}` }, make()))); }, []);
  return <div ref={ref} aria-hidden className="table-top" />;
}

export const Hero = ({ score, name, days, next }) => (
  <section className="hero">
    <Table />
    <div className="hero-copy">
      <h1 tabIndex={-1}>QuantTrainer</h1>
      <p>The classic quant interview games, scored on your decisions instead of your luck.</p>
    </div>
    <Glass radius={30} rim={30} bend={70} blur={7} className="glass-dark hero-panel">
      <Ring value={score} label="Overall score" size={84} onDark />
      <div className="min-w-0 flex-1">
        <p className="text-[19px] font-semibold tracking-tight">{name}</p>
        <p className="flex items-center gap-1.5 text-[15px] text-white/80"><Flame aria-hidden className="size-4" />{days ? `${days}-day streak` : 'Play today to start a streak'}</p>
      </div>
      <Button as="a" href={`#${next.id}`} variant="white" size="lg" className="hero-cta">Play {next.title}<ArrowRight aria-hidden className="size-[18px]" /></Button>
    </Glass>
  </section>
);
