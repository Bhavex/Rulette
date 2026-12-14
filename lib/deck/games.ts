export type Vibe = "classic" | "party" | "strategy";

export type DeckVariation = { name: string; rule: string; twist?: boolean };

export type DeckGame = {
  id: string;
  name: string;
  aka?: string;
  origin: string;
  tagline: string;
  vibe: Vibe;
  style: string;
  players: { min: number; max: number; best: number[] };
  twoDecksFrom?: number;
  jokers: "needed" | "optional" | "none";
  minutes: number;
  teams?: boolean;
  needs?: string;
  deal: string[];
  goal: string;
  turn: string[];
  scoring: string;
  scoreUnit: string;
  lowestWins: boolean;
  scoreStep: number;
  variations: DeckVariation[];
  faq: { q: string; a: string }[];
  tip: string;
};

export const DECK_GAMES: DeckGame[] = [
  {
    id: "bhabhi",
    name: "Bhabhi",
    aka: "Get Away · Gadha Ladan · Thulla",
    origin: "India",
    tagline: "Dump your cards before the table dumps them on you.",
    vibe: "party",
    style: "Shedding",
    players: { min: 3, max: 8, best: [4, 5, 6] },
    jokers: "none",
    minutes: 15,
    deal: ["Shuffle one deck and deal every card out, one at a time. Some players may get one extra card."],
    goal: "Get rid of all your cards. The last player still holding cards is the Bhabhi.",
    turn: [
      "Whoever holds the Ace of spades leads it to start the first trick.",
      "Going around, everyone must play a card of the suit that was led if they have one.",
      "If everyone follows suit, the trick is set aside and whoever played the highest card leads next.",
      "If you can't follow suit, play any card. That's a thulla, and the trick stops at once.",
      "After a thulla, whoever played the highest card of the led suit picks up every card in the trick and leads next.",
      "When your hand is empty you're out and safe. Play continues without you.",
    ],
    scoring: "The last player left holding cards gets 1 loss. Play a few hands; fewest losses wins.",
    scoreUnit: "losses",
    lowestWins: true,
    scoreStep: 1,
    variations: [
      { name: "Two decks", rule: "For 7 or 8 players, shuffle two decks together. If two identical cards land in one trick, the one played first counts higher." },
      { name: "Open first trick", rule: "No thulla is allowed in the very first trick: players without the suit just discard and nobody picks up." },
      { name: "Revenge card", rule: "Whoever picks up after a thulla hands one card of their choice to the player who played the thulla.", twist: true },
    ],
    faq: [
      { q: "Can I play a thulla if I still have the suit?", a: "No. You must follow suit if you can. If you're caught, you pick up that trick." },
      { q: "Who leads after a trick is set aside?", a: "The player who played the highest card of the suit that was led." },
      { q: "Which card is highest?", a: "Ace is high, then King, Queen, Jack, 10 down to 2." },
      { q: "What if I play my last card and the trick gets picked up?", a: "If someone else picks it up, you're out and safe. If you're the one picking up, you're back in." },
    ],
    tip: "Hold on to a few high cards: they let you pick up small tricks and control who leads.",
  },
  {
    id: "badam-saat",
    name: "Badam Saat",
    aka: "Sevens · Fan Tan",
    origin: "India",
    tagline: "Build the suits out from the sevens. Block your friends while you do it.",
    vibe: "classic",
    style: "Layout building",
    players: { min: 3, max: 8, best: [4, 5] },
    jokers: "none",
    minutes: 15,
    deal: ["Deal the whole deck out. Some players may get one extra card."],
    goal: "Be the first to play all your cards onto the table.",
    turn: [
      "Whoever holds the 7 of hearts plays it in the middle to start.",
      "On your turn, play one card that fits the layout: any 7 starts a new suit row.",
      "Otherwise, play the next card up or down in a row that's already started: 6 or 8 next to a 7, then 5 or 9, and so on.",
      "Each row grows down to the Ace and up to the King.",
      "If you can play, you must. If you can't, say pass.",
    ],
    scoring: "The first player out wins the hand. Everyone else gets 1 penalty point for every card left in their hand. Lowest total wins.",
    scoreUnit: "penalty",
    lowestWins: true,
    scoreStep: 1,
    variations: [
      { name: "Heavy faces", rule: "Kings, Queens, Jacks and Aces left in your hand count 2 penalty points each." },
      { name: "Any seven starts", rule: "The player left of the dealer starts with any 7, not only the 7 of hearts." },
      { name: "Sneaky pass", rule: "Twice per hand, you may pass even when you could play. Use it to block a row.", twist: true },
    ],
    faq: [
      { q: "Can I pass when I have a card I could play?", a: "Not in the normal rules. You must play if you can." },
      { q: "Can I play a 9 before the 8 is down?", a: "No. Rows grow one card at a time from the 7." },
      { q: "Is Ace high or low here?", a: "Low. Each row runs Ace up to King with the 7 in the middle." },
    ],
    tip: "Hang on to the 7s and the cards next to them: you control which rows open up.",
  },
  {
    id: "bluff",
    name: "Bluff",
    aka: "Cheat · I Doubt It",
    origin: "Worldwide",
    tagline: "Lie with a straight face. Call out the liars.",
    vibe: "party",
    style: "Bluffing",
    players: { min: 3, max: 10, best: [4, 5, 6] },
    twoDecksFrom: 7,
    jokers: "optional",
    minutes: 15,
    deal: ["Deal the whole deck out. For 7 or more players, shuffle two decks together."],
    goal: "Be the first to get rid of all your cards.",
    turn: [
      "The player left of the dealer puts 1 to 4 cards face down in the middle and says \"one Ace\", \"two Aces\" and so on.",
      "The next player must claim 2s, then 3s, and so on up to Kings, then back to Aces.",
      "You can lie about what you put down.",
      "Before the next player plays, anyone may shout \"Bluff!\"",
      "Flip the cards just played. If any isn't the claimed rank, the player who played them takes the whole pile. If they were all true, the caller takes it.",
      "You win when your last cards are played and nobody catches you.",
    ],
    scoring: "The first player to empty their hand wins the hand and scores 1.",
    scoreUnit: "wins",
    lowestWins: false,
    scoreStep: 1,
    variations: [
      { name: "Indian style", rule: "The leader names any rank. Everyone after either adds cards claimed as that rank or passes. When everyone passes, the pile is set aside and the last player to add cards leads a new rank." },
      { name: "Jokers wild", rule: "Jokers count as whatever rank is being claimed." },
      { name: "Costly call", rule: "A wrong \"Bluff!\" call takes the pile and also skips their next turn.", twist: true },
    ],
    faq: [
      { q: "How many cards can I put down?", a: "1 to 4 with one deck, up to 8 with two decks." },
      { q: "Two people called Bluff at once. Who counts?", a: "Whoever said it first. If you truly can't tell, the player closer to the left of the one who played." },
      { q: "When exactly have I won?", a: "Only once your final cards survive: the next player plays or nobody calls Bluff." },
      { q: "Do I have to play if I have none of the rank?", a: "Yes, you must put down at least one card. That's when you bluff." },
    ],
    tip: "Tell the truth early. A clean record makes your big bluffs later much easier to sell.",
  },
  {
    id: "judgement",
    name: "Judgement",
    aka: "Kachuful · Oh Hell",
    origin: "India · UK",
    tagline: "Predict exactly how many tricks you'll take. Not one more.",
    vibe: "strategy",
    style: "Trick-taking",
    players: { min: 3, max: 7, best: [4, 5] },
    jokers: "none",
    minutes: 30,
    deal: [
      "Round 1: deal 7 cards each (5 each if 7 players play).",
      "Each later round, deal one card fewer, down to 1 card.",
      "Trump rotates every round: spades, diamonds, clubs, hearts, then repeat.",
    ],
    goal: "Win exactly the number of tricks you call each round.",
    turn: [
      "Look at your hand. Starting left of the dealer, each player says how many tricks they will win.",
      "The dealer calls last and can't make the total of all calls equal the number of cards each player holds.",
      "The player left of the dealer leads. Everyone must follow suit if they can.",
      "The highest trump wins the trick. With no trump in it, the highest card of the suit led wins.",
      "Whoever wins a trick leads the next one.",
    ],
    scoring: "Make your call exactly: 10 points plus your call. Miss it, even by one: 0. Most points after the last round wins.",
    scoreUnit: "points",
    lowestWins: false,
    scoreStep: 10,
    variations: [
      { name: "Kachuful up and down", rule: "Go 1 card, 2 cards, up to 7, then back down to 1." },
      { name: "No-trump round", rule: "Every fifth round has no trump: only the suit led can win." },
      { name: "Blind call", rule: "Once per game, call before you look at your hand. Make it and score double.", twist: true },
    ],
    faq: [
      { q: "Can I call zero?", a: "Yes. Win no tricks at all and you score 10." },
      { q: "Why can't the dealer make the calls add up?", a: "So at least one player must miss each round. That's what makes the game tense." },
      { q: "Can I play a trump if I have the suit led?", a: "No. Follow suit if you can; trump only when you're out of that suit." },
    ],
    tip: "Count how many cards in the trump suit have been played. It tells you which of your cards are still safe winners.",
  },
  {
    id: "rummy",
    name: "Indian Rummy",
    aka: "13-card Rummy",
    origin: "India",
    tagline: "Draw, discard, and race to a perfect hand of sets and sequences.",
    vibe: "strategy",
    style: "Melding",
    players: { min: 2, max: 6, best: [2, 3, 4] },
    twoDecksFrom: 3,
    jokers: "optional",
    minutes: 20,
    deal: [
      "Deal 13 cards to each player. For 3 or more players, shuffle two decks together with their jokers.",
      "Put the rest face down as the stock. Turn its top card face up to start the discard pile.",
      "Turn one more card from the stock and tuck it face up under the stock. Every card of that rank is a wild joker, along with printed jokers.",
    ],
    goal: "Arrange all 13 cards into valid groups and declare first.",
    turn: [
      "Draw one card: the top of the stock or the top of the discard pile.",
      "Discard one card face up on the discard pile.",
      "Groups are sequences (3 or more cards of one suit in order) or sets (3 or 4 cards of one rank in different suits).",
      "To declare, you need at least two sequences, and one must be pure: no joker standing in for a card.",
      "Place your 14th card face down to declare, then show your hand.",
    ],
    scoring: "The winner scores 0. Everyone else counts their ungrouped cards: picture cards and Aces 10, number cards their face value, up to 80. With no pure sequence, every card counts. Lowest total wins.",
    scoreUnit: "points",
    lowestWins: true,
    scoreStep: 10,
    variations: [
      { name: "Pool 101", rule: "Keep a running total. A player who reaches 101 is out; the last player left wins." },
      { name: "Drop", rule: "Before your first draw, you may drop out of the hand for 20 points. After that, a drop costs 40." },
      { name: "Printed jokers only", rule: "No cut joker: only the printed jokers are wild." },
    ],
    faq: [
      { q: "Can a sequence go Q-K-A or A-2-3?", a: "Yes to both. But it can't wrap around, like K-A-2." },
      { q: "Can a set have two cards of the same suit?", a: "No. Each card in a set must be a different suit." },
      { q: "If I use a wild joker as its own card, is the sequence still pure?", a: "Yes. A joker used as the actual card it is counts as natural." },
      { q: "What if I declare wrongly?", a: "Usually the wrong declarer scores the full 80 and play continues. Agree on this before you start." },
    ],
    tip: "Build your pure sequence first. Without it, even a nearly perfect hand counts in full.",
  },
  {
    id: "twenty-nine",
    name: "29",
    aka: "Twenty-nine",
    origin: "India",
    tagline: "Bid, hide the trump, and outplay the other team.",
    vibe: "strategy",
    style: "Trick-taking · Teams",
    players: { min: 4, max: 4, best: [4] },
    jokers: "none",
    minutes: 30,
    teams: true,
    deal: [
      "Use only J, 9, A, 10, K, Q, 8 and 7 of each suit: 32 cards. Partners sit opposite each other.",
      "Card order in each suit, high to low: J, 9, A, 10, K, Q, 8, 7.",
      "Card points: J is 3, 9 is 2, A is 1, 10 is 1, the rest 0. The deck holds 28 points.",
      "Deal 4 cards each.",
    ],
    goal: "As the bidding team, collect at least as many card points as you bid. Otherwise, stop the bidders.",
    turn: [
      "Bid in turn from 16 up to 28, or pass. The highest bidder wins.",
      "The winning bidder picks a trump suit secretly by placing one card of that suit face down.",
      "Deal 4 more cards each, so everyone holds 8.",
      "The player left of the dealer leads. Everyone must follow suit if they can.",
      "If you can't follow suit, you may ask for trump to be shown. From then on, trump beats every other suit.",
      "Highest trump wins the trick, otherwise the highest card of the suit led. The winner leads next.",
    ],
    scoring: "If the bidding team collects at least their bid in card points, they win 1 game point. If not, they lose 1. The first team to 6 game points wins.",
    scoreUnit: "game points",
    lowestWins: false,
    scoreStep: 1,
    variations: [
      { name: "Pair", rule: "Holding King and Queen of trump after trump is shown lets your team lower its target by 4, or raise the other team's by 4." },
      { name: "Double", rule: "After bidding, the other team can double: the result counts 2 game points either way." },
      { name: "Open trump", rule: "Trump is shown right after bidding. Easier for new players.", twist: true },
    ],
    faq: [
      { q: "Why is it called 29 when the deck holds 28?", a: "Older versions counted one extra point for the last trick. Most tables now play to 28." },
      { q: "Can I ask for trump if I can follow suit?", a: "No. Only when you have no card of the suit led." },
      { q: "Is the 9 really higher than the Ace?", a: "Yes. In 29, Jack is highest, then 9, then Ace, then 10." },
    ],
    tip: "Your partner's bid tells you about their hand. A high bid usually means they hold Jacks.",
  },
  {
    id: "mendikot",
    name: "Mendikot",
    aka: "Mindi · Mendi Coat",
    origin: "India",
    tagline: "Hunt the tens with your partner.",
    vibe: "strategy",
    style: "Trick-taking · Teams",
    players: { min: 4, max: 4, best: [4] },
    jokers: "none",
    minutes: 20,
    teams: true,
    deal: ["Partners sit opposite each other. Deal all 52 cards: 13 each."],
    goal: "Win tricks that hold tens. The team with 3 or 4 tens wins the hand.",
    turn: [
      "The player left of the dealer leads. Everyone must follow suit if they can.",
      "The first time a player can't follow suit, the card they play sets trump for the rest of the hand.",
      "The highest trump wins the trick, otherwise the highest card of the suit led. Ace is high.",
      "The winner of each trick leads the next.",
    ],
    scoring: "The team that captures 3 or 4 tens wins the hand: 1 point. All four tens is a Mendikot: 2 points. All 13 tricks is a whitewash: 3 points. If each team has 2 tens, the team with 7 or more tricks wins.",
    scoreUnit: "points",
    lowestWins: false,
    scoreStep: 1,
    variations: [
      { name: "Band hukum", rule: "The player right of the dealer picks a card face down; its suit becomes trump, revealed when someone first can't follow suit." },
      { name: "Six players", rule: "Remove the 2s and play three teams of two, or two teams of three sitting alternately." },
      { name: "Ten hunt", rule: "A trick holding two tens counts as a Mendikot point on its own.", twist: true },
    ],
    faq: [
      { q: "When does trump get decided?", a: "In cut hukum, the first card played by someone who can't follow suit sets trump." },
      { q: "What if both teams have two tens?", a: "Count tricks. The team with 7 or more wins the hand." },
    ],
    tip: "Lead high cards in a suit when your partner is likely holding that ten.",
  },
  {
    id: "crazy-eights",
    name: "Crazy Eights",
    origin: "Worldwide",
    tagline: "Match the card, change the suit, empty your hand.",
    vibe: "classic",
    style: "Shedding",
    players: { min: 2, max: 7, best: [3, 4, 5] },
    twoDecksFrom: 6,
    jokers: "optional",
    minutes: 15,
    deal: [
      "Deal 7 cards each with 2 players, 5 each with more. For 6 or more players, use two decks.",
      "Put the rest face down as the stock and turn the top card face up to start the discard pile.",
    ],
    goal: "Be the first to play all your cards.",
    turn: [
      "Play one card that matches the top discard by suit or by rank.",
      "8s are wild: play an 8 at any time and name the next suit.",
      "If you can't play, draw from the stock until you can, or until the stock runs out.",
      "The first player to empty their hand wins the hand.",
    ],
    scoring: "The winner of each hand scores 1. Most wins after the agreed number of hands takes it.",
    scoreUnit: "wins",
    lowestWins: false,
    scoreStep: 1,
    variations: [
      { name: "Draw two", rule: "A 2 makes the next player draw two, unless they play a 2 of their own to pass it on." },
      { name: "Skip and reverse", rule: "A Jack skips the next player. A Queen reverses direction." },
      { name: "Last card call", rule: "Say \"last card\" when you're down to one. Forget, and you draw two.", twist: true },
    ],
    faq: [
      { q: "Can I play an 8 even if I could match?", a: "Yes. An 8 can be played any time you choose." },
      { q: "What if the stock runs out?", a: "Shuffle the discard pile, except its top card, to make a new stock." },
    ],
    tip: "Save your 8s for when you're stuck. Playing one early wastes your escape card.",
  },
  {
    id: "go-fish",
    name: "Go Fish",
    origin: "Worldwide",
    tagline: "Ask, fish and collect sets of four.",
    vibe: "classic",
    style: "Collecting",
    players: { min: 2, max: 6, best: [3, 4] },
    jokers: "none",
    minutes: 10,
    deal: ["Deal 7 cards each with 2 or 3 players, 5 each with more. Spread the rest face down in the middle as the pond."],
    goal: "Collect the most books: all four cards of one rank.",
    turn: [
      "Ask one player for a rank you already hold: \"Do you have any 7s?\"",
      "If they do, they hand over all of them and you ask again.",
      "If not, they say \"Go fish\" and you draw one card from the pond.",
      "If you draw the rank you asked for, show it and ask again. Otherwise your turn ends.",
      "Whenever you have all four of a rank, lay the book face up in front of you.",
    ],
    scoring: "When all books are made, each player scores 1 per book. Most books wins.",
    scoreUnit: "books",
    lowestWins: false,
    scoreStep: 1,
    variations: [
      { name: "Pairs", rule: "Books are pairs instead of four of a kind. Faster for young players." },
      { name: "Lie once", rule: "Each player may say \"Go fish\" once per game while holding the card. Get caught and you give away a book.", twist: true },
    ],
    faq: [
      { q: "Can I ask for a rank I don't hold?", a: "No. You must hold at least one card of the rank you ask for." },
      { q: "What if my hand runs out?", a: "Draw 5 from the pond and keep playing. If the pond is empty, you're done." },
    ],
    tip: "Remember what others asked for: they're holding that rank.",
  },
  {
    id: "old-maid",
    name: "Old Maid",
    origin: "Worldwide",
    tagline: "Pair up and pass. Don't get stuck with the lonely queen.",
    vibe: "party",
    style: "Pairing",
    players: { min: 2, max: 8, best: [3, 4, 5, 6] },
    jokers: "none",
    minutes: 10,
    deal: ["Take out the Queen of clubs. Deal all remaining cards. Everyone discards any pairs face up."],
    goal: "Get rid of your cards in pairs, and don't end up with the last Queen.",
    turn: [
      "Fan your cards face down toward the player on your left.",
      "They pick one card without looking and discard any pair it makes.",
      "Then they fan their cards to the next player, and so on around the table.",
      "Players with no cards left are safe.",
    ],
    scoring: "The player left holding the unpaired Queen gets 1 loss. Fewest losses wins.",
    scoreUnit: "losses",
    lowestWins: true,
    scoreStep: 1,
    variations: [
      { name: "Joker maid", rule: "Keep all four Queens and add one joker. The joker is the Old Maid." },
      { name: "Poker face", rule: "The player holding the Queen may shuffle their fan once per turn while the picker watches.", twist: true },
    ],
    faq: [
      { q: "What counts as a pair?", a: "Any two cards of the same rank, whatever the suit." },
      { q: "Can I rearrange my fan?", a: "Yes, shuffle it whenever you like before someone picks." },
    ],
    tip: "Watch faces when someone picks from you. The Queen is hard to hide.",
  },
  {
    id: "spoons",
    name: "Spoons",
    origin: "Worldwide",
    tagline: "Four of a kind, then grab a spoon before they're gone.",
    vibe: "party",
    style: "Speed · Grabbing",
    players: { min: 3, max: 10, best: [4, 5, 6, 7] },
    jokers: "none",
    minutes: 10,
    needs: "Spoons, pens or coins in the middle: one fewer than the number of players",
    deal: ["Put the spoons in the middle within everyone's reach. Deal 4 cards each. The dealer keeps the rest as a stack."],
    goal: "Collect four of a kind, and never be the player left without a spoon.",
    turn: [
      "The dealer draws a card and passes one card face down to the left. Everyone else takes the card from their right and passes one to their left. The last player drops their card on a discard pile.",
      "Keep passing fast: always hold exactly 4 cards.",
      "When you have four of a kind, quietly take a spoon.",
      "As soon as any spoon is gone, everyone may grab one.",
      "The player left without a spoon loses the round.",
    ],
    scoring: "The player left without a spoon gets 1 letter of S-P-O-O-N. Spell the whole word and you're out. The last player in wins.",
    scoreUnit: "letters",
    lowestWins: true,
    scoreStep: 1,
    variations: [
      { name: "Sneaky first", rule: "Taking the first spoon must be done silently and slowly. If someone sees you, you only keep it if you really have four of a kind." },
      { name: "Bring the table", rule: "Use objects from your Rulette table instead of spoons: coins, caps, pens.", twist: true },
    ],
    faq: [
      { q: "What if I grab a spoon without four of a kind?", a: "If you took the first spoon without a set, you take the letter instead." },
      { q: "Is grabbing hard allowed?", a: "Grab, don't snatch from hands. Whoever touches a spoon first keeps it." },
    ],
    tip: "Watch the spoons, not just your cards. Someone always moves first.",
  },
  {
    id: "slapjack",
    name: "Slapjack",
    origin: "Worldwide",
    tagline: "Flip fast. Slap the Jack first.",
    vibe: "party",
    style: "Speed",
    players: { min: 2, max: 8, best: [3, 4, 5] },
    jokers: "none",
    minutes: 10,
    deal: ["Deal all cards face down into one pile per player. Don't look at your pile."],
    goal: "Win every card, or hold the most when time is up.",
    turn: [
      "In turn, flip the top card of your pile face up onto a centre pile, turning it away from you so you see it last.",
      "When a Jack lands, everyone races to slap it. The first hand on it takes the whole centre pile.",
      "Slap anything that isn't a Jack and you give one card to the player who flipped.",
      "Run out of cards and you get one chance to slap the next Jack to get back in.",
    ],
    scoring: "Set a timer for 10 minutes. The player holding the most cards wins the round and scores 1.",
    scoreUnit: "wins",
    lowestWins: false,
    scoreStep: 1,
    variations: [
      { name: "Doubles", rule: "Also slap when two cards of the same rank land one after the other." },
      { name: "Sandwich", rule: "Also slap when a card lands on one of the same rank with one card between them." },
      { name: "Gentle slaps", rule: "Flat hands only and no rings. The first full palm counts.", twist: true },
    ],
    faq: [
      { q: "Two hands landed together. Who wins?", a: "The hand underneath, touching the cards, wins." },
      { q: "Can I look at my card before flipping?", a: "No. Flip it away from you so everyone sees it at the same time." },
    ],
    tip: "Keep your slapping hand close to the pile and flip with the other.",
  },
  {
    id: "president",
    name: "President",
    aka: "Scum · Kings",
    origin: "Worldwide",
    tagline: "Climb from Scum to President, then make them pay.",
    vibe: "party",
    style: "Climbing",
    players: { min: 4, max: 8, best: [5, 6] },
    twoDecksFrom: 7,
    jokers: "optional",
    minutes: 20,
    deal: ["Deal all cards out. For 7 or 8 players, use two decks. Card order, low to high: 3, 4, 5 up to King, Ace, then 2 highest."],
    goal: "Get rid of your cards first to become President.",
    turn: [
      "The leader plays a single card, a pair, three or four of one rank.",
      "Each next player must play the same number of cards of a higher rank, or pass.",
      "When everyone passes, the last player to play clears the pile and leads anything new.",
      "Finish order sets ranks: first is President, last is Scum.",
      "Next hand, Scum gives their 2 best cards to the President, who gives back any 2.",
    ],
    scoring: "Each hand, the President scores 2 and the second player out scores 1. Most points wins.",
    scoreUnit: "points",
    lowestWins: false,
    scoreStep: 1,
    variations: [
      { name: "Revolution", rule: "Playing four of a kind flips the order: low cards beat high until the next four of a kind." },
      { name: "Skip", rule: "Matching the rank just played skips the next player." },
      { name: "Throne room", rule: "The President picks where everyone sits for the next hand.", twist: true },
    ],
    faq: [
      { q: "Can I pass and play later in the same pile?", a: "Yes, passing only skips your current turn." },
      { q: "What do jokers do?", a: "If you use them, jokers beat everything, even 2s." },
    ],
    tip: "Keep one 2 to take back the lead when you need it.",
  },
  {
    id: "hearts",
    name: "Hearts",
    origin: "Worldwide",
    tagline: "Dodge every heart and the Queen of spades, or take them all.",
    vibe: "strategy",
    style: "Trick-avoiding",
    players: { min: 3, max: 6, best: [4] },
    jokers: "none",
    minutes: 30,
    deal: ["Deal all cards: 13 each with 4 players. With 3 players remove the 2 of diamonds. With 5, remove the 2 of diamonds and 2 of spades. With 6, also remove the 3 of diamonds and 3 of spades."],
    goal: "Take as few penalty points as possible.",
    turn: [
      "Before each hand, pass 3 cards: left, then right, then across, then no pass, and repeat.",
      "The player with the 2 of clubs leads it. Everyone must follow suit if they can.",
      "The highest card of the suit led wins the trick, and its winner leads next. Ace is high.",
      "Hearts can't be led until a heart has been played on another suit.",
    ],
    scoring: "Each heart you win is 1 point; the Queen of spades is 13. Take all 13 hearts and the Queen and everyone else gets 26 instead. Play to 100; lowest total wins.",
    scoreUnit: "points",
    lowestWins: true,
    scoreStep: 13,
    variations: [
      { name: "Jack bonus", rule: "Winning the Jack of diamonds takes 10 points off your score." },
      { name: "No passing", rule: "Skip passing for a faster game." },
      { name: "Queen hunt", rule: "Whoever takes the Queen of spades leads the next trick with any card, even a heart.", twist: true },
    ],
    faq: [
      { q: "Can I play the Queen of spades on the first trick?", a: "No penalty cards on the first trick in most rules." },
      { q: "What is shooting the moon?", a: "Taking every heart and the Queen of spades. Then everyone else gets 26 and you get 0." },
    ],
    tip: "Get rid of a whole suit early, then dump the Queen of spades when that suit is led.",
  },
  {
    id: "speed",
    name: "Speed",
    aka: "Spit",
    origin: "Worldwide",
    tagline: "Two players, no turns, pure speed.",
    vibe: "party",
    style: "Speed",
    players: { min: 2, max: 2, best: [2] },
    jokers: "none",
    minutes: 10,
    deal: [
      "Each player gets a 15-card face-down draw pile and a 5-card hand.",
      "Put two cards face down in the middle, and a face-down pile of 5 beside each of them.",
    ],
    goal: "Be the first to get rid of all your cards.",
    turn: [
      "Both say \"go\" and flip the two middle cards at the same time.",
      "With no turns, play any card one higher or one lower than either middle card. Suit doesn't matter; King and Ace connect.",
      "Refill your hand to 5 from your draw pile as you play.",
      "If neither player can play, both flip a new card from the side piles onto the middle at once.",
      "The first player out of cards slaps the smaller middle pile and says \"Speed!\"",
    ],
    scoring: "The winner of each game scores 1. Best of five takes it.",
    scoreUnit: "wins",
    lowestWins: false,
    scoreStep: 1,
    variations: [
      { name: "Suit lock", rule: "Cards must also match the colour of the card they're played on." },
      { name: "Hand of 4", rule: "Hold only 4 cards for a harder, faster game.", twist: true },
    ],
    faq: [
      { q: "Can I play two cards in a row?", a: "Yes. There are no turns: play as fast as you can." },
      { q: "Do the side piles run out?", a: "If they do, shuffle the middle piles together and make new side piles." },
    ],
    tip: "Look for runs in your hand: 5, 6, 7 can go down in one burst.",
  },
  {
    id: "goofspiel",
    name: "Goofspiel",
    aka: "Game of Pure Strategy",
    origin: "Worldwide",
    tagline: "Secret bids for every prize. Pure mind games.",
    vibe: "strategy",
    style: "Bidding",
    players: { min: 2, max: 3, best: [2, 3] },
    jokers: "none",
    minutes: 10,
    deal: [
      "Each player takes one whole suit, Ace to King, as their bidding hand.",
      "Shuffle the diamonds face down as the prize pile. Put any unused suit away.",
    ],
    goal: "Win the most prize points over 13 rounds.",
    turn: [
      "Flip the top prize card face up.",
      "Everyone picks one card from their hand and lays it face down.",
      "Reveal together. The highest bid wins the prize card. Ace is 1, Jack 11, Queen 12, King 13.",
      "If the top bids tie, the prize stays and goes to whoever wins the next prize.",
      "Bid cards are discarded. Play all 13 prizes.",
    ],
    scoring: "Add up the value of the prize cards you won. Most points wins.",
    scoreUnit: "points",
    lowestWins: false,
    scoreStep: 5,
    variations: [
      { name: "Lowest takes it", rule: "The lowest unique bid wins the prize instead." },
      { name: "Two prizes", rule: "Flip two prizes at once and the winner takes both.", twist: true },
    ],
    faq: [
      { q: "Can I take back my bid?", a: "No. Once cards are face down, they're locked." },
      { q: "Is a tie split?", a: "Not here: the prize carries over to the next round." },
    ],
    tip: "Spend high cards on high prizes, and throw your lowest card at prizes you've decided to lose.",
  },
];

export type DeckFilter = {
  players: number;
  decks: 1 | 2;
  jokers: boolean;
  minutes: 10 | 20 | 40;
  vibe: Vibe | "any";
};

export function playable(game: DeckGame, filter: DeckFilter) {
  if (filter.players < game.players.min || filter.players > game.players.max) return false;
  if (game.twoDecksFrom && filter.players >= game.twoDecksFrom && filter.decks < 2) return false;
  if (game.jokers === "needed" && !filter.jokers) return false;
  return true;
}

export function rankGames(filter: DeckFilter, seed = 0) {
  const scored = DECK_GAMES.filter((game) => playable(game, filter)).map((game, index) => {
    let score = 0;
    if (filter.vibe === "any" || game.vibe === filter.vibe) score += 4;
    if (game.players.best.includes(filter.players)) score += 2;
    if (game.minutes <= filter.minutes) score += 2;
    else if (game.minutes > filter.minutes + 10) score -= 3;
    if (game.origin.includes("India")) score += 1;
    const jitter = ((index * 7 + seed * 13) % 10) / 10;
    return { game, score: score + jitter };
  });
  return scored.sort((a, b) => b.score - a.score).map((entry) => entry.game);
}
