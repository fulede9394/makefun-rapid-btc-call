// Rapid BTC Call Sprint — entry generator.
// Writes a single committed Bitcoin price call to entry.txt inside the
// output directory make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The call and its limits live in one config object, so the entry, its
// length cap and the output name are easy to audit together.
const btcCall = {
  // One sentence, one call: Bitcoin reclaims $48,000 by Sunday. The
  // $42,000 low held twice (Dec 4 and Dec 5), the record $715M ETF
  // outflow panic of Dec 3 is spent, and the crash already priced in
  // the quantum-security scare — so the next move is up, not down.
  call:
    "Bitcoin reclaims $48,000 by Sunday: the $42,000 low held twice, the $715M ETF outflow panic is spent, and the crash already priced in the quantum scare.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 160,
};

// Counts code points rather than UTF-16 units, matching how the sealed
// gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid call is non-blank, within the length cap, and exactly one
// sentence: a single terminal period, no other sentence-ending marks.
function validate(text: string): boolean {
  if (countChars(text) < btcCall.minChars) return false;
  if (countChars(text) > btcCall.maxChars) return false;
  if (text.trim().length === 0) return false;
  const terminals = text.match(/[.!?]/g) ?? [];
  // Guard: a second sentence-end would turn one call into two claims.
  if (terminals.length !== 1 || !text.trimEnd().endsWith(".")) return false;
  return true;
}

async function buildCall(): Promise<string> {
  const call = btcCall.call;
  if (!validate(call)) {
    throw new Error("Entry failed validation: check length and sentence count");
  }
  return call;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildCall();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, btcCall.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
