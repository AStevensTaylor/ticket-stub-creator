import { Rect } from 'react-konva'
import type { TicketDocument } from '../types'
import { backgroundPattern } from '../lib/backgroundImage'
import { getCachedImage, useImageEl } from '../lib/images'

/** Background image and overlay. Neither listens, so clicks reach the 'ticket-background' rect beneath. */
export function BackgroundImageLayers({ doc }: { doc: TicketDocument }) {
  const { background: bg, width, height, cornerRadius } = doc
  const src = bg.image?.src
  // The hook re-renders once loading finishes; the cache lookup avoids showing a previous src meanwhile.
  useImageEl(src)
  const img = src ? getCachedImage(src) : undefined
  if (!bg.image || !img?.naturalWidth || !img.naturalHeight) return null
  const p = backgroundPattern(bg.image, img.naturalWidth, img.naturalHeight, width, height)

  return (
    <>
      <Rect
        width={width}
        height={height}
        cornerRadius={cornerRadius}
        opacity={bg.image.opacity}
        fillPriority="pattern"
        fillPatternImage={img}
        fillPatternRepeat={bg.image.fit === 'tile' ? 'repeat' : 'no-repeat'}
        fillPatternX={p.x}
        fillPatternY={p.y}
        fillPatternScaleX={p.scaleX}
        fillPatternScaleY={p.scaleY}
        listening={false}
      />
      {bg.overlay && (
        <Rect width={width} height={height} cornerRadius={cornerRadius} fill={bg.overlay.color} opacity={bg.overlay.opacity} listening={false} />
      )}
    </>
  )
}
