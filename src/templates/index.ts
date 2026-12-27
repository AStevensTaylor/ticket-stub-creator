import { inch, type Background, type TicketDocument, type TicketElement } from '../types'
import { uid } from '../lib/id'
import { placeholderImage } from '../lib/placeholder'
import { cakeStand, doilyPanel, doorAjar, eucalyptus, padlock, stillWater, teacup } from './art'
import { barcode, ellipse, image, line, perforation, rect, text } from './builders'

export interface Template {
  id: string
  name: string
  description: string
  width: number
  height: number
  build: () => TicketDocument
}

function doc(t: Omit<TicketDocument, 'id'>): TicketDocument {
  return { id: uid('doc'), ...t }
}

const solid = (color: string): Background => ({ type: 'solid', color })
const gradient = (color: string, color2: string, angle = 90): Background => ({ type: 'gradient', color, color2, angle })

/* ---------------------------------------------------------------- Concert */
function concert(): TicketDocument {
  const W = inch(5.5)
  const H = inch(2)
  const stubX = 1250
  const gold = '#f2c14e'
  const els: TicketElement[] = [
    rect({ x: 0, y: 0, width: W, height: 24 }, { fill: gold }),
    rect({ x: 0, y: H - 24, width: W, height: 24 }, { fill: gold }),
    text({ x: 60, y: 58, width: 600, height: 46 }, { text: 'ADMIT ONE  ·  GENERAL ADMISSION', fontSize: 30, fill: gold, letterSpacing: 6, fontStyle: 'bold' }),
    text({ x: 60, y: 108, width: 1150, height: 140 }, { text: 'THE MIDNIGHT ECHO', fontFamily: 'Bebas Neue', fontSize: 140, fill: '#ffffff', lineHeight: 1 }),
    text({ x: 60, y: 252, width: 1150, height: 50 }, { text: 'LIVE IN CONCERT  ·  THE AFTERGLOW WORLD TOUR', fontSize: 34, fill: gold, letterSpacing: 4 }),
    line({ x: 60, y: 322, width: 1150, height: 0 }, { stroke: 'rgba(255,255,255,0.35)', strokeWidth: 3 }),
    text({ x: 60, y: 345, width: 1150, height: 48 }, { text: 'The Grand Arena  ·  Chicago, IL', fontFamily: 'Inter', fontSize: 38, fill: '#e8ecf5' }),
    text({ x: 60, y: 430, width: 320, height: 110 }, { text: 'DATE\nSAT 14 JUN 2026', fontSize: 34, fill: '#ffffff', lineHeight: 1.3 }),
    text({ x: 420, y: 430, width: 300, height: 110 }, { text: 'DOORS\n7:00 PM', fontSize: 34, fill: '#ffffff', lineHeight: 1.3 }),
    text({ x: 760, y: 430, width: 450, height: 110 }, { text: 'SECTION\nFLOOR A  ·  ROW 3  ·  SEAT 12', fontSize: 34, fill: '#ffffff', lineHeight: 1.3 }),
    perforation({ x: stubX, y: 30, width: 0, height: H - 60 }, { stroke: 'rgba(255,255,255,0.7)' }),
    text({ x: stubX + 40, y: 58, width: 320, height: 40 }, { text: 'ADMIT ONE', fontSize: 28, fill: gold, letterSpacing: 6, fontStyle: 'bold', align: 'center' }),
    text({ x: stubX + 40, y: 108, width: 320, height: 130 }, { text: 'THE MIDNIGHT\nECHO', fontFamily: 'Bebas Neue', fontSize: 64, fill: '#ffffff', align: 'center', lineHeight: 0.95 }),
    text({ x: stubX + 40, y: 262, width: 320, height: 90 }, { text: 'SAT 14 JUN 2026\nFLOOR A · ROW 3 · SEAT 12', fontSize: 26, fill: '#e8ecf5', align: 'center', lineHeight: 1.35 }),
    barcode({ x: stubX + 60, y: 370, width: 280, height: 150 }, { fill: '#ffffff', seed: 'echo', text: '0042 8173 9921' }),
  ]
  return doc({
    name: 'Concert Ticket',
    width: W,
    height: H,
    background: gradient('#1b1f3a', '#2d1b4e', 20),
    cornerRadius: 24,
    elements: els,
    templateId: 'concert',
  })
}

/* ----------------------------------------------------------------- Cinema */
function cinema(): TicketDocument {
  const W = inch(5.5)
  const H = inch(2.25)
  const red = '#b3261e'
  const ink = '#2b1d16'
  const stubX = 1210
  const els: TicketElement[] = [
    rect({ x: 0, y: 0, width: W, height: 96 }, { fill: red }),
    rect({ x: 0, y: H - 60, width: W, height: 60 }, { fill: red }),
    text({ x: 0, y: 24, width: stubX, height: 50 }, { text: 'CINEMA  ·  ADMIT ONE  ·  CINEMA  ·  ADMIT ONE', fontFamily: 'Special Elite', fontSize: 34, fill: '#fff4e6', align: 'center', letterSpacing: 4 }),
    text({ x: 60, y: 150, width: stubX - 120, height: 130 }, { text: 'CASABLANCA', fontFamily: 'Limelight', fontSize: 120, fill: ink, align: 'center', lineHeight: 1 }),
    text({ x: 60, y: 292, width: stubX - 120, height: 46 }, { text: '—  A NIGHT AT THE MOVIES  —', fontFamily: 'Special Elite', fontSize: 32, fill: red, align: 'center', letterSpacing: 3 }),
    line({ x: 90, y: 365, width: stubX - 180, height: 0 }, { stroke: ink, strokeWidth: 3, dash: [12, 10] }),
    text({ x: 90, y: 400, width: 320, height: 110 }, { text: 'SCREEN\n3', fontFamily: 'Courier Prime', fontSize: 34, fill: ink, fontStyle: 'bold', align: 'center', lineHeight: 1.3 }),
    text({ x: 430, y: 400, width: 360, height: 110 }, { text: 'DATE\nFRI 20 FEB 2026', fontFamily: 'Courier Prime', fontSize: 34, fill: ink, fontStyle: 'bold', align: 'center', lineHeight: 1.3 }),
    text({ x: 810, y: 400, width: 310, height: 110 }, { text: 'SEATS\nH12 · H13', fontFamily: 'Courier Prime', fontSize: 34, fill: ink, fontStyle: 'bold', align: 'center', lineHeight: 1.3 }),
    text({ x: 60, y: 540, width: stubX - 120, height: 44 }, { text: 'THE ROXY PICTURE HOUSE  ·  7:30 PM  ·  No. 0042817', fontFamily: 'Special Elite', fontSize: 26, fill: ink, align: 'center' }),
    perforation({ x: stubX, y: 110, width: 0, height: H - 185 }, { stroke: ink, dotSize: 6, gap: 12 }),
    text({ x: stubX + 30, y: 130, width: W - stubX - 60, height: 50 }, { text: 'ADMIT ONE', fontFamily: 'Special Elite', fontSize: 34, fill: red, align: 'center', fontStyle: 'bold', letterSpacing: 4 }),
    text({ x: stubX + 30, y: 200, width: W - stubX - 60, height: 200 }, { text: 'CASABLANCA\n\nFRI 20 FEB\n7:30 PM\nSEAT H12', fontFamily: 'Courier Prime', fontSize: 30, fill: ink, align: 'center', lineHeight: 1.25, fontStyle: 'bold' }),
    barcode({ x: stubX + 60, y: 440, width: W - stubX - 120, height: 130 }, { fill: ink, seed: 'roxy', text: '0042817' }),
  ]
  return doc({
    name: 'Cinema Ticket',
    width: W,
    height: H,
    background: solid('#f6ecd9'),
    cornerRadius: 12,
    elements: els,
    templateId: 'cinema',
  })
}

/* ----------------------------------------------------------------- Sports */
function sports(): TicketDocument {
  const W = inch(6)
  const H = inch(2.5)
  const green = '#0f7a3d'
  const dark = '#0b1a12'
  const lime = '#c7f464'
  const photoW = 620
  const stubX = W - 440
  const els: TicketElement[] = [
    image({ x: 0, y: 0, width: photoW, height: H }, placeholderImage(photoW, H, 'TEAM PHOTO', '#7fa88f', '#153a25')),
    rect({ x: photoW - 40, y: 0, width: 90, height: H }, { fill: lime, rotation: 0 }),
    text({ x: photoW + 90, y: 60, width: 720, height: 44 }, { text: 'SEASON 2026  ·  HOME GAME  ·  SECTION 114', fontSize: 30, fill: lime, letterSpacing: 4, fontStyle: 'bold' }),
    text({ x: photoW + 90, y: 110, width: 720, height: 240 }, { text: 'RIVERSIDE\nROVERS', fontFamily: 'Anton', fontSize: 120, fill: '#ffffff', lineHeight: 0.92 }),
    text({ x: photoW + 90, y: 352, width: 720, height: 60 }, { text: 'vs  HARBOUR CITY UNITED', fontFamily: 'Oswald', fontSize: 44, fill: lime, fontStyle: 'bold' }),
    line({ x: photoW + 90, y: 435, width: 640, height: 0 }, { stroke: 'rgba(255,255,255,0.3)', strokeWidth: 3 }),
    text({ x: photoW + 90, y: 460, width: 210, height: 110 }, { text: 'DATE\nSUN 3 MAY', fontSize: 32, fill: '#ffffff', lineHeight: 1.3 }),
    text({ x: photoW + 320, y: 460, width: 200, height: 110 }, { text: 'KICK-OFF\n3:00 PM', fontSize: 32, fill: '#ffffff', lineHeight: 1.3 }),
    text({ x: photoW + 540, y: 460, width: 260, height: 110 }, { text: 'SEAT\nBLOCK C · ROW 12 · 7', fontSize: 32, fill: '#ffffff', lineHeight: 1.3 }),
    text({ x: photoW + 90, y: 610, width: 720, height: 90 }, { text: 'Riverside Stadium  ·  Gate 4  ·  Ticket No. 116-0987', fontFamily: 'Inter', fontSize: 30, fill: 'rgba(255,255,255,0.75)' }),
    perforation({ x: stubX, y: 40, width: 0, height: H - 80 }, { stroke: 'rgba(255,255,255,0.6)' }),
    rect({ x: stubX + 40, y: 60, width: 360, height: 70 }, { fill: green, cornerRadius: 12 }),
    text({ x: stubX + 40, y: 72, width: 360, height: 50 }, { text: 'HOME GAME', fontSize: 40, fill: '#ffffff', align: 'center', fontStyle: 'bold', letterSpacing: 4 }),
    text({ x: stubX + 40, y: 160, width: 360, height: 200 }, { text: 'ROVERS\nvs UNITED', fontFamily: 'Anton', fontSize: 64, fill: '#ffffff', align: 'center', lineHeight: 1 }),
    text({ x: stubX + 40, y: 320, width: 360, height: 140 }, { text: 'SUN 3 MAY · 3:00 PM\nBLOCK C · ROW 12 · SEAT 7', fontSize: 28, fill: lime, align: 'center', lineHeight: 1.35 }),
    barcode({ x: stubX + 80, y: 470, width: 280, height: 190 }, { fill: '#ffffff', seed: 'rovers', text: '116-0987' }),
  ]
  return doc({
    name: 'Sports Ticket',
    width: W,
    height: H,
    background: gradient(dark, '#15321f', 0),
    cornerRadius: 20,
    elements: els,
    templateId: 'sports',
  })
}

/* ------------------------------------------------------------ Golden gift */
function golden(): TicketDocument {
  const W = inch(5.5)
  const H = inch(2)
  const ink = '#4a2f04'
  const els: TicketElement[] = [
    rect({ x: 24, y: 24, width: W - 48, height: H - 48 }, { fill: 'rgba(255,255,255,0)', stroke: ink, strokeWidth: 5, cornerRadius: 16 }),
    rect({ x: 40, y: 40, width: W - 80, height: H - 80 }, { fill: 'rgba(255,255,255,0)', stroke: ink, strokeWidth: 2, cornerRadius: 10, dash: [16, 10] }),
    text({ x: 80, y: 70, width: W - 160, height: 48 }, { text: '✦  THIS TICKET ENTITLES THE BEARER TO  ✦', fontFamily: 'Playfair Display', fontSize: 30, fill: ink, align: 'center', letterSpacing: 3 }),
    text({ x: 80, y: 120, width: W - 160, height: 150 }, { text: 'GOLDEN TICKET', fontFamily: 'Rye', fontSize: 118, fill: ink, align: 'center', lineHeight: 1 }),
    text({ x: 80, y: 272, width: W - 160, height: 60 }, { text: 'One unforgettable day out, chosen by you', fontFamily: 'Playfair Display', fontSize: 40, fill: ink, align: 'center', fontStyle: 'italic' }),
    line({ x: 200, y: 352, width: W - 400, height: 0 }, { stroke: ink, strokeWidth: 3 }),
    text({ x: 80, y: 372, width: 500, height: 90 }, { text: 'FOR\nSam', fontFamily: 'Playfair Display', fontSize: 34, fill: ink, align: 'center', lineHeight: 1.3, fontStyle: 'bold' }),
    text({ x: 575, y: 372, width: 500, height: 90 }, { text: 'FROM\nAlex', fontFamily: 'Playfair Display', fontSize: 34, fill: ink, align: 'center', lineHeight: 1.3, fontStyle: 'bold' }),
    text({ x: 1070, y: 372, width: 500, height: 90 }, { text: 'REDEEM BY\nAnytime', fontFamily: 'Playfair Display', fontSize: 34, fill: ink, align: 'center', lineHeight: 1.3, fontStyle: 'bold' }),
    text({ x: 80, y: 490, width: W - 160, height: 40 }, { text: 'No. 000001  ·  NON-TRANSFERABLE  ·  VALID FOREVER', fontFamily: 'Playfair Display', fontSize: 24, fill: ink, align: 'center', letterSpacing: 2 }),
  ]
  return doc({
    name: 'Golden Ticket',
    width: W,
    height: H,
    background: gradient('#f9d976', '#d4a017', 135),
    cornerRadius: 30,
    elements: els,
    templateId: 'golden',
  })
}

/* ------------------------------------------------------------ Boarding pass */
function boarding(): TicketDocument {
  const W = inch(7.5)
  const H = inch(3)
  const navy = '#0d2a52'
  const sky = '#e9f1fb'
  const stubX = 1600
  const els: TicketElement[] = [
    rect({ x: 0, y: 0, width: W, height: 130 }, { fill: navy }),
    text({ x: 60, y: 38, width: 900, height: 60 }, { text: 'BOARDING PASS', fontSize: 52, fill: '#ffffff', fontStyle: 'bold', letterSpacing: 8 }),
    text({ x: stubX + 40, y: 38, width: 560, height: 60 }, { text: 'BOARDING PASS', fontSize: 40, fill: '#ffffff', fontStyle: 'bold', letterSpacing: 6, align: 'center' }),
    text({ x: 1000, y: 40, width: 540, height: 60 }, { text: 'FLIGHT  GF 2026  ·  ECONOMY', fontSize: 34, fill: '#c6d6ee', align: 'right', letterSpacing: 3 }),
    text({ x: 60, y: 165, width: 400, height: 40 }, { text: 'FROM', fontSize: 26, fill: '#5c6f8a', letterSpacing: 4 }),
    text({ x: 60, y: 200, width: 460, height: 190 }, { text: 'LHR', fontFamily: 'Anton', fontSize: 180, fill: navy, lineHeight: 1 }),
    text({ x: 60, y: 385, width: 460, height: 40 }, { text: 'London Heathrow', fontFamily: 'Inter', fontSize: 30, fill: '#33415c' }),
    text({ x: 560, y: 245, width: 180, height: 120 }, { text: '✈', fontFamily: 'Arial', fontSize: 110, fill: '#c9a227', align: 'center' }),
    text({ x: 780, y: 165, width: 400, height: 40 }, { text: 'TO', fontSize: 26, fill: '#5c6f8a', letterSpacing: 4 }),
    text({ x: 780, y: 200, width: 460, height: 190 }, { text: 'JFK', fontFamily: 'Anton', fontSize: 180, fill: navy, lineHeight: 1 }),
    text({ x: 780, y: 385, width: 460, height: 40 }, { text: 'New York', fontFamily: 'Inter', fontSize: 30, fill: '#33415c' }),
    rect({ x: 1250, y: 160, width: 300, height: 270 }, { fill: sky, cornerRadius: 16 }),
    text({ x: 1250, y: 190, width: 300, height: 120 }, { text: 'GATE\nB22', fontSize: 40, fill: navy, align: 'center', lineHeight: 1.2, fontStyle: 'bold' }),
    text({ x: 1250, y: 310, width: 300, height: 120 }, { text: 'SEAT\n14A', fontSize: 40, fill: navy, align: 'center', lineHeight: 1.2, fontStyle: 'bold' }),
    line({ x: 60, y: 470, width: 1490, height: 0 }, { stroke: '#c6d6ee', strokeWidth: 3 }),
    text({ x: 60, y: 500, width: 420, height: 110 }, { text: 'PASSENGER\nJORDAN TAYLOR', fontSize: 34, fill: navy, lineHeight: 1.3 }),
    text({ x: 520, y: 500, width: 330, height: 110 }, { text: 'DATE\n12 SEP 2026', fontSize: 34, fill: navy, lineHeight: 1.3 }),
    text({ x: 880, y: 500, width: 300, height: 110 }, { text: 'BOARDING\n09:40', fontSize: 34, fill: navy, lineHeight: 1.3 }),
    text({ x: 1210, y: 500, width: 340, height: 110 }, { text: 'DEPARTS\n10:25', fontSize: 34, fill: navy, lineHeight: 1.3 }),
    barcode({ x: 60, y: 660, width: 700, height: 160 }, { fill: navy, seed: 'GF2026', showText: false, text: '' }),
    text({ x: 800, y: 700, width: 750, height: 80 }, { text: 'A gift for your next adventure — pack your bags!', fontFamily: 'Lora', fontSize: 34, fill: '#33415c', fontStyle: 'italic', align: 'right' }),
    perforation({ x: stubX, y: 150, width: 0, height: H - 200 }, { stroke: navy, dotSize: 6, gap: 12 }),
    text({ x: stubX + 40, y: 165, width: 560, height: 160 }, { text: 'LHR  →  JFK', fontFamily: 'Anton', fontSize: 84, fill: navy, align: 'center', lineHeight: 1.6 }),
    text({ x: stubX + 40, y: 330, width: 560, height: 300 }, { text: 'JORDAN TAYLOR\n\nFLIGHT  GF 2026\nDATE  12 SEP 2026\nGATE  B22  ·  SEAT  14A\nBOARDING  09:40', fontSize: 30, fill: navy, align: 'center', lineHeight: 1.35 }),
    barcode({ x: stubX + 120, y: 680, width: 400, height: 140 }, { fill: navy, seed: 'GF2026', showText: false, text: '' }),
  ]
  return doc({
    name: 'Boarding Pass',
    width: W,
    height: H,
    background: solid('#ffffff'),
    cornerRadius: 24,
    elements: els,
    templateId: 'boarding',
  })
}

/* ------------------------------------------------------------ Event pass */
function eventPass(): TicketDocument {
  const W = inch(3.5)
  const H = inch(5.5)
  const purple = '#5b21b6'
  const els: TicketElement[] = [
    rect({ x: 0, y: 0, width: W, height: 640 }, { fill: purple }),
    ellipse({ x: W / 2 - 60, y: 40, width: 120, height: 50 }, { fill: '#ffffff' }),
    text({ x: 60, y: 130, width: W - 120, height: 48 }, { text: 'ALL ACCESS  ·  VIP', fontSize: 34, fill: '#f5d0fe', align: 'center', letterSpacing: 8, fontStyle: 'bold' }),
    text({ x: 60, y: 190, width: W - 120, height: 200 }, { text: 'BIRTHDAY\nWEEKENDER', fontFamily: 'Bebas Neue', fontSize: 100, fill: '#ffffff', align: 'center', lineHeight: 0.95 }),
    text({ x: 60, y: 400, width: W - 120, height: 60 }, { text: '3 – 5 OCTOBER 2026', fontSize: 40, fill: '#f5d0fe', align: 'center' }),
    image({ x: (W - 520) / 2, y: 480, width: 520, height: 520 }, placeholderImage(520, 520, 'GUEST PHOTO'), { cornerRadius: 260, stroke: '#ffffff', strokeWidth: 14 }),
    text({ x: 60, y: 1040, width: W - 120, height: 80 }, { text: 'Priya Sharma', fontFamily: 'Playfair Display', fontSize: 64, fill: '#1e1b4b', align: 'center', fontStyle: 'bold' }),
    text({ x: 60, y: 1125, width: W - 120, height: 50 }, { text: 'GUEST OF HONOUR', fontSize: 30, fill: purple, align: 'center', letterSpacing: 6 }),
    line({ x: 160, y: 1210, width: W - 320, height: 0 }, { stroke: '#ddd6fe', strokeWidth: 4 }),
    text({ x: 60, y: 1240, width: (W - 120) / 2, height: 110 }, { text: 'VENUE\nLakeside Lodge', fontFamily: 'Inter', fontSize: 30, fill: '#1e1b4b', align: 'center', lineHeight: 1.3 }),
    text({ x: W / 2, y: 1240, width: (W - 120) / 2, height: 110 }, { text: 'CHECK-IN\nFri 4:00 PM', fontFamily: 'Inter', fontSize: 30, fill: '#1e1b4b', align: 'center', lineHeight: 1.3 }),
    barcode({ x: 200, y: 1400, width: W - 400, height: 170 }, { fill: '#1e1b4b', seed: 'priya', text: 'VIP-0001' }),
  ]
  return doc({
    name: 'Event Pass',
    width: W,
    height: H,
    background: solid('#ffffff'),
    cornerRadius: 40,
    elements: els,
    templateId: 'event-pass',
  })
}

/* -------------------------------------------------------- Food gift card */
/**
 * Brand-neutral restaurant gift card. Swap the "Logo" image via
 * Properties → Replace image…, and recolour the background plus the
 * "Brand accent" elements to match the brand.
 */
function foodGiftCard(): TicketDocument {
  // Standard wallet / credit-card size.
  const W = inch(3.375)
  const H = inch(2.125)
  const accent = '#d08a4b'
  const cream = '#f6ead7'
  const clear = 'rgba(255,255,255,0)'
  const els: TicketElement[] = [
    image({ x: 50, y: 40, width: 120, height: 120 }, placeholderImage(120, 120, 'LOGO', accent, '#163222'), { cornerRadius: 16, fit: 'contain', name: 'Logo' }),
    text({ x: 195, y: 52, width: 480, height: 56 }, { text: 'YOUR RESTAURANT', fontFamily: 'Playfair Display', fontSize: 38, fill: cream, fontStyle: 'bold', letterSpacing: 2, name: 'Brand name' }),
    text({ x: 195, y: 112, width: 480, height: 34 }, { text: 'KITCHEN  &  BAR', fontFamily: 'Inter', fontSize: 22, fill: accent, letterSpacing: 8, name: 'Brand tagline' }),
    text({ x: 683, y: 56, width: 280, height: 40 }, { text: 'GIFT CARD', fontSize: 28, fill: accent, align: 'right', letterSpacing: 6, fontStyle: 'bold' }),
    ellipse({ x: 700, y: 160, width: 250, height: 250 }, { fill: clear, stroke: accent, strokeWidth: 6, name: 'Brand accent ring' }),
    ellipse({ x: 724, y: 184, width: 202, height: 202 }, { fill: 'rgba(0,0,0,0.18)', stroke: accent, strokeWidth: 2, name: 'Brand accent plate' }),
    text({ x: 700, y: 238, width: 250, height: 100 }, { text: '$100', fontFamily: 'Bebas Neue', fontSize: 96, fill: cream, align: 'center', lineHeight: 1, name: 'Value' }),
    text({ x: 50, y: 190, width: 630, height: 100 }, { text: 'Dinner for Two', fontFamily: 'Pacifico', fontSize: 62, fill: cream }),
    text({ x: 50, y: 292, width: 630, height: 40 }, { text: 'Three courses & a bottle of house wine', fontFamily: 'Lora', fontSize: 28, fill: cream, fontStyle: 'italic', opacity: 0.85 }),
    line({ x: 50, y: 352, width: 600, height: 0 }, { stroke: accent, strokeWidth: 2, name: 'Brand accent rule' }),
    text({ x: 50, y: 372, width: 280, height: 90 }, { text: 'TO\nMorgan', fontFamily: 'Inter', fontSize: 26, fill: cream, lineHeight: 1.35 }),
    text({ x: 340, y: 372, width: 280, height: 90 }, { text: 'FROM\nCasey', fontFamily: 'Inter', fontSize: 26, fill: cream, lineHeight: 1.35 }),
    rect({ x: 0, y: H - 110, width: W, height: 110 }, { fill: 'rgba(0,0,0,0.28)' }),
    text({ x: 50, y: H - 76, width: 560, height: 40 }, { text: 'No. 6021 4407 1188 2026', fontFamily: 'Courier Prime', fontSize: 30, fill: cream, letterSpacing: 2 }),
    text({ x: 613, y: H - 72, width: 350, height: 36 }, { text: 'VALID UNTIL 12/27', fontFamily: 'Courier Prime', fontSize: 24, fill: accent, align: 'right' }),
  ]
  return doc({
    name: 'Food Gift Card',
    width: W,
    height: H,
    background: gradient('#1f3d2b', '#0f2418', 135),
    cornerRadius: 36,
    elements: els,
    templateId: 'food-gift-card',
  })
}

/* ----------------------------------------------------------- Coffee card */
function coffeeCard(): TicketDocument {
  const W = inch(3.5)
  const H = inch(2)
  const brown = '#5a3825'
  const latte = '#e8c9a0'
  const clear = 'rgba(255,255,255,0)'
  const stamps: TicketElement[] = []
  for (let i = 0; i < 10; i++) {
    const x = 350 + (i % 5) * 132
    const y = i < 5 ? 130 : 262
    const stamped = i < 3
    const free = i === 9
    stamps.push(ellipse({ x, y, width: 100, height: 100 }, { fill: free ? brown : stamped ? '#c98f5a' : clear, stroke: brown, strokeWidth: 4 }))
    if (free) stamps.push(text({ x, y: y + 32, width: 100, height: 40 }, { text: 'FREE', fontSize: 30, fill: '#ffffff', align: 'center', fontStyle: 'bold' }))
    else if (stamped) stamps.push(text({ x, y: y + 22, width: 100, height: 60 }, { text: '★', fontFamily: 'Arial', fontSize: 50, fill: '#ffffff', align: 'center' }))
  }
  const els: TicketElement[] = [
    rect({ x: 0, y: 0, width: 300, height: H }, { fill: brown }),
    image({ x: 90, y: 40, width: 120, height: 120 }, placeholderImage(120, 120, 'LOGO', latte, '#4a2d1d'), { cornerRadius: 60, fit: 'contain', name: 'Logo' }),
    text({ x: 20, y: 185, width: 260, height: 190 }, { text: 'BEAN\n& BLOOM', fontFamily: 'Bebas Neue', fontSize: 88, fill: '#fbf3e6', align: 'center', lineHeight: 0.95 }),
    text({ x: 20, y: 365, width: 260, height: 30 }, { text: 'COFFEE HOUSE', fontFamily: 'Inter', fontSize: 20, fill: latte, align: 'center', letterSpacing: 5 }),
    line({ x: 90, y: 420, width: 120, height: 0 }, { stroke: latte, strokeWidth: 2 }),
    text({ x: 20, y: 500, width: 260, height: 30 }, { text: 'EST. 2019', fontFamily: 'Inter', fontSize: 20, fill: latte, align: 'center', letterSpacing: 4 }),
    text({ x: 340, y: 55, width: 680, height: 44 }, { text: 'BUY 9 — YOUR 10TH IS ON US', fontSize: 34, fill: brown, fontStyle: 'bold', letterSpacing: 2 }),
    ...stamps,
    text({ x: 350, y: 410, width: 660, height: 40 }, { text: 'NAME  ________________________', fontFamily: 'Courier Prime', fontSize: 26, fill: brown }),
    text({ x: 350, y: 490, width: 660, height: 36 }, { text: 'One stamp per handcrafted drink · 12 Mill Lane', fontFamily: 'Lora', fontSize: 24, fill: brown, fontStyle: 'italic' }),
  ]
  return doc({
    name: 'Coffee Card',
    width: W,
    height: H,
    background: solid('#fbf3e6'),
    cornerRadius: 28,
    elements: els,
    templateId: 'coffee-card',
  })
}

/* --------------------------------------------------------------- Theatre */
function theatre(): TicketDocument {
  const W = inch(5.5)
  const H = inch(2)
  const gold = '#e6c36a'
  const cream = '#fbefd9'
  const stubX = 1260
  const mainW = stubX - 110
  const col = mainW / 4
  const cols = ['DATE\nTHU 9 APR 2026', 'CURTAIN\n7:30 PM', 'CIRCLE\nROW D', 'SEAT\n18']
  const els: TicketElement[] = [
    rect({ x: 20, y: 20, width: W - 40, height: H - 40 }, { fill: 'rgba(255,255,255,0)', stroke: gold, strokeWidth: 3, cornerRadius: 12 }),
    text({ x: 70, y: 58, width: mainW, height: 40 }, { text: 'THE PALLADIAN THEATRE', fontFamily: 'Playfair Display', fontSize: 30, fill: gold, align: 'center', letterSpacing: 8 }),
    text({ x: 70, y: 108, width: mainW, height: 200 }, { text: "A Midsummer\nNight's Dream", fontFamily: 'Playfair Display', fontSize: 88, fill: cream, align: 'center', fontStyle: 'bold italic', lineHeight: 1.05 }),
    text({ x: 70, y: 318, width: mainW, height: 40 }, { text: 'AN EVENING OF SHAKESPEARE', fontFamily: 'Inter', fontSize: 26, fill: gold, align: 'center', letterSpacing: 6 }),
    line({ x: 170, y: 378, width: mainW - 200, height: 0 }, { stroke: gold, strokeWidth: 2 }),
    ...cols.map((t, i) => text({ x: 70 + i * col, y: 400, width: col, height: 100 }, { text: t, fontSize: 30, fill: cream, align: 'center', lineHeight: 1.3 })),
    text({ x: 70, y: 515, width: mainW, height: 34 }, { text: 'Please be seated ten minutes before curtain  ·  No. 004218', fontFamily: 'Lora', fontSize: 22, fill: gold, align: 'center', fontStyle: 'italic' }),
    perforation({ x: stubX, y: 40, width: 0, height: H - 80 }, { stroke: gold }),
    text({ x: stubX + 30, y: 66, width: W - stubX - 60, height: 40 }, { text: 'ADMIT ONE', fontSize: 30, fill: gold, align: 'center', fontStyle: 'bold', letterSpacing: 5 }),
    text({ x: stubX + 30, y: 122, width: W - stubX - 60, height: 110 }, { text: "A Midsummer\nNight's Dream", fontFamily: 'Playfair Display', fontSize: 40, fill: cream, align: 'center', fontStyle: 'italic', lineHeight: 1.1 }),
    text({ x: stubX + 30, y: 255, width: W - stubX - 60, height: 80 }, { text: 'THU 9 APR · 7:30 PM\nCIRCLE · ROW D · SEAT 18', fontFamily: 'Inter', fontSize: 22, fill: cream, align: 'center', lineHeight: 1.45 }),
    barcode({ x: stubX + 55, y: 365, width: W - stubX - 110, height: 160 }, { fill: gold, seed: 'palladian', text: '004218' }),
  ]
  return doc({
    name: 'Theatre Ticket',
    width: W,
    height: H,
    background: gradient('#5c0a14', '#2a0409', 160),
    cornerRadius: 20,
    elements: els,
    templateId: 'theatre',
  })
}

/* ---------------------------------------------------------------- Raffle */
function raffle(): TicketDocument {
  const W = inch(5)
  const H = inch(1.5)
  const ink = '#7a1f00'
  const red = '#c0392b'
  const stubX = 450
  const mainX = stubX + 60
  const mainW = W - stubX - 120
  const els: TicketElement[] = [
    text({ x: 30, y: 40, width: stubX - 60, height: 60 }, { text: 'No. 004217', fontFamily: 'Courier Prime', fontSize: 44, fill: red, align: 'center', fontStyle: 'bold' }),
    text({ x: 40, y: 135, width: stubX - 70, height: 130 }, { text: 'NAME  __________\nPHONE _________', fontFamily: 'Courier Prime', fontSize: 26, fill: ink, lineHeight: 1.9 }),
    text({ x: 30, y: 340, width: stubX - 60, height: 36 }, { text: 'SPRING FAIR RAFFLE', fontSize: 26, fill: ink, align: 'center', letterSpacing: 3 }),
    perforation({ x: stubX, y: 20, width: 0, height: H - 40 }, { stroke: ink, dotSize: 6, gap: 12 }),
    rect({ x: stubX + 30, y: 30, width: W - stubX - 60, height: H - 60 }, { fill: 'rgba(255,255,255,0)', stroke: ink, strokeWidth: 4, cornerRadius: 10, dash: [14, 8] }),
    text({ x: mainX, y: 58, width: mainW, height: 90 }, { text: 'SPRING FAIR RAFFLE', fontFamily: 'Rye', fontSize: 56, fill: ink, align: 'center', lineHeight: 1 }),
    text({ x: mainX, y: 158, width: mainW, height: 44 }, { text: 'GRAND PRIZE: A WEEKEND GETAWAY FOR TWO', fontSize: 32, fill: ink, align: 'center', fontStyle: 'bold', letterSpacing: 2 }),
    text({ x: mainX, y: 215, width: mainW, height: 40 }, { text: 'Draw: Sat 18 Apr 2026 · 4:00 PM · Village Green', fontFamily: 'Lora', fontSize: 28, fill: ink, align: 'center', fontStyle: 'italic' }),
    line({ x: mainX + 40, y: 280, width: mainW - 80, height: 0 }, { stroke: ink, strokeWidth: 2 }),
    text({ x: mainX + 20, y: 300, width: 440, height: 60 }, { text: 'No. 004217', fontFamily: 'Courier Prime', fontSize: 46, fill: red, fontStyle: 'bold' }),
    text({ x: mainX + mainW - 460, y: 306, width: 440, height: 50 }, { text: '$2  ·  3 FOR $5', fontSize: 36, fill: ink, align: 'right', fontStyle: 'bold' }),
  ]
  return doc({
    name: 'Raffle Ticket',
    width: W,
    height: H,
    background: solid('#ffcf3f'),
    cornerRadius: 8,
    elements: els,
    templateId: 'raffle',
  })
}

/* --------------------------------------------------------- Afternoon tea */
function afternoonTea(): TicketDocument {
  const W = inch(6)
  const H = inch(2.5)
  const blue = '#2f5d8a'
  const ink = '#1f3f61'
  const jam = '#b8324f'
  const china = '#fbfcfd'
  const gold = '#e3c27a'
  const panelW = 470
  const stubX = 1370
  const stubEdge = stubX - 24 // the colour starts just before the tear line, so the perforation shows
  const mainX = panelW + 30
  const mainW = stubEdge - mainX - 30
  const stubW = W - stubX
  const col = mainW / 3
  const cols = ['TO\nSam', 'FROM\nAlex', 'VALID UNTIL\n31 Dec 2027']
  const els: TicketElement[] = [
    image({ x: 0, y: 0, width: panelW, height: H }, doilyPanel(panelW, H, blue, china), { fit: 'stretch', name: 'Doily panel' }),
    image({ x: 42, y: 65, width: 360, height: 620 }, cakeStand(), { fit: 'contain', name: 'Cake stand' }),
    text({ x: mainX, y: 62, width: mainW, height: 40 }, { text: 'EXPERIENCE DAY GIFT VOUCHER', fontFamily: 'Inter', fontSize: 27, fill: blue, align: 'center', letterSpacing: 6, name: 'Voucher heading' }),
    text({ x: mainX, y: 118, width: mainW, height: 140 }, { text: 'Afternoon Tea', fontFamily: 'Playfair Display', fontSize: 118, fill: ink, align: 'center', fontStyle: 'bold italic', lineHeight: 1.1 }),
    text({ x: mainX, y: 268, width: mainW, height: 56 }, { text: 'for two', fontFamily: 'Playfair Display', fontSize: 46, fill: jam, align: 'center', fontStyle: 'italic' }),
    text({ x: mainX, y: 348, width: mainW, height: 100 }, { text: 'Finger sandwiches, warm scones with jam and\nclotted cream, little cakes and a pot of tea', fontFamily: 'Lora', fontSize: 32, fill: ink, align: 'center', lineHeight: 1.4 }),
    line({ x: mainX + 20, y: 478, width: mainW - 40, height: 0 }, { stroke: blue, strokeWidth: 3 }),
    ...cols.map((t, i) => text({ x: mainX + i * col, y: 506, width: col, height: 100 }, { text: t, fontFamily: 'Lora', fontSize: 31, fill: ink, align: 'center', lineHeight: 1.45, fontStyle: 'bold' })),
    text({ x: mainX, y: 642, width: mainW, height: 36 }, { text: 'Choose your venue and date, then book with your voucher code', fontFamily: 'Lora', fontSize: 25, fill: blue, align: 'center', fontStyle: 'italic' }),
    rect({ x: stubEdge, y: 0, width: W - stubEdge, height: H }, { fill: blue, name: 'Stub panel' }),
    perforation({ x: stubX, y: 24, width: 0, height: H - 48 }, { stroke: gold }),
    image({ x: stubX + (stubW - 208) / 2, y: 48, width: 208, height: 160 }, teacup(china, gold), { fit: 'contain', name: 'Teacup' }),
    text({ x: stubX + 30, y: 232, width: stubW - 60, height: 70 }, { text: 'Tea for two', fontFamily: 'Playfair Display', fontSize: 56, fill: china, align: 'center', fontStyle: 'bold italic' }),
    text({ x: stubX + 30, y: 322, width: stubW - 60, height: 130 }, { text: 'Gift voucher\nValid until\n31 Dec 2027', fontFamily: 'Lora', fontSize: 30, fill: china, align: 'center', lineHeight: 1.4 }),
    rect({ x: stubX + 50, y: 490, width: stubW - 100, height: 200 }, { fill: china, cornerRadius: 14, name: 'Barcode panel' }),
    barcode({ x: stubX + 85, y: 512, width: stubW - 170, height: 160 }, { fill: ink, seed: 'tea-voucher', text: 'TEA-4827' }),
  ]
  return doc({
    name: 'Afternoon Tea',
    width: W,
    height: H,
    background: solid(china),
    cornerRadius: 28,
    elements: els,
    templateId: 'afternoon-tea',
  })
}

/* --------------------------------------------------------------- Spa day */
function spaDay(): TicketDocument {
  const W = inch(6)
  const H = inch(2.5)
  const deep = '#174548'
  const mist = '#e4efea'
  const sceneW = 600
  const stubX = 1370
  const stubEdge = stubX - 24 // the colour starts just before the tear line, so the perforation shows
  const mainX = sceneW + 40
  const mainW = stubEdge - mainX - 40
  const stubW = W - stubX
  const col = mainW / 3
  const cols = ['TO\nSam', 'FROM\nAlex', 'VALID UNTIL\n31 Dec 2027']
  const els: TicketElement[] = [
    image({ x: 0, y: 0, width: sceneW, height: H }, stillWater(sceneW, H, deep), { fit: 'stretch', name: 'Still water' }),
    text({ x: mainX, y: 62, width: mainW, height: 40 }, { text: 'EXPERIENCE DAY GIFT VOUCHER', fontFamily: 'Inter', fontSize: 25, fill: deep, align: 'center', letterSpacing: 5, name: 'Voucher heading' }),
    text({ x: mainX, y: 108, width: mainW, height: 170 }, { text: 'Spa Day', fontFamily: 'Playfair Display', fontSize: 146, fill: deep, align: 'center', lineHeight: 1.1 }),
    text({ x: mainX, y: 284, width: mainW, height: 56 }, { text: 'for two', fontFamily: 'Playfair Display', fontSize: 46, fill: '#a4583a', align: 'center', fontStyle: 'italic' }),
    text({ x: mainX, y: 360, width: mainW, height: 100 }, { text: 'Use of the pool, sauna and steam room,\nplus a relaxing treatment each', fontFamily: 'Lora', fontSize: 32, fill: deep, align: 'center', lineHeight: 1.4 }),
    line({ x: mainX + 20, y: 486, width: mainW - 40, height: 0 }, { stroke: '#7ba79d', strokeWidth: 3 }),
    ...cols.map((t, i) => text({ x: mainX + i * col, y: 512, width: col, height: 100 }, { text: t, fontFamily: 'Lora', fontSize: 28, fill: deep, align: 'center', lineHeight: 1.45, fontStyle: 'bold' })),
    text({ x: mainX, y: 642, width: mainW, height: 36 }, { text: 'Choose your spa and date, then book with your code', fontFamily: 'Lora', fontSize: 25, fill: deep, align: 'center', fontStyle: 'italic' }),
    rect({ x: stubEdge, y: 0, width: W - stubEdge, height: H }, { fill: deep, name: 'Stub panel' }),
    perforation({ x: stubX, y: 24, width: 0, height: H - 48 }, { stroke: '#f3c9a8' }),
    image({ x: stubX + (stubW - 100) / 2, y: 36, width: 100, height: 200 }, eucalyptus('#8db5a6', '#5f8c80'), { fit: 'contain', name: 'Eucalyptus' }),
    text({ x: stubX + 30, y: 246, width: stubW - 60, height: 70 }, { text: 'Spa for two', fontFamily: 'Playfair Display', fontSize: 56, fill: mist, align: 'center' }),
    text({ x: stubX + 30, y: 330, width: stubW - 60, height: 130 }, { text: 'Gift voucher\nValid until\n31 Dec 2027', fontFamily: 'Lora', fontSize: 30, fill: mist, align: 'center', lineHeight: 1.4 }),
    rect({ x: stubX + 50, y: 490, width: stubW - 100, height: 200 }, { fill: mist, cornerRadius: 14, name: 'Barcode panel' }),
    barcode({ x: stubX + 85, y: 512, width: stubW - 170, height: 160 }, { fill: deep, seed: 'spa-voucher', text: 'SPA-6153' }),
  ]
  return doc({
    name: 'Spa Day',
    width: W,
    height: H,
    background: solid(mist),
    cornerRadius: 28,
    elements: els,
    templateId: 'spa-day',
  })
}

/* ----------------------------------------------------------- Escape room */
function escapeRoom(): TicketDocument {
  const W = inch(6)
  const H = inch(2.5)
  const ink = '#232a33'
  const paper = '#f3e7cc'
  const amber = '#f5b638'
  const rust = '#a63a22'
  const sceneW = 600
  const stubX = 1370
  const stubEdge = stubX - 24 // the colour starts just before the tear line, so the perforation shows
  const mainX = sceneW + 40
  const mainW = stubEdge - mainX - 40
  const stubW = W - stubX
  const col = mainW / 3
  const cols = ['TO\nSam', 'FROM\nAlex', 'VALID UNTIL\n31 Dec 2027']
  const els: TicketElement[] = [
    image({ x: 0, y: 0, width: sceneW, height: H }, doorAjar(), { fit: 'cover', name: 'Door ajar' }),
    text({ x: mainX, y: 62, width: mainW, height: 40 }, { text: 'EXPERIENCE DAY GIFT VOUCHER', fontFamily: 'Inter', fontSize: 25, fill: ink, align: 'center', letterSpacing: 5, name: 'Voucher heading' }),
    text({ x: mainX, y: 118, width: mainW, height: 170 }, { text: 'ESCAPE ROOM', fontFamily: 'Bebas Neue', fontSize: 156, fill: ink, align: 'center', lineHeight: 1 }),
    text({ x: mainX, y: 282, width: mainW, height: 50 }, { text: 'for a team of four', fontFamily: 'Special Elite', fontSize: 40, fill: rust, align: 'center' }),
    text({ x: mainX, y: 358, width: mainW, height: 100 }, { text: 'Sixty minutes to find the clues,\ncrack the codes and get out', fontFamily: 'Special Elite', fontSize: 31, fill: ink, align: 'center', lineHeight: 1.45 }),
    line({ x: mainX + 20, y: 486, width: mainW - 40, height: 0 }, { stroke: ink, strokeWidth: 3, dash: [14, 10] }),
    ...cols.map((t, i) => text({ x: mainX + i * col, y: 516, width: col, height: 100 }, { text: t, fontFamily: 'Courier Prime', fontSize: 28, fill: ink, align: 'center', lineHeight: 1.5, fontStyle: 'bold' })),
    text({ x: mainX, y: 644, width: mainW, height: 36 }, { text: 'Choose your room and date, then book with your code', fontFamily: 'Courier Prime', fontSize: 21, fill: ink, align: 'center' }),
    rect({ x: stubEdge, y: 0, width: W - stubEdge, height: H }, { fill: ink, name: 'Stub panel' }),
    perforation({ x: stubX, y: 24, width: 0, height: H - 48 }, { stroke: amber }),
    image({ x: stubX + (stubW - 187) / 2, y: 40, width: 187, height: 196 }, padlock(amber, paper, ink), { fit: 'contain', name: 'Padlock' }),
    text({ x: stubX + 30, y: 256, width: stubW - 60, height: 76 }, { text: 'ESCAPE ROOM', fontFamily: 'Bebas Neue', fontSize: 70, fill: paper, align: 'center', lineHeight: 1 }),
    text({ x: stubX + 30, y: 338, width: stubW - 60, height: 130 }, { text: 'Gift voucher\nValid until\n31 Dec 2027', fontFamily: 'Special Elite', fontSize: 28, fill: paper, align: 'center', lineHeight: 1.45 }),
    rect({ x: stubX + 50, y: 490, width: stubW - 100, height: 200 }, { fill: paper, cornerRadius: 14, name: 'Barcode panel' }),
    barcode({ x: stubX + 85, y: 512, width: stubW - 170, height: 160 }, { fill: ink, seed: 'escape-voucher', text: 'ESC-3174' }),
  ]
  return doc({
    name: 'Escape Room',
    width: W,
    height: H,
    background: solid(paper),
    cornerRadius: 28,
    elements: els,
    templateId: 'escape-room',
  })
}

/* ------------------------------------------------------------------ Blank */
function blank(): TicketDocument {
  return doc({
    name: 'Blank Ticket',
    width: inch(5.5),
    height: inch(2),
    background: solid('#ffffff'),
    cornerRadius: 16,
    elements: [],
    templateId: 'blank',
  })
}

export const TEMPLATES: Template[] = [
  { id: 'concert', name: 'Concert', description: '5.5 × 2 in · stub on the right', width: inch(5.5), height: inch(2), build: concert },
  { id: 'cinema', name: 'Cinema', description: '5.5 × 2.25 in · vintage movie ticket', width: inch(5.5), height: inch(2.25), build: cinema },
  { id: 'sports', name: 'Sports', description: '6 × 2.5 in · photo panel + stub', width: inch(6), height: inch(2.5), build: sports },
  { id: 'golden', name: 'Golden Ticket', description: '5.5 × 2 in · gift voucher style', width: inch(5.5), height: inch(2), build: golden },
  { id: 'boarding', name: 'Boarding Pass', description: '7.5 × 3 in · travel gift', width: inch(7.5), height: inch(3), build: boarding },
  { id: 'food-gift-card', name: 'Food Gift Card', description: '3.375 × 2.125 in · brandable restaurant gift card', width: inch(3.375), height: inch(2.125), build: foodGiftCard },
  { id: 'coffee-card', name: 'Coffee Card', description: '3.5 × 2 in · café loyalty punch card', width: inch(3.5), height: inch(2), build: coffeeCard },
  { id: 'theatre', name: 'Theatre', description: '5.5 × 2 in · playhouse ticket + stub', width: inch(5.5), height: inch(2), build: theatre },
  { id: 'raffle', name: 'Raffle', description: '5 × 1.5 in · numbered raffle with stub', width: inch(5), height: inch(1.5), build: raffle },
  { id: 'afternoon-tea', name: 'Afternoon Tea', description: '6 × 2.5 in · experience day gift voucher', width: inch(6), height: inch(2.5), build: afternoonTea },
  { id: 'spa-day', name: 'Spa Day', description: '6 × 2.5 in · experience day gift voucher', width: inch(6), height: inch(2.5), build: spaDay },
  { id: 'escape-room', name: 'Escape Room', description: '6 × 2.5 in · experience day gift voucher', width: inch(6), height: inch(2.5), build: escapeRoom },
  { id: 'event-pass', name: 'Event Pass', description: '3.5 × 5.5 in · portrait lanyard pass', width: inch(3.5), height: inch(5.5), build: eventPass },
  { id: 'blank', name: 'Blank', description: '5.5 × 2 in · start from scratch', width: inch(5.5), height: inch(2), build: blank },
]

export function templateById(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id)
}
