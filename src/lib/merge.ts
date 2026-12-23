import type { TicketDocument, TicketElement } from '../types'
import { uid } from './id'

/** Most tickets one batch may create. */
export const MAX_BATCH = 200

/** Element string fields that may hold placeholders (`content` belongs to QR codes). */
const MERGE_FIELDS = ['text', 'content'] as const

const PLACEHOLDER = /\{\{([^{}]*)\}\}/g

export const normaliseName = (name: string) => name.trim().toLowerCase()

export interface Column {
  /** Normalised name used for matching. */
  key: string
  /** Header as typed. */
  label: string
}

export interface Table {
  columns: Column[]
  /** One map per data row, keyed by column key. Every column is present. */
  rows: Map<string, string>[]
  warnings: string[]
  error?: string
}

/** Tab for spreadsheet pastes and .tsv, comma for .csv. A lone header means a single column. */
function detectDelimiter(text: string): ',' | '\t' {
  let quoted = false
  let comma = false
  for (const c of text.replace(/^\s*[\r\n]/, '')) {
    if (c === '"') quoted = !quoted
    else if (quoted) continue
    else if (c === '\t') return '\t'
    else if (c === ',') comma = true
    else if (c === '\n' || c === '\r') break
  }
  return comma ? ',' : '\t'
}

/** Split delimited text into records. A quote is only special at the start of a field. */
function parseRecords(text: string, delimiter: string): { records: string[][]; unclosed: boolean } {
  const records: string[][] = []
  let record: string[] = []
  let field = ''
  let quoted = false
  let wasQuoted = false
  const endField = () => {
    record.push(field)
    field = ''
    wasQuoted = false
  }
  const endRecord = () => {
    endField()
    // Skip blank lines (and the rows of empty cells spreadsheets leave behind).
    if (record.some((v) => v.trim() !== '')) records.push(record)
    record = []
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') field += c
      else if (text[i + 1] === '"') {
        field += '"'
        i++
      } else quoted = false
    } else if (c === '"' && !wasQuoted && /^ *$/.test(field)) {
      field = ''
      quoted = wasQuoted = true
    } else if (c === delimiter) endField()
    else if (c === '\n') endRecord()
    else if (c === '\r') {
      if (text[i + 1] !== '\n') endRecord()
    } else field += c
  }
  endRecord()
  return { records, unclosed: quoted }
}

/** Parse CSV or TSV whose first row holds the column names. */
export function parseTable(input: string): Table {
  const text = input.replace(/^﻿/, '')
  const { records, unclosed } = parseRecords(text, detectDelimiter(text))
  const [header = [], ...body] = records
  const warnings: string[] = []

  const columns: Column[] = []
  const indexes: number[] = []
  header.forEach((h, i) => {
    const label = h.trim()
    const key = normaliseName(h)
    if (!key) return
    if (columns.some((c) => c.key === key)) {
      warnings.push(`Column "${label}" appears more than once; only the first is used.`)
      return
    }
    columns.push({ key, label })
    indexes.push(i)
  })

  const extra = body.filter((r) => r.some((v, i) => v.trim() !== '' && !header[i]?.trim())).length
  if (extra) warnings.push(`${extra} row${extra > 1 ? 's have' : ' has'} values with no column heading, which are ignored.`)

  const rows = body.map((r) => new Map(columns.map((c, i) => [c.key, r[indexes[i]] ?? ''])))
  return { columns, rows, warnings, error: unclosed ? 'A quoted value is never closed. Check for a stray " mark.' : undefined }
}

function mergeStrings(el: TicketElement): string[] {
  const rec = el as unknown as Record<string, unknown>
  return MERGE_FIELDS.map((f) => rec[f]).filter((v): v is string => typeof v === 'string')
}

/** Unique placeholders in the design, in order of first appearance. */
export function findPlaceholders(doc: TicketDocument): Column[] {
  const found = new Map<string, string>()
  for (const el of doc.elements) {
    for (const s of mergeStrings(el)) {
      for (const m of s.matchAll(PLACEHOLDER)) {
        const key = normaliseName(m[1])
        if (key && !found.has(key)) found.set(key, m[1].trim())
      }
    }
  }
  return [...found].map(([key, label]) => ({ key, label }))
}

/** Replace known placeholders in a single pass; unknown ones are left as typed. */
export function substitute(text: string, values: Map<string, string>): string {
  return text.replace(PLACEHOLDER, (match, name: string) => values.get(normaliseName(name)) ?? match)
}

export interface BatchOptions {
  /** Value of {{number}} for the first ticket. */
  start: number
  /** Minimum digits of {{number}}, filled with zeros. */
  padding: number
  /** Column used to name tickets; empty for "<design name> <number>". */
  nameColumn: string
}

/** Build the ticket for one data row, with fresh ids throughout. */
export function buildBatchTicket(design: TicketDocument, row: Map<string, string>, index: number, opts: BatchOptions): TicketDocument {
  const number = String(opts.start + index).padStart(opts.padding, '0')
  // A "number" column in the data wins over the built-in.
  const values = new Map([['number', number], ...row])

  const elements = design.elements.map((el) => {
    const copy = { ...el, id: uid() }
    const rec = copy as unknown as Record<string, unknown>
    for (const f of MERGE_FIELDS) {
      const v = rec[f]
      if (typeof v === 'string') rec[f] = substitute(v, values)
    }
    if (copy.type === 'barcode' && el.type === 'barcode') {
      // The bars fall back to the id when there is no seed, so pin it before varying it.
      const seed = el.seed || el.id
      copy.seed = copy.text === el.text ? seed : `${seed}:${copy.text}`
    }
    return copy
  })

  const name = row.get(opts.nameColumn)?.trim() || `${design.name} ${values.get('number') || number}`
  return { ...design, id: uid('doc'), name, elements }
}
