# Limelight

Save an old film one frame at a time, and get your name in its credits.

**Live site: [limelight-ivory.vercel.app](https://limelight-ivory.vercel.app)**

About 75% of silent-era films are lost. Many of the survivors sit on nitrate stock that slowly breaks down. I built Limelight so the people who care about these films can help pay to restore them and have a record that they did.

Each film gets its own token launch on [Meteora's Dynamic Bonding Curve](https://docs.meteora.ag/developer-guides/dbc). As the curve fills, the damage clears from eight frames of the film. When you give, your name goes into the credits in the same transaction.

> This is a sample campaign on Solana **devnet**. It uses free test SOL. The films are already preserved and are not asking for money.

## What works

- Pick a film from the shelf. Each one has its own launch, story and colours.
- Give devnet SOL from your own Solana wallet. There is no account to create.
- Sell your tokens back to the curve before it completes.
- Watch the frames clear from the pool's real progress.
- See backers' names, read from Solana. A name only appears if the wallet that paid received tokens in that same transaction.
- Watch a finished rescue at its premiere: *Frankenstein* (1910), with the payout proof and backers in the end credits.
- Open a profile for any backer: their title card, frames paid for and every gift, read from Solana.
- Save the title card as a picture or share it on X.
- Preview the whole rescue with a slider, no wallet needed.
- Drag a light across a damaged frame on the home page to see the idea.

## How it uses Meteora

| Part | Setting |
|---|---|
| Target | 1 devnet SOL |
| Migration fee | 80% to the restoration wallet |
| Remaining liquidity | Moves to a DAMM v2 pool, permanently locked |
| Trading fee | 1%, paid in SOL |
| Names | A Solana memo inside the purchase transaction |

The live devnet addresses are in [`data/`](data). Here is [the pool on Solana Explorer](https://explorer.solana.com/address/FSvqWms4byzWPEv1jZzqRTBdfb8aVY8GVthghSrEnpqe?cluster=devnet).

## Try it

1. Switch a Solana wallet to devnet.
2. Get test SOL from [faucet.solana.com](https://faucet.solana.com).
3. Open the app, type a name, choose an amount and approve.

## Run it yourself

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The settings are optional; copy `.env.example` to `.env.local` to use them.

| Variable | Use |
|---|---|
| `RPC_URL` | Devnet endpoint for the server |
| `NEXT_PUBLIC_RPC_URL` | Devnet endpoint for the browser. Anyone can read it |
| `MAINNET_RPC_URL` | Mainnet endpoint for the experiment. Used only by the server |

Without them, the site uses the public devnet endpoint, which is rate limited.

```bash
npm run typecheck
npm test
npm run build
```

`npm run launch:devnet -- <film>` launches a film listed in `lib/films.ts`, records it in `data/` and pays from a throwaway wallet kept in `.keys/`, which git ignores. `npm run rescue:devnet -- <name>` takes a second film from launch to payout to its permanent pool, and continues from the last finished step if it is interrupted. The scripts refuse any network except devnet.

## Deploy

Import the repo into Vercel as a Next.js project. No settings are required, but a private devnet endpoint in `RPC_URL` helps if the site gets busy.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Meteora's DBC SDK and Solana web3.js.

## Limits

- No archive has partnered with Limelight yet.
- There is no automatic refund if a film misses its target. Backers can sell back to the curve, possibly at a loss.
- One test wallet receives the restoration money. A real campaign needs a shared wallet and an archive behind it.
- I filled the finished rescue myself with test SOL, and its restoration wallet is my own test wallet.
- Meteora's automatic migration runs on mainnet only, so on devnet I have to run that step by hand.
- Names are public and permanent on Solana.
- The code has not been audited.

## Credits

- Film: [*The Evidence of the Film*](https://en.wikipedia.org/wiki/The_Evidence_of_the_Film), Thanhouser Company, 1913. Public domain, from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_Evidence_of_The_Film_%281913%29.webm). The damage is drawn over clean stills; the real print does not look like that.
- Film: [*Within Our Gates*](https://en.wikipedia.org/wiki/Within_Our_Gates), Oscar Micheaux, 1920. Public domain, restored by the Library of Congress, from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Within_Our_Gates_HQ.webm).
- Premiere: [*Frankenstein*](https://en.wikipedia.org/wiki/Frankenstein_(1910_film)), Edison Studios, 1910. Public domain, restored by the Library of Congress and streamed from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Frankenstein_-_Edison_Mfg._Co.,_1910.webm).
- Fonts: Young Serif and Schibsted Grotesk, both under the SIL Open Font License.
- Made by Jayking: [GitHub](https://github.com/paulos-ui), [X](https://x.com/__Official__1).
