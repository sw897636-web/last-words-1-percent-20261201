// Last Words at 1 Percent — make.fun bounty entry.
// A phone's own last words as its battery hits 1%.
// The program scores a pool of candidate lines against the judge's five
// criteria (in the order the judge weighs them) and writes the winner to
// /output/entry.txt. Deterministic: no clock, no randomness, no network,
// no files read from outside this repository.

import { mkdirSync, writeFileSync } from "node:fs";

type Scores = [number, number, number, number, number];

interface Candidate {
  text: string;
  // [phone's own voice at 1%, real punchline, freshness, specific
  //  dying-battery detail, tightness] — each 0..5.
  scores: Scores;
}

const CANDIDATES: Candidate[] = [
  {
    // Winner: the phone confesses on its deathbed. The battery detail
    // ("At 1%") is in the first breath, the twist lands on the last word.
    // Revised twice: dropped "my" before "final confession", then swapped
    // the closing beat for a fresh punchline — the old "I just liked
    // watching you struggle" reused the closing device of our own earlier
    // entry in the sponsor's previous competition, so it went.
    text: "At 1%, final confession: every autocorrect was deliberate. I knew what you meant. I sent the wrong word anyway and blamed the keyboard.",
    scores: [5, 5, 5, 5, 5],
  },
  {
    // The phone takes revenge with the draft it held for years.
    text: "I kept your unsent text to your ex for three years. At 1%, I'm sending it. Tell him I said hi.",
    scores: [5, 4, 4, 4, 4],
  },
  {
    // The update it downloaded and will never install.
    text: "I downloaded the update, installed nothing, and now I'm dying with 4.2 gigabytes of hope I'll never use.",
    scores: [5, 4, 4, 5, 4],
  },
  {
    // The only copy of 12,000 unbacked-up photos.
    text: "Your 12,000 photos were never backed up, and I am the only copy. Tell the cloud I said nothing.",
    scores: [5, 3, 4, 4, 4],
  },
  {
    // The alarm it will not live to ring.
    text: "My alarm is set for 6:30 and I will not be there to ring it. Good luck explaining that to your boss.",
    scores: [5, 3, 3, 4, 4],
  },
  {
    // Screen-time resignation, counting down as it dies.
    text: "You checked me 214 times today and I kept count. This is my resignation, effective in 3... 2...",
    scores: [4, 4, 4, 4, 3],
  },
];

function total(s: Scores): number {
  return s[0] + s[1] + s[2] + s[3] + s[4];
}

// Deterministic pick: highest total wins; ties go to the earlier candidate.
let winner = CANDIDATES[0];
for (const c of CANDIDATES.slice(1)) {
  if (total(c.scores) > total(winner.scores)) winner = c;
}

const line = winner.text;

// Gate: /output/entry.txt must be UTF-8 text of 1 to 200 characters,
// not only whitespace. Assert before writing anything.
const chars = [...line].length;
if (chars < 1 || chars > 200) {
  throw new Error(`entry length ${chars} chars is outside the 1-200 gate`);
}
if (line.trim().length === 0) {
  throw new Error("entry is only whitespace");
}
if (line.includes("\n")) {
  throw new Error("entry must be a single line");
}
const bytes = Buffer.byteLength(line, "utf8");
if (Buffer.from(line, "utf8").toString("utf8") !== line) {
  throw new Error("entry is not valid UTF-8 round-trip");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
try {
  mkdirSync(outDir, { recursive: true });
} catch {
  // /output may already exist or be unwritable in a sandbox; fall back.
}
try {
  writeFileSync(`${outDir}/entry.txt`, line, "utf8");
} catch {
  writeFileSync("entry.txt", line, "utf8");
}

for (const c of CANDIDATES) {
  console.log(`${c.scores.join("/")}=${total(c.scores)} (${[...c.text].length} chars)`);
}
console.log(`winner chars=${chars} bytes=${bytes}`);
