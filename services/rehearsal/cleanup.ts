// Closes leftover rehearsal positions owned by the trader, using the Keeper's seal keys to read the sealed fields.
// env: KEEPER_MNEMONIC, TRADER_KEY, VAULT_ADDRESS, IDS (comma-separated position ids)
import type { Hex } from "viem";
import { deriveSealKeys } from "@qorechain/qoreseal";
import { env, addr, clients } from "../src/config.ts";
import { vaultAbi } from "../src/abi.ts";
import { openPosition, toReveal } from "../src/position.ts";

const keys = deriveSealKeys({ mnemonic: env("KEEPER_MNEMONIC") });
const vault = addr("VAULT_ADDRESS");
const { pub, wallet } = clients(env("TRADER_KEY") as Hex);
const ids = env("IDS").split(",").map((s) => BigInt(s.trim()));
const head = await pub.getBlockNumber();

for (const id of ids) {
  const [owner, , commitment, , open] = (await pub.readContract({ address: vault, abi: vaultAbi, functionName: "positions", args: [id] })) as [Hex, bigint, Hex, bigint, boolean];
  if (!open) { console.log(`#${id} already closed`); continue; }
  if (owner.toLowerCase() !== wallet.account.address.toLowerCase()) { console.log(`#${id} not owned by trader, skipped`); continue; }
  let envelope: Hex | null = null;
  for (let to = head; to > 0n && !envelope; to -= 9000n) {
    const from = to > 9000n ? to - 8999n : 0n;
    const logs = await pub.getContractEvents({ address: vault, abi: vaultAbi, eventName: "PositionOpened", args: { id }, fromBlock: from, toBlock: to });
    if (logs.length) envelope = (logs[0].args as { envelope: Hex }).envelope;
  }
  if (!envelope) { console.log(`#${id} open event not found`); continue; }
  const fields = openPosition(envelope, commitment, keys);
  const hash = await wallet.writeContract({ address: vault, abi: vaultAbi, functionName: "closePosition", args: [id, toReveal(fields)], chain: wallet.chain, account: wallet.account });
  const r = await pub.waitForTransactionReceipt({ hash });
  console.log(`#${id} closed: ${r.status} ${hash}`);
}
