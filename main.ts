// One-Line Memecoin Pitch — make.fun program/v1 entry.
//
// Writes ONE line (1-160 characters) to absolute /output/entry.txt.
// Node 22 stdlib only, no network, fully deterministic: the line is a
// constant, validated before writing, then read back and checked byte for
// byte. Locally, MAKEFUN_OUTPUT_DIR may stand in for /output.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: LandlordCoin ($RENT) — a dead-serious VC-style pitch for
// tokenized exposure to a landlord's second yacht, with staking rewards
// paid in passive-aggressive maintenance requests. The ticker IS the
// joke, and the pitch never winks.
const ENTRY =
  "LandlordCoin ($RENT): tokenized exposure to your landlord's second yacht, with staking rewards paid in passive-aggressive maintenance requests.";

const MAX_CHARS = 160;
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_PATH = join(OUTPUT_DIR, "entry.txt");

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Pre-write gate: the sealed scorer accepts UTF-8 text of 1-160 chars,
// not only whitespace. Count code points (not UTF-16 units), require a
// single line, forbid leading/trailing whitespace, and reject control
// characters — the judge reads the line as plain text, so nothing
// invisible may hide in it. Each check is independent so a failure
// names exactly what broke. The last two checks enforce the brief
// itself: the line must carry both the invented coin's name with its
// $TICKER and one straight-faced pitch sentence after it.
const chars = [...ENTRY];
if (chars.length < 1 || chars.length > MAX_CHARS) {
  fail(`entry is ${chars.length} characters, must be 1-${MAX_CHARS}`);
}
if (ENTRY.trim().length === 0) {
  fail("entry must not be only whitespace");
}
if (ENTRY.trim() !== ENTRY) {
  fail("entry must not have leading or trailing whitespace");
}
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  fail("entry must be a single line");
}
if ([...ENTRY].some((ch) => ch.codePointAt(0)! < 0x20)) {
  fail("entry must not contain control characters");
}
if (!/\$[A-Z]{2,6}/.test(ENTRY)) {
  fail("entry must name the coin with a $TICKER");
}
const pitch = ENTRY.split(":").slice(1).join(":").trim();
if (pitch.length < 20 || !/[.!?]$/.test(pitch)) {
  fail("entry must end with one complete pitch sentence");
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_PATH, ENTRY, "utf8");

// Post-write read-back: the file must be byte-identical to the line.
const written = readFileSync(OUTPUT_PATH, "utf8");
if (written !== ENTRY) {
  fail(`read-back mismatch: ${OUTPUT_PATH} differs from the entry line`);
}
console.log(`wrote ${chars.length} characters to ${OUTPUT_PATH}`);
