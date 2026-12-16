import { ArrowLeftRight, Binary, Coins, Crown, Dices, Diamond, DoorOpen, Egg, Flag, MailOpen, MessagesSquare, PiggyBank, Ruler, Scale, Spade, Swords, Timer, TrendingUp, WalletCards } from 'lucide-react';
import { cn } from './ui.jsx';

const ICON = {
  'three-rolls': Dices, 'roll-or-bank': PiggyBank, 'red-and-black': Spade, 'best-offer': MailOpen,
  'race-to-100': Flag, 'coins-in-a-line': Coins, 'twelve-balls': Scale, 'two-eggs': Egg, 'heads-tails-race': Swords, 'three-doors': DoorOpen, 'ace-king-queen': Crown, 'goal-suit': Diamond,
  'make-a-market': ArrowLeftRight, 'card-market': WalletCards, 'sixty-percent-coin': TrendingUp, 'estimate-range': Ruler,
  'interview-questions': MessagesSquare, 'number-sequences': Binary, 'mental-math': Timer,
};
export const GameIcon = ({ g, big, small }) => { const I = ICON[g.id]; return <span aria-hidden className={cn('game-icon', big && 'big', small && 'small')} data-group={g.group}><I className={big ? 'size-7' : small ? 'size-[13px]' : 'size-[21px]'} strokeWidth={2} /></span>; };
export const FirmMark = ({ f, big, small }) => <span aria-hidden className={cn('firm-mark', big && 'big', small && 'small')}>{f.mark}</span>;
