import { useRef, useState } from 'react'
import { useActiveDoc, useEditor } from '../store/useEditor'
import type { TicketElement } from '../types'

// Keyed by string so that element types without an entry still get a sensible row.
const TYPES: Record<string, { icon: string; label: string }> = {
  text: { icon: 'T', label: 'Text' },
  image: { icon: '▨', label: 'Image' },
  rect: { icon: '■', label: 'Rectangle' },
  ellipse: { icon: '●', label: 'Ellipse' },
  line: { icon: '─', label: 'Line' },
  barcode: { icon: '▥', label: 'Barcode' },
  perforation: { icon: '┊', label: 'Perforation' },
  qrcode: { icon: '▩', label: 'QR code' },
}

function typeInfo(type: string) {
  return TYPES[type] ?? { icon: '◇', label: type.charAt(0).toUpperCase() + type.slice(1) }
}

function layerLabel(el: TicketElement) {
  if (el.name) return el.name
  const content = el.type === 'text' ? el.text.replace(/\s+/g, ' ').trim() : ''
  return content || typeInfo(el.type).label
}

const DRAG_TYPE = 'application/x-ticket-layer'

export default function LayersPanel() {
  const doc = useActiveDoc()
  const selectedIds = useEditor((s) => s.selectedIds)
  const select = useEditor((s) => s.select)
  const toggleSelect = useEditor((s) => s.toggleSelect)
  const updateElement = useEditor((s) => s.updateElement)
  const moveElement = useEditor((s) => s.moveElement)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  /** Insertion point in the displayed list: 0 is above the first row. */
  const [dropSlot, setDropSlot] = useState<number | null>(null)

  // Topmost first: the reverse of the painting order in doc.elements.
  const layers = [...doc.elements].reverse()

  /** Move a layer to a position in the displayed list. */
  const moveTo = (id: string, row: number) => {
    const clamped = Math.max(0, Math.min(layers.length - 1, row))
    moveElement(id, layers.length - 1 - clamped)
  }

  const endDrag = () => {
    setDragId(null)
    setDropSlot(null)
  }

  const drop = () => {
    const from = layers.findIndex((el) => el.id === dragId)
    // Removing the dragged row first shifts every slot below it up by one.
    if (dragId && from >= 0 && dropSlot !== null) moveTo(dragId, dropSlot > from ? dropSlot - 1 : dropSlot)
    endDrag()
  }

  return (
    <div>
      <h3 className="panel-title">Layers</h3>
      <p className="panel-help">
        Topmost first. Drag to reorder, or focus a handle and press <kbd>↑</kbd> <kbd>↓</kbd>. Double-click a name (or press <kbd>F2</kbd>) to rename.
      </p>
      <ul
        className="layer-list"
        aria-label="Layers"
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDropSlot(null)
        }}
      >
        {layers.map((el, i) => {
          const label = layerLabel(el)
          const selected = selectedIds.includes(el.id)
          const classes = [
            'layer-row',
            selected && 'selected',
            el.hidden && 'is-hidden',
            dragId === el.id && 'dragging',
            dropSlot === i && 'drop-before',
            dropSlot === layers.length && i === layers.length - 1 && 'drop-after',
          ]
          return (
            <li
              key={el.id}
              className={classes.filter(Boolean).join(' ')}
              draggable={renamingId !== el.id}
              onDragStart={(e) => {
                e.dataTransfer.setData(DRAG_TYPE, el.id)
                e.dataTransfer.effectAllowed = 'move'
                setDragId(el.id)
              }}
              onDragOver={(e) => {
                if (!dragId) return
                e.preventDefault()
                const box = e.currentTarget.getBoundingClientRect()
                setDropSlot(e.clientY < box.top + box.height / 2 ? i : i + 1)
              }}
              onDrop={(e) => {
                e.preventDefault()
                drop()
              }}
              onDragEnd={endDrag}
            >
              {/* Not a <button>: Firefox may not start a drag from inside one. */}
              <span
                role="button"
                tabIndex={0}
                className="layer-btn layer-handle"
                aria-label={`Move ${label}. Use the up and down arrow keys`}
                title="Drag, or use ↑ ↓ to move"
                onKeyDown={(e) => {
                  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
                  // Keep the canvas from also nudging the selection.
                  e.preventDefault()
                  e.stopPropagation()
                  moveTo(el.id, e.key === 'ArrowUp' ? i - 1 : i + 1)
                }}
              >
                ⠿
              </span>
              {renamingId === el.id ? (
                <RenameInput
                  initial={label}
                  onDone={(value) => {
                    setRenamingId(null)
                    if (value === null || value === label) return
                    const name = value.trim() || undefined
                    if (name !== el.name) updateElement(el.id, { name })
                  }}
                />
              ) : (
                <button
                  className="layer-btn layer-main"
                  aria-pressed={selected}
                  title={label}
                  onClick={(e) => {
                    if (e.shiftKey || e.ctrlKey || e.metaKey) toggleSelect(el.id)
                    else select([el.id])
                  }}
                  onDoubleClick={() => setRenamingId(el.id)}
                  onKeyDown={(e) => {
                    if (e.key !== 'F2') return
                    e.preventDefault()
                    setRenamingId(el.id)
                  }}
                >
                  <span className="layer-icon" aria-hidden>
                    {typeInfo(el.type).icon}
                  </span>
                  <span className="layer-label">{label}</span>
                </button>
              )}
              <button
                className="layer-btn layer-toggle"
                aria-label={`Hide ${label}`}
                aria-pressed={!!el.hidden}
                title={el.hidden ? 'Show' : 'Hide'}
                onClick={() => updateElement(el.id, { hidden: !el.hidden || undefined })}
              >
                {el.hidden ? '○' : '◉'}
              </button>
              <button
                className="layer-btn layer-toggle"
                aria-label={`Lock ${label}`}
                aria-pressed={!!el.locked}
                title={el.locked ? 'Unlock' : 'Lock'}
                onClick={() => updateElement(el.id, { locked: !el.locked })}
              >
                {el.locked ? '🔒' : '🔓'}
              </button>
            </li>
          )
        })}
      </ul>
      {!layers.length && <p className="panel-help muted">This ticket has no elements yet.</p>}
    </div>
  )
}

/** Calls onDone once, with null if the rename was cancelled. */
function RenameInput({ initial, onDone }: { initial: string; onDone: (value: string | null) => void }) {
  const [value, setValue] = useState(initial)
  const done = useRef(false)
  const finish = (result: string | null) => {
    if (done.current) return
    done.current = true
    onDone(result)
  }
  return (
    <input
      type="text"
      className="layer-rename"
      aria-label="Layer name"
      autoFocus
      value={value}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => finish(value)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== 'Escape') return
        e.preventDefault()
        e.stopPropagation()
        finish(e.key === 'Enter' ? value : null)
      }}
    />
  )
}
