import { PublicKey, TransactionInstruction } from "@solana/web3.js";

export const MEMO_PROGRAM_ID = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
export const NAME_LIMIT = 28;
const PREFIX = "limelight:credit:";

/** Keeps letters, marks, numbers and light punctuation from any script. */
export function cleanName(input: string): string {
  const name = input
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N} .,'’&@_-]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  return Array.from(name).slice(0, NAME_LIMIT).join("").trim();
}

export function creditInstruction(name: string, signer: PublicKey): TransactionInstruction | null {
  const clean = cleanName(name);
  if (!clean) return null;
  return new TransactionInstruction({
    programId: MEMO_PROGRAM_ID,
    keys: [{ pubkey: signer, isSigner: true, isWritable: false }],
    data: Buffer.from(PREFIX + clean, "utf8"),
  });
}

/** Reads a name out of the memo string an RPC node returns, e.g. "[24] limelight:credit:Ada". */
export function readCredit(memo: string | null | undefined): string | null {
  if (!memo) return null;
  for (const part of memo.split("; ")) {
    const text = part.replace(/^\[\d+\] /, "");
    if (text.startsWith(PREFIX)) return cleanName(text.slice(PREFIX.length)) || null;
  }
  return null;
}
