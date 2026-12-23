export type ElementType = 'text' | 'image' | 'rect' | 'ellipse' | 'line' | 'barcode' | 'perforation' | 'qrcode'

export interface BaseElement {
  id: string
  type: ElementType
  x: number
  y: number
  width: number
  height: number
  rotation: number
  opacity: number
  locked?: boolean
  hidden?: boolean
  name?: string
}

export interface TextElement extends BaseElement {
  type: 'text'
  text: string
  fontFamily: string
  fontSize: number
  fontStyle: 'normal' | 'bold' | 'italic' | 'bold italic'
  textDecoration?: 'underline' | ''
  fill: string
  align: 'left' | 'center' | 'right'
  verticalAlign?: 'top' | 'middle' | 'bottom'
  letterSpacing: number
  lineHeight: number
  stroke?: string
  strokeWidth?: number
}

export interface ImageElement extends BaseElement {
  type: 'image'
  src: string
  cornerRadius: number
  stroke?: string
  strokeWidth?: number
  fit?: 'cover' | 'contain' | 'stretch'
  grayscale?: boolean
  /** Which part of the photo 'cover' keeps, 0 to 1 (default 0.5, the centre). */
  focusX?: number
  focusY?: number
  /** Extra magnification for 'cover', 1 to 4 (default 1). */
  zoom?: number
  /** Colour adjustments, -100 to 100 (default 0, unchanged). */
  brightness?: number
  contrast?: number
  saturation?: number
}

export interface RectElement extends BaseElement {
  type: 'rect'
  fill: string
  stroke: string
  strokeWidth: number
  cornerRadius: number
  dash?: number[]
}

export interface EllipseElement extends BaseElement {
  type: 'ellipse'
  fill: string
  stroke: string
  strokeWidth: number
}

export interface LineElement extends BaseElement {
  type: 'line'
  stroke: string
  strokeWidth: number
  dash?: number[]
}

export interface BarcodeElement extends BaseElement {
  type: 'barcode'
  fill: string
  seed: string
  showText: boolean
  text: string
}

export interface PerforationElement extends BaseElement {
  type: 'perforation'
  stroke: string
  orientation: 'vertical' | 'horizontal'
  dotSize: number
  gap: number
}

export type QrErrorCorrection = 'L' | 'M' | 'Q' | 'H'

export interface QrCodeElement extends BaseElement {
  type: 'qrcode'
  content: string
  /** Module colour. */
  fill: string
  /** Empty string means transparent. */
  background: string
  errorCorrection: QrErrorCorrection
}

export type TicketElement =
  | TextElement
  | ImageElement
  | RectElement
  | EllipseElement
  | LineElement
  | BarcodeElement
  | PerforationElement
  | QrCodeElement

export interface Background {
  type: 'solid' | 'gradient'
  color: string
  color2?: string
  angle?: number
  /** Drawn above the colour or gradient, which shows through any transparency. */
  image?: BackgroundImage
  /** Tint between the image and the elements; only drawn with an image. */
  overlay?: { color: string; opacity: number }
}

export interface BackgroundImage {
  src: string
  fit: 'cover' | 'contain' | 'stretch' | 'tile'
  opacity: number
  /** Multiplier on the fitted (or, for tiles, natural) size. Ignored when stretched. */
  zoom: number
  /** Position as a percentage, 50 = centred. Ignored when stretched. */
  x: number
  y: number
}

/** All sizes are in canvas pixels at 300 DPI, i.e. 1 inch = 300 px. */
export interface TicketDocument {
  id: string
  name: string
  width: number
  height: number
  background: Background
  cornerRadius: number
  elements: TicketElement[]
  templateId?: string
}

export const DPI = 300
export const inch = (n: number) => Math.round(n * DPI)
export const mm = (n: number) => Math.round((n / 25.4) * DPI)
