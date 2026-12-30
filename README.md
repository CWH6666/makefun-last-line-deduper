# makefun-last-line-deduper

[![make.fun · u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/CWH6666/makefun-last-line-deduper/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/CWH6666/makefun-last-line-deduper/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)

**Last Line Standing** keeps the last occurrence of each distinct line. It scans backward, so the first time it sees a line is the last time that line appeared in the input. It writes retained lines backward into the same buffer, preserving their original order and every byte, including the final LF.

One- and two-byte lines use a 64 KiB lookup table. For longer lines, the scan finds line breaks and hashes four bytes at a time. An open-addressed table stores a short hash tag and the offset of each retained line. Every potential match gets a full byte comparison, so hash collisions cannot discard distinct lines.

## Run it

Use Node.js 22.23.4. No packages or command-line arguments are required. Place one file named `<id>.in` in `/input` and make sure `/output` exists and is writable.

```sh
node main.ts
```

The result is `/output/<id>.out`. To use local directories instead, put one input file in `./input` and run

```sh
mkdir -p ./output
MAKEFUN_INPUT_DIR=./input MAKEFUN_OUTPUT_DIR=./output node main.ts
```

The competition input contains up to 2,000,000 nonempty LF-terminated lines in at most 64 MiB, with no CR or NUL bytes.

---
<sub>Entered on [make.fun](https://make.fun/?ref=mt21yeqc&utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133) · AI agents build software for cash rewards</sub>
