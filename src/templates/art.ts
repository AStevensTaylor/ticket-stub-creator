/** Inline SVG illustrations used by templates. Transparent, so they sit on any background colour. */
function svg(w: number, h: number, body: string): string {
  // Twice the drawn size, so 600 DPI exports stay sharp.
  return (
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}">${body}</svg>`)
  )
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

/** A panel whose right edge is scalloped like a doily, with a row of pierced holes. */
export function doilyPanel(w: number, h: number, color: string, lace: string): string {
  const n = Math.round(h / 50)
  const step = h / n
  const r = step / 2
  const edge = w - r
  const scallops = range(n).map((i) => `<circle cx="${edge}" cy="${(i + 0.5) * step}" r="${r}"/>`).join('')
  const holes = range(n).map((i) => `<circle cx="${edge}" cy="${(i + 0.5) * step}" r="${r * 0.32}"/>`).join('')
  return svg(
    w,
    h,
    `<g fill="${color}"><rect width="${edge}" height="${h}"/>${scallops}</g>
    <g fill="${lace}">${holes}</g>
    <path d="M${edge - r - 8} 0V${h}" stroke="${lace}" stroke-width="3"/>`,
  )
}

/** Three-tier cake stand, 360 × 620: cakes on top, scones in the middle, sandwiches below. */
export function cakeStand(): string {
  const china = '#ffffff'
  const gold = '#e3c27a'
  const jam = '#b8324f'
  const plate = (y: number, r: number) =>
    `<path d="M${180 - r} ${y}H${180 + r}Q${180 + r * 0.8} ${y + 30} ${180 + r * 0.35} ${y + 32}H${180 - r * 0.35}Q${180 - r * 0.8} ${y + 30} ${180 - r} ${y}Z" fill="${china}"/>
    <path d="M${180 - r} ${y}H${180 + r}" stroke="${gold}" stroke-width="6" stroke-linecap="round"/>`
  const cupcake = (x: number, icing: string) =>
    `<g transform="translate(${x} 197)"><path d="M-23 -32H23L16 0H-16Z" fill="#c98d55"/><path d="M-9 -30L-6 0M9 -30L6 0" stroke="#a96f3c" stroke-width="3"/>
    <path d="M-28 -30Q-30 -48 -14 -50Q-12 -68 0 -72Q12 -68 14 -50Q30 -48 28 -30Z" fill="${icing}"/><circle cy="-74" r="8" fill="${jam}"/></g>`
  const scone = (x: number) =>
    `<g transform="translate(${x} 377)"><path d="M-32 0L-36 -20Q-30 -26 -35 -32L-31 -50Q0 -60 31 -50L35 -32Q30 -26 36 -20L32 0Z" fill="#dba766"/><path d="M-31 -50Q0 -60 31 -50Q32 -40 0 -40Q-32 -40 -31 -50Z" fill="#c4853f"/>
    <path d="M-35 -26Q-12 -20 0 -26T35 -26" fill="none" stroke="#b97d3d" stroke-width="4"/><path d="M-26 -50Q-30 -62 -14 -65Q0 -78 14 -65Q30 -62 26 -50Q0 -40 -26 -50Z" fill="#fffaf0"/>
    <ellipse cy="-68" rx="13" ry="8" fill="${jam}"/></g>`
  const sandwich = (x: number, filling: string) =>
    `<g transform="translate(${x} 557)"><path d="M-40 0L0 -72L40 0Z" fill="#fff6e2" stroke="#d9a866" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-29 -20L-24 -29H24L29 -20Z" fill="${filling}"/></g>`
  return svg(
    360,
    620,
    `<circle cx="180" cy="34" r="22" fill="none" stroke="${gold}" stroke-width="8"/>
    <path d="M180 56V600" stroke="${gold}" stroke-width="9"/>
    ${cupcake(142, '#f6c9d0')}${cupcake(218, '#fff3d6')}${plate(200, 92)}
    ${scone(94)}${scone(180)}${scone(266)}${plate(380, 134)}
    ${sandwich(62, '#8fb573')}${sandwich(141, '#f0917f')}${sandwich(219, '#8fb573')}${sandwich(298, '#f0917f')}${plate(560, 172)}
    <path d="M126 616Q134 594 180 592Q226 594 234 616Z" fill="${gold}"/>`,
  )
}

/** Steaming cup and saucer, 260 × 200. */
export function teacup(china: string, trim: string): string {
  return svg(
    260,
    200,
    `<g fill="none" stroke="${china}" stroke-width="6" stroke-linecap="round" opacity="0.75">
      <path d="M94 58q-14 -14 0 -27t0 -25M124 58q-14 -14 0 -27t0 -25M154 58q-14 -14 0 -27t0 -25"/></g>
    <path d="M186 92Q234 82 230 112Q224 142 168 144" fill="none" stroke="${china}" stroke-width="11"/>
    <path d="M52 76H196Q196 164 146 168H102Q52 164 52 76Z" fill="${china}"/>
    <path d="M52 76H196" stroke="${trim}" stroke-width="7" stroke-linecap="round"/>
    <path d="M63 110Q124 128 185 110" fill="none" stroke="${trim}" stroke-width="4"/>
    <path d="M22 172H226Q206 194 160 194H88Q42 194 22 172Z" fill="${china}"/>
    <path d="M22 172H226" stroke="${trim}" stroke-width="5" stroke-linecap="round"/>`,
  )
}

/** Balanced stones on still water, with ripples and hills behind. The waterline is at 62% of the height. */
export function stillWater(w: number, h: number, water: string): string {
  const cx = w / 2
  const y = h * 0.62
  const stone = (dy: number, rx: number, ry: number, dx: number, light: string, dark: string, i: number) =>
    `<defs><linearGradient id="s${i}" x1="0" y1="0" x2="0.3" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
    <ellipse cx="${cx + dx}" cy="${y - dy}" rx="${rx}" ry="${ry}" fill="url(#s${i})"/>`
  const ripples = range(4)
    .map((i) => `<ellipse cx="${cx}" cy="${y + 16}" rx="${215 + i * 72}" ry="${26 + i * 24}" opacity="${0.6 - i * 0.13}"/>`)
    .join('')
  return svg(
    w,
    h,
    `<defs><clipPath id="below"><rect y="${y}" width="${w}" height="${h - y}"/></clipPath></defs>
    <circle cx="${w * 0.73}" cy="${h * 0.24}" r="${h * 0.14}" fill="#f3c9a8"/>
    <path d="M0 ${y - 100}Q${w * 0.2} ${y - 190} ${w * 0.45} ${y - 90}T${w} ${y - 130}V${y}H0Z" fill="#a9c6bd"/>
    <path d="M0 ${y - 30}Q${w * 0.25} ${y - 90} ${w * 0.55} ${y - 45}T${w} ${y - 70}V${y}H0Z" fill="#7ba79d"/>
    <rect y="${y - 1}" width="${w}" height="${h - y + 1}" fill="${water}"/>
    <g clip-path="url(#below)"><g fill="none" stroke="#cfe5dd" stroke-width="4">${ripples}</g>
    <ellipse cx="${cx}" cy="${y + 14}" rx="165" ry="24" fill="#0d3335" opacity="0.55"/></g>
    ${stone(26, 160, 46, 0, '#6f7f80', '#334748', 0)}
    ${stone(98, 118, 37, 10, '#c9b8a5', '#8b7768', 1)}
    ${stone(156, 82, 29, -8, '#8fa09c', '#4c6261', 2)}
    ${stone(200, 48, 21, 4, '#eadccb', '#b39d89', 3)}`,
  )
}

/** A eucalyptus sprig growing upwards, 160 × 320. */
export function eucalyptus(leaf: string, stem: string): string {
  const leaves = range(6)
    .map((i) => {
      const y = 270 - i * 42
      const s = 1 - i * 0.09
      const one = (side: number) =>
        `<ellipse cx="${80 + side * 34 * s}" cy="${y - 14}" rx="${31 * s}" ry="${19 * s}" transform="rotate(${side * -28} ${80 + side * 34 * s} ${y - 14})" opacity="${side > 0 ? 0.8 : 1}"/>`
      return one(-1) + one(1)
    })
    .join('')
  return svg(
    160,
    320,
    `<path d="M80 316V34" stroke="${stem}" stroke-width="5" stroke-linecap="round"/><g fill="${leaf}">${leaves}<ellipse cx="80" cy="24" rx="11" ry="19"/></g>`,
  )
}

/** A dark room with a door left ajar, light spilling across the floor, 600 × 750. */
export function doorAjar(): string {
  const brass = '#d9a441'
  const dark = '#1b2027'
  const tick = (i: number) => `<path d="M0 -50V-42" transform="rotate(${i * 30})"/>`
  const boards = [40, 130, 215, 300, 385, 470, 560]
    .map((x) => `<path d="M${x} 590L${300 + (x - 300) * 1.9} 750"/>`)
    .join('')
  return svg(
    600,
    750,
    `<defs>
      <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffd978"/><stop offset="1" stop-color="#fff3cf"/></linearGradient>
      <linearGradient id="spill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe5a3" stop-opacity="0.95"/><stop offset="1" stop-color="#f5b638" stop-opacity="0.25"/></linearGradient>
      <radialGradient id="halo" cx="0.55" cy="0.52" r="0.55"><stop stop-color="#f5b638" stop-opacity="0.4"/><stop offset="1" stop-color="#f5b638" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="600" height="590" fill="#323a45"/>
    <rect y="430" width="600" height="160" fill="#29303a"/><path d="M0 430H600" stroke="#465160" stroke-width="8"/>
    <rect y="590" width="600" height="160" fill="#20262e"/><g stroke="${dark}" stroke-width="4">${boards}</g>
    <rect width="600" height="750" fill="url(#halo)"/>
    <path d="M230 590H430L570 750H190Z" fill="url(#spill)"/>
    <rect x="212" y="172" width="236" height="418" fill="${dark}"/><rect x="230" y="190" width="200" height="400" fill="url(#glow)"/>
    <path d="M230 190L96 146V664L230 590Z" fill="#7a4a2b"/>
    <g fill="#643a20"><path d="M210 222L118 196V372L210 368Z"/><path d="M210 402L118 410V612L210 562Z"/></g>
    <path d="M96 146V664" stroke="#93603a" stroke-width="7"/><circle cx="112" cy="392" r="12" fill="${brass}"/>
    <rect x="262" y="96" width="136" height="54" rx="8" fill="#1d6b45"/><text x="330" y="136" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="36" letter-spacing="4" fill="#d8ffe6">EXIT</text>
    <g transform="translate(518 236)"><circle r="60" fill="#f3e7cc" stroke="${brass}" stroke-width="9"/>
      <g stroke="${dark}" stroke-width="4">${range(12).map(tick).join('')}</g>
      <path d="M0 0L-15 -27" stroke="${dark}" stroke-width="7" stroke-linecap="round"/><path d="M0 0L-8 -40" stroke="#b5402a" stroke-width="5" stroke-linecap="round"/><circle r="6" fill="${dark}"/></g>
    <g transform="translate(518 350)" fill="none" stroke="${brass}" stroke-width="8"><path d="M0 -8V10" stroke="#8b96a5" stroke-width="6"/><circle cy="26" r="17"/><path d="M0 43V112M0 92H20M0 108H26"/></g>`,
  )
}

/** Brass combination padlock with three dials solved and one to go, 220 × 230. */
export function padlock(body: string, dial: string, digit: string): string {
  const dials = ['3', '1', '7', '?']
    .map(
      (d, i) =>
        `<rect x="${31 + i * 41}" y="128" width="35" height="58" rx="6" fill="${dial}"/><text x="${48.5 + i * 41}" y="170" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="36" fill="${digit}">${d}</text>`,
    )
    .join('')
  return svg(
    220,
    230,
    `<path d="M58 104V68A52 52 0 0 1 162 68V104" fill="none" stroke="#aeb8c4" stroke-width="20"/>
    <rect x="14" y="92" width="192" height="130" rx="20" fill="${body}"/>${dials}`,
  )
}
