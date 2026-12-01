<div align="center">

<img src="frontend/app/icon.svg" width="88" alt="Qlever logo" />

# Qlever

**Trade stocks, *privately*. Safe from *quantum*.**

Confidential leveraged trading of synthetic US stocks on **QoreChain**, with every position sealed in the browser by
post-quantum cryptography. The chain sees only a hash.

[![Live app](https://img.shields.io/badge/Live%20app-qlever--five.vercel.app-0F766E?logo=vercel)](https://qlever-five.vercel.app/)
[![Demo video](https://img.shields.io/badge/Demo-YouTube-red?logo=youtube)](https://youtu.be/GVhbJPK2Asg)
![Network](https://img.shields.io/badge/QoreChain-testnet%20(diana)-0F766E)
![ML-KEM-1024](https://img.shields.io/badge/ML--KEM--1024-FIPS%20203-1C1A17)
![ML-DSA-87](https://img.shields.io/badge/ML--DSA--87-FIPS%20204-1C1A17)
![License](https://img.shields.io/badge/license-MIT-green)

*Built for the QoreChain **Build Before Q-Day** hackathon · Encrypted Apps track*

🌐 **[Try it live](https://qlever-five.vercel.app/)** · ▶️ **[Watch the demo (4 min)](https://youtu.be/GVhbJPK2Asg)**

</div>

---

## Table of contents

- [The problem](#the-problem)
- [The solution](#the-solution)
- [Try it live](#try-it-live)
- [Demo](#demo)
- [Features](#features)
- [Architecture](#architecture)
- [Cryptography](#cryptography)
- [Smart contracts](#smart-contracts)
- [Deployed contracts](#deployed-contracts)
- [Lifecycle of a position](#lifecycle-of-a-position)
- [Security model](#security-model)
- [Tech stack](#tech-stack)
- [Repository layout](#repository-layout)
- [Getting started](#getting-started)
- [Testing](#testing)
- [Trade-offs and limitations](#trade-offs-and-limitations)
- [Roadmap](#roadmap)
- [AI usage](#ai-usage)
- [License](#license)

---

## The problem

Tokenized stocks grew from about **$32M to roughly $4.6B** in on-chain market cap between January 2025 and November 2026
([Token Terminal / RWA.xyz via Crypto Briefing](https://cryptobriefing.com/tokenized-stocks-hit-4-63-billion-market-cap/)).
Two problems come with putting leveraged trading on a public chain:

1. **Everything is public.** A position's asset, size, leverage and liquidation price are readable by anyone.
   In March 2025 traders openly hunted a **$521M** Hyperliquid short because they could see where it would break
   ([Decrypt](https://decrypt.co/310220/crypto-traders-hunting-521-million-bitcoin-whale),
   [Cointelegraph](https://cointelegraph.com/news/traders-targeting-hyperliquid-whales-significant-positions-trigger-liquidations-10x-research)).
2. **"Private" usually means quantum-vulnerable.** Privacy built on RSA or elliptic curves can be recorded today and
   decrypted later by a quantum computer (*harvest now, decrypt later*).

## The solution

Qlever seals each position **in the trader's browser** with **ML-KEM-1024**, the NIST post-quantum KEM. It is sealed
to two recipients only, the trader and the liquidation Keeper. Only a `keccak256` **commitment** and the QOR
**collateral** go on-chain.

- **Private now.** No one but the trader and the Keeper can read the asset, entry, leverage, direction or
  liquidation price.
- **Safe after Q-Day.** The sealing uses ML-KEM-1024 and every account signs with ML-DSA-87 through QoreChain's PQC
  layer.
- **Liquidations can't be faked.** The Keeper liquidates by *revealing* the sealed fields. The vault re-hashes the
  reveal against the stored commitment and checks it against the signed oracle price, so a fabricated reveal reverts.
- **Losses are bounded.** A loss never exceeds the collateral. Profits are paid only from the pool of forfeited
  collateral, so the vault can never owe more than it holds.

## Try it live

**Live app: https://qlever-five.vercel.app/** (QoreChain testnet)

1. **Add QoreChain testnet to MetaMask:** network name `QoreChain Testnet`, RPC `https://evm-testnet.qore.host`,
   chain ID `9800`, symbol `QOR`.
2. **Get test QOR** from the [QoreChain faucet](https://dashboard.qorechain.io/faucet) (100 QOR per 24 h).
3. **Open the app → Trade → Connect wallet.**
4. **Verify:** click *Verify* in the top bar. The tier oracle scores your wallet's on-chain activity, and you claim
   the signed tier on-chain. A fresh wallet is usually tier 0–1 (up to 2x).
5. **Trade:** pick a stock, enter collateral, choose long or short, then *Seal & open*. Use the toast's
   *View on explorer* link to check that the chain holds only a hash and your collateral.
6. **Decrypt and close:** in *Positions*, click *Decrypt my positions* (one free signature), then *Close*.
7. **Explore:** *Portfolio* for PnL and history, *DCA* for recurring sealed buys, *Keeper* for oracle status.

> **Service availability.** The website is hosted on Vercel. The signed price reporter and the Keeper are off-chain
> services run by the team. Opening or closing a position needs a fresh on-chain price (at most 5 minutes old). If
> you see "No fresh on-chain price", the reporter is offline: the [demo video](https://youtu.be/GVhbJPK2Asg) shows the
> full flow, including a real Keeper liquidation. US stock prices move only during NYSE hours; outside them the
> oracle holds the last close.

## Demo

[![Qlever demo](assets/qlever-cover.png)](https://youtu.be/GVhbJPK2Asg)

**▶️ https://youtu.be/GVhbJPK2Asg**. A pitch and architecture walkthrough, then a live testnet demo: connect and
verify, open a sealed 8x position, check it on the explorer, decrypt and close it, run a DCA plan, and watch the Keeper
liquidate a position for real.

## Features

| | |
|---|---|
| **9 synthetic US stocks** | AAPL, TSLA, NVDA, SPY, AMZN, MSFT, META, NFLX, AMD. Live quotes from Finnhub, candles from xStock OHLC. |
| **Sealed leveraged positions** | Long or short, up to 10x depending on tier. Collateral in QOR, with USD values shown alongside. |
| **Signed price oracle** | One EIP-191-signed batch for all 9 assets every 60 s, with staleness and future-timestamp checks. |
| **Tier credentials** | An oracle scores on-chain activity and signs a tier credential. `claimTier` stores it, and it sets the leverage cap. |
| **Keeper** | Decrypts positions off-chain, watches the oracle, and liquidates with a hash-verified reveal. |
| **Client-side decryption** | Traders rebuild their seal key from one free wallet signature to view entry, liquidation and live PnL. |
| **Portfolio** | Total value, open and realized PnL, trade history, and explorer links for every open, close and liquidation. |
| **DCA / SIP plans** | Recurring 1x long plans, where every run is its own sealed position. |
| **Keeper dashboard** | Oracle freshness per market and Keeper-side decryption with the Keeper's recovery phrase. |
| **US market hours** | NYSE calendar for 2026–2027, including holidays and early closes. |

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Trader browser"]
      UI["Next.js app"]
      SEAL["QoreSeal<br/>ML-KEM-1024 seal"]
    end
    subgraph QoreChain["QoreChain (qorechain-diana, EVM 9800)"]
      VAULT["QleverVault<br/>commitment + collateral"]
      FEED["PriceFeedAdapter<br/>signed multi-asset prices"]
      TIERS["TierRegistry<br/>leverage caps"]
      PQC["PQC layer<br/>ML-DSA-87 · EVM windows · ML-KEM registry"]
    end
    subgraph Services["Off-chain services"]
      REP["Price reporter<br/>Finnhub → signed batch"]
      KEEP["Keeper<br/>decrypt + liquidate"]
      ORA["Tier oracle<br/>/api/kyc/issue"]
    end

    UI --> SEAL -->|"openPosition(commitment, envelope) + QOR"| VAULT
    REP -->|"updatePrices(assets, prices, t, sig)"| FEED
    VAULT -->|"PositionOpened(envelope)"| KEEP
    KEEP -->|"liquidate(id, reveal)"| VAULT
    VAULT --> FEED
    VAULT --> TIERS
    ORA -->|"signed credential"| UI -->|"claimTier"| TIERS
    UI -->|"closePosition(id, reveal)"| VAULT
```

| Component | Role |
|---|---|
| **Browser (Next.js)** | Builds the position, seals it with QoreSeal to the trader and the Keeper, and submits the commitment, the envelope and the collateral. Decrypts the trader's own positions locally. |
| **QleverVault** | Holds collateral, stores only `{owner, collateral, commitment, openedAt}`, and verifies reveals on liquidate and close. |
| **PriceFeedAdapter** | Accepts one signed batch for all assets, enforces staleness, and records a 30-minute high/low band used to verify sealed entry prices. |
| **TierRegistry** | Maps a trader to a tier and the tier to a leverage cap. Tiers come from oracle-signed, expiring credentials. |
| **Price reporter** | Polls Finnhub, signs the batch with the reporter key, and posts it using the chain's block time as `publishTime`. |
| **Keeper** | Indexes `PositionOpened`, decrypts the envelopes addressed to it, and calls `liquidate` when the oracle price crosses or the leverage exceeds the trader's cap. |
| **QoreChain PQC layer** | Every account has a registered ML-DSA-87 key. EVM transactions run inside PQC-authorised windows, and ML-KEM public keys live in an on-chain registry. |

## Cryptography

| Primitive | Standard | Where it's used |
|---|---|---|
| **ML-KEM-1024** (Kyber) | NIST FIPS 203, security category 5 | QoreSeal envelope encapsulating each position to the trader and the Keeper (`mode: "mlkem"`) |
| **ML-DSA-87** (Dilithium-5) | NIST FIPS 204, security category 5 | QoreChain account keys, registered as `dilithium5` in hybrid mode. They co-sign native transactions and authorise EVM windows. |
| **secp256k1 ECDSA** | | The EVM transaction layer, the reporter's batch signature (EIP-191) and the tier credential signature. Paired with ML-DSA-87 for hybrid accounts. |
| **keccak256** | | The position commitment, and the price and credential digests (domain-separated by `chainid` and contract address) |
| **Symmetric envelope encryption** | | Payload encryption inside the QoreSeal envelope under the ML-KEM shared secret, with the commitment bound as associated data |

**Position commitment**

```solidity
commitment = keccak256(abi.encode(bytes32 asset, uint256 entryPrice, uint16 leverage,
                                  bool isLong, uint256 liqPrice, bytes32 nonce))
```

The 32-byte random `nonce` prevents brute-forcing the small field space. The commitment is also the envelope's AAD, so
an envelope can't be swapped onto another position.

**Key management**

- **Trader:** the seal key pair is derived from a wallet signature over a fixed message. Nothing is stored, and it is
  re-derived on demand.
- **Keeper:** the ML-KEM key pair is derived from the Keeper's mnemonic (`deriveSealKeys`). The public key is
  registered on QoreChain with `tx pqc register-kem-key`, and the browser fetches it from the registry.

**Why this choice holds up.** After [Anthropic's lattice research](https://github.com/anthropics/formal-math/tree/main/lattices),
the [CIRG statement](https://cirg.org/statements/1) (Nov 30, 2026) recommends continuing the PQC transition, choosing
*"the highest security level each application can support"*, and using hybrids. Qlever uses the highest levels
(ML-KEM-1024, ML-DSA-87) and hybrid accounts. Fund safety also doesn't depend on the encryption: settlement is
enforced by hash commitments, so even a future break of the KEM would reveal trade details but couldn't move funds.

## Smart contracts

Solidity `^0.8.24`, Foundry. Source in [`contracts/src`](contracts/src).

### `QleverVault`

| Function | Description |
|---|---|
| `openPosition(bytes32 commitment, bytes envelope) payable` | Locks `msg.value` as collateral and stores the commitment. The envelope is emitted in `PositionOpened`, not stored. |
| `liquidate(uint256 id, Reveal r)` | Keeper-only. Verifies `computeCommitment(r) == commitment`, then requires the oracle price for `r.asset` to have crossed `r.liqPrice`, or `r.leverage` to exceed the owner's tier cap. Forfeits the collateral to the pool. |
| `closePosition(uint256 id, Reveal r)` | Owner-only. Same reveal check. A position that has already crossed is forfeited. Otherwise it pays `collateral ± PnL`. |
| `computeCommitment(Reveal r)` | The on-chain commitment formula. |
| `poolStats()` | Locked collateral, open-position count and the forfeited pool. Shows nothing per position. |

**Settlement:** `PnL = collateral × leverage × |price − entry| / entry`.
- Losses are capped at the collateral.
- Profits are paid only from `forfeitedPool`.
- The sealed entry price must fall inside the oracle's recorded high/low band (the current and previous 30-minute
  buckets) around `openedAt`. Otherwise the position settles at principal, so a trader can't invent a better entry.

### `PriceFeedAdapter`

- `updatePrices(bytes32[] assets, uint256[] prices, uint256 publishTime, bytes sig)` takes one EIP-191 signature over
  `keccak256(abi.encode(chainid, adapter, assets, prices, publishTime))`. It rejects bad signatures, zero prices,
  timestamps that aren't newer, future timestamps and length mismatches.
- `latestPrice(asset)` reverts when the price is staler than `maxStaleness` (300 s).
- `priceWasNear(asset, price, ts)` is the high/low band check used for entry verification.

### `TierRegistry`

- `claimTier(tier, expiry, sig)` takes a credential signed by `tierOracle` over
  `keccak256(chainid, registry, trader, tier, expiry)`. The credential is bound to the claimant and the tier can't be
  upgraded.
- `effectiveTier` uses the live credential and falls back to a tier set by the owner.
- `maxLeverage` gives the cap per tier:

| Tier | Label | Score | Max leverage |
|---|---|---|---|
| 0 | Unverified | | 2x |
| 1 | Basic | 0–34 | 2x |
| 2 | Accredited Investor | 35–59 | 5x |
| 3 | Premium | 60–79 | 8x |
| 4 | Institutional | 80–100 | 10x |

## Deployed contracts

**Network:** QoreChain testnet `qorechain-diana`, EVM chain ID **9800**
- RPC: `https://evm-testnet.qore.host`
- REST: `https://api-testnet.qore.host`
- Explorer: [dashboard.qorechain.io/explorer](https://dashboard.qorechain.io/explorer)

| Contract | Address |
|---|---|
| **QleverVault** | `0xdeF85bBD834FdF034096AE865089B630E247E246` |
| **PriceFeedAdapter** | `0xAAeaCC766C991CE97f7A9fDa2A1810ca0F5bff2A` |
| **TierRegistry** | `0x0Afb21b75e0F35ca7DdCBf13BdD6F596ecE6E633` |

| Role | EVM address |
|---|---|
| Deployer / owner | `0xE6A69462228AF80CF7B83014DB93DF74945CBE29` |
| Price reporter | `0x639E448F471573AA2AAC47C174ED80DFA6EBAF8F` |
| Keeper | `0x0D77E6BB14AB5198FAE65FCC363AA3820077198E` |
| Tier oracle | `0x6aE7884a707b39651CBF1582DBCb342d2ABf31f1` |

Deploy block: `10686090`. Every account above has a registered ML-DSA-87 key and transacts through PQC-authorised EVM
windows. The Keeper's ML-KEM-1024 public key is registered on-chain.

## Lifecycle of a position

```mermaid
sequenceDiagram
    participant T as Trader (browser)
    participant V as QleverVault
    participant F as PriceFeedAdapter
    participant K as Keeper
    T->>T: fields = {asset, entry, leverage, isLong, liqPrice, nonce}
    T->>T: commitment = keccak256(fields), envelope = ML-KEM-1024 seal → {trader, Keeper}
    T->>V: openPosition(commitment, envelope) + QOR
    V-->>K: PositionOpened(id, commitment, envelope)
    K->>K: decrypt envelope off-chain, track position
    loop every minute
      F->>F: reporter posts signed prices
      K->>F: latestPrice(asset)
    end
    alt price crosses liqPrice
      K->>V: liquidate(id, reveal)
      V->>V: re-hash reveal == commitment, check oracle → forfeit
    else trader closes
      T->>V: closePosition(id, reveal)
      V->>V: re-hash, verify entry band → pay collateral ± PnL
    end
```

## Security model

| Threat | Mitigation |
|---|---|
| Observers reading positions | Only the commitment and collateral are on-chain, and the fields are ML-KEM-1024 encrypted. |
| Harvest now, decrypt later | NIST category-5 post-quantum KEM. The commitment is a hash, and there is no ECC-based encryption. |
| Fake liquidation by the Keeper | The reveal must re-hash to the commitment, and the oracle price must have crossed. Otherwise it reverts (`CommitmentMismatch`, `NotLiquidatable`). |
| Trader lying about the entry price | The entry must fall inside the oracle's recorded band around `openedAt`. Otherwise the position settles at principal. |
| Escaping a crossed position by closing | `closePosition` forfeits the collateral if the reveal shows it already crossed. |
| Over-leverage | A tier-cap violation is liquidatable even while the price is healthy. |
| Stale or forged prices | Signed batches are domain-separated by chain and contract, with staleness and future-time checks. |
| Vault insolvency | Losses are capped at the collateral, and profits are paid only from forfeited funds. |
| Reentrancy | `nonReentrant` on liquidate and close. |

## Tech stack

- **Chain:** QoreChain testnet (`qorechaind` v3.2.10), EVM chain 9800 with the PQC module
- **Contracts:** Solidity 0.8.24, Foundry, forge-std
- **Cryptography:** `@qorechain/qoreseal` (ML-KEM-1024 envelopes, key derivation, registry lookups)
- **Services:** TypeScript, `tsx`, viem
- **Frontend:** Next.js 16, React, Tailwind CSS, wagmi, RainbowKit, viem, lightweight-charts, simple-icons
- **Data:** Finnhub (quotes), CoinGecko xStock OHLC (charts), CoinGecko QOR/USD

## Repository layout

```
contracts/   Foundry project: QleverVault, PriceFeedAdapter, TierRegistry, IPriceFeed, Deploy script, tests
services/    reporter.ts (Finnhub → signed batches), keeper.ts (decrypt + liquidate), position.ts (seal/open/commit)
             rehearsal/ end-to-end testnet rehearsal, registry checks, cleanup
             start-services.sh  starts the reporter and the Keeper together
frontend/    Next.js app: landing, /trade, /portfolio, /sip (DCA), /keeper
             app/api: stock quotes, OHLC, QOR price, tier-credential issuer (/api/kyc/issue)
assets/      cover image
```

## Getting started

### Prerequisites

- Node.js 18+ and npm
- [Foundry](https://book.getfoundry.sh)
- `qorechaind` (for PQC key registration and EVM windows on QoreChain)
- A free [Finnhub](https://finnhub.io) API key
- MetaMask with the network below

**Add QoreChain testnet to MetaMask:**
- Network name: `QoreChain Testnet`
- RPC URL: `https://evm-testnet.qore.host`
- Chain ID: `9800`
- Currency symbol: `QOR`

Test QOR is available from the [faucet](https://dashboard.qorechain.io/faucet).

### 1. Contracts

```bash
cd contracts
forge build && forge test

# deploy (the deployer needs a registered PQC key and an open EVM window on QoreChain)
PRIVATE_KEY=0x… REPORTER=0x… KEEPER=0x… TIER_ORACLE=0x… \
forge script script/Deploy.s.sol --rpc-url https://evm-testnet.qore.host --broadcast --legacy
```

### 2. QoreChain PQC setup (per account)

```bash
qorechaind keys add <name> --key-type eth_secp256k1 --coin-type 60
qorechaind tx pqc gen-key …                                   # ML-DSA-87 key
qorechaind tx pqc register-key-v2 dilithium5 <pub> hybrid --pqc-key <name>-pqc …
qorechaind tx pqc open-evm-window <blocks> <max-txs> <max-value> --from <name> --generate-only > w.json
qorechaind tx pqc cosign w.json --from <name> --pqc-key <name>-pqc …
qorechaind tx pqc register-kem-key <ml-kem-public-key-hex> …  # Keeper only
```

### 3. Services

```bash
cd services && npm install
npm test                                  # envelope / commitment tests

export VAULT_ADDRESS=0xdeF85bBD834FdF034096AE865089B630E247E246
export FEED_ADDRESS=0xAAeaCC766C991CE97f7A9fDa2A1810ca0F5bff2A
FINNHUB_API_KEY=… REPORTER_KEY=0x… npm run reporter                 # INTERVAL_MS default 60000
KEEPER_KEY=0x… KEEPER_MNEMONIC="…" npm run keeper                   # POLL_MS default 10000, FROM_BLOCK optional

./start-services.sh                       # or start both, reading keys from the local test keyring
```

### 4. Frontend

```bash
cd frontend
cp .env.example .env.local                # fill in the addresses above, FINNHUB_API_KEY and TIER_ORACLE_KEY
npm install
npm run build && npm start                # http://localhost:3000
```

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_VAULT_ADDRESS` / `FEED_ADDRESS` / `TIERS_ADDRESS` / `KEEPER_ADDRESS` | Deployed contracts and the Keeper |
| `NEXT_PUBLIC_DEPLOY_BLOCK` | First block to index events from |
| `NEXT_PUBLIC_RPC_URL` / `NEXT_PUBLIC_QORE_REST` | QoreChain endpoints |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | Optional WalletConnect |
| `FINNHUB_API_KEY` | Server-side quotes |
| `TIER_ORACLE_KEY` | Server-side key that signs tier credentials |

## Testing

- **Contracts:** `forge test` runs 34 tests covering:
  - opening a position and storing only the commitment;
  - commitment mismatch;
  - liquidation by price crossing and by tier violation;
  - the cross-asset price guard and stale prices;
  - PnL settlement: profit from the pool, capped profit, capped loss, and a fake entry earning nothing;
  - forfeiting on close;
  - tier credentials: wrong signer, expiry, binding to the claimant, no tier upgrade;
  - solvency under mixed activity.
- **Services:** `npm test` covers seal and open round trips and commitment binding.
- **End-to-end:** `services/rehearsal/rehearse.ts` runs a live testnet rehearsal (20 checks). It covers:
  - sealed opens;
  - Keeper decryption;
  - fake-reveal, wrong-asset, non-Keeper and non-owner reverts;
  - a Keeper-service liquidation;
  - a fake entry earning no profit;
  - the PnL settlement formula.

## Trade-offs and limitations

- **Single Keeper and a single signed price relay.** Pyth isn't available on QoreChain. Both are permissioned roles in
  this MVP.
- **The Keeper can read positions.** That's needed to liquidate privately. A threshold or MPC Keeper set is on the
  roadmap.
- **Profits are limited by the forfeited pool.** There is no external liquidity provider yet.
- **Entry verification is approximate.** It uses a 30-minute high/low band, not the exact tick.
- **Tier verification is a wallet-activity score, not KYC.**
- **DCA plans run in the browser** while the page is open.
- **Testnet only.** Collateral is test QOR, and QOR/USD figures use the mainnet QOR price for display.

## Roadmap

- Threshold or MPC Keepers, so no single party can decrypt
- A stablecoin collateral option alongside QOR
- An LP vault backing trader profits
- A decentralized oracle set with on-chain aggregation
- Server-side DCA execution through session keys
- Hybrid KEM (ML-KEM + X25519) envelopes, following the CIRG advice to use hybrids

## AI usage

Built with Claude Code as a pair programmer, directed and reviewed by the team. See [AI_USAGE.md](AI_USAGE.md).

## License

[MIT](LICENSE)
