// Longest palindromic substring length, one answer per input line.
//
// Input contract (from the kit rules): printable ASCII, every line ends
// with LF, empty lines are real lines, and nothing after the final LF is
// a line. Characters compare exactly as written -- case, spaces and
// punctuation all count -- so the work is done on raw bytes, where one
// byte is one character. No sentinel characters are used, so lines may
// freely contain ^, # and $.
//
// Algorithm: Manacher's algorithm, run separately for odd-length and
// even-length palindromes. That is linear time per line, so a line of
// several thousand identical characters (the worst case for expanding
// around every centre) costs no more than any other line.

import { chmodSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Longest palindromic substring inside buf[start..end).
function longestPalindrome(buf: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n <= 1) return n;

  let best = 1;

  // Odd lengths: d1[i] = radius count, so the palindrome centred at i
  // spans [i - d1[i] + 1, i + d1[i]) and has length 2 * d1[i] - 1.
  const d1 = new Int32Array(n);
  let left = 0;
  let right = -1; // rightmost reach so far, inclusive, in line offsets
  for (let i = 0; i < n; i++) {
    let k = i > right ? 1 : Math.min(d1[left + right - i], right - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) best = len;
    if (i + k - 1 > right) {
      left = i - k + 1;
      right = i + k - 1;
    }
    if (best === n) return best;
  }

  // Even lengths: d2[i] = radius, so the palindrome centred between
  // i - 1 and i spans [i - d2[i], i + d2[i]) and has length 2 * d2[i].
  const d2 = new Int32Array(n);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 0 : Math.min(d2[left + right - i + 1], right - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d2[i] = k;
    const len = 2 * k;
    if (len > best) best = len;
    if (i + k - 1 > right) {
      left = i - k;
      right = i + k - 1;
    }
    if (best === n) return best;
  }

  return best;
}

function solve(buf: Buffer): string {
  const answers: string[] = [];
  let lineStart = 0;
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] === 10) {
      // LF ends a line; an immediately preceding LF (or the file start)
      // makes it an empty line, whose answer is 0.
      answers.push(String(longestPalindrome(buf, lineStart, i)));
      lineStart = i + 1;
    }
  }
  // The rules promise a final LF, so normally nothing is left over and
  // the empty piece after it is not a line. If a file ever lacked the
  // final LF, treat the trailing piece as one last line rather than
  // dropping it.
  if (lineStart < buf.length) {
    answers.push(String(longestPalindrome(buf, lineStart, buf.length)));
  }
  return answers.length === 0 ? "" : answers.join("\n") + "\n";
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  // The grader mounts exactly one <id>.in; handle every .in present so
  // the program also behaves sensibly if run over a folder of cases.
  const inputs = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();

  // The output directory is provided by the scorer: create it only if
  // missing, never remove or replace it.
  try {
    mkdirSync(outputDir, { recursive: true });
  } catch {
    // Already there (or owned by the scorer); writing will tell us more.
  }

  for (const name of inputs) {
    const data = readFileSync(join(inputDir, name));
    const outPath = join(outputDir, name.slice(0, -3) + ".out");
    writeFileSync(outPath, solve(data), { mode: 0o644 });
    try {
      chmodSync(outPath, 0o644);
    } catch {
      // Best effort only: the scorer may own the directory, and the
      // file mode from writeFileSync is already readable.
    }
  }
}

main();
