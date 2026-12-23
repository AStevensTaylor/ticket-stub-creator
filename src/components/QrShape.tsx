import { useMemo } from 'react'
import { Rect, Shape, Text } from 'react-konva'
import type { QrCodeElement } from '../types'
import { qrMatrix } from '../lib/qr'

const PLACEHOLDER = { empty: 'Add a link', 'too-long': 'Content too long', invalid: 'Cannot encode' }

/** Draws the largest centred square that fits the element, as vector paths. */
export default function QrShape({ el }: { el: QrCodeElement }) {
  const { modules, error } = useMemo(() => qrMatrix(el.content, el.errorCorrection), [el.content, el.errorCorrection])
  const side = Math.min(el.width, el.height)
  const x = (el.width - side) / 2
  const y = (el.height - side) / 2
  return (
    <>
      {/* Makes the whole box clickable, not just the dark modules. */}
      <Rect width={el.width} height={el.height} fill="rgba(0,0,0,0)" />
      {!modules ? (
        <>
          <Rect x={x} y={y} width={side} height={side} fill="#e5e7eb" />
          <Text x={x} y={y} width={side} height={side} text={`QR code\n${PLACEHOLDER[error]}`} fontFamily="Inter" fontSize={side * 0.09} lineHeight={1.4} fill="#4b5563" align="center" verticalAlign="middle" />
        </>
      ) : (
        <>
          {el.background && <Rect x={x} y={y} width={side} height={side} fill={el.background} />}
          <Shape
            x={x}
            y={y}
            fill={el.fill}
            listening={false}
            perfectDrawEnabled={false}
            sceneFunc={(ctx, shape) => {
              const unit = side / modules.length
              // A hair of overlap stops anti-aliasing leaving seams between neighbours.
              const bleed = unit * 0.02
              ctx.beginPath()
              modules.forEach((row, r) => {
                // One rectangle per horizontal run of dark modules.
                for (let c = 0; c < row.length; c++) {
                  if (!row[c]) continue
                  const start = c
                  while (row[c + 1]) c++
                  ctx.rect(start * unit, r * unit, (c - start + 1) * unit + bleed, unit + bleed)
                }
              })
              ctx.fillShape(shape)
            }}
          />
        </>
      )}
    </>
  )
}
