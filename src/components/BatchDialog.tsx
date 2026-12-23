import { useEffect, useMemo, useRef, useState } from 'react'
import { useActiveDoc, useEditor } from '../store/useEditor'
import { renderTicketToDataURL } from '../lib/render'
import { buildBatchTicket, findPlaceholders, MAX_BATCH, parseTable, type Table } from '../lib/merge'
import { Field, Modal, NumberInput, Select } from './controls'
import './BatchDialog.css'

const braces = (name: string) => `{{${name}}}`

export default function BatchDialog({ onClose }: { onClose: () => void }) {
  const design = useActiveDoc()
  const addBatch = useEditor((s) => s.addBatch)
  const [mode, setMode] = useState<'data' | 'numbers'>('data')
  const [input, setInput] = useState('')
  const [fileError, setFileError] = useState<string | null>(null)
  const [count, setCount] = useState(10)
  const [start, setStart] = useState(1)
  const [padding, setPadding] = useState(3)
  const [chosenName, setChosenName] = useState<string | null>(null)
  const [index, setIndex] = useState(0)
  const [preview, setPreview] = useState<string>()
  const fileRef = useRef<HTMLInputElement>(null)

  const table = useMemo<Table>(() => (mode === 'data' ? parseTable(input) : { columns: [], rows: [], warnings: [] }), [mode, input])
  const rowCount = mode === 'data' ? table.rows.length : count
  const placeholders = useMemo(() => findPlaceholders(design), [design])

  const keys = new Set(table.columns.map((c) => c.key))
  const matched = placeholders.filter((p) => keys.has(p.key) || p.key === 'number')
  const unmatched = placeholders.filter((p) => !matched.includes(p))
  const unused = table.columns.filter((c) => !placeholders.some((p) => p.key === c.key))

  // Until the user picks, name tickets from a "name" column if there is one.
  const wanted = chosenName ?? 'name'
  const nameColumn = keys.has(wanted) ? wanted : ''

  const tooMany = rowCount > MAX_BATCH
  const ready = rowCount > 0 && !tooMany && !table.error
  const current = Math.max(0, Math.min(index, rowCount - 1))
  const ticket = useMemo(
    () => (rowCount > 0 ? buildBatchTicket(design, table.rows[current] ?? new Map(), current, { start, padding, nameColumn }) : design),
    [design, table, rowCount, current, start, padding, nameColumn],
  )

  useEffect(() => {
    let active = true
    const t = setTimeout(() => {
      renderTicketToDataURL(ticket, { pixelRatio: 0.3 })
        .then((u) => active && setPreview(u))
        .catch(() => {})
    }, 150)
    return () => {
      active = false
      clearTimeout(t)
    }
  }, [ticket])

  const loadFile = async (file: File | undefined) => {
    if (!file) return
    setFileError(null)
    try {
      setInput(await file.text())
      setIndex(0)
    } catch {
      setFileError('Could not read that file.')
    }
  }

  const generate = () => {
    const opts = { start, padding, nameColumn }
    const tickets = Array.from({ length: rowCount }, (_, i) => buildBatchTicket(design, table.rows[i] ?? new Map(), i, opts))
    addBatch(design.id, tickets)
    onClose()
  }

  return (
    <Modal title="Make a batch" onClose={onClose} width={900}>
      <div className="batch-dialog">
        <div>
          <p className="panel-help">
            “{design.name}” is the design. Each new ticket is a copy of it with its own details filled in.
          </p>
          <Field label="Fill from">
            <Select
              value={mode}
              onChange={setMode}
              options={[
                { value: 'data', label: 'Pasted rows or a file' },
                { value: 'numbers', label: 'Numbers only' },
              ]}
            />
          </Field>
          {mode === 'data' ? (
            <>
              <Field label="Rows (first row is the column names)">
                <textarea
                  className="batch-input"
                  rows={9}
                  value={input}
                  placeholder={'name,seat\nAlex Smith,A1\nSam Jones,A2'}
                  spellCheck={false}
                  onChange={(e) => setInput(e.target.value)}
                />
              </Field>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.tsv,text/csv,text/tab-separated-values"
                hidden
                onChange={(e) => {
                  void loadFile(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
              <button className="btn block batch-load" onClick={() => fileRef.current?.click()}>
                Load .csv or .tsv file
              </button>
              {fileError && <p className="error-text">{fileError}</p>}
            </>
          ) : (
            <Field label="Number of tickets">
              <NumberInput value={count} min={1} max={MAX_BATCH} onChange={(v) => setCount(Math.round(v))} />
            </Field>
          )}
          <div className="row">
            <Field label={`Start ${braces('number')} at`}>
              <NumberInput value={start} min={0} onChange={(v) => setStart(Math.round(v))} />
            </Field>
            <Field label="Digits (zero-padded)">
              <NumberInput value={padding} min={1} max={10} onChange={(v) => setPadding(Math.round(v))} />
            </Field>
          </div>
          {mode === 'data' && (
            <Field label="Name tickets from">
              <Select
                value={nameColumn}
                onChange={setChosenName}
                options={[{ value: '', label: `${design.name} + number` }, ...table.columns.map((c) => ({ value: c.key, label: c.label }))]}
              />
            </Field>
          )}
        </div>

        <div className="batch-result">
          {placeholders.length === 0 ? (
            <p className="batch-warning">
              This design has no placeholders, so every ticket would look the same. Edit a text element, barcode number or QR code and type{' '}
              <code>{braces('name')}</code> or <code>{braces('seat')}</code> where each ticket should differ, matching your column names.{' '}
              <code>{braces('number')}</code> gives a running number.
            </p>
          ) : (
            <dl className="batch-summary">
              <dt>Placeholders</dt>
              <dd>{placeholders.map((p) => braces(p.label)).join(', ')}</dd>
              <dt>Matched</dt>
              <dd>
                {matched.length
                  ? matched.map((p) => `${braces(p.label)} → ${table.columns.find((c) => c.key === p.key)?.label ?? 'running number'}`).join(', ')
                  : 'None'}
              </dd>
              {unused.length > 0 && (
                <>
                  <dt>Unused columns</dt>
                  <dd>{unused.map((c) => c.label).join(', ')}</dd>
                </>
              )}
            </dl>
          )}
          {unmatched.length > 0 && (
            <p className="batch-warning">
              Unmatched: {unmatched.map((p) => braces(p.label)).join(', ')}. {unmatched.length > 1 ? 'These' : 'This'} will appear on the
              tickets exactly as written.
            </p>
          )}
          {table.warnings.map((w) => (
            <p key={w} className="batch-warning">{w}</p>
          ))}
          {table.error && <p className="error-text">{table.error}</p>}
          {tooMany && (
            <p className="error-text">
              A batch is limited to {MAX_BATCH} tickets and you have {rowCount} rows. Split the data into smaller batches.
            </p>
          )}

          <p className="batch-count">
            {rowCount} row{rowCount !== 1 ? 's' : ''}
          </p>
          <div className="batch-preview">{preview && <img src={preview} alt={`Preview of ${ticket.name}`} />}</div>
          <div className="batch-nav">
            <button className="btn tiny" onClick={() => setIndex(current - 1)} disabled={current <= 0}>
              ‹ Previous
            </button>
            <span>{rowCount > 0 ? `${current + 1} of ${rowCount} · ${ticket.name}` : 'Design (no rows yet)'}</span>
            <button className="btn tiny" onClick={() => setIndex(current + 1)} disabled={current >= rowCount - 1}>
              Next ›
            </button>
          </div>

          <div className="btn-row end">
            <button className="btn" onClick={onClose}>Cancel</button>
            <button className="btn primary" onClick={generate} disabled={!ready}>
              {ready ? `Create ${rowCount} ticket${rowCount !== 1 ? 's' : ''}` : 'Create tickets'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
