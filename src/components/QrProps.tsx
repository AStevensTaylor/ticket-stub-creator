import { useMemo } from 'react'
import { useActiveDoc, useEditor } from '../store/useEditor'
import type { QrCodeElement } from '../types'
import { colourWarning, isBareLink, qrMatrix } from '../lib/qr'
import { ColorInput, Field, Select } from './controls'

const MESSAGES = {
  empty: 'Enter a link or message to generate the code.',
  'too-long': 'Too long for a QR code. Shorten the content or choose a lower error correction level.',
  invalid: 'This text contains a broken character that cannot be encoded.',
}

export default function QrProps({ el }: { el: QrCodeElement }) {
  const updateElement = useEditor((s) => s.updateElement)
  const up = (patch: Partial<QrCodeElement>, key?: string) => updateElement(el.id, patch, key)
  const { background: bg } = useActiveDoc()
  const { error } = useMemo(() => qrMatrix(el.content, el.errorCorrection), [el.content, el.errorCorrection])
  const warning = colourWarning(el.fill, el.background, bg.type === 'gradient' ? [bg.color, bg.color2 ?? bg.color] : [bg.color])
  return (
    <section className="props-section">
      <h4>QR code</h4>
      <p className="panel-help">Paste any link for people to open when they scan it, such as a Spotify playlist of the setlist, a video or a photo album. Plain text works too.</p>
      <textarea
        className="text-content"
        rows={4}
        value={el.content}
        placeholder="https://open.spotify.com/playlist/…"
        aria-label="QR code link or message"
        onChange={(e) => up({ content: e.target.value }, 'qr-content')}
      />
      {isBareLink(el.content) && (
        <>
          <p className="error-text" role="alert">Without https:// this link may not open when scanned.</p>
          <button className="btn block" onClick={() => up({ content: `https://${el.content.trim()}` })}>Add https://</button>
        </>
      )}
      {error && <p className="error-text" role="alert">{MESSAGES[error]}</p>}
      <Field label="Foreground colour">
        <ColorInput value={el.fill} onChange={(c) => up({ fill: c }, 'fill')} />
      </Field>
      <Field label="Background colour">
        <ColorInput value={el.background} allowNone onChange={(c) => up({ background: c }, 'qr-bg')} />
      </Field>
      {warning && <p className="error-text" role="alert">{warning}</p>}
      <Field label="Error correction">
        <Select
          value={el.errorCorrection}
          onChange={(v) => up({ errorCorrection: v })}
          options={[
            { value: 'L', label: 'Low (7%)' },
            { value: 'M', label: 'Medium (15%)' },
            { value: 'Q', label: 'Quartile (25%)' },
            { value: 'H', label: 'High (30%)' },
          ]}
        />
      </Field>
      <p className="panel-help">Scan it with your phone before printing.</p>
    </section>
  )
}
