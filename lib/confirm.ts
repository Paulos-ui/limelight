import type { Connection } from "@solana/web3.js";

const POLL_MS = 1500;

/** Waits for a transaction by asking, because the mainnet route has no live socket. */
export async function waitForConfirmation(
  connection: Pick<Connection, "getSignatureStatuses" | "getBlockHeight">,
  signature: string,
  lastValidBlockHeight: number,
  pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)),
): Promise<void> {
  for (;;) {
    const status = (await connection.getSignatureStatuses([signature])).value[0];
    if (status?.err) throw new Error("The transaction failed on chain. Your tokens did not move.");
    if (status?.confirmationStatus === "confirmed" || status?.confirmationStatus === "finalized") return;
    if ((await connection.getBlockHeight("confirmed")) > lastValidBlockHeight) {
      const last = (await connection.getSignatureStatuses([signature])).value[0];
      if (last && !last.err && last.confirmationStatus !== "processed") return;
      throw new Error("block height exceeded");
    }
    await pause(POLL_MS);
  }
}
