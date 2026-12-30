const fs = require('node:fs');

function dedup(b, bits = 21) {
  const n = b.length;
  if (b.indexOf(10) === n - 1) return b;

  const v = new DataView(b.buffer, b.byteOffset, n);
  const tiny = new Uint8Array(65536);
  const table = new Int32Array(1 << bits);
  const mask = table.length - 1;
  const shift = 32 - bits;
  let free = 3 * (table.length >>> 2);
  let w = n;

  // e points to the current LF. The retained lines occupy [w, n).
  lines: for (let e = n - 1; e > 0;) {
    // Two-byte keys are always >= 256 because the input has no NULs.
    if (e === 2 || (e > 2 && b[e - 3] === 10)) {
      const key = v.getUint16(e - 2, true);
      if (!tiny[key]) {
        tiny[key] = 1;
        w -= 3;
        v.setUint16(w, key, true);
        b[w + 2] = 10;
      }
      e -= 3;
      continue;
    }
    if (e === 1 || b[e - 2] === 10) {
      const key = b[e - 1];
      if (!tiny[key]) {
        tiny[key] = 1;
        w -= 2;
        b[w] = key;
        b[w + 1] = 10;
      }
      e -= 2;
      continue;
    }

    // The last three payload bytes are known. Find the previous LF
    // while mixing the intervening words into the hash.
    let s = e - 3;
    const tail = v.getInt32(s, true);
    let h = 0;
    while (s >= 4) {
      const x = v.getInt32(s - 4, true) ^ 0x0a0a0a0a;
      // Set the high bit of each zero byte. The highest match is nearest.
      const m = ~(((x & 0x7f7f7f7f) + 0x7f7f7f7f) | x | 0x7f7f7f7f);
      if (m) {
        s -= Math.clz32(m) >>> 3;
        break;
      }
      s -= 4;
      h = Math.imul(h ^ x, 0x85ebca6b);
      h = (h << 13) | (h >>> 19);
    }
    if (s < 4) {
      while (s && b[s - 1] !== 10) --s;
    }

    const len = e - s;
    e = s - 1;
    const head = v.getInt32(s, true);
    h ^= Math.imul(head, 0x9e3779b1) ^ Math.imul(tail, 0xc2b2ae35);
    h = Math.imul(h ^ (h >>> 16), 0x9e3779b1);

    // Six tag bits and 26 bits for offset + 1 (zero denotes a free slot).
    const tag = (h ^ (h >>> 17)) << 26;
    let k = h >>> shift;
    for (;;) {
      const slot = table[k];
      if (!slot) break;
      if ((slot & 0xfc000000) === tag) {
        const p = (slot & 0x03ffffff) - 1;
        // Comparing every byte including the LF also verifies the length.
        if (p + len < n &&
            v.getInt32(p, true) === head &&
            v.getInt32(p + len - 3, true) === tail) {
          let i = 4;
          while (i < len - 3 &&
                 v.getInt32(s + i, true) === v.getInt32(p + i, true)) {
            i += 4;
          }
          if (i >= len - 3) continue lines;
        }
      }
      k = (k + 1) & mask;
    }

    w -= len + 1;
    table[k] = tag | (w + 1);
    if (w !== s) {
      if (len >= 256) {
        b.copyWithin(w, s, s + len + 1);
      } else {
        // The destination can overlap the source to its right.
        v.setInt32(w + len - 3, tail, true);
        for (let i = len - 7; i > 0; i -= 4) {
          v.setInt32(w + i, v.getInt32(s + i, true), true);
        }
        v.setInt32(w, head, true);
      }
    }

    // At 75% occupancy, join the unread prefix and retained suffix.
    // The larger table can hold all two million allowed lines in one pass.
    if (--free === 0 && s) {
      b.copyWithin(w - s, 0, s);
      return dedup(b.subarray(w - s), 22);
    }
  }
  return b.subarray(w);
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inputDir)[0];
const input = fs.readFileSync(inputDir + '/' + name);
fs.writeFileSync(outputDir + '/' + name.slice(0, -3) + '.out', dedup(input));
