// ---------- Cards and deck ----------
const SUITS = ['♠', '♥', '♦', '♣'];
const HAND_NAMES = [
  'High Card', 'Pair', 'Two Pair', 'Three of a Kind', 'Straight',
  'Flush', 'Full House', 'Four of a Kind', 'Straight Flush'
];

function rankLabel(rank) {
  return { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[rank] || String(rank);
}

function makeDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (let rank = 2; rank <= 14; rank++) deck.push({ rank, suit });
  }
  return deck;
}

// Fisher-Yates shuffle
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---------- Hand evaluation ----------
// Scores exactly 5 cards. Returns { cat, tb } where cat is 0-8 (see HAND_NAMES)
// and tb is a list of tiebreaker ranks, most important first.
function eval5(cards) {
  const ranks = cards.map(c => c.rank).sort((a, b) => b - a);
  const flush = cards.every(c => c.suit === cards[0].suit);

  const counts = {};
  ranks.forEach(r => { counts[r] = (counts[r] || 0) + 1; });
  const groups = Object.entries(counts)
    .map(([r, c]) => ({ r: Number(r), c }))
    .sort((a, b) => b.c - a.c || b.r - a.r);

  let straightHigh = 0;
  if (groups.length === 5) {
    if (ranks[0] - ranks[4] === 4) straightHigh = ranks[0];
    else if (ranks.join() === '14,5,4,3,2') straightHigh = 5; // A-2-3-4-5
  }

  const tb = groups.map(g => g.r);
  if (straightHigh && flush) return { cat: 8, tb: [straightHigh] };
  if (groups[0].c === 4) return { cat: 7, tb };
  if (groups[0].c === 3 && groups[1].c === 2) return { cat: 6, tb };
  if (flush) return { cat: 5, tb: ranks };
  if (straightHigh) return { cat: 4, tb: [straightHigh] };
  if (groups[0].c === 3) return { cat: 3, tb };
  if (groups[0].c === 2 && groups[1].c === 2) return { cat: 2, tb };
  if (groups[0].c === 2) return { cat: 1, tb };
  return { cat: 0, tb: ranks };
}

// Positive if a beats b, negative if b beats a, 0 for a tie.
function compareHands(a, b) {
  if (a.cat !== b.cat) return a.cat - b.cat;
  for (let i = 0; i < Math.max(a.tb.length, b.tb.length); i++) {
    const diff = (a.tb[i] || 0) - (b.tb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function combinations(arr, k) {
  if (k === 0) return [[]];
  if (arr.length < k) return [];
  const [first, ...rest] = arr;
  const withFirst = combinations(rest, k - 1).map(c => [first, ...c]);
  return withFirst.concat(combinations(rest, k));
}

// Best 5-card hand from 5-7 cards.
function bestHand(cards) {
  let best = null;
  for (const combo of combinations(cards, 5)) {
    const score = eval5(combo);
    if (!best || compareHands(score, best) > 0) best = score;
  }
  return best;
}

function handName(score) {
  if (score.cat === 8 && score.tb[0] === 14) return 'Royal Flush';
  return HAND_NAMES[score.cat];
}

// ---------- Game state ----------
// stage: 0 = hole cards dealt, 1 = flop, 2 = turn, 3 = river, 4 = showdown
const state = { deck: [], players: [], board: [], stage: -1, winners: [] };
const NEXT_LABELS = ['Deal flop', 'Deal turn', 'Deal river', 'Showdown'];

function newHand() {
  const botCount = Number(document.getElementById('botCount').value);
  state.deck = shuffle(makeDeck());
  state.board = [];
  state.stage = 0;
  state.winners = [];
  state.players = [{ name: 'You', hole: [], isHuman: true }];
  for (let i = 1; i <= botCount; i++) {
    state.players.push({ name: `Bot ${i}`, hole: [], isHuman: false });
  }
  // Deal two cards to each player, one at a time like a real table
  for (let round = 0; round < 2; round++) {
    state.players.forEach(p => p.hole.push(state.deck.pop()));
  }
  render();
}

function nextStage() {
  if (state.stage < 0 || state.stage >= 4) return;
  state.stage++;
  if (state.stage === 1) {
    for (let i = 0; i < 3; i++) state.board.push(state.deck.pop());
  } else if (state.stage === 2 || state.stage === 3) {
    state.board.push(state.deck.pop());
  } else if (state.stage === 4) {
    resolveShowdown();
  }
  render();
}

function resolveShowdown() {
  state.players.forEach(p => { p.score = bestHand([...p.hole, ...state.board]); });
  let best = state.players[0];
  state.players.forEach(p => {
    if (compareHands(p.score, best.score) > 0) best = p;
  });
  state.winners = state.players.filter(p => compareHands(p.score, best.score) === 0);
}

// ---------- Rendering ----------
function cardEl(card, faceDown) {
  const el = document.createElement('div');
  if (faceDown) {
    el.className = 'card back';
    return el;
  }
  const red = card.suit === '♥' || card.suit === '♦';
  el.className = 'card' + (red ? ' red' : '');
  el.innerHTML = `<span class="r">${rankLabel(card.rank)}</span><span class="s">${card.suit}</span>`;
  return el;
}

function placeholderEl() {
  const el = document.createElement('div');
  el.className = 'card empty';
  return el;
}

function render() {
  const showdown = state.stage === 4;
  const status = document.getElementById('status');
  const nextBtn = document.getElementById('nextBtn');

  // Opponents
  const opp = document.getElementById('opponents');
  opp.innerHTML = '';
  state.players.filter(p => !p.isHuman).forEach(p => {
    const seat = document.createElement('div');
    seat.className = 'seat' + (showdown && state.winners.includes(p) ? ' winner' : '');
    seat.innerHTML = `<h3>${p.name}</h3>`;
    const cards = document.createElement('div');
    cards.className = 'cards';
    p.hole.forEach(c => cards.appendChild(cardEl(c, !showdown)));
    seat.appendChild(cards);
    if (showdown) {
      const label = document.createElement('p');
      label.className = 'rank';
      label.textContent = handName(p.score);
      seat.appendChild(label);
    }
    opp.appendChild(seat);
  });

  // Board (always show 5 slots so the layout doesn't jump)
  const board = document.getElementById('board');
  board.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    board.appendChild(state.board[i] ? cardEl(state.board[i], false) : placeholderEl());
  }

  // Your hand
  const me = state.players[0];
  const hand = document.getElementById('playerHand');
  const rank = document.getElementById('playerRank');
  hand.innerHTML = '';
  hand.parentElement.className = 'you' + (showdown && state.winners.includes(me) ? ' winner' : '');
  if (me) {
    me.hole.forEach(c => hand.appendChild(cardEl(c, false)));
    rank.textContent = state.board.length >= 3
      ? 'Your best hand right now: ' + handName(bestHand([...me.hole, ...state.board]))
      : '';
  }

  // Status text and button
  if (state.stage < 0) {
    status.textContent = 'Press "Deal new hand" to start.';
  } else if (showdown) {
    const names = state.winners.map(w => w.name).join(' and ');
    const hand = handName(state.winners[0].score);
    status.textContent = state.winners.length > 1
      ? `Split pot between ${names} (${hand}).`
      : `${names} win${state.winners[0].isHuman ? '' : 's'} with ${hand}.`;
  } else {
    status.textContent = ['Hole cards dealt.', 'The flop.', 'The turn.', 'The river.'][state.stage];
  }
  nextBtn.disabled = state.stage < 0 || state.stage >= 4;
  nextBtn.textContent = state.stage >= 0 && state.stage < 4 ? NEXT_LABELS[state.stage] : 'Deal flop';
}

// ---------- Wire up ----------
if (typeof document !== 'undefined') {
  document.getElementById('dealBtn').addEventListener('click', newHand);
  document.getElementById('nextBtn').addEventListener('click', nextStage);
  render();
}

// Lets the evaluator be tested in Node (ignored in the browser)
if (typeof module !== 'undefined') {
  module.exports = { eval5, compareHands, bestHand, handName };
}
