// Genera los SVG animados del README (node assets/generar.mjs).
// Misma isometría que uphy.mx; las animaciones son CSS dentro del SVG porque
// GitHub los muestra como <img> (sin JS).
import { writeFileSync } from 'node:fs'

const S = 30
const C = Math.cos(Math.PI / 6)
const N = Math.sin(Math.PI / 6)
const p = (x, y, z = 0) => [(x - y) * C * S, (x + y) * N * S - z * S]
const r = (n) => Math.round(n * 10) / 10
const pts = (...ps) => ps.map(([x, y, z]) => p(x, y, z).map(r).join(',')).join(' ')
const caja = (x, y, z, w, d, h, [arriba, frente, lado]) => `
  <polygon points="${pts([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h])}" fill="${arriba}"/>
  <polygon points="${pts([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h])}" fill="${frente}"/>
  <polygon points="${pts([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h])}" fill="${lado}"/>`
/** Plano de pared y = cte, 1 unidad local = 1/100 de mundo, origen arriba a la izquierda. */
const planoY = (x0, y, z) => {
  const [tx, ty] = p(x0, y, z)
  return `matrix(${r((C * S) / 100 * 1000) / 1000} ${(N * S) / 100} 0 ${S / 100} ${r(tx)} ${r(ty)})`
}

const GRIS = ['#3f3f46', '#27272a', '#1f1f23']
const NEGRO = ['#27272a', '#18181b', '#111113']
const MADERA = ['#5b4636', '#3e2f24', '#2f241c']

// ───────── Escena: escritorio con monitor, dashboard, rack y gato ─────────
const lineas = [
  [0, 70, '#c084fc'], [0, 120, '#67e8f9'], [14, 90, '#e4e4e7'], [14, 140, '#86efac'],
  [28, 60, '#fcd34d'], [14, 110, '#e4e4e7'], [0, 40, '#c084fc'], [0, 100, '#67e8f9'],
]
const codigo = `
  <g transform="${planoY(2.1, 0.425, 3.07)}">
    <rect width="240" height="129" fill="#07131b"/>
    <rect width="240" height="11" fill="#0f1f2a"/>
    <circle cx="7" cy="5.5" r="2.4" fill="#f87171"/><circle cx="15" cy="5.5" r="2.4" fill="#fbbf24"/><circle cx="23" cy="5.5" r="2.4" fill="#4ade80"/>
    <rect y="11" width="22" height="118" fill="#0a1820"/>
    ${lineas
      .map(
        ([s, w, c], i) => `<rect x="6" y="${18 + i * 12}" width="9" height="4" rx="1" fill="#1e3a46"/>
    <rect class="linea" style="animation-delay:${(i * 0.45).toFixed(2)}s" x="${30 + s}" y="${17 + i * 12}" width="${w}" height="5" rx="2" fill="${c}"/>`,
      )
      .join('\n    ')}
    <polygon points="150,11 190,11 120,129 80,129" fill="#fff" opacity=".035"/>
  </g>`
const barras = [38, 62, 48, 80, 66, 92]
const dashboard = `
  <g transform="${planoY(4.82, 0.455, 3.33)}">
    <rect width="106" height="160" fill="#0a0f1a"/>
    <rect x="8" y="10" width="40" height="5" rx="2" fill="#334155"/>
    <text x="8" y="36" font-size="17" font-weight="700" fill="#f4f4f5" font-family="ui-monospace,Menlo,monospace">+12%</text>
    ${barras
      .map(
        (h, i) =>
          `<rect class="barra" style="animation-delay:${(i * 0.15).toFixed(2)}s" x="${10 + i * 15}" y="${140 - h * 0.75}" width="10" height="${h * 0.75}" rx="2" fill="${i === 5 ? '#22d3ee' : '#1e40af'}"/>`,
      )
      .join('\n    ')}
    <line x1="8" x2="98" y1="141" y2="141" stroke="#334155"/>
  </g>`
const rack = `
  ${caja(7.0, 0.25, 0, 1.3, 1.1, 3.3, ['#2a2a30', '#1b1b1f', '#141417'])}
  <g transform="${planoY(7.0, 1.351, 3.3)}">
    ${Array.from({ length: 6 }, (_, k) => `
    <g transform="translate(10 ${18 + k * 50})">
      <rect width="110" height="38" rx="3" fill="#232328"/>
      ${[0, 1, 2, 3].map((j) => `<rect x="${10 + j * 9}" y="10" width="5" height="18" rx="1" fill="#121215"/>`).join('')}
      ${[0, 1, 2]
        .map(
          (j) =>
            `<circle class="led" style="animation-delay:${(((k * 3 + j) * 0.23) % 2).toFixed(2)}s;animation-duration:${(1.1 + ((k + j) % 4) * 0.45).toFixed(2)}s" cx="${70 + j * 12}" cy="19" r="3.4" fill="${['#22d3ee', '#4ade80', '#a78bfa'][(k + j) % 3]}"/>`,
        )
        .join('')}
    </g>`).join('')}
  </g>`
const [gx, gy] = p(6.3, 0.75, 1.4)
const gato = `
  <g transform="translate(${r(gx)} ${r(gy)})">
    <ellipse cx="0" cy="1" rx="11" ry="3" fill="#000" opacity=".25"/>
    <g class="respira"><ellipse cx="0" cy="-4" rx="10" ry="5.5" fill="#f59e0b"/><path d="M-6 -7 q3 -2 6 0 M0 -8 q3 -2 6 0" stroke="#b45309" stroke-width=".9" fill="none"/></g>
    <circle cx="-8" cy="-6" r="4.2" fill="#f59e0b"/>
    <path d="M-11.5 -8.5 l.8 -4 l2.6 2.8 Z M-6.8 -9.6 l1.6 -3.6 l1.6 3.4 Z" fill="#f59e0b"/>
    <path d="M-10 -6 q1 .8 2 0 M-7 -6.4 q1 .8 2 0" stroke="#451a03" stroke-width=".6" fill="none"/>
    <path class="cola" d="M9 -3 q8 1 6 -6" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <text class="z" x="-12" y="-14" font-size="6" fill="#a1a1aa" font-family="sans-serif">z</text>
    <text class="z" style="animation-delay:1.2s" x="-16" y="-20" font-size="7" fill="#a1a1aa" font-family="sans-serif">z</text>
  </g>`
const [vx, vy] = p(5.95, 1.35, 1.8)
const escena = `
  ${caja(0, 0, -0.3, 8.6, 5.2, 0.3, ['#161619', '#0f0f12', '#0c0c0e'])}
  <polygon points="${pts([0, 0, 0], [8.6, 0, 0], [8.6, 5.2, 0], [0, 5.2, 0])}" fill="#17171b"/>
  ${[1, 2, 3, 4].map((k) => `<polyline points="${pts([0, k, 0], [8.6, k, 0])}" stroke="#1d1d22" stroke-width=".7" fill="none"/>`).join('')}
  <polygon points="${pts([0, 0, 0], [8.6, 0, 0], [8.6, 0, 4.6], [0, 0, 4.6])}" fill="#1c1c21"/>
  <polygon points="${pts([0, 0, 0], [0, 5.2, 0], [0, 5.2, 4.6], [0, 0, 4.6])}" fill="#141418"/>
  <g transform="${planoX(0.02, 4.4, 4.0)}">
    <rect x="-8" y="-8" width="296" height="206" rx="4" fill="#26262c"/>
    <rect width="280" height="190" fill="url(#cielo)"/>
    <circle cx="220" cy="44" r="18" fill="#f8fafc" opacity=".92"/><circle cx="212" cy="38" r="18" fill="#0b1030"/>
    ${Array.from({ length: 12 }, (_, k) => `<circle class="estrella" style="animation-delay:${(k * 0.3).toFixed(1)}s" cx="${(k * 61) % 270}" cy="${8 + ((k * 37) % 70)}" r="1.4" fill="#fff"/>`).join('')}
    ${[[0, 100, 40], [44, 70, 30], [78, 130, 44], [126, 60, 30], [160, 110, 42], [206, 90, 36], [246, 140, 34]]
      .map(([x, h, w], i) => `<rect x="${x}" y="${190 - h}" width="${w}" height="${h}" fill="#0d0f1c"/>${Array.from({ length: Math.floor(h / 18) * 2 }, (_, j) => ((i * 7 + j * 3) % 5 < 2 ? `<rect x="${x + 6 + (j % 2) * (w / 2 - 2)}" y="${190 - h + 8 + Math.floor(j / 2) * 18}" width="7" height="8" fill="#fcd34d" opacity=".7"/>` : '')).join('')}`)
      .join('')}
    <rect x="136" width="8" height="190" fill="#26262c"/><rect y="92" width="280" height="6" fill="#26262c"/>
  </g>
  <g transform="${planoY(1.2, 0.01, 4.35)}">
    <text class="neon" x="0" y="80" font-size="92" font-weight="700" fill="none" stroke="#22d3ee" stroke-width="5" font-family="ui-monospace,Menlo,monospace">&lt;/&gt;</text>
  </g>
  ${caja(5.2, 0.05, 3.75, 2.2, 0.5, 0.08, ['#4a3a2e', '#382b22', '#2a201a'])}
  ${[[5.35, 0.55, '#22d3ee'], [5.52, 0.48, '#7c3aed'], [5.68, 0.6, '#f4f4f5'], [5.86, 0.42, '#3b82f6']].map(([x, h, c]) => caja(x, 0.1, 3.83, 0.14, 0.4, h, [c, c, '#18181b'])).join('')}
  <ellipse cx="${r(p(3.4, 1.8, 0)[0])}" cy="${r(p(3.4, 1.8, 0)[1])}" rx="120" ry="52" fill="url(#luz)"/>
  ${rack}
  ${caja(1.1, 2.0, 0, 0.12, 0.12, 1.25, MADERA)}
  ${caja(6.38, 2.0, 0, 0.12, 0.12, 1.25, MADERA)}
  ${caja(1.0, 0.2, 1.25, 5.6, 2, 0.15, MADERA)}
  ${caja(3.15, 0.6, 1.4, 0.3, 0.25, 0.35, GRIS)}
  ${caja(2.75, 0.5, 1.4, 1.1, 0.6, 0.03, GRIS)}
  ${caja(2.0, 0.3, 1.7, 2.6, 0.12, 1.45, NEGRO)}
  ${codigo}
  ${caja(5.27, 0.55, 1.4, 0.2, 0.2, 0.27, GRIS)}
  ${caja(4.75, 0.35, 1.65, 1.2, 0.1, 1.75, NEGRO)}
  ${dashboard}
  ${gato}
  ${caja(1.4, 1.22, 1.4, 0.42, 0.2, 0.08, GRIS)}
  ${caja(1.35, 1.25, 1.48, 0.45, 0.06, 0.86, NEGRO)}
  <g transform="${planoY(1.38, 1.315, 2.3)}">
    <rect width="39" height="78" rx="3" fill="#0b141a"/><rect width="39" height="9" fill="#128c7e"/>
    ${[[14, 22, 0], [28, 20, 1], [42, 16, 0], [56, 24, 1]].map(([y, w, m], i) => `<rect class="burbuja" style="animation-delay:${(i * 1.1).toFixed(1)}s" x="${m ? 36 - w : 3}" y="${y}" width="${w}" height="9" rx="3" fill="${m ? '#005c4b' : '#202c33'}"/>`).join('')}
  </g>
  ${caja(2.4, 1.2, 1.4, 1.8, 0.5, 0.05, GRIS)}
  ${caja(4.5, 1.3, 1.4, 0.18, 0.28, 0.05, ['#52525b', '#3f3f46', '#27272a'])}
  ${caja(5.7, 1.2, 1.4, 0.3, 0.3, 0.35, ['#e4e4e7', '#d4d4d8', '#a1a1aa'])}
  <polygon points="${pts([5.73, 1.23, 1.75], [5.97, 1.23, 1.75], [5.97, 1.47, 1.75], [5.73, 1.47, 1.75])}" fill="#3b2314"/>
  <g transform="translate(${r(vx)} ${r(vy)})">
    <path class="vapor" d="M-1.5 0 q-2 -4 0 -8 q2 -4 0 -8" stroke="#e4e4e7" stroke-width="1" fill="none" stroke-linecap="round"/>
    <path class="vapor" style="animation-delay:1.3s" d="M1.5 0 q-2 -4 0 -8 q2 -4 0 -8" stroke="#e4e4e7" stroke-width="1" fill="none" stroke-linecap="round"/>
  </g>
  ${caja(3.27, 3.32, 0.2, 0.16, 0.16, 0.55, GRIS)}
  ${caja(2.85, 2.95, 0.75, 1.0, 0.9, 0.18, GRIS)}
  ${caja(2.9, 3.78, 0.93, 0.9, 0.13, 1.15, GRIS)}
  <polygon points="${pts([3.0, 3.91, 1.3], [3.7, 3.91, 1.3], [3.7, 3.91, 1.38], [3.0, 3.91, 1.38])}" fill="#22d3ee" opacity=".8"/>`

function planoX(x, y0, z) {
  const [tx, ty] = p(x, y0, z)
  return `matrix(${r((C * S) / 100 * 1000) / 1000} ${-(N * S) / 100} 0 ${S / 100} ${r(tx)} ${r(ty)})`
}

// ───────── Banner ─────────
const ROTA = ['agentes de IA', 'puntos de venta', 'CRMs y SaaS', 'apps móviles']
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"
const banner = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 420" width="1200" height="420" role="img" aria-label="Erick Pinzón — Software Engineer · AI &amp; Full-Stack">
<defs>
  <linearGradient id="fondo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0d16"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient>
  <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050816"/><stop offset="1" stop-color="#1e1b4b"/></linearGradient>
  <linearGradient id="marca" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#3b82f6"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>
  <radialGradient id="luz"><stop offset="0" stop-color="#22d3ee" stop-opacity=".32"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
  <filter id="brillo" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<style>
  .linea{transform-box:fill-box;transform-origin:left center;animation:escribir 7s linear infinite}
  @keyframes escribir{0%{transform:scaleX(0)}12%{transform:scaleX(1)}90%{transform:scaleX(1)}100%{transform:scaleX(0)}}
  .barra{transform-box:fill-box;transform-origin:bottom;animation:crecer 6s ease-out infinite}
  @keyframes crecer{0%{transform:scaleY(0)}20%,88%{transform:scaleY(1)}100%{transform:scaleY(0)}}
  .led{animation:led 1.4s infinite}
  @keyframes led{0%,100%{opacity:.2}40%{opacity:1}60%{opacity:.4}80%{opacity:1}}
  .estrella{animation:titila 3s infinite}
  @keyframes titila{0%,100%{opacity:.15}50%{opacity:.9}}
  .neon{filter:url(#brillo);animation:neon 6s infinite}
  @keyframes neon{0%,4%{opacity:.15}6%{opacity:1}8%{opacity:.3}10%,100%{opacity:1}}
  .burbuja{opacity:0;animation:burbuja 6s infinite}
  @keyframes burbuja{0%{opacity:0}8%,85%{opacity:1}95%,100%{opacity:0}}
  .respira{transform-box:fill-box;transform-origin:bottom;animation:respira 3s ease-in-out infinite}
  @keyframes respira{50%{transform:scaleY(1.08)}}
  .cola{transform-box:fill-box;transform-origin:left;animation:cola 2.4s ease-in-out infinite}
  @keyframes cola{50%{transform:rotate(14deg)}}
  .z{opacity:0;animation:z 3s infinite}
  @keyframes z{0%{opacity:0;transform:translate(0,0)}40%{opacity:1}100%{opacity:0;transform:translate(-4px,-10px)}}
  .vapor{opacity:0;animation:vapor 2.6s infinite}
  @keyframes vapor{0%{opacity:0;transform:translateY(0)}40%{opacity:.6}100%{opacity:0;transform:translateY(-7px)}}
  .rota{opacity:0;animation:rota 12s infinite}
  @keyframes rota{0%{opacity:0;transform:translateY(8px)}3%,22%{opacity:1;transform:translateY(0)}25%,100%{opacity:0;transform:translateY(-8px)}}
  .cursor{animation:cursor 1s steps(1) infinite}
  @keyframes cursor{50%{opacity:0}}
  .entra{opacity:0;animation:entra .9s cubic-bezier(.22,1,.36,1) forwards}
  @keyframes entra{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important}.rota:not(:first-of-type){opacity:0!important}}
</style>
<rect width="1200" height="420" rx="20" fill="url(#fondo)"/>
${Array.from({ length: 22 }, (_, k) => `<circle class="estrella" style="animation-delay:${(k * 0.21).toFixed(2)}s" cx="${(k * 53) % 1200}" cy="${(k * 37) % 170}" r="1.1" fill="#fff"/>`).join('')}
<g transform="translate(878 176) scale(1.1)">${escena}
</g>
<g font-family="${SANS}">
  <text class="entra" style="animation-delay:.1s" x="64" y="104" font-family="${MONO}" font-size="15" letter-spacing="3.5" fill="#22d3ee">HOLA, SOY</text>
  <text class="entra" style="animation-delay:.25s" x="62" y="172" font-size="62" font-weight="700" letter-spacing="-2" fill="#f4f4f5">Erick Pinzón</text>
  <text class="entra" style="animation-delay:.4s" x="64" y="216" font-size="24" font-weight="600" fill="url(#marca)">Software Engineer · AI &amp; Full-Stack</text>
  <g class="entra" style="animation-delay:.55s" font-family="${MONO}" font-size="19">
    <text x="64" y="278" fill="#4ade80">erick@uphy<tspan fill="#22d3ee"> ~ </tspan><tspan fill="#a1a1aa">% construyo</tspan></text>
    ${ROTA.map((t, i) => `<text class="rota" style="animation-delay:${i * 3}s" x="352" y="278" fill="#f4f4f5">${t}<tspan class="cursor" fill="#22d3ee"> ▍</tspan></text>`).join('\n    ')}
  </g>
  <text class="entra" style="animation-delay:.7s" x="64" y="362" font-size="16" fill="#8b8b93">Querétaro, MX · Fundador de <tspan fill="#f4f4f5" font-weight="600">uphy.mx</tspan> · Maestría en IA (UTSJR)</text>
</g>
</svg>
`
writeFileSync(new URL('./header.svg', import.meta.url), banner)
console.log('header.svg', banner.length, 'bytes')
