/* ==========================================================================
   Offline QR Code Generator (ISO/IEC 18004, Byte Mode, ECC Level M, Ver 1-10)
   Zero external dependencies — works offline & in file:// contexts.
   ========================================================================== */

(function (global) {
  'use strict';

  // Version 1..10 Error Correction Level M parameters:
  // [totalCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data]
  const ECC_M_TABLE = {
    1:  [26,  10, 1, 16, 0, 0],
    2:  [44,  16, 1, 28, 0, 0],
    3:  [70,  26, 1, 44, 0, 0],
    4:  [100, 18, 2, 32, 0, 0],
    5:  [134, 24, 2, 43, 0, 0],
    6:  [172, 16, 4, 27, 0, 0],
    7:  [196, 18, 4, 31, 0, 0],
    8:  [242, 22, 2, 38, 2, 39],
    9:  [292, 22, 3, 36, 2, 37],
    10: [346, 26, 4, 43, 1, 44]
  };

  const ALIGNMENT_POS = {
    1:  [],
    2:  [6, 18],
    3:  [6, 22],
    4:  [6, 24],
    5:  [6, 30],
    6:  [6, 34],
    7:  [6, 22, 38],
    8:  [6, 24, 42],
    9:  [6, 26, 46],
    10: [6, 28, 50]
  };

  // Precomputed GF(256) exp/log tables with primitive polynomial 0x11d
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  function encodeUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    const bytes = [];
    const encoded = unescape(encodeURIComponent(str));
    for (let i = 0; i < encoded.length; i++) {
      bytes.push(encoded.charCodeAt(i));
    }
    return bytes;
  }

  function chooseVersion(byteLen) {
    for (let v = 1; v <= 10; v++) {
      const info = ECC_M_TABLE[v];
      const dataCapBytes = info[2] * info[3] + info[4] * info[5];
      const countBits = v <= 9 ? 8 : 16;
      const overheadBits = 4 + countBits;
      if (overheadBits + byteLen * 8 <= dataCapBytes * 8) {
        return v;
      }
    }
    throw new Error('Text too long for QR Version 1-10 (Level M)');
  }

  function buildCodewords(bytes, version) {
    const [totalCW, ecPerBlock, g1B, g1D, g2B, g2D] = ECC_M_TABLE[version];
    const dataCapBytes = g1B * g1D + g2B * g2D;

    const bits = [];
    function pushBits(val, len) {
      for (let i = len - 1; i >= 0; i--) {
        bits.push((val >>> i) & 1);
      }
    }

    // Mode: Byte (0100)
    pushBits(0b0100, 4);
    pushBits(bytes.length, version <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) {
      pushBits(bytes[i], 8);
    }

    const capBits = dataCapBytes * 8;
    const terminator = Math.min(4, capBits - bits.length);
    pushBits(0, terminator);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataBytes.push(b);
    }

    const padBytes = [0xec, 0x11];
    let padIdx = 0;
    while (dataBytes.length < dataCapBytes) {
      dataBytes.push(padBytes[padIdx % 2]);
      padIdx++;
    }

    // Split into blocks & compute ECC
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;

    for (let i = 0; i < g1B; i++) {
      const blk = dataBytes.slice(offset, offset + g1D);
      offset += g1D;
      dataBlocks.push(blk);
      ecBlocks.push(Array.from(rsEncode(blk, ecPerBlock)));
    }
    for (let i = 0; i < g2B; i++) {
      const blk = dataBytes.slice(offset, offset + g2D);
      offset += g2D;
      dataBlocks.push(blk);
      ecBlocks.push(Array.from(rsEncode(blk, ecPerBlock)));
    }

    // Interleave data codewords, then EC codewords
    const result = [];
    const maxDataLen = Math.max(g1D, g2D);
    for (let i = 0; i < maxDataLen; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) result.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        result.push(ecBlocks[b][i]);
      }
    }

    if (result.length !== totalCW) {
      throw new Error('QR codeword length mismatch');
    }
    return result;
  }

  function createMatrix(version) {
    const size = version * 4 + 17;
    const grid = Array.from({ length: size }, () => new Int8Array(size)); // 0/1
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size)); // 1 if reserved

    function setFunc(r, c, dark) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      grid[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    }

    function drawFinder(top, left) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = top + dr;
          const c = left + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFunc(r, c, inOuter && (onBorder || inCore));
        }
      }
    }

    function drawAlignment(cr, cc) {
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFunc(cr + dr, cc + dc, dist !== 1);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      const dark = i % 2 === 0;
      if (!isFunc[6][i]) setFunc(6, i, dark);
      if (!isFunc[i][6]) setFunc(i, 6, dark);
    }

    // Alignment patterns
    const pos = ALIGNMENT_POS[version];
    for (let i = 0; i < pos.length; i++) {
      for (let j = 0; j < pos.length; j++) {
        const r = pos[i];
        const c = pos[j];
        if (isFunc[r][c]) continue;
        drawAlignment(r, c);
      }
    }

    // Dark module
    setFunc(4 * version + 9, 8, true);

    // Reserve format info cells
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        isFunc[8][i] = 1;
        isFunc[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) {
      isFunc[8][size - 1 - i] = 1;
      isFunc[size - 1 - i][8] = 1;
    }

    // Version info for version >= 7
    if (version >= 7) {
      let rem = version;
      for (let i = 0; i < 12; i++) {
        rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      }
      const bits = (version << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = ((bits >>> i) & 1) === 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setFunc(b, a, bit);
        setFunc(a, b, bit);
      }
    }

    return { size, grid, isFunc };
  }

  function placeData(matrix, codewords) {
    const { size, grid, isFunc } = matrix;
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    let upward = true;

    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let k = 0; k < 2; k++) {
          const c = right - k;
          if (!isFunc[r][c]) {
            let bit = 0;
            if (bitIdx < totalBits) {
              const cw = codewords[bitIdx >>> 3];
              bit = (cw >>> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            grid[r][c] = bit;
          }
        }
      }
      upward = !upward;
    }
  }

  function applyMaskAndFormat(matrix, mask) {
    const { size, grid, isFunc } = matrix;
    const masked = grid.map((row, r) =>
      row.map((val, c) => {
        if (isFunc[r][c]) return val;
        let invert = false;
        switch (mask) {
          case 0: invert = (r + c) % 2 === 0; break;
          case 1: invert = r % 2 === 0; break;
          case 2: invert = c % 3 === 0; break;
          case 3: invert = (r + c) % 3 === 0; break;
          case 4: invert = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; break;
          case 5: invert = ((r * c) % 2) + ((r * c) % 3) === 0; break;
          case 6: invert = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0; break;
          case 7: invert = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0; break;
        }
        return invert ? val ^ 1 : val;
      })
    );

    // Format info: ECC Level M = 00 (binary) -> data = (0 << 3) | mask
    const fmtData = (0b00 << 3) | mask;
    let rem = fmtData;
    for (let i = 0; i < 10; i++) {
      rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    }
    const fmtBits = ((fmtData << 10) | rem) ^ 0x5412;

    for (let i = 0; i <= 5; i++) masked[8][i] = (fmtBits >>> i) & 1;
    masked[8][7] = (fmtBits >>> 6) & 1;
    masked[8][8] = (fmtBits >>> 7) & 1;
    masked[7][8] = (fmtBits >>> 8) & 1;
    for (let i = 9; i < 15; i++) masked[14 - i][8] = (fmtBits >>> i) & 1;

    for (let i = 0; i < 8; i++) masked[8][size - 1 - i] = (fmtBits >>> i) & 1;
    for (let i = 8; i < 15; i++) masked[size - 15 + i][8] = (fmtBits >>> i) & 1;

    return masked;
  }

  function scorePenalty(grid) {
    const n = grid.length;
    let penalty = 0;

    // Rule 1: 5+ consecutive same-color modules in row/col
    for (let r = 0; r < n; r++) {
      let runColor = grid[r][0];
      let runLen = 1;
      for (let c = 1; c < n; c++) {
        if (grid[r][c] === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runColor = grid[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }
    for (let c = 0; c < n; c++) {
      let runColor = grid[0][c];
      let runLen = 1;
      for (let r = 1; r < n; r++) {
        if (grid[r][c] === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runColor = grid[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }

    // Rule 2: 2x2 blocks
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = grid[r][c];
        if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
          penalty += 3;
        }
      }
    }

    // Rule 3: Finder-like 1:1:3:1:1 patterns
    function hasFinderPattern(arr) {
      let count = 0;
      for (let i = 0; i <= arr.length - 11; i++) {
        const matchA =
          arr[i] === 1 && arr[i + 1] === 0 && arr[i + 2] === 1 && arr[i + 3] === 1 &&
          arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 &&
          arr[i + 7] === 0 && arr[i + 8] === 0 && arr[i + 9] === 0 && arr[i + 10] === 0;
        const matchB =
          arr[i] === 0 && arr[i + 1] === 0 && arr[i + 2] === 0 && arr[i + 3] === 0 &&
          arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 &&
          arr[i + 7] === 1 && arr[i + 8] === 1 && arr[i + 9] === 0 && arr[i + 10] === 1;
        if (matchA || matchB) count++;
      }
      return count * 40;
    }
    for (let r = 0; r < n; r++) penalty += hasFinderPattern(grid[r]);
    for (let c = 0; c < n; c++) {
      const col = [];
      for (let r = 0; r < n; r++) col.push(grid[r][c]);
      penalty += hasFinderPattern(col);
    }

    // Rule 4: Dark balance
    let dark = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) if (grid[r][c] === 1) dark++;
    }
    const pct = (dark * 100) / (n * n);
    const k = Math.floor(Math.abs(pct - 50) / 5);
    penalty += k * 10;

    return penalty;
  }

  function generateMatrix(text) {
    const bytes = encodeUtf8Bytes(text);
    const version = chooseVersion(bytes.length);
    const codewords = buildCodewords(bytes, version);
    const matrix = createMatrix(version);
    placeData(matrix, codewords);

    let bestGrid = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const candidate = applyMaskAndFormat(matrix, mask);
      const score = scorePenalty(candidate);
      if (score < bestScore) {
        bestScore = score;
        bestGrid = candidate;
      }
    }
    return bestGrid;
  }

  function toSVG(text, options) {
    const opts = options || {};
    const sizePx = opts.size || 220;
    const quiet = opts.quiet != null ? opts.quiet : 3;
    const fg = opts.fg || '#134e48';
    const bg = opts.bg || '#ffffff';
    const grid = generateMatrix(text);
    const n = grid.length;
    const total = n + quiet * 2;

    const rects = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === 1) {
          rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`);
        }
      }
    }

    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" ` +
      `width="${sizePx}" height="${sizePx}" role="img" aria-label="QR Code สำหรับ ${text.replace(/"/g, '&quot;')}">` +
      `<rect width="${total}" height="${total}" fill="${bg}"/>` +
      `<g fill="${fg}">${rects.join('')}</g>` +
      `</svg>`
    );
  }

  global.OfflineQR = {
    generateMatrix: generateMatrix,
    toSVG: toSVG
  };
})(typeof window !== 'undefined' ? window : globalThis);
