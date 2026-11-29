# Texas Hold'em vs. Bots: A Browser Poker Game (Early Prototype)

![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E)
![HTML5](https://img.shields.io/badge/HTML5-E34F26)
![CSS3](https://img.shields.io/badge/CSS3-1572B6)
![License: MIT](https://img.shields.io/badge/License-MIT-green)
![Status](https://img.shields.io/badge/Status-Super_early_prototype-orange)

**[Play it live](https://franciscon07.github.io/Texas-Hold-em/)**

![Showdown screen: Bot 2 wins with Two Pair](showdown.png)
*A finished hand. All the cards are revealed, every hand gets named, and the winner gets a green outline.*

## Table of Contents
- [Overview](#overview)
- [Where It's At Right Now](#where-its-at-right-now)
- [Features](#features)
- [Screenshots](#screenshots)
- [How It Works](#how-it-works)
- [How I Built It](#how-i-built-it)
- [Challenges and What I Learned](#challenges-and-what-i-learned)
- [Try It](#try-it)
- [Where I Want to Take This](#where-i-want-to-take-this)
- [Contact](#contact)
- [License](#license)

## Overview
I wanted to build a poker game I could actually share with my friends. This is the very first step toward that: a one-hand-at-a-time Texas Hold'em game where you play against 1 to 4 computer opponents.

You pick how many bots you want, hit deal, and everyone gets two cards. Then you walk through the flop, turn, and river, and at the showdown the game figures out who has the best hand and tells you why they won. It even tells you your best hand while the cards come out, so it's easy to learn if you're new to poker.

Under the hood it's plain **JavaScript, HTML, and CSS** with no frameworks. The interesting part is the hand evaluator, which checks every possible 5-card combination from 7 cards and ranks them correctly, including ties and kickers.

## Where It's At Right Now
**This project is in its super early stages.** Right now it's a deal-and-showdown demo. There's no betting, no folding, and no money yet, and the bots just get dealt cards and don't make decisions. I'm calling it a starting point on purpose, because I'd rather ship a small thing that works and grow it than wait for a perfect version. The roadmap below covers everything that's coming.

## Features
- Choose **1 to 4 bot opponents**
- Fresh shuffled deck every hand (Fisher-Yates shuffle)
- Full hand flow: hole cards, **flop, turn, river, showdown**
- Bot cards stay face down until the showdown
- **Live hand tracker** that shows your best hand as the board develops
- Correct hand ranking for every hand type, from High Card to Royal Flush
- Handles **ties and split pots**, plus the A-2-3-4-5 "wheel" straight
- Dark theme that matches my other project, [SlabTrack](https://github.com/FranciscoN07/slabtrack-collection-tracker-mockup)

## Screenshots
<table>
  <tr>
    <td width="50%"><img src="deal.png" alt="Hole cards dealt"><br><em>Hand dealt: my two cards are face up, and the bots' cards stay hidden.</em></td>
    <td width="50%"><img src="flop.png" alt="The flop"><br><em>The flop. The game already tells me I have a Pair.</em></td>
  </tr>
  <tr>
    <td width="50%"><img src="river.png" alt="The river"><br><em>The river. My hand improved to Two Pair, and the Showdown button is ready.</em></td>
    <td width="50%"><img src="showdown.png" alt="Showdown"><br><em>Showdown. Bot 2's Kings and Nines beat my Nines and Sevens.</em></td>
  </tr>
</table>

## How It Works
In plain terms, there are three steps:
1. **Deal.** Shuffle a 52-card deck and give everyone two cards.
2. **Reveal.** Deal five shared cards in three stages (flop, turn, river).
3. **Judge.** Find each player's best 5-card hand from their 7 available cards and compare them.

A bit more technical, for the curious:
- Each hand is scored as a **category (0 to 8)** plus a list of **tiebreaker ranks**. Two hands are compared category first, then tiebreakers in order, which handles kickers properly.
- The best hand is found by trying all **21 five-card combinations** of a player's 7 cards and keeping the highest score.
- The game runs on a tiny stage-based state machine (hole cards, flop, turn, river, showdown), and the screen re-renders from that state after every click.

## How I Built It
1. **Started with the cards.** Deck, shuffle, deal. Once that worked I could see the game on screen.
2. **Added the board.** The flop, turn, and river with a single "next" button that changes its label each stage.
3. **Wrote the hand evaluator.** This was the hardest part, so I wrote automated tests for it (`test.js`) with 16 cases covering every hand type, kickers, the wheel straight, and ties.
4. **Styled it** to match my SlabTrack project, with the same colors and fonts, so my portfolio feels consistent.

I built this with Claude as a coding assistant. I ran it, played it, and tested it myself, and I'm using the project to learn how a game like this fits together.

## Challenges and What I Learned
- **Ranking hands is trickier than it sounds.** Knowing you have "a pair" isn't enough, because you have to know whose pair is higher and who has the better kicker. Storing a category plus a tiebreaker list solved it.
- **The A-2-3-4-5 straight.** An Ace normally counts high, but in this one straight it counts low. It needed its own special case, and it's in the tests so it can't quietly break.
- **Keeping the layout steady.** The board shows five empty slots from the start, so the page doesn't jump around as cards appear.
- **Windows file junk.** My downloaded files came with extra `Zone.Identifier` files that I had to delete before uploading. It was a small thing, but I learned to check what I'm committing.

## Try It
**The easiest way is the [live game](https://franciscon07.github.io/Texas-Hold-em/). No install needed.**

<details>
<summary>Want to run it on your own computer? (optional)</summary>

There's nothing to install. Just download or clone the repo:

```bash
git clone https://github.com/FranciscoN07/Texas-Hold-em.git
cd Texas-Hold-em
```

Then double-click `index.html` to open it in your browser.

To run the hand-evaluator tests (needs [Node.js](https://nodejs.org/)):

```bash
node test.js
```
</details>

## Where I Want to Take This
Here's the plan, in the order I want to build it. This is the stuff I'm excited about.

**Phase 1: Real poker actions**
- Add **fold, check, call, bet, and raise**, with proper turn order, a dealer button, and blinds.
- Model the betting rounds as a proper **state machine**, so illegal moves (like raising out of turn) can't happen.
- Give bots real decisions instead of just being dealt cards.

**Phase 2: Play-money chips (no real money)**
- Add a **virtual chip balance** with a pot, and side pots for all-in situations. This will be play money only, with no real-money gambling.
- Save balances first in the browser with `localStorage`, then move to accounts and a real database using **Supabase (PostgreSQL) with authentication**, so chips follow you around.

**Phase 3: Smarter bots**
- Start with simple rules based on hand strength and **pot odds**.
- Then use **Monte Carlo simulation**, where a bot plays out thousands of random finishes to estimate its odds of winning.
- Give bots different personalities, like tight, loose, and aggressive.

**Phase 4: Multiplayer with friends**
- A **Node.js + Express** server using **WebSockets (Socket.IO)**, with private rooms you join through a shareable invite link.
- A **server-authoritative design**, where the server owns the deck and the game state and only ever sends each player their own cards. That way nobody can cheat by peeking at the browser.
- A **cryptographically secure shuffle** on the server (`crypto.randomInt`), since the current `Math.random()` is fine for a demo but not for a real game.
- Deploy the server on **Render or Railway**.

**Along the way**
- Rebuild the front end in **React + TypeScript** and split the single script into proper modules.
- Add a bigger test suite with **Vitest**, and run it automatically with **GitHub Actions** on every push.
- Make it look good on phones.

If you have ideas or want to give feedback, I'd love to hear it. Reach out below.

## Contact
**Francisco Narvaez** | [LinkedIn](https://www.linkedin.com/in/francisco-narvaez07) | [Email](mailto:fjnjr1@gmail.com) | [More projects](https://github.com/FranciscoN07)

## License
Released under the [MIT License](LICENSE).
