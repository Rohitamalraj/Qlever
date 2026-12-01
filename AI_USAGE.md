# AI usage

This file documents how Qlever was built: the workflow, what AI generated, what the human builder contributed, the
timeline, and the conflicts we hit and how we resolved them.

**Summary.** The idea, the product decisions, the security trade-offs, the design direction and every accept/reject
call were human. **Claude Code** (Anthropic, Claude Opus) was a pair programmer that wrote most of the code, ran the
tests and the testnet operations, and turned decisions into working software quickly. Nothing shipped without the
human reviewing it, testing it in the browser, or both.

---

## 1. Roles at a glance

| Area | Human (project lead) | AI (Claude Code) |
|---|---|---|
| **Idea and scope** | Conceived Qlever: confidential leveraged stock trading on QoreChain for the Encrypted Apps track. Wrote the PRD. Chose the reference product for UX and features. | Read the PRD and the QoreChain docs, then proposed the commit/reveal + Keeper architecture to implement it. |
| **Stack rules** | Decided *QoreChain stack only*, with no FHE, ZK, Sepolia or USDC from the reference project. Ztocks is the idea and UI base only. | Enforced the rule in code: QoreSeal for encryption, the QoreChain EVM, and the native PQC layer. |
| **Market design** | Insisted on real tokenized-stock markets (9 US stocks with real prices), the same price source and assets as the reference, plus DCA. | Implemented the multi-asset signed oracle, the Finnhub reporter, market hours and the DCA engine. |
| **Security decisions** | Accepted the trade-offs (single Keeper, single relay, pool-funded profits). Kept QOR collateral over a late stablecoin rewrite. Handled every key and wallet action. | Designed and coded the commitment binding, entry-price verification, capped settlement and reentrancy guards. Wrote the 34 tests. |
| **Design** | Directed the look: serif headline with teal italics, an ENS-style reference, PnL hero card, stock logos everywhere, moving price strip, USD next to QOR, logo. Reviewed every screen with screenshots. | Built the components and iterated on each piece of feedback. |
| **Testing** | Tested every flow by hand in the browser with MetaMask. Recorded the demo, including a real Keeper liquidation. Reported each bug with a screenshot. | Ran forge tests, service tests and a live 20-check testnet rehearsal. Diagnosed and fixed the bugs. |
| **Submission** | Decided the pitch story, the video structure and length, what to cut, and the final wording. Deployed to Vercel. | Drafted the README, the descriptions and the video narration. Produced the pitch and demo video edits. |

---

## 2. Workflow

1. **Human sets direction.** Each step started with a concrete instruction or a screenshot from the human: "use the
   same price source as the reference", "the right-side card doesn't look good, use a PnL graph", "be brutally honest".
2. **AI plans, then implements.** Claude read the relevant code or docs first: the QoreChain docs, the reference
   project, and the Next.js 16 docs bundled in `node_modules`. It then made scoped changes and verified them by running
   the build, `forge test`, the service tests, a live testnet rehearsal or snapshot renders.
3. **Human reviews in the real product.** The human tested in Chrome with MetaMask on QoreChain testnet and sent back
   screenshots. AI never approved its own work for release.
4. **Permission gates.** Pushes, deploys and anything touching keys or wallets needed explicit human approval. Some
   autonomous actions were blocked by Claude Code's permission system. For example, a push the human hadn't asked for
   and printing the Keeper's recovery phrase were both blocked, and they went ahead only after the human chose to.
5. **Honesty over polish.** When asked for an assessment, AI listed what was real, what was simulated and what was
   missing. That led to adding the real Keeper liquidation to the demo.

---

## 3. Timeline

Dates before the first commit are approximate. From 27 Nov they follow the git history.

### Phase 0 · Idea and PRD (≈ 20–21 Nov 2026) · *human-led*
- The human defined the product: leveraged synthetic-stock trading where positions are sealed with post-quantum
  encryption, targeting the "Build Before Q-Day" Encrypted Apps track.
- The human wrote the PRD (kept private, not in the repo) and chose an existing confidential-trading UI as the
  reference for features and frontend.
- **AI:** read the PRD and the QoreChain documentation and proposed the architecture: commit/reveal, a Keeper with a
  QoreSeal envelope sealed to two recipients, a signed price relay because Pyth isn't on QoreChain, and tier-based
  leverage caps.

### Phase 1 · Contracts and local rehearsal (≈ 21–22 Nov)
- **AI:** wrote `QleverVault`, `PriceFeedAdapter` and `TierRegistry` with Foundry tests, then ran a full rehearsal on a
  local anvil chain at the human's request ("yes, run the local anvil rehearsal").
- **Conflict:** the first rehearsal used the wrong anvil keys. *Resolution:* the keys were read from the anvil log.

### Phase 2 · Getting onto QoreChain testnet (≈ 22–24 Nov)
- **Human:** asked whether wallets could be created locally from the docs, approved installing `qorechaind` in WSL,
  and claimed faucet QOR for each role. The deployer was funded first; the other accounts had a 24-hour faucet
  cooldown.
- **AI:** installed `qorechaind` v3.2.10 in WSL, created the four role accounts (deployer, reporter, Keeper, trader),
  registered **ML-DSA-87** keys (`register-key-v2 … hybrid`), opened PQC-authorised **EVM windows**, registered the
  Keeper's **ML-KEM-1024** key, and deployed the contracts.
- **Conflicts and how we solved them:**
  - **Wrong key type.** Default `qorechaind` keys (secp256k1, coin type 118) produced EVM addresses that didn't match.
    *Fix:* recreate the keys as `eth_secp256k1` with coin type 60, and verify the addresses with `cast`.
  - **Leaked secret.** A JSON parse error (a stray byte-order mark) echoed the Keeper's recovery phrase into the
    transcript. *Fix:* the script now strips the BOM and never echoes its input. We recorded that the Keeper key
    should be rotated (it's testnet only).
  - **Window exhausted.** The trader's EVM window ran out mid-rehearsal. *Fix:* reopen it with larger caps. We later
    found the chain's limits (17,280 blocks and 1,000 transactions) and sized windows to fit.
  - **Clock drift.** The machine's clock ran ahead of the chain, so the oracle rejected prices with
    `FutureTimestamp`. *Fix:* the reporter uses the latest block's timestamp as `publishTime`.

### Phase 3 · The pivot to real stocks (≈ 24–25 Nov) · *human-driven*
- **Human, after the first test:** "it has only BTC/USD, but this is a synthetic stock trading protocol… Apple,
  Amazon, NVIDIA, Microsoft… real price feeds." The human also pointed out that DCA was missing, and directed: use
  *the same price source and assets* as the reference, with all of its features.
- **AI:** read the reference project in full, then rebuilt the oracle as a **multi-asset signed batch** for nine stocks
  with one EIP-191 signature, plus a 30-minute high/low band. Moved the asset into the sealed fields, added the
  Finnhub reporter, NYSE market hours, DCA plans, the portfolio and the Keeper dashboard.
- **Human scope check:** "how much is done, what's real, what's fake or mock?" AI gave an honest real-versus-simulated
  audit. Following it, the human ruled that nothing from the reference stack may remain (only QoreChain), and that
  PnL must be real.
- **AI:** implemented real PnL settlement (losses capped, profits paid from the forfeited pool), verification of the
  sealed entry price, and **oracle-signed tier credentials** to replace a placeholder.
- **Conflicts:**
  - **Log query limit.** The RPC caps `eth_getLogs` at 10,000 blocks, so the UI and the Keeper missed positions.
    *Fix:* fetch logs in 9,000-block chunks everywhere.
  - **Finnhub limits.** We hit 520 errors, timeouts and rate limits. *Fix:* retries, at most 3 requests in flight, a
    60-second cache, and the reporter never posts a guessed price.
  - **Market hours.** The app showed "Market Open" on Thanksgiving. *Fix:* the NYSE 2026–2027 holiday and early-close
    calendar.

### Phase 4 · Landing page and design (≈ 25–26 Nov) · *human-directed, many iterations*
The human drove the design through about 15 screenshot-based rounds of feedback:
- Remove the spinning sphere and use something about stock trading. Then: not that animation, use revolving glowing
  stock logos. Then: the right-side card doesn't look good, use a PnL graph with live prices.
- Make the card slightly bigger and higher. Use a serif font on one line (with an ENS reference). Keep the copy simple.
- More quantum and encryption messaging, but not too much. Add a second headline line. Remove the 01/02/03 steps.
- Logos for every stock, a moving price strip, and USD values next to every QOR amount.

**AI:** implemented each round. That included a 3D-tilt hero card with real 1-day charts, logo tabs, a scrolling
live-quotes strip, custom MSFT/AMZN/SPY marks, and the "Trade stocks, *privately*. Safe from *quantum*." headline.
The AI also removed unused 3D dependencies.

### Phase 5 · Repository and first submission assets (27 Nov, git commits 9f23d86 → 7dae55b)
- **Human:** asked to push to GitHub, and set two hard rules: **do not push the PRD**, and **remove all mention of
  the reference project from the frontend README**. Asked for the MIT licence and this file.
- **AI:** split the work into logical commits (contracts, services, frontend), added a `.gitignore` that excludes the
  PRD and `.env*`, and confirmed the PRD and env files were never committed.
- **AI:** generated the 16:9 cover image from the app's palette (`frontend/scripts/make-cover.cjs`).
- **Human:** filled in the hackathon "New project" form using AI-drafted text.

### Phase 6 · Live testing and fixes (1 Dec, commits 2885619 → 34aa917)
- **Human:** imported the trader wallet, tested open, close, verify, decrypt, DCA and the Keeper page in the browser,
  and reported issues with screenshots.
- **Bugs reported by the human and fixed by AI:**
  - The chart only filled the middle of its panel. *Fix:* fit the chart to its content and resize it with the panel.
  - The Decrypt button was too small to notice. *Fix:* a prominent button with a lock icon.
  - Positions showed as "Sealed" after a refresh. AI explained why: keys are derived from a signature and held in
    memory only, and rehearsal positions used keys derived from the mnemonic.
  - The demo needed explorer links. *Fix:* open, close and liquidation transaction links on every row, plus
    "View on explorer" toasts.
- **AI found and fixed:**
  - The price reporter had stopped after the machine restarted.
  - Its EVM window had run out.
  - Duplicate service processes were running.
  - Copy was out of date: the quote source label, and "principal-only" settlement.
- **Human:** asked for a project logo. **AI** designed and iterated the mark three times, checking each version by
  rendering it: a "Q" whose tail is a rising price line.

### Phase 7 · Pitch and demo videos (1–2 Dec)
- **Human:** set the requirements:
  - a 1-minute pitch in the frontend's design, with stats, problem, solution and why it's better;
  - a fast, human-sounding voice with small subtitles;
  - then extend it to about 1:20 with an animated architecture section and the Anthropic lattice-research news,
    citing the sources (CIRG and Anthropic).
- **AI:** used web research for the stats (tokenized-stock growth, the $521M Hyperliquid hunt), built the videos in
  **HyperFrames** with a local Kokoro voice, timed scenes to word-level transcripts, checked the frames, and fixed
  layout issues before rendering.
- **Human:** recorded the product demo. AI watched it frame by frame and wrote narration timed to each action.
- **Human review:** "are you satisfied, did I cover everything? Be brutally honest." **AI:** the demo never showed a
  liquidation, which is the headline claim, and too much time went on re-verification and DCA. **Human:** recorded
  an extra clip of a **real Keeper liquidation** (TSLA short, `liquidating #16 @ 422.33`).
- **AI:** restarted the Keeper, closed the leftover rehearsal positions (`services/rehearsal/cleanup.ts`), cut the
  liquidation clip (speeding up the wait 4× and saying so on screen), and merged everything into a **3:58** final cut
  at the human's request.

### Phase 8 · Documentation, deployment and submission (2 Dec, commits 928447a → 4babe51)
- **AI:** rewrote the README (architecture, cryptography, contract reference, deployments, security model, setup),
  drafted the "How it's made" text, the description, and the kits and network-features answers. It ticked only what
  can be verified.
- **Human:** deployed the frontend to **Vercel** (https://qlever-five.vercel.app/). **AI** checked the deployment from
  here (pages, quotes, contract addresses, tier signing), added the live-testing guide, and moved the reporter to a
  3-minute interval so it runs longer unattended.

---

## 4. Conflicts and disagreements

| Moment | Disagreement | Resolution |
|---|---|---|
| Stack | AI first leaned on the reference project's patterns. | **Human:** QoreChain stack only. AI removed every non-QoreChain dependency and re-audited. |
| BTC-only MVP | The AI's first testnet build had one market (BTC/USD). | **Human:** a stock protocol needs real stocks. AI rebuilt the oracle for 9 assets. |
| Hero visuals | AI's animated sphere, then a tetrahedron and a candle field. | **Human** rejected each with screenshots and steered to the live PnL card with stock logos. |
| Stablecoin collateral | The human asked to switch collateral to fUSD for completeness. AI warned it was risky on deadline day, then started anyway (35 tests passing). | **Human** reconsidered mid-way ("the old way is enough"). AI reverted cleanly with no deployment, and the testnet vault stayed QOR. |
| Unrequested push | AI tried to push to GitHub after a task. | Blocked by the permission system. AI waited until the **human** said "push it". |
| Keeper recovery phrase | AI tried to print it for the Keeper page. | Blocked by the permission system. AI explained the page isn't needed and gave the human a command to run personally if wanted. |
| Video length vs. coverage | The human wanted everything in under 4 minutes. | AI proposed three options. **Human** chose the cut list (Option B). The open, close and liquidation stayed untouched. |
| Unverifiable claims | Draft text claimed details that couldn't be verified (QoreSeal internals, test coverage, extra kits). | AI removed or softened them, and ticked only kits and network features that the judges can verify. |

---

## 5. What AI generated (and how it was verified)

| Artifact | Verification |
|---|---|
| `contracts/` (vault, oracle, tier registry, deploy script, 34 tests) | `forge test`, plus a live testnet rehearsal |
| `services/` (reporter, Keeper, sealing and commitment, rehearsal, cleanup) | Service tests, 20 live checks, and a real liquidation on testnet |
| `frontend/` (all pages, hooks, API routes, landing page, logo) | `next build`, typecheck, and the human testing in the browser |
| README, descriptions, cover image, video narration and edits | Human review, frame snapshots, and checks against the code and chain |

**Never done by AI:** claiming faucet funds, signing in MetaMask, deploying on Vercel, recording the screen, choosing
the product direction, or approving releases.

---

## 6. Impact

- **Speed.** From the PRD to a deployed, end-to-end-tested post-quantum trading app with a live URL, documentation
  and videos in about **12 days**, by a solo builder.
- **Depth.** AI made it practical to cover what a solo developer often skips: domain-separated signatures,
  entry-price verification, a solvency model, chunked indexing, a market calendar, 34 contract tests and live
  rehearsals.
- **Quality came from human judgement.** The most important changes were human calls:
  - real stocks instead of BTC;
  - QoreChain only;
  - real PnL;
  - the design direction;
  - "be brutally honest", which led to recording a real Keeper liquidation.

---

## 7. Data and secrets

- The PRD and all `.env*` files are excluded from the repository.
- All keys are **testnet only**. Some testnet keys appeared in the development transcript. They hold only test QOR
  and are documented as needing rotation before any real use.
- External services: Finnhub (quotes), CoinGecko (charts and QOR/USD), Vercel (hosting). No personal data is collected.
