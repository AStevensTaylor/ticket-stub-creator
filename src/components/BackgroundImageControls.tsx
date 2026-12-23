import { useRef } from 'react'
import { useActiveDoc, useEditor, useSelectedElements } from '../store/useEditor'
import type { BackgroundImage } from '../types'
import type { useBackgroundUpload } from '../lib/useBackgroundUpload'
import { ColorInput, Field, Select, Slider } from './controls'

export default function BackgroundImageControls({ busy, error, handleFiles }: ReturnType<typeof useBackgroundUpload>) {
  const bg = useActiveDoc().background
  const setBackground = useEditor((s) => s.setBackground)
  const imageToBackground = useEditor((s) => s.imageToBackground)
  const selected = useSelectedElements()
  const inputRef = useRef<HTMLInputElement>(null)
  const image = bg.image
  const overlay = bg.overlay
  const selectedImage = selected.length === 1 && selected[0].type === 'image' ? selected[0] : null

  const update = (patch: Partial<BackgroundImage>, coalesceKey?: string) => {
    if (image) setBackground({ image: { ...image, ...patch } }, coalesceKey)
  }

  return (
    <div style={{ marginBottom: 16 }}>
      <h3 className="panel-title" style={{ marginTop: 18 }}>Background image</h3>
      <p className="panel-help">Upload a picture or drop one onto this panel.</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          void handleFiles(e.target.files)
          e.target.value = ''
        }}
      />
      <div className="stack" style={{ marginBottom: 10 }}>
        <button className="btn primary block" onClick={() => inputRef.current?.click()} disabled={busy}>
          {busy ? 'Reading…' : image ? 'Replace image' : 'Upload image'}
        </button>
        {selectedImage && (
          <button className="btn block" onClick={() => imageToBackground(selectedImage.id)}>
            Use selected image as background
          </button>
        )}
        {image && (
          <button className="btn danger block" onClick={() => setBackground({ image: undefined, overlay: undefined })}>
            Remove image
          </button>
        )}
      </div>
      {error && <p className="error-text">{error}</p>}

      {image && (
        <>
          <Field label="Fit">
            <Select
              value={image.fit}
              onChange={(fit) => update({ fit })}
              options={[
                { value: 'cover', label: 'Fill' },
                { value: 'contain', label: 'Fit inside' },
                { value: 'stretch', label: 'Stretch' },
                { value: 'tile', label: 'Tile' },
              ]}
            />
          </Field>
          <Field label="Image opacity">
            <Slider value={image.opacity} min={0} max={1} step={0.05} onChange={(v) => update({ opacity: v }, 'bg-image-opacity')} />
          </Field>
          {image.fit !== 'stretch' && (
            <>
              <Field label="Zoom">
                <Slider value={image.zoom} min={0.1} max={4} step={0.05} onChange={(v) => update({ zoom: v }, 'bg-image-zoom')} />
              </Field>
              <Field label="Horizontal position">
                <Slider value={image.x} min={0} max={100} onChange={(v) => update({ x: v }, 'bg-image-x')} />
              </Field>
              <Field label="Vertical position">
                <Slider value={image.y} min={0} max={100} onChange={(v) => update({ y: v }, 'bg-image-y')} />
              </Field>
            </>
          )}
          <Field label="Overlay colour">
            <ColorInput
              allowNone
              value={overlay?.color ?? ''}
              onChange={(color) => setBackground({ overlay: color ? { opacity: overlay?.opacity ?? 0.4, color } : undefined }, 'bg-overlay-color')}
            />
          </Field>
          {overlay && (
            <Field label="Overlay opacity">
              <Slider value={overlay.opacity} min={0} max={1} step={0.05} onChange={(v) => setBackground({ overlay: { ...overlay, opacity: v } }, 'bg-overlay-opacity')} />
            </Field>
          )}
        </>
      )}
    </div>
  )
}
