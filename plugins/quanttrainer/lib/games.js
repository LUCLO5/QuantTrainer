// Wording shared by the website and the Claude plugin.
export const games = {
  'three-rolls': {
    title: `Three rolls`, group: 'Stopping', short: `Keep the die or roll again, up to three times.`,
    ask: `You can roll a die up to three times. After each roll you can stop and take that many dollars, or give it up and roll again. What is the game worth, and when do you stop? A round is five hands.`,
    answer: [
      `Work backward. One roll is worth $3.50, so with one roll left you keep a 4, 5 or 6.`,
      `With two rolls left the game is worth ½ × 5 + ½ × 3.50 = $4.25, so on the first roll you keep only a 5 or 6.`,
      `With three rolls: ⅓ × 5.50 + ⅔ × 4.25 = $4.67. That is the most you should pay to play.`,
    ],
  },
  'roll-or-bank': {
    title: `Roll or bank`, group: 'Stopping', short: `Build a pot until you bank it. A six takes everything.`,
    ask: `You roll a die as many times as you like. A 1 to 5 adds that many dollars to the pot. A 6 ends the game and you get nothing. You can bank the pot at any point. When do you stop? A round is five hands.`,
    answer: [
      `Compare the pot now with one more roll. With s dollars in the pot, rolling once more gives (5s + 15)/6 on average.`,
      `That beats s only while s is below 15. So roll under $15, and bank above it. At exactly $15 the two are equal.`,
      `Played that way, the game is worth $6.15.`,
    ],
  },
  'red-and-black': {
    title: `Red and black`, group: 'Stopping', short: `Red pays a dollar, black costs one. Stop when you like.`,
    ask: `A shuffled deck has 26 red and 26 black cards. You turn them over one at a time, winning $1 for red and losing $1 for black. You can stop whenever you want. What is the game worth?`,
    answer: [
      `You can never be forced to lose: the whole deck nets to zero, so being down just means more red is left. That makes the game worth something.`,
      `Work backward from an empty deck. With r red and b black left, the future is worth the larger of 0 (stop) or the average of the two next states.`,
      `Starting from 26 and 26 that comes to $2.62. Early on you should be up by $6 or $7 before you stop. Near the end, $1 or $2 is enough.`,
    ],
  },
  'best-offer': {
    title: `The best offer`, group: 'Stopping', short: `Twenty offers, one at a time. Take only the best one.`,
    ask: `20 offers arrive in random order. You see each one and must take it or lose it for good. You have no idea how large they can get. You win only if you take the very best of the 20. What’s your plan?`,
    answer: [
      `Let the first 7 go and remember the best of them. Then take the first offer that beats it.`,
      `That lands the single best offer 38.4% of the time. For a long list the rule becomes: skip the first 37% (1/e), and you win about 37% of the time.`,
    ],
  },
  'race-to-100': {
    title: `Race to 100`, group: 'Strategy', short: `Take turns adding 1 to 10. Whoever says 100 wins.`,
    ask: `Two players take turns adding a whole number from 1 to 10 to a running total that starts at 0. Whoever reaches 100 wins. Do you want to go first, and how do you play?`,
    answer: [
      `Work back from 100. Leave your opponent on 89 and they can only reach 90 to 99, so you win. The same logic makes 78 a winning spot, then 67, 56, 45, 34, 23, 12 and 1.`,
      `So go first and say 1. After that, whatever they add, add enough to make the pair total 11.`,
    ],
  },
  'coins-in-a-line': {
    title: `Coins in a line`, group: 'Strategy', short: `Take a coin from either end. Finish with more money.`,
    ask: `Eight coins sit in a line. You and an opponent take turns removing one coin from either end, and you go first. Show that you can always do at least as well as them. Then do it.`,
    answer: [
      `Number the coins 1 to 8. If you take coin 1, both ends are now even, so your opponent must take an even coin, which exposes an odd one for you. You can always take all the odds, or all the evens. Pick whichever adds up to more and you can’t lose.`,
      `That guarantees a tie or better, but it isn’t always the most you can win. The best play comes from working backward over every shorter line: take the end that maximizes your coin minus the best your opponent can do with what’s left.`,
    ],
  },
  'twelve-balls': {
    title: `Twelve balls`, group: 'Strategy', short: `One is heavier or lighter. Find it in three weighings.`,
    ask: `Twelve balls look identical, but one is slightly heavier or lighter than the rest. Using a balance scale three times, find the odd ball and say whether it is heavy or light. The scale always gives the answer that helps you least, so a lucky guess can’t win.`,
    answer: [
      `There are 24 possibilities and three weighings have 27 outcomes, so every weighing has to split what’s left nearly into thirds. Start with 1, 2, 3, 4 against 5, 6, 7, 8.`,
      `If it balances, the odd ball is 9 to 12. Weigh 9, 10, 11 against 1, 2, 3. A tilt tells you heavy or light, and 9 against 10 finishes it. If it balances again, weigh 12 against 1.`,
      `If the left side drops, either one of 1 to 4 is heavy or one of 5 to 8 is light. Weigh 1, 2, 5 against 3, 4, 6. If the left drops again, it’s 1 heavy, 2 heavy or 6 light, so weigh 1 against 2. If the right drops, it’s 3 heavy, 4 heavy or 5 light, so weigh 3 against 4. If it balances, it’s 7 or 8 light, so weigh 7 against 8. A right drop on the first weighing is the mirror image.`,
    ],
  },
  'two-eggs': {
    title: `Two eggs`, group: 'Strategy', short: `Find the highest safe floor in as few drops as you can.`,
    ask: `You have two identical eggs and a 100-floor building. Find the highest floor an egg survives a drop from. What is the fewest drops that always works? The computer always picks the result that slows you down most.`,
    answer: [
      `Once the first egg breaks, you must walk the second egg up one floor at a time. So every drop you spend on the first egg should leave one fewer floor to walk.`,
      `Start at floor x, then go up x−1, then x−2 and so on. You need x + (x−1) + … + 1 ≥ 100, which gives x = 14.`,
      `Drop from 14, 27, 39, 50, 60, 69, 77, 84, 90, 95, 99 and 100. The worst case is 14 drops. There’s some slack, so other starting floors from 9 to 14 work too.`,
    ],
  },
  'heads-tails-race': {
    title: `Heads and tails race`, group: 'Strategy', short: `Each picks three flips. Whose pattern comes up first?`,
    ask: `Two players each choose a sequence of three coin flips, such as heads, tails, heads. A coin is flipped until one of the sequences appears. Would you rather choose first or second? First to win five races takes the match.`,
    answer: [
      `Choose second. Whatever your opponent picks, there is a sequence that beats it at least 2 times in 3. That seems wrong, since every sequence is equally likely on its own, but the patterns overlap.`,
      `To build it: take the opposite of their middle flip, then add their first two. Against HHH play THH, which wins 7 times in 8. Yours tends to finish just as theirs is getting started.`,
    ],
  },
  'three-doors': {
    title: `Three doors`, group: 'Strategy', short: `One door opens. Stay with yours or switch?`,
    ask: `A prize is behind one of three doors. You pick one. The host, who knows where the prize is, opens another door and shows it’s empty. You can stay or switch. Does it matter?`,
    answer: [
      `Switch. Your first pick is right 1 time in 3, and nothing the host does changes that. The other 2 times in 3, the host has just shown you exactly where the prize is.`,
      `The catch interviewers look for: this only works because the host knows and never opens the prize door. If he opened a door at random and it happened to be empty, it would be 50/50.`,
    ],
  },
  'make-a-market': {
    title: `Make a market`, group: 'Trading', short: `Quote a bid and an ask. Someone will trade with you.`,
    ask: `Make me a market on the sum of five dice. Quote a price you’ll buy at and a price you’ll sell at, one contract each. Then one die is rolled and you quote again. Half the time the trader facing you has already seen the next die.`,
    answer: [
      `First, know fair value: add the dice you can see to 3.5 for each one still to come. At the start that’s 17.5. Center your quote there.`,
      `Then set the width. Quote tight and the trader who has seen the next die picks you off. Quote wide and the ordinary customer walks away. Here the best quote is 2 either side of fair, worth about a quarter point per round.`,
      `The model: half the time the trader knows the next die and trades only if your price is wrong. Otherwise it’s a customer on a random side who will pay anywhere from 0 to 3 points over fair value.`,
    ],
  },
  'sixty-percent-coin': {
    title: `The 60% coin`, group: 'Trading', short: `You know the odds are yours. How much do you bet?`,
    ask: `A coin lands heads 60% of the time. You start with $100 and get 25 flips, betting any part of your money on heads at even odds each time. How much do you bet?`,
    answer: [
      `Bet 20% of whatever you have. For an even-money bet the Kelly rule is the chance of winning minus the chance of losing: 0.6 − 0.4 = 0.2. It grows your money fastest over the long run.`,
      `Bet more and you take on extra risk for slower growth. At about 39% your long-run growth falls to zero, even though every bet is in your favor. Many traders bet half Kelly: three quarters of the growth for half the swings.`,
    ],
  },
  'interview-questions': {
    title: `Interview questions`, group: 'Drills', short: `Ten at a time, with new numbers every round.`,
    ask: `Ten questions on probability, puzzles and options, the kind you’re asked to solve out loud. Type a fraction, a percent or a decimal rounded to two places.`,
    answer: [
      `Each question shows its worked answer after you respond. In a real interview, talk through your setup before you give a number. How you get there counts for as much as the answer.`,
    ],
  },
  'mental-math': {
    title: `Mental math`, group: 'Drills', short: `Beat the clock. Wrong answers cost a point.`,
    ask: `Trading firms often open with a timed arithmetic test: 80 questions in 8 minutes, no calculator. A right answer is +1 and a wrong one is −1. Try the full test or a one-minute sprint.`,
    answer: [
      `Full marks on the long test means ten right answers a minute, or six seconds each.`,
      `Check the last digit and the size before doing the whole sum, since that often rules out three of the four choices. For ×, split a number: 17 × 24 = 17 × 25 − 17. For decimals, drop the points, multiply, then put them back.`,
      `With four choices and −1 for a miss, a blind guess loses half a point on average. Guess only when you’ve ruled out two.`,
    ],
  },
  'card-market': {
    title: `Card market`, group: 'Trading', short: `Quote the sum of four cards as they turn over.`,
    ask: `Four cards lie face down from a normal deck. Ace is 1, jack 11, queen 12, king 13. Make a market on their sum, trade, then one card turns over and you quote again. Half the time the trader facing you has already seen the next card.`,
    answer: [
      `The average card is 7, so four cards start at 28. After each card turns, add what you see to the average of the cards still in the deck. High cards coming out make the rest of the deck slightly lower.`,
      `Center on that number, then go wide. One card can move the sum by 6 either way, so a tight quote gets picked off by the trader who has seen it.`,
      `As in every market game, your job is to keep quoting sensibly when you learn something new. Move both prices, not just one.`,
    ],
  },
  'ace-king-queen': {
    title: `Ace, king, queen`, group: 'Strategy', short: `Three-card poker. When do you bluff, and when do you call?`,
    ask: `There are three cards: ace, king and queen. You and an opponent each ante $1 and get one. High card wins. The first player can bet $1 or check, and a check goes straight to showdown. Facing a bet, the second player calls or folds. You swap seats every hand.`,
    answer: [
      `Some choices are automatic. Bet every ace, never bet a king (only an ace calls it), never call with a queen, and always call with an ace.`,
      `The game is in the other two. With a queen, bluff 1 time in 3. That makes a king indifferent: calling costs $1 to win $3, so it needs to be good 1 time in 4.`,
      `With a king facing a bet, call 1 time in 3. That makes bluffing with a queen break even. Bluff or call more than that and a good opponent can take advantage.`,
    ],
  },
  'goal-suit': {
    title: `Goal suit`, group: 'Strategy', short: `Work out the hidden suit from the cards you can see.`,
    ask: `A 40-card deck has one suit of 12, one of 8 and two of 10, and you don’t know which is which. The goal suit is the other suit of the same color as the 12-card suit. From the cards you can see, which suit is the goal?`,
    answer: [
      `There are 12 possible decks: 4 choices for the long suit times 3 for the short one. Start with them equally likely and weigh each by how well it explains the cards you see.`,
      `The shortcut: find the suit you see most of. It’s probably the 12-card suit, so bet on the other suit of the same color. Seeing few of that partner suit makes it stronger, since the goal suit may have only 8.`,
      `This is the deduction at the heart of Figgie, the trading card game Jane Street invented. In the real game you also learn from what other players bid for.`,
    ],
  },
  'number-sequences': {
    title: `Number sequences`, group: 'Drills', short: `Spot the rule and give the next number.`,
    ask: `Eight sequences, each with a hidden rule. Type the next number. Timed versions of this test give you about a minute each.`,
    answer: [
      `Take differences first. If they’re constant or grow steadily, you’re done. If not, look at ratios.`,
      `Then try the usual suspects: two sequences woven together, each term built from the last two, squares or cubes with a small shift, and multiply-then-add.`,
      `If nothing fits in 45 seconds, move on.`,
    ],
  },
  'estimate-range': {
    title: `Estimate a range`, group: 'Trading', short: `Give a low and a high you’d stand behind.`,
    ask: `Six real quantities you probably don’t know exactly. For each one, give a low and a high that you’re 80% sure contain it. Tight ranges score more, but only if the true number is inside.`,
    answer: [
      `Build the estimate from things you do know, then set the range by how unsure each step is. An honest range is usually wider than your first instinct.`,
      `Aim to be right about 4 times in 5. Getting all six means you’re quoting too wide. Getting two means you’re overconfident.`,
      `In an interview the next line is often “make me a market on that.” Your range becomes a bid and an ask, and you have to trade on it.`,
    ],
  },
};
export const gameIds = Object.keys(games);

// How the skills in a round are grouped for scoring.
export const groups = {
  Stopping: 'Know when to stop',
  Strategy: 'Out-think the other side',
  Trading: 'Trade and bet',
  Drills: 'Quick drills',
};

// The question to answer before playing, as an interviewer would ask it. `a` is the answer (or
// every right answer), `tol` how near counts as right, `near` how near counts as close.
export const openers = {
  'three-rolls': { q: 'What is one hand worth, in dollars?', a: [14 / 3], tol: 0.07, near: 0.35, say: 'It’s worth $4.67.' },
  'roll-or-bank': { q: 'You should bank once the pot reaches how many dollars?', a: [15, 16], tol: 0, near: 2, say: 'Bank at $15. At exactly $15, rolling and banking are equal.' },
  'red-and-black': { q: 'What is this game worth, in dollars?', a: [2.6245], tol: 0.15, near: 0.7, say: 'It’s worth $2.62.' },
  'best-offer': { q: 'How many offers do you let go before you start choosing?', a: [7], tol: 0, near: 1, say: 'Let the first 7 go, then take the first one that beats them all.' },
  'race-to-100': { q: 'If you go first, what number do you open with?', a: [1], tol: 0, near: 0, say: 'Open with 1. That puts you on the 1, 12, 23… ladder to 100.' },
  'coins-in-a-line': { q: 'Which plan guarantees you never lose?', options: ['Take the bigger end every time', 'Take all the odd spots, or all the even ones', 'Copy your opponent’s side'], a: ['Take all the odd spots, or all the even ones'], say: 'Take all the odd spots or all the even ones, whichever adds up to more.' },
  'twelve-balls': { q: 'How many balls go on each side for the first weighing?', a: [4], tol: 0, near: 0, say: 'Four against four. It splits the 24 possibilities into three groups of 8.' },
  'two-eggs': { q: 'What is the fewest drops that always works?', a: [14], tol: 0, near: 2, say: 'It takes 14.' },
  'heads-tails-race': { q: 'Your opponent picks heads, heads, heads. What’s your best reply?', options: ['TTT', 'HHT', 'THH', 'HTH'], a: ['THH'], say: 'THH, which wins 7 times in 8.' },
  'three-doors': { q: 'If you always switch, how often do you win?', a: [2 / 3], tol: 0.011, near: 0.05, pct: true, say: 'Two times in three.' },
  'ace-king-queen': { q: 'You act first with a queen. How often should you bluff?', a: [1 / 3], tol: 0.02, near: 0.1, pct: true, say: 'One time in three.' },
  'goal-suit': { q: 'You can see 5 spades, 2 clubs, 2 hearts and 1 diamond. Which suit is most likely the goal?', options: ['Spades', 'Clubs', 'Hearts', 'Diamonds'], a: ['Clubs'], say: 'Clubs. Spades look like the 12-card suit, so the goal is the other black suit.' },
  'make-a-market': { q: 'Before any dice are rolled, what is fair value for the sum of five?', a: [17.5], tol: 0, near: 1, say: 'Fair value is 17.5, which is 3.5 for each die.' },
  'card-market': { q: 'Before any cards turn over, what is fair value for the sum of four?', a: [28], tol: 0, near: 2, say: 'Fair value is 28, because the average card is worth 7.' },
  'sixty-percent-coin': { q: 'What share of your money should you bet on each flip?', a: [0.2], tol: 0.005, near: 0.05, pct: true, say: 'Bet 20%, the chance of winning minus the chance of losing.' },
};
