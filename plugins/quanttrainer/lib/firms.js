// Firm tracks. `official` is what the firm itself has published. `reported` comes from candidates
// or prep sites and may be out of date. Nothing here is a leaked or confidential question.
export const firms = [
  {
    id: 'jane-street', name: 'Jane Street', mark: 'JS',
    official: 'Says its trading interviews should feel like a conversation, and publishes its own guide to probability, expected value and making markets. No finance background needed.',
    reported: 'Candidates describe betting games out loud, often starting with a stack of chips, such as making a market on the sum of several dice.',
    coach: 'Reward thinking out loud, fixing mistakes and asking why. Change one rule halfway through and ask what it does to the answer.',
    games: ['make-a-market', 'goal-suit', 'three-rolls', 'red-and-black', 'sixty-percent-coin', 'interview-questions'],
    mock: ['three-rolls', 'make-a-market', 'goal-suit', 'sixty-percent-coin'],
    sources: [['Jane Street: trading interviews', 'https://janestreet.com/trading-interviews'], ['Jane Street: Probability & Markets', 'https://www.janestreet.com/probability-markets/'], ['Figgie: how to play', 'https://figgie.com/how-to-play'], ['Candidate report, Glassdoor', 'https://www.glassdoor.co.uk/Interview/Jane-Street-Interview-E255549-RVW819908.htm']],
  },
  {
    id: 'citadel', name: 'Citadel Securities', mark: 'CS',
    official: null,
    reported: 'Candidates describe a timed online test on probability, then interviews with market-making games, such as the sum of two dice or the price of a bottle of water.',
    coach: 'Keep a fast, businesslike pace. Ask for a two-sided price on everything, then move the facts and ask for a new one.',
    games: ['make-a-market', 'estimate-range', 'interview-questions', 'roll-or-bank', 'sixty-percent-coin'],
    mock: ['interview-questions', 'make-a-market', 'estimate-range', 'roll-or-bank'],
    note: 'Citadel Securities (the market maker) and Citadel (the hedge fund) are separate firms. This track follows the market maker.',
    sources: [['Candidate reports, Glassdoor (1)', 'https://www.glassdoor.com/Interview/Citadel-Securities-Interview-E1443495-RVW70806010.htm'], ['Candidate reports, Glassdoor (2)', 'https://www.glassdoor.com/Interview/Citadel-Securities-Interview-E1443495-RVW40293816.htm'], ['TraderMath: Citadel Securities guide', 'https://www.tradermath.org/articles/citadel-securities-interview-guide']],
  },
  {
    id: 'optiver', name: 'Optiver', mark: 'OP',
    official: 'Says its process starts with an online assessment, followed by behavioral and technical interviews.',
    reported: 'Candidates describe 80 arithmetic questions in 8 minutes, number sequences, quick probability questions and reaction games, then trading games such as the sum of face-down cards.',
    coach: 'Make speed matter. Time every answer, penalize guesses and move straight on.',
    games: ['mental-math', 'number-sequences', 'interview-questions', 'card-market', 'estimate-range'],
    mock: ['mental-math', 'number-sequences', 'interview-questions', 'card-market'],
    sources: [['Optiver: US campus recruiting Q&A', 'https://optiver.com/careers/us-campus-recruiting-faqs-2/'], ['Candidate report, Glassdoor (1)', 'https://www.glassdoor.co.in/Interview/Optiver-Interview-E243355-RVW78547750.htm'], ['Candidate report, Glassdoor (2)', 'https://fr.glassdoor.ch/Entretien/Optiver-Entretien-E243355-RVW69178505.htm']],
  },
  {
    id: 'sig', name: 'Susquehanna (SIG)', mark: 'SIG',
    official: 'Says traders learn probability, odds and game theory by regularly playing strategic games with senior traders.',
    reported: 'Candidates describe probability and expected value questions with a strong lean toward game theory, and being asked whether they play poker.',
    coach: 'Ask what the other player is thinking. After every answer, ask how it changes against a smarter or a weaker opponent.',
    games: ['ace-king-queen', 'coins-in-a-line', 'race-to-100', 'heads-tails-race', 'sixty-percent-coin', 'interview-questions'],
    mock: ['interview-questions', 'ace-king-queen', 'coins-in-a-line', 'sixty-percent-coin'],
    sources: [['SIG: trading careers', 'https://sig.com/careers/trading/'], ['SIG: campus trading program', 'https://sig.com/campus-programs/trading/'], ['Candidate report, Glassdoor', 'https://www.glassdoor.co.in/Interview/Susquehanna-International-Group-Interview-E24446-RVW101165338.htm']],
  },
  {
    id: 'imc', name: 'IMC Trading', mark: 'IMC',
    official: null,
    reported: 'Candidates describe online cognitive games, brainteasers and market-making games, including one that starts from a rough estimate.',
    coach: 'Start from an estimate, turn it into a market, then trade against it and ask how the candidate would manage the position.',
    games: ['estimate-range', 'make-a-market', 'number-sequences', 'mental-math', 'two-eggs', 'twelve-balls'],
    mock: ['mental-math', 'estimate-range', 'make-a-market', 'two-eggs'],
    sources: [['Candidate report, Glassdoor (1)', 'https://www.glassdoor.ca/Interview/IMC-Trading-Interview-E278100-RVW100401237.htm'], ['Candidate report, Glassdoor (2)', 'https://www.glassdoor.co.uk/Interview/IMC-Trading-Interview-E278100-RVW81462119.htm'], ['Quantt: online assessments by firm', 'https://www.quantt.co.uk/resources/quant-online-assessments-guide']],
  },
  {
    id: 'drw', name: 'DRW', mark: 'DRW',
    official: null,
    reported: 'Candidates describe betting games on four face-down cards, re-quoting as each one turns over. Prep sites add game theory such as ace-king-queen poker and Penney’s game.',
    coach: 'Follow every game with a probability question about it, and push for the reason behind each price.',
    games: ['card-market', 'ace-king-queen', 'heads-tails-race', 'interview-questions', 'best-offer'],
    mock: ['interview-questions', 'card-market', 'ace-king-queen', 'heads-tails-race'],
    sources: [['Candidate reports, Glassdoor', 'https://clear.glassdoor.nl/Interview/DRW-Interview-E235115-RVW695199.htm'], ['QuantVault: DRW process', 'https://quantvault.org/drw-interview-process.html']],
  },
  {
    id: 'five-rings', name: 'Five Rings', mark: '5R',
    official: null,
    reported: 'Candidates describe one long probability question with many parts, card games, and analyzing how a game turns out.',
    coach: 'Stay on one problem and keep extending it. Ask for the general case after every specific answer.',
    games: ['red-and-black', 'three-rolls', 'roll-or-bank', 'best-offer', 'interview-questions'],
    mock: ['three-rolls', 'roll-or-bank', 'red-and-black', 'interview-questions'],
    sources: [['Candidate reports, Glassdoor (1)', 'https://www.glassdoor.com/Interview/Five-Rings-Interview-E375785-RVW91772844.htm'], ['Candidate reports, Glassdoor (2)', 'https://www.glassdoor.sg/Interview/Five-Rings-Interview-E375785-RVW78331210.htm']],
  },
  {
    id: 'akuna', name: 'Akuna Capital', mark: 'AK',
    official: null,
    reported: 'Prep sites describe an eight-minute math test early on and a live trading game later. Public detail is thin, so treat this track as a starting point.',
    coach: 'Open with speed, then slow down for options intuition and a market-making game.',
    games: ['mental-math', 'number-sequences', 'make-a-market', 'interview-questions'],
    mock: ['mental-math', 'interview-questions', 'make-a-market'],
    sources: [['techinterview.org: prop trading articles', 'https://www.techinterview.org/post/tag/prop-trading/']],
  },
];
export const DISCLAIMER = 'QuantTrainer is an independent study project. It is not affiliated with, endorsed by or sponsored by any firm named here. Firm names are used only to describe what each has published or what candidates have reported. Interview formats change.';

export const credits = [
  { title: 'Interface', items: [
    ['shadcn/ui', 'https://ui.shadcn.com', 'Component patterns for buttons, badges, cards and lists. MIT.'],
    ['Radix Primitives', 'https://www.radix-ui.com', 'Accessible accordion, dialog, progress bar and segmented control. MIT.'],
    ['RareUI by Swapnil Kalambe', 'https://rareui.in', 'Inspired the floating navigation and the press-and-hold button. Built from scratch here, with no RareUI code.'],
    ['Apple Human Interface Guidelines', 'https://developer.apple.com/design/human-interface-guidelines', 'The principles behind the layout, type and grouped lists. Not affiliated with Apple.'],
    ['Motion', 'https://motion.dev', 'Animation. MIT.'],
    ['Lucide', 'https://lucide.dev', 'Icons. ISC.'],
    ['React', 'https://react.dev', 'MIT.'], ['Tailwind CSS', 'https://tailwindcss.com', 'MIT.'], ['Vite', 'https://vite.dev', 'MIT.'],
  ] },
  { title: 'The book', items: [
    ['A Practical Guide to Quantitative Finance Interviews, by Xinfeng Zhou', null, 'The inspiration for this project. Topics overlap, but every question here is worded from scratch and none of the book’s text is used. If this helps you, buy the book.'],
  ] },
  { title: 'Ideas behind the games', items: [
    ['Penney’s game', null, 'Walter Penney, 1969. Odds worked out with John Conway’s method.'],
    ['The Kelly criterion', null, 'J. L. Kelly Jr., 1956.'],
    ['Figgie', 'https://figgie.com/how-to-play', 'The card game invented at Jane Street in 2013. Goal suit practices one deduction from it.'],
    ['Classic puzzles', null, 'Monty Hall, the secretary problem, twelve balls, two eggs and the rest are long-standing puzzles shared by everyone who teaches probability.'],
  ] },
];
