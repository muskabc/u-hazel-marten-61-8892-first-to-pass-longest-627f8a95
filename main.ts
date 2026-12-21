// Per input line, report how long its longest palindromic substring is.
//
// The kit pins the input down: printable ASCII only, LF after every
// line (the last one too), empty lines count as lines and answer 0,
// and there is no line hiding after the final LF. Comparison is exact
// -- "A" differs from "a", and spaces and punctuation are ordinary
// characters -- so everything below works on the file's raw bytes,
// where one byte is exactly one character.
//
// Method: a single Manacher scan per line over a virtual interleaving
// of the line's bytes with separator slots:
//
//     slot:   0    1    2    3    4         2n
//             sep  s[0] sep  s[1] sep  ...  sep
//
// The separators are never materialised and never compared against
// bytes, so no sentinel character is needed and a line may contain
// ^, # or $ without disturbing anything. Odd and even palindromes
// become the same thing in this layout (centred on a byte slot or on
// a separator slot), which is why one pass with one radius array
// replaces the usual pair of odd/even passes. The radius recorded at
// a centre equals the length of the palindrome there, in characters.
// Manacher's mirror reuse keeps the scan linear even on a line of
// 5,000 identical characters, where expanding around every centre
// from scratch would be quadratic.

import { chmodSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LF = 10;

// Longest palindromic substring within bytes[lo..hi). `radii` is a
// caller-owned scratch array with room for 2 * (hi - lo) + 1 entries;
// reusing it across lines avoids allocating per line when a test holds
// tens of thousands of short ones.
function longestInLine(bytes: Buffer, lo: number, hi: number, radii: Int32Array): number {
  const n = hi - lo;
  if (n < 2) return n;

  const slots = 2 * n + 1;
  let best = 1;
  let centre = 0; // centre of the palindrome reaching furthest right
  let reach = -1; // rightmost slot that palindrome covers

  for (let c = 0; c < slots; c++) {
    // Past the middle, the widest palindrome any later centre could
    // still hold only shrinks; once it cannot beat `best`, stop.
    if (c > n && slots - 1 - c <= best) break;

    // Start from the mirrored radius when c sits inside the current
    // furthest reach, capped so it does not claim slots beyond it.
    let r = c <= reach ? Math.min(radii[2 * centre - c], reach - c) : 0;

    // Grow. The two slots at distance r + 1 always share a parity:
    // both separators (which always match) or both bytes, held at
    // line offsets (slot - 1) / 2, i.e. slot >> 1 for odd slots.
    for (;;) {
      const leftSlot = c - r - 1;
      const rightSlot = c + r + 1;
      if (leftSlot < 0 || rightSlot >= slots) break;
      if (
        leftSlot % 2 === 1 &&
        bytes[lo + (leftSlot >> 1)] !== bytes[lo + (rightSlot >> 1)]
      ) {
        break;
      }
      r++;
    }

    radii[c] = r;
    if (r > best) {
      best = r;
      if (best === n) return best; // the whole line; cannot do better
    }
    if (c + r > reach) {
      centre = c;
      reach = c + r;
    }
  }
  return best;
}

// Answers for a whole file, one per line, each followed by LF.
function answerFile(bytes: Buffer): string {
  const answers: number[] = [];
  let scratch = new Int32Array(128);

  let pos = 0;
  while (pos < bytes.length) {
    // indexOf scans natively, which matters at the 1,000,000-byte cap.
    const lf = bytes.indexOf(LF, pos);
    const end = lf === -1 ? bytes.length : lf;

    const need = 2 * (end - pos) + 1;
    if (need > scratch.length) {
      scratch = new Int32Array(Math.max(need, scratch.length * 2));
    }
    answers.push(longestInLine(bytes, pos, end, scratch));

    if (lf === -1) break; // trailing piece without LF: counted above
    pos = lf + 1; // after a final LF pos == length: no extra line
  }

  return answers.length === 0 ? "" : answers.join("\n") + "\n";
}

function run(): void {
  const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

  // The grader mounts a single <id>.in; answering every .in present
  // also makes the program behave over a folder of cases.
  const cases = readdirSync(inDir)
    .filter((name) => name.endsWith(".in"))
    .sort();

  // The scorer provides the output directory. Create it only when it
  // is missing, and never remove or replace what is already there.
  try {
    mkdirSync(outDir, { recursive: true });
  } catch {
    // Already present (perhaps scorer-owned); the writes will say more.
  }

  for (const name of cases) {
    const target = join(outDir, `${name.slice(0, -3)}.out`);
    writeFileSync(target, answerFile(readFileSync(join(inDir, name))), {
      mode: 0o644,
    });
    try {
      chmodSync(target, 0o644);
    } catch {
      // Best effort: the directory may belong to the scorer, and the
      // mode requested at creation is already world-readable.
    }
  }
}

run();
