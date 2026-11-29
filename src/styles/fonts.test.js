// Fonturile aplicației trebuie să aibă literele românești.
// Lilita One nu le avea („sc□derea”), așa că păzim asta cu un test.
// Citim tabela de caractere (cmap) din fișierul .woff (comprimat cu zlib).
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'

function characterCodes(path) {
  const data = readFileSync(path)
  const tableCount = data.readUInt16BE(12)
  for (let i = 0; i < tableCount; i++) {
    const entry = 44 + i * 20
    if (data.toString('latin1', entry, entry + 4) !== 'cmap') continue
    const offset = data.readUInt32BE(entry + 4)
    const compLength = data.readUInt32BE(entry + 8)
    const origLength = data.readUInt32BE(entry + 12)
    let table = data.subarray(offset, offset + compLength)
    if (compLength < origLength) table = inflateSync(table)

    const codes = new Set()
    const subtables = table.readUInt16BE(2)
    for (let j = 0; j < subtables; j++) {
      const start = table.readUInt32BE(4 + j * 8 + 4)
      if (table.readUInt16BE(start) !== 4) continue
      const segCount = table.readUInt16BE(start + 6) / 2
      const ends = start + 14
      const starts = ends + segCount * 2 + 2
      const deltas = starts + segCount * 2
      const rangeOffsets = deltas + segCount * 2
      for (let k = 0; k < segCount; k++) {
        const first = table.readUInt16BE(starts + k * 2)
        const last = table.readUInt16BE(ends + k * 2)
        const delta = table.readInt16BE(deltas + k * 2)
        const rangeOffset = table.readUInt16BE(rangeOffsets + k * 2)
        for (let code = first; code <= last && code !== 0xffff; code++) {
          let glyph
          if (rangeOffset === 0) glyph = (code + delta) & 0xffff
          else {
            glyph = table.readUInt16BE(rangeOffsets + k * 2 + rangeOffset + 2 * (code - first))
            if (glyph) glyph = (glyph + delta) & 0xffff
          }
          if (glyph > 0) codes.add(code)
        }
      }
    }
    return codes
  }
  return new Set()
}

const ROMANIAN = 'ăĂâÂîÎșȘțȚ'
const FONT_FILES = [
  ['Baloo 2 (titluri)', 'node_modules/@fontsource/baloo-2/files/baloo-2-latin-ext-800-normal.woff', 'node_modules/@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff'],
  ['Nunito (text)', 'node_modules/@fontsource/nunito/files/nunito-latin-ext-800-normal.woff', 'node_modules/@fontsource/nunito/files/nunito-latin-800-normal.woff'],
]

describe('fonturile au literele românești', () => {
  it.each(FONT_FILES)('%s', (_, extFile, latinFile) => {
    const codes = new Set([...characterCodes(extFile), ...characterCodes(latinFile)])
    const missing = [...ROMANIAN].filter((ch) => !codes.has(ch.codePointAt(0)))
    expect(missing).toEqual([])
  })
})
