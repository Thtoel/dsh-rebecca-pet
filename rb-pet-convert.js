// rb-pet-convert.js — convert a character image (from any GPT image tool) into
// a pixel-sprite JSON for the Rebecca desk-pet plugin.
//
// usage: node rb-pet-convert.js <input-image> [grid-size=32] [out-prefix=rb]
// steps: format->PNG (via sips), PNG decode, background removal, square crop,
//        area downscale to NxN, k-means palette quantization, red-eye detection,
//        emit <prefix>-sprite.json + <prefix>-converted.png + ASCII preview.
'use strict'
const fs = require('fs')
const path = require('path')
const zlib = require('zlib')
const { execFileSync } = require('child_process')

// ---------- PNG decode (8/16-bit, color types 0/2/3/4/6, no interlace) ----------
function decodePNG(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a png')
  let pos = 8, w = 0, h = 0, bitDepth = 0, colorType = 0, interlace = 0
  const idat = []
  let plte = null, trns = null
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos)
    const type = buf.toString('ascii', pos + 4, pos + 8)
    const data = buf.subarray(pos + 8, pos + 8 + len)
    if (type === 'IHDR') {
      w = data.readUInt32BE(0); h = data.readUInt32BE(4)
      bitDepth = data[8]; colorType = data[9]; interlace = data[12]
    } else if (type === 'IDAT') idat.push(data)
    else if (type === 'PLTE') plte = data
    else if (type === 'tRNS') trns = data
    pos += 12 + len
  }
  if (interlace !== 0) throw new Error('interlaced png not supported')
  const bppMap = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }
  if (!(colorType in bppMap)) throw new Error('unsupported color type ' + colorType)
  if (bitDepth !== 8 && bitDepth !== 16) throw new Error('unsupported bit depth ' + bitDepth)
  const bpp = bppMap[colorType]
  const bytes = bitDepth === 16 ? 2 : 1
  const stride = w * bpp * bytes
  const raw = zlib.inflateSync(Buffer.concat(idat))
  const out = Buffer.alloc(h * stride)
  let p = 0
  for (let y = 0; y < h; y++) {
    const f = raw[p++]
    for (let x = 0; x < stride; x++) {
      const left = x >= bpp * bytes ? out[y * stride + x - bpp * bytes] : 0
      const up = y > 0 ? out[(y - 1) * stride + x] : 0
      const upLeft = y > 0 && x >= bpp * bytes ? out[(y - 1) * stride + x - bpp * bytes] : 0
      let val = raw[p++]
      if (f === 1) val += left
      else if (f === 2) val += up
      else if (f === 3) val += (left + up) >> 1
      else if (f === 4) {
        const a0 = left, b0 = up, c0 = upLeft
        const pp = a0 + b0 - c0
        const pa = Math.abs(pp - a0), pb = Math.abs(pp - b0), pc = Math.abs(pp - c0)
        val += pa <= pb && pa <= pc ? a0 : pb <= pc ? b0 : c0
      }
      out[y * stride + x] = val & 0xff
    }
  }
  const rgba = Buffer.alloc(w * h * 4)
  for (let i = 0; i < w * h; i++) {
    let r = 0, g = 0, b = 0, a = 255
    const o = i * bpp * bytes
    if (colorType === 0) { r = g = b = out[o]; if (trns) a = (r === trns[1] && trns[0] === 0) ? 0 : 255 }
    else if (colorType === 2) { r = out[o]; g = out[o + 1]; b = out[o + 2] }
    else if (colorType === 3) {
      const idx = out[o]; r = plte[idx * 3]; g = plte[idx * 3 + 1]; b = plte[idx * 3 + 2]
      if (trns && idx < trns.length) a = trns[idx]
    } else if (colorType === 4) { r = g = b = out[o]; a = out[o + 1] }
    else { r = out[o]; g = out[o + 1]; b = out[o + 2]; a = out[o + 3] }
    rgba[i * 4] = r; rgba[i * 4 + 1] = g; rgba[i * 4 + 2] = b; rgba[i * 4 + 3] = a
  }
  return { w, h, rgba }
}

// ---------- PNG encode (RGBA) ----------
const CRC = (() => {
  const t = new Int32Array(256)
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c }
  return t
})()
function crc32(buf) { let c = -1; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0 }
function chunk(type, data) {
  const out = Buffer.alloc(8 + data.length + 4)
  out.writeUInt32BE(data.length, 0); out.write(type, 4, 'ascii'); data.copy(out, 8)
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length)
  return out
}
function encodePNG(w, h, rgba) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6
  const raw = Buffer.alloc((w * 4 + 1) * h)
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4)
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// ---------- helpers ----------
function colorDist2(a, b) { // a,b: [r,g,b] or rgba index base
  const dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]
  return 2 * dr * dr + 4 * dg * dg + 3 * db * db
}
function lum(c) { return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] }

function kmeans(colors, k, iters) {
  if (colors.length === 0) return []
  k = Math.min(k, colors.length)
  const sorted = colors.slice().sort((a, b) => lum(a) - lum(b))
  let centers = []
  for (let i = 0; i < k; i++) centers.push(sorted[Math.floor((i * (sorted.length - 1)) / (k - 1))] || sorted[0])
  for (let it = 0; it < iters; it++) {
    const sums = Array.from({ length: k }, () => [0, 0, 0, 0])
    for (const c of colors) {
      let bi = 0, bd = Infinity
      for (let i = 0; i < k; i++) { const d = colorDist2(c, centers[i]); if (d < bd) { bd = d; bi = i } }
      sums[bi][0] += c[0]; sums[bi][1] += c[1]; sums[bi][2] += c[2]; sums[bi][3]++
    }
    centers = centers.map((old, i) => sums[i][3] ? [Math.round(sums[i][0] / sums[i][3]), Math.round(sums[i][1] / sums[i][3]), Math.round(sums[i][2] / sums[i][3])] : old)
  }
  // dedupe + sort by luminance for stable letters
  const seen = new Set()
  const uniq = []
  for (const c of centers) {
    const key = c.join(',')
    if (seen.has(key)) continue
    seen.add(key); uniq.push(c)
  }
  uniq.sort((a, b) => lum(a) - lum(b))
  return uniq
}

function hex(c) { return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('') }

// ---------- main ----------
function main() {
  const input = process.argv[2]
  if (!input) { console.error('usage: node rb-pet-convert.js <input> [size=32] [outPrefix=rb] [bgThreshold=30]'); process.exit(1) }
  const N = parseInt(process.argv[3] || '32', 10)
  const prefix = process.argv[4] || 'rb'
  const TH = parseFloat(process.argv[5] || '30', 10)
  const dir = process.env.RB_OUT_DIR || process.cwd()
  const outJson = path.join(dir, prefix + '-sprite.json')
  const outPng = path.join(dir, prefix + '-converted.png')

  let pngPath = input
  if (!/\.png$/i.test(input)) {
    pngPath = path.join(dir, prefix + '-in.png')
    execFileSync('sips', ['-s', 'format', 'png', input, '--out', pngPath])
    console.log('converted to png via sips:', pngPath)
  }
  const { w, h, rgba } = decodePNG(fs.readFileSync(pngPath))

  // background: transparent if corners mostly transparent, else avg corner color
  const cornerPx = []
  for (const [cx, cy] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]) {
    for (let dy = 0; dy < 8 && cy + dy < h; dy++) {
      for (let dx = 0; dx < 8 && cx + dx < w; dx++) {
        cornerPx.push(((cy + dy) * w + (cx + dx)) * 4)
      }
    }
  }
  let solid = 0
  for (const p of cornerPx) if (rgba[p + 3] > 200) solid++
  const transparentBg = solid < cornerPx.length * 0.4
  let bgColor = [255, 255, 255]
  if (!transparentBg) {
    let sr = 0, sg = 0, sb = 0, n = 0
    for (const p of cornerPx) {
      if (rgba[p + 3] < 200) continue
      sr += rgba[p]; sg += rgba[p + 1]; sb += rgba[p + 2]; n++
    }
    bgColor = [Math.round(sr / n), Math.round(sg / n), Math.round(sb / n)]
  }
  const isBg = (p) => transparentBg ? rgba[p + 3] < 128 : colorDist2([rgba[p], rgba[p + 1], rgba[p + 2]], bgColor) < TH * TH
  console.log('bg:', transparentBg ? 'transparent' : hex(bgColor), '| image:', w + 'x' + h)

  // subject bbox
  let x0 = w, y0 = h, x1 = -1, y1 = -1
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (isBg((y * w + x) * 4)) continue
    if (x < x0) x0 = x; if (x > x1) x1 = x
    if (y < y0) y0 = y; if (y > y1) y1 = y
  }
  if (x1 < 0) throw new Error('no subject found — check background')
  const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02)
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad)
  x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad)
  let bw = x1 - x0 + 1, bh = y1 - y0 + 1
  const side = Math.max(bw, bh)
  x0 -= Math.floor((side - bw) / 2); y0 -= Math.floor((side - bh) / 2)
  x0 = Math.max(0, x0); y0 = Math.max(0, y0)
  bw = side; bh = side
  console.log('crop:', bw + 'x' + bh, 'at', x0 + ',' + y0)

  // area-average downscale
  const cells = [] // {r,g,b,count,total, all-pixel sums}
  for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) cells.push({ r: 0, g: 0, b: 0, n: 0, t: 0, ar: 0, ag: 0, ab: 0 })
  for (let y = y0; y < y0 + bh && y < h; y++) {
    for (let x = x0; x < x0 + bw && x < w; x++) {
      const cx = Math.min(N - 1, Math.floor(((x - x0) * N) / bw))
      const cy = Math.min(N - 1, Math.floor(((y - y0) * N) / bh))
      const c = cells[cy * N + cx]
      const p = (y * w + x) * 4
      c.t++
      c.ar += rgba[p]; c.ag += rgba[p + 1]; c.ab += rgba[p + 2]
      if (isBg(p)) continue
      c.r += rgba[p]; c.g += rgba[p + 1]; c.b += rgba[p + 2]; c.n++
    }
  }
  const satBoost = (rgb) => {
    const mx = Math.max(rgb[0], rgb[1], rgb[2])
    const f = 1.28
    return [
      Math.max(0, Math.min(255, Math.round(mx + (rgb[0] - mx) * f))),
      Math.max(0, Math.min(255, Math.round(mx + (rgb[1] - mx) * f))),
      Math.max(0, Math.min(255, Math.round(mx + (rgb[2] - mx) * f))),
    ]
  }
  const cellColors = [] // {cx,cy,[r,g,b]}
  for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) {
    const c = cells[cy * N + cx]
    if (c.n > 0 && c.n / c.t >= 0.4) cellColors.push({ cx, cy, rgb: satBoost([Math.round(c.r / c.n), Math.round(c.g / c.n), Math.round(c.b / c.n)]) })
  }

  const k = Math.min(parseFloat(process.argv[6] || '16', 10), Math.max(10, Math.floor(cellColors.length / 6)))
  const palette = kmeans(cellColors.map(c => c.rgb), k, 12)
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const charOf = new Map(palette.map((c, i) => [c.join(','), LETTERS[i]]))
  const nearest = (rgb) => {
    let bi = 0, bd = Infinity
    for (let i = 0; i < palette.length; i++) { const d = colorDist2(rgb, palette[i]); if (d < bd) { bd = d; bi = i } }
    return bi
  }
  const grid = Array.from({ length: N }, () => Array(N).fill('.'))
  for (const c of cellColors) grid[c.cy][c.cx] = charOf.get(palette[nearest(c.rgb)].join(','))
  const rows = grid.map(r => r.join(''))
  const palOut = {}
  for (let i = 0; i < palette.length; i++) palOut[LETTERS[i]] = hex(palette[i])

  // denoise: keep only cells in the largest 8-connected component
  const compSeeds = []
  for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) if (grid[cy][cx] !== '.') compSeeds.push([cx, cy])
  let largest = []
  if (compSeeds.length > 0) {
    const seen = new Set()
    for (const [sx, sy] of compSeeds) {
      const key = sx + ',' + sy
      if (seen.has(key)) continue
      const comp = []
      const stack = [[sx, sy]]
      seen.add(key)
      while (stack.length) {
        const [x, y] = stack.pop()
        comp.push([x, y])
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue
          const nx = x + dx, ny = y + dy
          if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue
          const k2 = nx + ',' + ny
          if (grid[ny][nx] === '.' || seen.has(k2)) continue
          seen.add(k2); stack.push([nx, ny])
        }
      }
      if (comp.length > largest.length) largest = comp
    }
    const keep = new Set(largest.map(([x, y]) => x + ',' + y))
    for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) {
      if (grid[cy][cx] !== '.' && !keep.has(cx + ',' + cy)) grid[cy][cx] = '.'
    }
  }

  // hole fill: empty cells enclosed by the kept component become subject
  if (largest.length > 0) {
    let bx0 = N, by0 = N, bx1 = -1, by1 = -1
    for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) {
      if (grid[cy][cx] === '.') continue
      if (cx < bx0) bx0 = cx; if (cx > bx1) bx1 = cx
      if (cy < by0) by0 = cy; if (cy > by1) by1 = cy
    }
    const reach = new Set()
    const stack = []
    const push = (x, y) => {
      if (x < 0 || y < 0 || x >= N || y >= N) return
      if (x < bx0 - 1 || x > bx1 + 1 || y < by0 - 1 || y > by1 + 1) return
      const k = x + ',' + y
      if (grid[y][x] !== '.' || reach.has(k)) return
      reach.add(k); stack.push([x, y])
    }
    for (let x = bx0; x <= bx1; x++) { push(x, by0 - 1); push(x, by1 + 1) }
    for (let y = by0; y <= by1; y++) { push(bx0 - 1, y); push(bx1 + 1, y) }
    while (stack.length) {
      const [x, y] = stack.pop()
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue
        push(x + dx, y + dy)
      }
    }
    for (let cy = by0; cy <= by1; cy++) for (let cx = bx0; cx <= bx1; cx++) {
      if (grid[cy][cx] !== '.') continue
      if (reach.has(cx + ',' + cy)) continue
      // fill hole with the average of adjacent subject cells (robust for transparent bg)
      let sr = 0, sg = 0, sb = 0, nn = 0
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue
        const nx = cx + dx, ny = cy + dy
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue
        const ch = grid[ny][nx]
        if (ch === '.') continue
        const col = palette[LETTERS.indexOf(ch)]
        if (col === undefined) continue
        sr += col[0]; sg += col[1]; sb += col[2]; nn++
      }
      if (nn === 0) continue
      const rgb = [Math.round(sr / nn), Math.round(sg / nn), Math.round(sb / nn)]
      grid[cy][cx] = charOf.get(palette[nearest(rgb)].join(','))
    }
    for (let cy = 0; cy < N; cy++) rows[cy] = grid[cy].join('')
  }

  // silhouette outline: cells adjacent to transparency get the darkest palette color
  {
    const outlineChar = LETTERS[0]
    const isEdge = (cx, cy) => {
      if (grid[cy][cx] === '.') return false
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue
        const nx = cx + dx, ny = cy + dy
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) return true
        if (grid[ny][nx] === '.') return true
      }
      return false
    }
    for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) {
      if (isEdge(cx, cy)) grid[cy][cx] = outlineChar
    }
    for (let cy = 0; cy < N; cy++) rows[cy] = grid[cy].join('')
  }

  // red-eye detection: red-dominant cells in top 60%, connected components
  const isRed = (cx, cy) => {
    const ch = grid[cy][cx]
    if (ch === '.') return false
    const c = palette[LETTERS.indexOf(ch)]
    return cy < Math.ceil(N * 0.6) && c[0] >= 130 && c[0] - c[1] >= 40 && c[0] - c[2] >= 40
  }
  const seen = new Set()
  const comps = []
  for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) {
    if (!isRed(cx, cy) || seen.has(cx + ',' + cy)) continue
    const stack = [[cx, cy]], comp = []
    seen.add(cx + ',' + cy)
    while (stack.length) {
      const [x, y] = stack.pop()
      comp.push([x, y])
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue
        if (!isRed(nx, ny) || seen.has(nx + ',' + ny)) continue
        seen.add(nx + ',' + ny); stack.push([nx, ny])
      }
    }
    if (comp.length >= 3) comps.push(comp)
  }
  comps.sort((a, b) => b.length - a.length)
  const eyes = []
  for (const comp of comps.slice(0, 2)) {
    let ex0 = N, ey0 = N, ex1 = -1, ey1 = -1
    for (const [x, y] of comp) {
      if (x < ex0) ex0 = x; if (x > ex1) ex1 = x
      if (y < ey0) ey0 = y; if (y > ey1) ey1 = y
    }
    // eyelid fill: most common LIGHT non-red cell around the eye bbox (skin/face color)
    const fill = (() => {
      const counts = new Map()
      for (let rowY = ey0 - 2; rowY <= ey1 + 2; rowY++) {
        if (rowY < 0 || rowY >= N) continue
        for (let x = Math.max(0, ex0 - 2); x <= Math.min(N - 1, ex1 + 2); x++) {
          if (x >= ex0 && x <= ex1 && rowY >= ey0 && rowY <= ey1) continue
          const ch = grid[rowY][x]
          if (ch === '.' || isRed(x, rowY)) continue
          const col = palette[LETTERS.indexOf(ch)]
          if (col === undefined || lum(col) < 150) continue
          if (col[0] < 160 || Math.abs(col[0] - col[2]) > 120) continue // prefer pale skin/white, not saturated hues
          counts.set(ch, (counts.get(ch) || 0) + 1)
        }
      }
      let best = null, bn = 0
      for (const [ch, n] of counts) if (n > bn) { bn = n; best = ch }
      return best
    })()
    eyes.push({ x: ex0, y: ey0, w: ex1 - ex0 + 1, h: ey1 - ey0 + 1, fill: fill ? palOut[fill] : null })
  }
  console.log('palette:', palette.length, 'colors | eyes detected:', eyes.length)

  // preview PNG (8x scale, on dark checkerboard for contrast)
  const SCALE = 8
  const pv = Buffer.alloc(N * SCALE * N * SCALE * 4)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const ch = rows[y][x]
    const rgb = ch === '.' ? null : palette[LETTERS.indexOf(ch)]
    for (let dy = 0; dy < SCALE; dy++) for (let dx = 0; dx < SCALE; dx++) {
      const p = ((y * SCALE + dy) * N * SCALE + (x * SCALE + dx)) * 4
      if (rgb) { pv[p] = rgb[0]; pv[p + 1] = rgb[1]; pv[p + 2] = rgb[2]; pv[p + 3] = 255 }
      else {
        const checker = ((Math.floor(x / 4) + Math.floor(y / 4)) % 2 === 0) ? 24 : 16
        pv[p] = checker; pv[p + 1] = checker; pv[p + 2] = checker; pv[p + 3] = 255
      }
    }
  }
  fs.writeFileSync(outPng, encodePNG(N * SCALE, N * SCALE, pv))

  const out = { size: N, rows, palette: palOut, eyes }
  fs.writeFileSync(outJson, JSON.stringify(out, null, 2))

  console.log('\nASCII preview:')
  for (const r of rows) console.log(r)
  console.log('\nwritten:', outJson)
  console.log('preview:', outPng)
}

main()
