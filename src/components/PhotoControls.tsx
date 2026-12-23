import { useEditor } from '../store/useEditor'
import type { ImageElement } from '../types'
import { useImageEl } from '../lib/images'
import { coverCrop, MAX_ZOOM, RESET_CROP } from '../lib/photo'
import { Field, Slider } from './controls'

export function CropControls({ el }: { el: ImageElement }) {
  const updateElement = useEditor((s) => s.updateElement)
  const up = (patch: Partial<ImageElement>, key?: string) => updateElement(el.id, patch, key)
  const img = useImageEl(el.src)
  const iw = img ? img.naturalWidth || img.width : 0
  const ih = img ? img.naturalHeight || img.height : 0
  const crop = iw && ih ? coverCrop(iw, ih, el) : null
  // An axis can only be panned when the crop is narrower than the photo along it.
  const fixedX = !!crop && iw - crop.width < 0.5
  const fixedY = !!crop && ih - crop.height < 0.5
  return (
    <>
      <h4>Crop</h4>
      <Field label="Zoom">
        <Slider value={el.zoom ?? 1} min={1} max={MAX_ZOOM} step={0.01} onChange={(v) => up({ zoom: v }, 'img-zoom')} />
      </Field>
      <Field label="Horizontal position">
        <Slider value={el.focusX ?? 0.5} min={0} max={1} step={0.01} disabled={fixedX} onChange={(v) => up({ focusX: v }, 'img-focus-x')} />
      </Field>
      <Field label="Vertical position">
        <Slider value={el.focusY ?? 0.5} min={0} max={1} step={0.01} disabled={fixedY} onChange={(v) => up({ focusY: v }, 'img-focus-y')} />
      </Field>
      {(fixedX || fixedY) && <p className="panel-help muted">Zoom in to move the photo {fixedX && fixedY ? 'around' : fixedX ? 'left or right' : 'up or down'}.</p>}
      <button className="btn block" onClick={() => up(RESET_CROP)}>Reset crop</button>
    </>
  )
}

export function AdjustmentControls({ el }: { el: ImageElement }) {
  const updateElement = useEditor((s) => s.updateElement)
  const up = (patch: Partial<ImageElement>, key?: string) => updateElement(el.id, patch, key)
  return (
    <>
      <h4>Adjustments</h4>
      <Field label="Black &amp; white" inline>
        <input type="checkbox" checked={!!el.grayscale} onChange={(e) => up({ grayscale: e.target.checked })} />
      </Field>
      <Field label="Brightness">
        <Slider value={el.brightness ?? 0} min={-100} max={100} onChange={(v) => up({ brightness: v }, 'img-brightness')} />
      </Field>
      <Field label="Contrast">
        <Slider value={el.contrast ?? 0} min={-100} max={100} onChange={(v) => up({ contrast: v }, 'img-contrast')} />
      </Field>
      <Field label="Saturation">
        <Slider value={el.saturation ?? 0} min={-100} max={100} disabled={el.grayscale} onChange={(v) => up({ saturation: v }, 'img-saturation')} />
      </Field>
      <button className="btn block" onClick={() => up({ grayscale: undefined, brightness: undefined, contrast: undefined, saturation: undefined })}>
        Reset adjustments
      </button>
    </>
  )
}
