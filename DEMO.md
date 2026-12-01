# Demo walkthrough

1. **Landing:** hero and the live stock price strip.
2. **How it works:** positions are sealed with QoreSeal ML-KEM-1024; only a hash goes on-chain.
3. **Trade:** live price, market status, on-chain oracle age and the verified tier badge.
4. **Open:** NVDA, long, 5 QOR, 3x → *Seal & open long* → confirm in the wallet.
5. **Explorer:** *View on explorer* on the toast; the transaction holds only a commitment hash and the collateral.
6. **Decrypt:** the position's entry, liquidation price and live PnL, visible only in the owner's browser.
7. **Keeper:** without the Keeper key the dashboard sees only sealed positions.
8. **Close:** *Close* → confirm → explorer link for the reveal that the vault hash-verified.
9. **Trades / Portfolio:** closed result, realized PnL and history with explorer links.
10. **DCA:** a recurring plan; each run is its own sealed position.

Optional: open 2 QOR at 8x with a liquidation price just below the market; the Keeper liquidates it within a minute.

## Before recording

```bash
cd services && ./start-services.sh   # price reporter + Keeper (keys read from the local test keyring)
cd frontend && npm run build && npm start
```
