/** Photo cropping and colour adjustments for image elements. */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ImageElement } from '../types'

/* ----------------------------------------------------------------- crop */

export const MAX_ZOOM = 4

/** Patch that returns the crop to centred and unzoomed. */
export const RESET_CROP = { focusX: undefined, focusY: undefined, zoom: undefined } satisfies Partial<ImageElement>

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

/** Source rectangle for the 'cover' fit, always inside the iw × ih image. */
export function coverCrop(iw: number, ih: number, el: ImageElement) {
  const er = el.width / el.height
  let cw = iw
  let ch = ih
  if (iw / ih > er) cw = ih * er
  else ch = iw / er
  const zoom = clamp(el.zoom ?? 1, 1, MAX_ZOOM)
  cw /= zoom
  ch /= zoom
  return { x: (iw - cw) * clamp(el.focusX ?? 0.5, 0, 1), y: (ih - ch) * clamp(el.focusY ?? 0.5, 0, 1), width: cw, height: ch }
}

/* ---------------------------------------------------------- adjustments */

/** Longest side of a processed photo. Uploads are smaller than this already. */
const FULL_DIM = 4096
/** Longest side of the quick version shown while a slider is moving. */
const PREVIEW_DIM = 1000
const SETTLE_MS = 200
/** Cache budget: roughly 96 MB of pixels. */
const MAX_CACHED_PIXELS = 24_000_000
const MAX_CACHED_ENTRIES = 32

/** True when rendering for export, print or thumbnails, where the first frame must be final. */
export const ExactPixels = createContext(false)

/** Least recently used first. A null canvas records a photo that could not be processed. */
const cache = new Map<string, HTMLCanvasElement | null>()
let cachedPixels = 0

const imageIds = new WeakMap<HTMLImageElement, number>()
let nextImageId = 0

const pixelsOf = (c: HTMLCanvasElement | null | undefined) => (c ? c.width * c.height : 0)

/** Identifies the colour settings; empty when they are all neutral. */
function adjustmentKey(el: ImageElement): string {
  const { grayscale, brightness = 0, contrast = 0, saturation = 0 } = el
  if (!grayscale && !brightness && !contrast && !saturation) return ''
  // Saturation has no effect on a black & white photo.
  return `${brightness},${contrast},${grayscale ? -100 : saturation}`
}

function cacheKey(img: HTMLImageElement, adjust: string, maxDim: number) {
  let id = imageIds.get(img)
  if (id === undefined) imageIds.set(img, (id = ++nextImageId))
  const longest = Math.max(img.naturalWidth, img.naturalHeight)
  return `${id}|${adjust}|${Math.min(longest, maxDim)}`
}

function processPhoto(img: HTMLImageElement, adjust: string, maxDim: number): HTMLCanvasElement | null {
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  if (!iw || !ih) return null
  const [brightness, contrast, saturation] = adjust.split(',').map(Number)
  const scale = Math.min(1, maxDim / Math.max(iw, ih))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(iw * scale))
  canvas.height = Math.max(1, Math.round(ih * scale))
  try {
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height) // throws if tainted
    const px = data.data
    const lut = new Uint8ClampedArray(256)
    for (let v = 0; v < 256; v++) {
      const lit = Math.min(255, v * (1 + brightness / 100))
      lut[v] = (lit - 128) * (1 + contrast / 100) + 128
    }
    const sat = 1 + saturation / 100
    for (let i = 0; i < px.length; i += 4) {
      const r = lut[px[i]]
      const g = lut[px[i + 1]]
      const b = lut[px[i + 2]]
      const grey = 0.2126 * r + 0.7152 * g + 0.0722 * b
      px[i] = grey + (r - grey) * sat
      px[i + 1] = grey + (g - grey) * sat
      px[i + 2] = grey + (b - grey) * sat
    }
    ctx.putImageData(data, 0, 0)
    return canvas
  } catch {
    return null
  }
}

function adjusted(img: HTMLImageElement, adjust: string, maxDim: number): HTMLCanvasElement | null {
  const key = cacheKey(img, adjust, maxDim)
  let canvas = cache.get(key)
  if (canvas === undefined) {
    canvas = processPhoto(img, adjust, maxDim)
    cachedPixels += pixelsOf(canvas)
  } else {
    cache.delete(key) // re-inserted below as the most recently used
  }
  cache.set(key, canvas)
  for (const [oldKey, old] of cache) {
    if (cache.size <= 1 || (cachedPixels <= MAX_CACHED_PIXELS && cache.size <= MAX_CACHED_ENTRIES)) break
    cache.delete(oldKey)
    cachedPixels -= pixelsOf(old)
  }
  return canvas
}

/**
 * The picture to draw for an image element: the original when the colour settings are neutral
 * (or it cannot be processed), otherwise an adjusted canvas. Processing is synchronous so that
 * offscreen renders include it. In the editor a smaller version is shown until the settings
 * stop changing, to keep sliders responsive.
 */
export function useAdjustedImage(img: HTMLImageElement | undefined, el: ImageElement): HTMLImageElement | HTMLCanvasElement | undefined {
  const exact = useContext(ExactPixels)
  const adjust = adjustmentKey(el)
  const [settled, setSettled] = useState('')

  useEffect(() => {
    if (exact || !adjust) return
    const t = setTimeout(() => setSettled(adjust), SETTLE_MS)
    return () => clearTimeout(t)
  }, [exact, adjust, img])

  return useMemo(() => {
    if (!img || !adjust) return img
    const full = exact || settled === adjust || cache.has(cacheKey(img, adjust, FULL_DIM))
    return adjusted(img, adjust, full ? FULL_DIM : PREVIEW_DIM) ?? img
  }, [img, adjust, exact, settled])
}
