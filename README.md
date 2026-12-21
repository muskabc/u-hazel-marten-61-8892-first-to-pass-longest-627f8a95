[![make.fun · u-hazel-marten-61-8892-first-to-pass-longest-627f8a95](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/muskabc/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/muskabc/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

# First to Pass: Longest Palindromic Substring

For each line of the input file, writes the length of its longest
palindromic substring — a run of consecutive characters that reads the
same forwards and backwards. Characters compare exactly as written:
letter case, spaces and punctuation all count, and an empty line
answers 0.

The program works on raw bytes (the input is printable ASCII, one byte
per character) and runs Manacher's algorithm separately for odd-length
and even-length palindromes, so each line costs linear time even when
it is several thousand identical characters long. No sentinel
characters are used, so `^`, `#` and `$` in a line are ordinary
characters.

## Run it

Requires Node.js 22 or later (it runs `main.ts` as written). The
program reads the single `<id>.in` file in the input directory and
writes `<id>.out` in the output directory:

```sh
MAKEFUN_INPUT_DIR=/input MAKEFUN_OUTPUT_DIR=/output node main.ts
```

Both variables fall back to `/input` and `/output` when unset, which is
how the grader mounts them.
