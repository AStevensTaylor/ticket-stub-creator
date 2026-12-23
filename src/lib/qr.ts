import { encode } from 'uqr'
import type { QrErrorCorrection } from '../types'

/** Light modules required around the symbol so that scanners can find it. */
export const QUIET_ZONE = 4

export type QrResult = { modules: boolean[][]; error?: undefined } | { modules?: undefined; error: 'empty' | 'too-long' | 'invalid' }

/** Module matrix (true = dark) including the quiet zone. Text outside plain ASCII is encoded as UTF-8. */
export function qrMatrix(content: string, ecc: QrErrorCorrection): QrResult {
  if (!content) return { error: 'empty' }
  try {
    return { modules: encode(content, { ecc, border: QUIET_ZONE }).data }
  } catch (e) {
    // RangeError: over capacity. Anything else is unencodable text, such as half of a surrogate pair.
    return { error: e instanceof RangeError ? 'too-long' : 'invalid' }
  }
}

/** A web address typed without https://, which many phones would show as plain text instead of opening. */
export const isBareLink = (content: string) => /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?:[/:?#]\S*)?$/i.test(content.trim())

/* ------------------------------------------------------------ contrast */

type Rgba = [number, number, number, number]

let probe: CanvasRenderingContext2D | null = null

/** Parse any CSS colour the canvas accepts; null if it is not a colour. */
function parseColour(colour: string): Rgba | null {
  if (!CSS.supports('color', colour)) return null
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probe) return null
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = colour
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data
  return [r, g, b, a / 255]
}

const over = ([r, g, b, a]: Rgba, under: Rgba): Rgba => [r * a + under[0] * (1 - a), g * a + under[1] * (1 - a), b * a + under[2] * (1 - a), 1]

function luminance([r, g, b]: Rgba) {
  const [lr, lg, lb] = [r, g, b].map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb
}

const MIN_CONTRAST = 4

/**
 * A warning if the colours may stop the code scanning. `behind` lists the colours
 * that show through when the background is transparent or translucent.
 */
export function colourWarning(fill: string, background: string, behind: string[]): string | null {
  const fg = parseColour(fill)
  if (!fg) return 'The foreground is not a recognised colour.'
  const bg = background ? parseColour(background) : ([0, 0, 0, 0] as Rgba)
  if (!bg) return 'The background is not a recognised colour.'
  const white: Rgba = [255, 255, 255, 1]
  let inverted = false
  let low = false
  for (const b of behind) {
    const under = over(bg, over(parseColour(b) ?? white, white))
    const light = luminance(under)
    const dark = luminance(over(fg, under))
    if ((Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05) < MIN_CONTRAST) low = true
    else if (dark > light) inverted = true
  }
  if (low) return 'Low contrast between foreground and background: scanning may fail. Use a dark colour on a light one.'
  if (inverted) return 'Colours are inverted (light on dark): many scanners will not read this.'
  return null
}
