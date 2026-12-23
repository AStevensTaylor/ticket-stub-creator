import type { Project } from '../store/useEditor'
import type { TicketDocument } from '../types'
import { uid } from './id'

/*
 * Parse a saved project file (`{ tickets, activeId }`, or a single bare ticket).
 * Only fields that could break rendering or editing are checked; unknown fields
 * and element types are passed through untouched.
 */

type Obj = Record<string, unknown>

const MAX_SIDE = 30000 // px, 100 in

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
const isSize = (v: unknown) => isNum(v) && (v as number) >= 0 && (v as number) <= MAX_SIDE
const isStr = (v: unknown) => typeof v === 'string'
const isDash = (v: unknown) => Array.isArray(v) && v.every(isNum)
/** Absent (or null) is fine; anything else has to pass the check. */
const opt = (v: unknown, check: (v: unknown) => boolean) => v === undefined || v === null || check(v)
/** Gradient stops throw on colours the canvas cannot read. */
const isColor = (v: unknown) => isStr(v) && (typeof CSS === 'undefined' || CSS.supports('color', v as string))

function isElement(el: unknown): boolean {
  if (!isObj(el) || !isStr(el.type) || !isStr(el.id)) return false
  if (!isNum(el.x) || !isNum(el.y) || !isSize(el.width) || !isSize(el.height)) return false
  if (!opt(el.rotation, isNum) || !opt(el.opacity, isNum) || !opt(el.name, isStr)) return false
  switch (el.type) {
    case 'text':
      return (
        isStr(el.text) && isStr(el.fontFamily) && isStr(el.fill) && isNum(el.fontSize) &&
        opt(el.fontStyle, isStr) && opt(el.textDecoration, isStr) && opt(el.align, isStr) && opt(el.verticalAlign, isStr) &&
        opt(el.letterSpacing, isNum) && opt(el.lineHeight, isNum) && opt(el.stroke, isStr) && opt(el.strokeWidth, isNum)
      )
    case 'image':
      return (
        isStr(el.src) && opt(el.cornerRadius, isSize) && opt(el.stroke, isStr) && opt(el.strokeWidth, isNum) && opt(el.fit, isStr) &&
        [el.focusX, el.focusY, el.zoom, el.brightness, el.contrast, el.saturation].every((v) => opt(v, isNum))
      )
    case 'rect':
      return isStr(el.fill) && isStr(el.stroke) && opt(el.strokeWidth, isNum) && opt(el.cornerRadius, isSize) && opt(el.dash, isDash)
    case 'ellipse':
      return isStr(el.fill) && isStr(el.stroke) && opt(el.strokeWidth, isNum)
    case 'line':
      return isStr(el.stroke) && isNum(el.strokeWidth) && opt(el.dash, isDash)
    case 'barcode':
      return isStr(el.fill) && opt(el.seed, isStr) && opt(el.text, isStr)
    case 'perforation':
      return isStr(el.stroke) && isNum(el.dotSize) && isNum(el.gap) && opt(el.orientation, isStr)
    case 'qrcode':
      return isStr(el.content) && isStr(el.fill) && isStr(el.background) && isStr(el.errorCorrection)
    default:
      return true // unknown types are not drawn
  }
}

function isBackground(bg: unknown): boolean {
  if (!isObj(bg) || !isStr(bg.color)) return false
  const { image, overlay } = bg
  if (!opt(image, (v) => isObj(v) && isStr(v.src) && isStr(v.fit) && [v.opacity, v.zoom, v.x, v.y].every(isNum))) return false
  if (!opt(overlay, (v) => isObj(v) && isStr(v.color) && isNum(v.opacity))) return false
  if (bg.type !== 'gradient') return true
  return isColor(bg.color) && opt(bg.color2, isColor) && opt(bg.angle, isNum)
}

function toTicket(t: unknown): TicketDocument {
  if (
    !isObj(t) ||
    !isSize(t.width) || (t.width as number) < 1 ||
    !isSize(t.height) || (t.height as number) < 1 ||
    !opt(t.cornerRadius, isNum) ||
    !isBackground(t.background) ||
    !Array.isArray(t.elements) || !t.elements.every(isElement)
  ) {
    throw new Error('bad ticket')
  }
  return {
    ...t,
    id: isStr(t.id) && t.id ? t.id : uid('doc'),
    name: isStr(t.name) ? t.name : 'Untitled ticket',
    cornerRadius: t.cornerRadius ?? 0,
  } as TicketDocument
}

/** Throws if the text is not a ticket project. Ticket ids in the result are unique. */
export function parseProject(text: string): Project {
  const parsed: unknown = JSON.parse(text)
  if (!isObj(parsed)) throw new Error('bad file')
  const multi = Array.isArray(parsed.tickets) && parsed.tickets.length > 0
  if (!multi && !('elements' in parsed)) throw new Error('bad file')

  const seen = new Set<string>()
  const tickets = (multi ? (parsed.tickets as unknown[]) : [parsed]).map((raw) => {
    const t = toTicket(raw)
    if (seen.has(t.id)) t.id = uid('doc')
    seen.add(t.id)
    return t
  })
  const activeId = tickets.find((t) => t.id === parsed.activeId)?.id ?? tickets[0].id
  return multi ? ({ ...parsed, tickets, activeId } as Project) : { tickets, activeId }
}
