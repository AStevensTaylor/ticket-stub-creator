import type { BackgroundImage } from '../types'

export function createBackgroundImage(src: string): BackgroundImage {
  return { src, fit: 'cover', opacity: 1, zoom: 1, x: 50, y: 50 }
}

/** Pattern transform placing an iw × ih image on a width × height ticket. */
export function backgroundPattern(image: BackgroundImage, iw: number, ih: number, width: number, height: number) {
  if (image.fit === 'stretch') return { x: 0, y: 0, scaleX: width / iw, scaleY: height / ih }
  const base = image.fit === 'cover' ? Math.max(width / iw, height / ih) : image.fit === 'contain' ? Math.min(width / iw, height / ih) : 1
  const scale = base * image.zoom
  return { x: ((width - iw * scale) * image.x) / 100, y: ((height - ih * scale) * image.y) / 100, scaleX: scale, scaleY: scale }
}
