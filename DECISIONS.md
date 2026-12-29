# Decisions

## Idea
Fans fund the restoration of old films. Each film is one Meteora DBC launch, and the curve's progress clears the damage on screen.

## What I learned from earlier Meteora winners
BubbleStocks, Gabox, Juno and Continuity were easier to follow when the idea fitted in one sentence and DBC did the main job. Logins and empty numbers got in the way. Limelight opens on the film, needs no login to look around, and shows only values read from the chain.

## Identity
- Logo: The Beam. The letters grow like light from a projector.
- Style: The Light Table. Amber comes from the tints used on silent film prints. Young Serif and Schibsted Grotesk.

## Film
The Evidence of the Film (Thanhouser, 1913). Wikimedia Commons lists copies as public domain. It is already preserved, so the campaign is labelled a sample.

## Launch terms
- Target 1 devnet SOL, small enough for testers to reach the end.
- 80% migration fee to the restoration wallet. The rest is liquidity, permanently locked after migration.
- 1% trading fee in SOL. Names travel in the purchase transaction as a memo.
- The creator keeps metadata rights so the token can point at the live site after deployment.

## Credits
Anyone can attach a memo to a transaction that mentions the pool. The site only shows a name when the payer's balance of the film token went up in that same transaction.

## Known limits
- No automatic refund if the target is missed.
- One test wallet receives the restoration money.
- No archive partner yet.

## 26 December 2026
- Launched on devnet. Addresses are in `data/launch.json`. Bought with 0.15 SOL and sold 1,000 tokens back from the test wallet; both amounts matched the quote.
- The landing page (`/`) tells the story and never loads wallet code. The working app is at `/app`.
- No accounts or Privy. Looking is free, and giving needs only the visitor's own Solana wallet.
- SOL stays as the currency. Meteora is the exchange, and most Solana wallets already hold SOL.
- The footer is the last strip of the reel, with one group of links per frame.
- Connect wallet sits in the app header on every app page. One dialog handles connecting, switching, the devnet balance and disconnecting.
- Profiles are read from the wallet's own trades on Solana, so there is no database or sign-up. A profile has a public link at `/app/backer/<address>`.
- Anyone can drag a slider to preview the whole rescue without a wallet. It is labelled a preview, and shows the real progress beside it.
- Finished one rescue on devnet so the ending can be seen: Frankenstein (Edison Studios, 1910). Raised 0.25 SOL, 0.2 SOL paid out, and all remaining liquidity permanently locked. Addresses and transactions are in `data/rescue.json`. I filled it from the test wallet, and the page says so.
- A finished film opens at `/app/premiere`. The film streams from Wikimedia Commons, so the repo holds no video. It plays without sound, because later scores may have their own rights.
- The end credits read backers' names from the finished pool, with the same check as the live film.
- The app opens on a shelf of films. Each open film has its own launch record, stills, story and colours in `lib/films.ts`, because silent films were tinted scene by scene.
- Profiles cover every film, including the finished one.
- The wallet window is drawn only when opened. Phones know about wallets the server can't, and drawing it early caused a page error there.
- Added Within Our Gates (Oscar Micheaux, 1920). I used the Library of Congress copy because its rights are clear, and left out The Cook (1918) because the available copy comes from a recent commercial restoration. The stills avoid scenes that humiliate or frighten its Black characters.

## 27 December 2026
- Rewrote the site in plain words. Visitors see "funded", "pay" and "receipt"; Solana and Meteora details sit in a closed section on each film page and on the About page.
- Added short clips cut from the public domain films, with the damage laid over them. They pause off screen and stay still for people who ask for reduced motion.
- Every page says that payments use free test money.
- Wrote The Test Reel, a 0.1 SOL mainnet experiment that pays nobody and locks what it raises. It stays hidden until it is launched. The launch page works only on my own machine, and my wallet signs each step.

## 29 December 2026
- Rehearsed The Test Reel twice on devnet through the private launch page. Solana shows 0% paid to the launcher, a 0.1 SOL target, 100% of the liquidity permanently locked, a 0.25% fee, and a token nobody can mint, freeze or edit.
- Meteora's mainnet keeper only finishes pools whose target is 10 SOL or more, so the launch page has a third step that finishes the pool from the launcher's wallet. It refuses before the target is met, and costs about 0.008 SOL.
- The launch page reads the existing launch record, so finishing can happen days after launching.
