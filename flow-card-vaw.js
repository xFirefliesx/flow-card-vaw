const ST_ICONS = {
  garage: ['mdi:garage', 'mdi:garage-open'],
  window: ['mdi:window-closed', 'mdi:window-open'],
  door: ['mdi:door-closed', 'mdi:door-open'],
  lock: ['mdi:lock', 'mdi:lock-open-variant'],
  smoke: ['mdi:smoke-detector-variant', 'mdi:smoke-detector-variant-alert'],
  gas: ['mdi:gas-cylinder', 'mdi:alert-circle'],
  co: ['mdi:molecule-co', 'mdi:alert-circle'],
  water: ['mdi:water-check', 'mdi:water-alert'],
  problem: ['mdi:check-circle-outline', 'mdi:alert-circle'],
  motion: ['mdi:motion-sensor-off', 'mdi:motion-sensor'],
  presence: ['mdi:account-off-outline', 'mdi:account-check'],
  light: ['mdi:lightbulb-outline', 'mdi:lightbulb-on'],
  switch: ['mdi:toggle-switch-off-outline', 'mdi:toggle-switch'],
  temperature: ['mdi:thermometer', 'mdi:thermometer'],
  humidity: ['mdi:water-percent', 'mdi:water-percent'],
  sensor: ['mdi:gauge', 'mdi:gauge'],
};
// w = Woerter [normal, aktiv], alarm = aktiv ist sofort Alarm (rot, blinkend), act = aktiv ist nur "an" (gelb), num = Messwert
const ST_META = {
  smoke: { w: ['OK', 'Alarm'], alarm: true },
  gas: { w: ['OK', 'Gas'], alarm: true },
  co: { w: ['OK', 'CO-Alarm'], alarm: true },
  water: { w: ['trocken', 'Wasser'], alarm: true },
  problem: { w: ['OK', 'St\u00f6rung'], alarm: true },
  motion: { w: ['ruhig', 'Bewegung'], act: true },
  presence: { w: ['abwesend', 'anwesend'], act: true },
  light: { w: ['aus', 'an'], act: true },
  switch: { w: ['aus', 'an'], act: true },
  temperature: { num: true, u: '\u00b0C', dec: 1 },
  humidity: { num: true, u: '%', dec: 0 },
  sensor: { num: true },
};
const PALETTE = ['#9c27b0', '#ff5722', '#03a9f4', '#cddc39', '#009688', '#795548'];
const VW = 620;
const VH = 410;

// Hintergruende: bg = CSS-Hintergrund, fill = Fuellfarbe der Kreise, text = helle/dunkle Schrift, plain = ohne Rand/Schatten
const VAW_BG = {
  transparent: { bg: 'transparent', fill: 'var(--primary-background-color, #111)', plain: true },
  dark: { bg: '#1c1f26', fill: '#1c1f26', text: 'light' },
  black: { bg: '#000000', fill: '#000000', text: 'light' },
  light: { bg: '#f4f6f8', fill: '#ffffff', text: 'dark' },
  midnight: { bg: 'linear-gradient(160deg, #0f172a 0%, #1e293b 60%, #0b1220 100%)', fill: '#141d2f', text: 'light' },
  aurora: { bg: 'radial-gradient(120% 90% at 8% 0%, rgba(0, 255, 170, 0.26), transparent 55%), radial-gradient(100% 80% at 100% 12%, rgba(130, 90, 255, 0.32), transparent 58%), linear-gradient(180deg, #0a1020, #0b1a24)', fill: '#0d1626', text: 'light' },
  sunset: { bg: 'linear-gradient(160deg, #1f1147 0%, #5b2a6e 55%, #8a3b4f 100%)', fill: '#2a1636', text: 'light' },
  ocean: { bg: 'linear-gradient(160deg, #04202e 0%, #0b4a5f 60%, #0f6b73 100%)', fill: '#07303f', text: 'light' },
  forest: { bg: 'linear-gradient(160deg, #0d1f17 0%, #1d4a33 100%)', fill: '#11291e', text: 'light' },
  grid: { bg: 'linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px) 0 0 / 24px 24px, #0e1621', fill: '#0e1621', text: 'light' },
  dots: { bg: 'radial-gradient(rgba(255, 255, 255, 0.10) 1.3px, transparent 1.6px) 0 0 / 20px 20px, #101820', fill: '#101820', text: 'light' },
  navy: { bg: '#14233f', fill: '#14233f', text: 'light' },
};
const VAW_TEXT = { light: ['#f1f5f9', '#a9b4c4'], dark: ['#1f2933', '#52606d'] };
function vawParseColor(str) {
  const t = String(str || '').trim().toLowerCase();
  let m = t.match(/^#([0-9a-f]{3})$/);
  if (m) return m[1].split('').map((h) => parseInt(h + h, 16));
  m = t.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/);
  if (m) return [0, 2, 4].map((i) => parseInt(m[1].substr(i, 2), 16));
  m = t.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return null;
}

const vl0 = (x) => String(x).trim().toLowerCase();

// Stil der Karte: einmal angelegt und per adoptedStyleSheets geteilt. Vorher wurde er bei jedem
// Neuaufbau neu eingelesen - beim Ziehen im Layout-Assistenten also in jedem Bild.
const VAW_CSS = `
        :host { display: block; }
        :host(:fullscreen), :host(:-webkit-full-screen) { background: var(--vaw-fs-bg, var(--card-background-color, #111)); overflow: auto; }
        ha-card { display: block; padding: 8px; position: relative; }
        ha-card.hasfs, ha-card.haszm { padding-bottom: 42px; }
        ha-card.hasfs.fs, ha-card.haszm.fs { padding-bottom: 0; }
        .wrap.zm { overflow: hidden; touch-action: pan-y; }
        .wrap.zm.zoomed { touch-action: none; cursor: grab; }
        .wrap.zm.zoomed.drag { cursor: grabbing; }
        .zi { position: relative; transform-origin: 0 0; }
        .zbtns { position: absolute; right: 46px; bottom: 5px; z-index: 3; display: flex; gap: 4px; }
        .zbtns.nofs { right: 8px; }
        .zb { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer; background: rgba(127, 127, 127, 0.15); opacity: 0.6; user-select: none; }
        .zb:hover { opacity: 1; background: rgba(127, 127, 127, 0.3); }
        .zb ha-icon { position: static; transform: none; --mdc-icon-size: 22px; pointer-events: none; }
        .zb.zr { display: none; }
        .zbtns.zoomed .zb.zr { display: flex; }
        .wrap { position: relative; container-type: inline-size; margin: 0 auto; }
        .hdr { padding: 2px 8px 8px; line-height: 1.25; display: flex; justify-content: space-between; align-items: flex-start; gap: 8px 16px; flex-wrap: wrap; }
        .hs { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; margin-left: auto; }
        .sp { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px 4px 8px; border-radius: 20px; font-size: 13px; color: var(--primary-text-color); background: rgba(127, 127, 127, 0.15); border: 1px solid transparent; cursor: pointer; white-space: nowrap; }
        .sp ha-icon { position: static; transform: none; --mdc-icon-size: 20px; color: var(--sc); pointer-events: none; }
        .sp.open, .sp.alert { background: color-mix(in srgb, var(--sc) 16%, transparent); border-color: var(--sc); }
        .sp.alert { animation: vaw-pulse 1s ease-in-out infinite; }
        .sp.unknown { opacity: 0.6; }
        g.stc, g.stb { cursor: pointer; }
        .spw { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; margin-left: 2px; border-radius: 50%; background: rgba(127, 127, 127, 0.28); cursor: pointer; }
        .spw:hover { background: var(--sc, rgba(127, 127, 127, 0.5)); }
        .spw ha-icon { --mdc-icon-size: 15px; color: var(--primary-text-color); position: static; transform: none; pointer-events: none; }
        g.stc.alert, g.stb.alert { animation: vaw-pulse 1s ease-in-out infinite; }
        g.stc [id^="stk_"] { transition: stroke 0.4s; }
        .hdr .t { font-size: 18px; font-weight: 600; color: var(--primary-text-color); }
        .hdr .dt { font-size: 13px; color: var(--secondary-text-color); }
        ha-card.fs.hasx { flex-direction: column; }
        ha-card.fs.hasx .hdr { align-self: stretch; padding: 10px 16px 4px; }
        ha-card.fs.hasx .wrap { width: min(100vw, calc((100vh - var(--extra)) * var(--ar))); }
        .info { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 44px 0 8px; }
        ha-card.fs .info { align-self: flex-start; padding: 6px 16px 10px; }
        .chip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 14px; font-size: 12.5px; background: rgba(127, 127, 127, 0.15); color: var(--primary-text-color); white-space: nowrap; }
        .chip[data-e] { cursor: pointer; }
        .chip ha-icon { position: static; transform: none; --mdc-icon-size: 16px; pointer-events: none; color: var(--secondary-text-color); }
        .chip .dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
        ha-card.grad g.node > [id^="c_"] { filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3)); }
        ha-card.glow g.node.on > [id^="c_"] { filter: drop-shadow(0 0 6px var(--gc)); }
        g.node.pulse > [id^="c_"] { animation: vaw-glow 2.6s ease-in-out infinite; }
        @keyframes vaw-glow { 0%, 100% { filter: drop-shadow(0 0 2px var(--gc)); } 50% { filter: drop-shadow(0 0 11px var(--gc)); } }
        text.lim { fill: var(--vaw-lim, #e53935) !important; }
        .wrap { transition: opacity 0.8s; }
        ha-card.calm .wrap { opacity: var(--calm-dim, 0.75); }
        ha-card.calm g.node > [id^="c_"], ha-card.calm g.node.on > [id^="c_"], ha-card.calm g.node.pulse > [id^="c_"] { filter: none; animation: none; }
        g.sw { cursor: pointer; }
        g.sw .swb { fill: var(--card-background-color, #1c1c1c); stroke: var(--secondary-text-color); stroke-width: 2; transition: fill 0.25s, stroke 0.25s; }
        g.sw .swi { fill: none; stroke: var(--secondary-text-color); stroke-width: 2; stroke-linecap: round; transition: stroke 0.25s; }
        g.sw.on .swb { fill: var(--sc); stroke: var(--sc); }
        g.sw.on .swi { stroke: var(--card-background-color, #1c1c1c); }
        g.sw:hover .swb { stroke: var(--sc); }
        g.sw.un { opacity: 0.35; cursor: default; }
        ha-card.tap g.node, ha-card.tap g.kid { cursor: pointer; }
        [id^="cg_"], [id^="kr_"] { transition: stroke-dasharray 0.8s linear, stroke 0.4s; }
        ha-card.nsc g.node .p { transform: scale(var(--ns)); }
        .fsbtn { position: absolute; right: 8px; bottom: 5px; z-index: 3; width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer; background: rgba(127, 127, 127, 0.18); color: var(--secondary-text-color); opacity: 0.7; transition: opacity 0.2s, background 0.2s; -webkit-tap-highlight-color: transparent; }
        .fsbtn:hover { opacity: 1; background: rgba(127, 127, 127, 0.3); }
        .fsbtn ha-icon { position: static; transform: none; --mdc-icon-size: 22px; pointer-events: none; }
        ha-card.fs { position: fixed; inset: 0; z-index: 9999; width: 100vw; height: 100vh; border-radius: 0; padding: 0; display: flex; align-items: center; justify-content: center; overflow: auto; background: var(--card-background-color, #111); }
        ha-card.fs .wrap { width: min(100vw, calc(100vh * var(--ar))); }
        ha-card.fs.haszm { overflow: hidden; }
        ha-card.fs .wrap.zm { overflow: visible; }
        ha-card.fs .hdr, ha-card.fs .info { position: relative; z-index: 2; }
        svg { width: 100%; height: auto; display: block; }
        ha-icon { position: absolute; transform: translate(-50%, -50%); --mdc-icon-size: 20px; pointer-events: none; }
        text { text-anchor: middle; fill: var(--primary-text-color); font-family: var(--paper-font-body1_-_font-family, sans-serif); }
        .p { font-weight: 600; }
        .s { fill: var(--secondary-text-color); }
        .n { font-size: 13px; fill: var(--secondary-text-color); }
        .n, .sec { paint-order: stroke; stroke: var(--card-background-color, #1c1c1c); stroke-width: 4px; stroke-linejoin: round; }
        .sec { font-size: 11px; fill: var(--secondary-text-color); opacity: 0.85; }
        g.node, ha-icon { transition: opacity 0.4s; }
        [id^="hs_"] { transition: stroke-dasharray 0.8s linear, stroke-dashoffset 0.8s linear; }
        [id^="rg_"] { transition: stroke-dasharray 0.8s linear, stroke 0.4s; }
        @keyframes vaw-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        .alert { animation: vaw-pulse 1s ease-in-out infinite; }
        ha-card.bgd { isolation: isolate; }
        .bgl { position: absolute; inset: 0; z-index: -1; border-radius: inherit; overflow: hidden; pointer-events: none; }
        .bgl i, .bgl b { position: absolute; inset: 0; }
        .bgl i { background-size: cover; background-position: center; background-repeat: no-repeat; }
        .bgl.blur i { inset: -30px; }
        .bga { position: absolute; inset: 0; z-index: -1; border-radius: inherit; overflow: hidden; pointer-events: none; }
        .bga.drift { background: radial-gradient(55% 45% at 20% 25%, rgba(110, 130, 255, 0.22), transparent 70%), radial-gradient(50% 55% at 80% 75%, rgba(0, 220, 170, 0.18), transparent 70%), radial-gradient(45% 40% at 70% 20%, rgba(255, 120, 200, 0.14), transparent 70%); background-size: 180% 180%; animation: vaw-drift 32s ease-in-out infinite alternate; }
        @keyframes vaw-drift { 0% { background-position: 0% 0%; } 100% { background-position: 100% 100%; } }
        .bga.stars i { position: absolute; border-radius: 50%; background: #fff; opacity: 0.15; animation: vaw-tw 4s ease-in-out infinite; }
        .bga.stars.dk i { background: #334155; }
        @keyframes vaw-tw { 0%, 100% { opacity: 0.1; transform: scale(0.8); } 50% { opacity: 0.95; transform: scale(1.25); } }
        ha-card.lc-square path[id^="l_"] { stroke-linejoin: miter; stroke-miterlimit: 10; }
        ha-card.ls-dashed path[id^="l_"] { stroke-dasharray: 9 7; }
        ha-card.ls-dotted path[id^="l_"] { stroke-dasharray: 0.1 7; stroke-linecap: round; }
        ha-card.ls-flow path[id^="l_"] { stroke-dasharray: 10 8; }
        ha-card.ls-flow path[id^="l_"].on { animation: vaw-dash 0.9s linear infinite; }
        ha-card.ls-flow path[id^="l_"].on.rev { animation-direction: reverse; }
        @keyframes vaw-dash { to { stroke-dashoffset: -18; } }
        ha-card.ls-neon path[id^="l_"].on { filter: drop-shadow(0 0 3px currentColor) drop-shadow(0 0 7px currentColor); }
        ha-card.calm path[id^="l_"] { animation: none !important; filter: none !important; }
        @media (prefers-reduced-motion: reduce) { ha-card.ls-flow path[id^="l_"].on { animation: none; } }
        ha-card.calm .bga, ha-card.calm .bga i, ha-card.calm .bgw i, ha-card.calm .bgw b { animation-play-state: paused; }
        .bgw { position: absolute; inset: 0; z-index: -1; border-radius: inherit; overflow: hidden; pointer-events: none; }
        .bgw i, .bgw b { position: absolute; display: block; }
        .bgw i.r { top: -12%; width: 1.6px; background: linear-gradient(transparent, rgba(190, 215, 255, 0.95)); animation: vaw-rain 0.9s linear infinite; }
        .bgw.dk i.r { background: linear-gradient(transparent, rgba(60, 100, 170, 0.75)); }
        .bgw.hail i.r { width: 3px; height: 3px !important; border-radius: 50%; background: #fff; }
        @keyframes vaw-rain { to { top: 108%; transform: translateX(-10px); } }
        .bgw i.s { top: -5%; border-radius: 50%; background: #fff; opacity: 0.8; animation: vaw-snow 10s linear infinite; }
        .bgw.dk i.s { background: #8fa3b8; }
        @keyframes vaw-snow { to { top: 105%; transform: translateX(var(--dx, 0px)); } }
        .bgw i.c { top: var(--t); left: -80%; width: var(--w); height: 38%; border-radius: 50%; background: radial-gradient(closest-side, rgba(255, 255, 255, 0.17), transparent); filter: blur(6px); animation: vaw-cloud 90s linear infinite; }
        .bgw.dk i.c { background: radial-gradient(closest-side, rgba(70, 90, 120, 0.2), transparent); }
        @keyframes vaw-cloud { to { left: 105%; } }
        .bgw i.f { left: -20%; width: 140%; height: 45%; background: linear-gradient(90deg, transparent, rgba(200, 210, 225, 0.2), transparent); filter: blur(10px); animation: vaw-fog 28s ease-in-out infinite alternate; }
        .bgw.dk i.f { background: linear-gradient(90deg, transparent, rgba(110, 125, 145, 0.25), transparent); }
        @keyframes vaw-fog { from { transform: translateX(-12%); } to { transform: translateX(12%); } }
        .bgw i.sn { right: -25%; top: -45%; width: 80%; height: 130%; background: radial-gradient(closest-side, rgba(255, 205, 90, 0.32), transparent); animation: vaw-sun 9s ease-in-out infinite alternate; }
        @keyframes vaw-sun { from { opacity: 0.55; transform: scale(0.95); } to { opacity: 1; transform: scale(1.05); } }
        .bgw i.wd { top: var(--t); left: -140px; width: var(--w); height: 2px; background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.8), transparent); animation: vaw-wind var(--d) linear infinite; }
        .bgw.dk i.wd { background: linear-gradient(90deg, transparent, rgba(60, 80, 110, 0.5), transparent); }
        @keyframes vaw-wind { to { left: 110%; } }
        .bgw i.sr { right: -45%; top: -95%; width: 130%; aspect-ratio: 1 / 1; background: repeating-conic-gradient(rgba(255, 215, 110, 0.16) 0deg 5deg, transparent 5deg 16deg); -webkit-mask-image: radial-gradient(closest-side, #000 15%, transparent 90%); mask-image: radial-gradient(closest-side, #000 15%, transparent 90%); animation: vaw-rays 120s linear infinite; }
        @keyframes vaw-rays { to { transform: rotate(360deg); } }
        .bgw i.rb { left: 50%; top: 14%; width: 92%; aspect-ratio: 2 / 1; transform: translateX(-50%); border-radius: 100% 100% 0 0; background: radial-gradient(circle at 50% 100%, transparent 56%, rgba(255, 60, 60, 0.26) 58%, rgba(255, 160, 0, 0.26) 61%, rgba(255, 235, 0, 0.24) 64%, rgba(60, 200, 60, 0.24) 67%, rgba(40, 130, 255, 0.26) 70%, rgba(140, 60, 220, 0.26) 73%, transparent 75%); animation: vaw-rb 5s ease both; }
        @keyframes vaw-rb { from { opacity: 0; } to { opacity: 1; } }
        .bgw b.bolt { top: 4%; left: var(--l); width: 56px; height: 60%; background: #fff; clip-path: polygon(58% 0, 18% 50%, 46% 50%, 28% 100%, 84% 38%, 54% 38%, 74% 0); opacity: 0; filter: drop-shadow(0 0 10px #cfe3ff); animation: vaw-bolt 8s infinite; }
        @keyframes vaw-bolt { 0%, 91.5%, 100% { opacity: 0; } 92% { opacity: 0.95; } 93.2% { opacity: 0; } 94% { opacity: 0.75; } 96% { opacity: 0; } }
        .bgw b.fl { inset: 0; background: #fff; opacity: 0; animation: vaw-fl 8s infinite; }
        @keyframes vaw-fl { 0%, 91%, 100% { opacity: 0; } 92% { opacity: 0.5; } 93% { opacity: 0.05; } 94% { opacity: 0.38; } 97% { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .bgw i, .bgw b { animation: none; } }
        @media (prefers-reduced-motion: reduce) { .bga, .bga i { animation: none; } }
        ha-card.cs-flat g.node > [id^="c_"], ha-card.cs-flat.glow g.node.on > [id^="c_"] { filter: none; }
        ha-card.cs-flat g.node.pulse > [id^="c_"] { animation: none; }
        ha-card.cs-flat svg [fill^="url"] { display: none; }
        ha-card.cs-glass svg > [fill^="var("]:not([id]) { fill: color-mix(in srgb, var(--card-background-color, #1c1c1c) 38%, transparent); }
        ha-card.cs-glass g.node > [id^="c_"], ha-card.cs-glass [id^="kc_"] { fill: color-mix(in srgb, var(--card-background-color, #1c1c1c) 38%, transparent); stroke-width: 2.5; }
        ha-card.cs-glass g.node > [id^="c_"] { filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.28)); }
        ha-card.cs-neon g.node > [id^="c_"] { stroke-width: 2.5; filter: none; }
        ha-card.cs-neon g.node.on > [id^="c_"] { filter: drop-shadow(0 0 4px var(--gc)) drop-shadow(0 0 11px var(--gc)); }
        ha-card.cs-neon svg [fill^="url"] { display: none; }
        .tabs { display: flex; gap: 6px; padding: 2px 4px 8px; overflow-x: auto; scrollbar-width: none; position: relative; z-index: 2; }
        .tabs::-webkit-scrollbar { display: none; }
        .tab { display: inline-flex; align-items: center; gap: 5px; border: 0; border-radius: 16px; padding: 5px 13px; font: inherit; font-size: 13px; color: var(--primary-text-color); background: rgba(127, 127, 127, 0.18); cursor: pointer; white-space: nowrap; --mdc-icon-size: 16px; }
        .tab.on { background: var(--primary-color, #03a9f4); color: #fff; }
        .tab ha-icon { --mdc-icon-size: 16px; }
        ha-card.hastt { padding-bottom: 42px; }
        ha-card.hastt.fs { padding-bottom: 0; }
        ha-card.tton { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: -2px; }
        ha-card.hasla .ttbtn { right: 44px; }
        ha-card.hasla .hdr, ha-card.hastb .hdr { padding-right: 44px; }
        ha-card.hasla.hastb .hdr { padding-right: 80px; }
        .ttbtn { position: absolute; right: 8px; top: 8px; z-index: 6; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: rgba(127, 127, 127, 0.22); color: var(--primary-text-color); cursor: pointer; --mdc-icon-size: 18px; }
        .ttbar { position: absolute; left: 8px; right: 92px; bottom: 6px; z-index: 6; display: flex; align-items: center; gap: 8px; padding: 4px 8px; border-radius: 16px; background: var(--card-background-color, #1c1c1c); border: 1px solid rgba(127, 127, 127, 0.45); font-size: 12px; color: var(--primary-text-color); }
        .ttbar .tts { flex: 1; min-width: 60px; accent-color: var(--primary-color, #03a9f4); }
        .ttbar .ttl { white-space: nowrap; opacity: 0.85; flex: none; width: 160px; text-align: right; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
        ha-card.compact .ttbar .ttl { width: 104px; font-size: 11px; }
        .ttbar button { border: 0; border-radius: 12px; padding: 4px 10px; background: var(--primary-color, #03a9f4); color: #fff; cursor: pointer; font: inherit; }
        .ttx { cursor: pointer; display: flex; --mdc-icon-size: 18px; }
        .tab ha-icon, .labtn ha-icon, .ttbtn ha-icon, .ttx ha-icon { position: static; transform: none; pointer-events: none; }
        .zf { transition: opacity 0.3s; }
        .ll { font-size: 10px; font-weight: 600; fill: var(--primary-text-color); paint-order: stroke; stroke: var(--card-background-color, #1c1c1c); stroke-width: 3.5px; stroke-linejoin: round; pointer-events: none; }
        .ci { position: absolute; transform: translate(-50%, -50%); width: var(--mdc-icon-size, 20px); height: var(--mdc-icon-size, 20px); object-fit: contain; pointer-events: none; display: block; transition: opacity 0.4s; }
        .ci.inl { position: static; transform: none; display: inline-block; flex: none; width: 18px; height: 18px; }
        .ci.tint { background: currentColor; -webkit-mask-size: contain; mask-size: contain; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; -webkit-mask-position: center; mask-position: center; }
        .labtn { position: absolute; top: 8px; right: 8px; z-index: 6; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: rgba(127, 127, 127, 0.22); color: var(--primary-text-color); cursor: pointer; --mdc-icon-size: 18px; }
        .labtn.on { background: var(--primary-color, #03a9f4); color: #fff; }
        .labar { position: relative; z-index: 6; margin-top: 8px; box-sizing: border-box; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; padding: 8px 10px; border-radius: 12px; background: var(--card-background-color, #1c1c1c); border: 1px solid rgba(127, 127, 127, 0.45); font-size: 13px; color: var(--primary-text-color); }
        .labar span { flex: 1; opacity: 0.8; }
        .labar .lawarn { color: var(--warning-color, #fb8c00); font-weight: 600; }
        ha-card.fs.la { flex-direction: column; }
        ha-card.fs.la .labar, ha-card.fs.la .lat { align-self: stretch; margin: 8px; width: auto; }
        .labar button { border: 0; border-radius: 14px; padding: 6px 12px; background: var(--primary-color, #03a9f4); color: #fff; cursor: pointer; font: inherit; }
        .labar button[disabled] { opacity: 0.35; cursor: default; }
        .lat { position: relative; display: block; width: 100%; box-sizing: border-box; margin-top: 8px; z-index: 6; height: 96px; font: 12px monospace; padding: 6px; border-radius: 8px; border: 1px solid rgba(127, 127, 127, 0.5); background: var(--card-background-color, #1c1c1c); color: var(--primary-text-color); resize: none; }
        ha-card.la g.node, ha-card.la g.stc, ha-card.la g.kid, ha-card.la rect.zf { cursor: move; }
        ha-card.la rect.zf { stroke-opacity: 0.8; }
        circle.lnh { fill: var(--primary-color, #03a9f4); fill-opacity: 0.9; stroke: var(--card-background-color, #1c1c1c); stroke-width: 1.5; cursor: move; }
        circle.lnh:hover { fill-opacity: 1; r: 9; }
        rect.zfh { cursor: nwse-resize; }
        rect.zfh[data-h="ne"], rect.zfh[data-h="sw"] { cursor: nesw-resize; }
        ha-card.la g.sw { pointer-events: none; }
        ha-card.la .wrap { touch-action: none; }
        ha-card.la g.node > [id^="c_"] { stroke-dasharray: 7 5; }
        ha-card.la .bga, ha-card.la .bga i, ha-card.la .bgw i, ha-card.la .bgw b { animation: none !important; }
        ha-card.compact { padding: 4px; }
        ha-card.compact.hasfs, ha-card.compact.haszm { padding-bottom: 38px; }
        ha-card.compact .hdr { padding: 0 4px 4px; }
        ha-card.compact .hdr .t { font-size: 15px; }
        ha-card.compact .hdr .dt, ha-card.compact .sec, ha-card.compact .zbtns { display: none; }
        ha-card.compact .n { font-size: 15px; }
        ha-card.compact g.node .p, ha-card.compact g.kid .p { transform: scale(calc(var(--ns, 1) * 1.12)); }
        ha-card.compact .info { padding: 4px 40px 0 4px; gap: 4px; }
        ha-card.compact .chip { font-size: 11.5px; padding: 2px 8px; }
        ha-card.compact .sp { font-size: 12px; padding: 3px 9px 3px 6px; }
        ha-card.eng { --vaw-mono: ui-monospace, 'SF Mono', 'JetBrains Mono', 'Roboto Mono', 'DejaVu Sans Mono', Menlo, Consolas, monospace; }
        ha-card.eng svg text { font-family: var(--vaw-mono); }
        ha-card.eng .en { font-size: 8.6px; letter-spacing: 1.3px; fill: var(--secondary-text-color, #aab6ca); }
        ha-card.eng .ev { font-size: 11.5px; font-weight: 700; fill: var(--primary-text-color, #eef3fb); }
        ha-card.eng .es { font-size: 8.2px; fill: var(--secondary-text-color, #8d9ab0); }
        ha-card.eng .ea { font-size: 7.6px; fill: var(--secondary-text-color, #8d9ab0); }
        ha-card.eng g.kid .en { font-size: 7.6px; letter-spacing: 1px; }
        ha-card.eng g.kid .ev { font-size: 10px; }
        ha-card.eng g.kid .es { font-size: 7.4px; }
        ha-card.eng .sym { transition: color 0.4s; }
        ha-card.eng .sym.alert { animation: vaw-pulse 1s ease-in-out infinite; }
        ha-card.eng .lv { transition: opacity 0.6s; }
        ha-card.eng .lv.chg { animation: vaw-pulse 1.6s ease-in-out infinite; }
        ha-card.eng.calm .lv.chg { animation: none; }
        ha-card.eng [id^="mt_"] { font-size: 8px; fill: var(--secondary-text-color, #8d9ab0); stroke: none; }
        ha-card.eng path.ew { transition: stroke 0.4s, opacity 0.4s; }
        ha-card.eng path.ew.on { stroke-dasharray: 5 3; animation: vaw-edash 0.9s linear infinite; }
        ha-card.eng path.ew.on.rev { animation-direction: reverse; }
        @keyframes vaw-edash { to { stroke-dashoffset: -16; } }
        ha-card.eng.calm path.ew.on { animation: none; }
        @media (prefers-reduced-motion: reduce) { ha-card.eng path.ew.on { animation: none; } }
        ha-card.eng circle.ej { transition: fill 0.4s; }
        ha-card.eng.la g.node .hit, ha-card.eng.la g.kid .hit { stroke: var(--primary-color, #03a9f4); stroke-dasharray: 4 3; stroke-opacity: 0.7; }
        ha-card.hse { --h-wall: #4b5360; --h-roof: #2b313b; --h-car: #8d97a5; --h-dev: #c9ced6; --h-glass: #1b212b; --h-wire: #7f8a99; --h-gnd: #39404b; --h-shade: rgba(0, 0, 0, 0.26); --h-k: 32%; }
        ha-card.hse.hlt { --h-wall: #eceff3; --h-roof: #6d7786; --h-car: #aab3bf; --h-dev: #ffffff; --h-glass: #5d6b7d; --h-wire: #8a95a3; --h-gnd: #ccd3dc; --h-shade: rgba(30, 41, 59, 0.14); --h-k: 13%; }
        ha-card.hse .hsc polygon { stroke-linejoin: round; }
        ha-card.hse .hwl { fill: var(--h-wall); }
        ha-card.hse .hwr { fill: color-mix(in srgb, var(--h-wall), #000 var(--h-k)); }
        ha-card.hse .hsk { fill: #000; fill-opacity: 0.16; }
        ha-card.hse .hfr { fill: color-mix(in srgb, var(--h-wall), #fff 34%); }
        ha-card.hse .hbr { stroke: color-mix(in srgb, var(--h-wall), #fff 34%); stroke-width: 1.8; }
        ha-card.hse .hwo { fill: var(--h-glass); }
        ha-card.hse .hwi { fill: #ffd27a; opacity: 0; transition: opacity 0.8s; }
        ha-card.hse .hdo { fill: color-mix(in srgb, var(--h-roof), #7a5230 45%); }
        ha-card.hse .hrr { fill: var(--h-roof); }
        ha-card.hse .hrl { fill: color-mix(in srgb, var(--h-roof), #fff 16%); }
        ha-card.hse .hre { fill: color-mix(in srgb, var(--h-roof), #fff 26%); }
        ha-card.hse .hrg { fill: color-mix(in srgb, var(--h-roof), #fff 42%); }
        ha-card.hse .hkl { fill: color-mix(in srgb, var(--h-wall), #a5583c 38%); }
        ha-card.hse .hkr { fill: color-mix(in srgb, color-mix(in srgb, var(--h-wall), #a5583c 38%), #000 24%); }
        ha-card.hse .hkt { fill: color-mix(in srgb, color-mix(in srgb, var(--h-wall), #a5583c 38%), #fff 22%); }
        ha-card.hse .hpv { fill: #16233d; stroke: #5c6f92; stroke-width: 0.9; }
        ha-card.hse .hpl { stroke: #5c6f92; stroke-width: 0.45; opacity: 0.7; }
        ha-card.hse .hpg { fill: color-mix(in srgb, var(--c, #ff9800), #ffe6a3 38%); transition: opacity 0.8s; pointer-events: none; }
        ha-card.hse .hyt { fill: color-mix(in srgb, var(--h-dev), #fff 40%); }
        ha-card.hse .hyl { fill: color-mix(in srgb, var(--h-dev), #000 9%); }
        ha-card.hse .hyr { fill: color-mix(in srgb, var(--h-dev), #000 20%); }
        ha-card.hse .hbs { fill: #1b212b; }
        ha-card.hse .hbf { transition: fill 0.6s; }
        ha-card.hse .hbf.chg { animation: vaw-pulse 1.8s ease-in-out infinite; }
        ha-card.hse .hib { fill: #333c49; }
        ha-card.hse .hwb { fill: #7d8796; transition: fill 0.4s; }
        ha-card.hse .hma { fill: none; stroke: var(--h-wire); stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; }
        ha-card.hse .hmo { opacity: 0; transition: opacity 0.5s; pointer-events: none; }
        ha-card.hse .hmo .hmb { fill: none; stroke: var(--h-wire); stroke-opacity: 0.35; stroke-width: 2.6; }
        ha-card.hse .hmo .hmp { fill: none; stroke: currentColor; stroke-linecap: round; stroke-width: 2.6; transition: stroke-dasharray 0.8s; }
        ha-card.hse .hmo .hmg { fill: currentColor; opacity: 0.24; }
        ha-card.hse .hmo .hmk { fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
        ha-card.hse .hmo .hml { fill: #66e06d; fill: color-mix(in srgb, currentColor 62%, #b9ffbd); }
        ha-card.hse .hmw { opacity: 0; transition: opacity 0.5s, fill 0.5s; pointer-events: none; }
        ha-card.hse .hmw rect, ha-card.hse .hmw circle { fill: #1b212b; }
        ha-card.hse .hmw.chg { animation: vaw-pulse 1.4s ease-in-out infinite; }
        ha-card.hse.calm .hmw.chg { animation: none; }
        @media (prefers-reduced-motion: reduce) { ha-card.hse .hmw.chg { animation: none; } }
        ha-card.hse .hmi { fill: var(--h-wire); }
        ha-card.hse .hsh { fill: var(--h-shade); }
        ha-card.hse .hdw { fill: var(--h-gnd); fill-opacity: 0.85; }
        ha-card.hse .htd { fill: #3d6b4c; }
        ha-card.hse .htl { fill: #4f8560; }
        ha-card.hse .htk { fill: #6a5140; }
        ha-card.hse .hcl { fill: var(--h-car); stroke: var(--h-car); stroke-width: 1; }
        ha-card.hse .hcr { fill: color-mix(in srgb, var(--h-car), #000 22%); stroke: color-mix(in srgb, var(--h-car), #000 22%); stroke-width: 1; }
        ha-card.hse .hct { fill: color-mix(in srgb, var(--h-car), #fff 32%); stroke: color-mix(in srgb, var(--h-car), #fff 32%); stroke-width: 1; }
        ha-card.hse .hcg { fill: #1f2733; }
        ha-card.hse .hcf { stroke: #000; stroke-opacity: 0.28; stroke-width: 0.8; }
        ha-card.hse .hcx { fill: #0f141b; }
        ha-card.hse .hcw { fill: #20262f; }
        ha-card.hse .hci { fill: #b9c1cc; }
        ha-card.hse .hcb { fill: #fff3cf; }
        ha-card.hse { --h-gh: #7cc6f2; --h-gh1: #1b3a52; --h-gh2: #23506e; --h-gh3: #12283a; --h-pin: #0f1c2b; --h-pin2: #eaf1f7; }
        ha-card.hse.hlt { --h-gh: #2b7fb3; --h-gh1: #c9e1f0; --h-gh2: #a9cfe6; --h-gh3: #8fbdd8; --h-pin: #ffffff; --h-pin2: #22303f; }
        ha-card.hse #hcar.hgho .hcl, ha-card.hse #hcar.hgho .hcr, ha-card.hse #hcar.hgho .hct { fill: var(--h-gh1); stroke: var(--h-gh); stroke-width: 1.1; }
        ha-card.hse #hcar.hgho .hcr, ha-card.hse #hcar.hgho .hct { stroke-width: 0.5; }
        ha-card.hse #hcar.hgho .hcg { fill: var(--h-gh2); stroke: var(--h-gh); stroke-width: 1.1; }
        ha-card.hse #hcar.hgho .hcx, ha-card.hse #hcar.hgho .hcw { fill: var(--h-gh3); stroke: var(--h-gh); stroke-width: 1.1; }
        ha-card.hse #hcar.hgho .hci { fill: var(--h-gh1); stroke: var(--h-gh); stroke-width: 1.1; }
        ha-card.hse #hcar.hgho .hcb { fill: var(--h-gh); }
        ha-card.hse #hcar.hgho .hcf { stroke: var(--h-gh); stroke-opacity: 0.6; }
        ha-card.hse #hcar.hgho .hsh { fill: none; }
        ha-card.hse .hrd, ha-card.hse .hps { opacity: 0; transition: opacity 0.8s; pointer-events: none; }
        ha-card.hse .hrd.on { opacity: 1; pointer-events: auto; cursor: pointer; }
        ha-card.hse .hps.on { opacity: 1; }
        ha-card.hse .hpq { fill: none; stroke: #dfe6ee; stroke-opacity: 0.6; stroke-width: 1.6; stroke-dasharray: 7 4; }
        ha-card.hse .hrd text { text-anchor: start; }
        ha-card.hse .hr1 { fill: var(--h-earth); }
        ha-card.hse .hr2 { fill: var(--h-earth2); }
        ha-card.hse .hr3 { fill: #3b414c; }
        ha-card.hse.hlt .hr3 { fill: #6f7783; }
        ha-card.hse .hr4 { stroke: #cfd6de; stroke-opacity: 0.75; stroke-width: 1.4; }
        ha-card.hse .hr5 { stroke: #cfd6de; stroke-opacity: 0.85; stroke-width: 2.4; }
        ha-card.hse .hr6 { stroke: var(--secondary-text-color); stroke-opacity: 0.6; stroke-width: 1.8; stroke-linecap: round; }
        ha-card.hse .hcp { opacity: 0; transition: opacity 0.8s; pointer-events: none; cursor: pointer; }
        ha-card.hse .hcp.on { opacity: 1; pointer-events: auto; }
        ha-card.hse .hcp .hp0 { fill: var(--h-pin); }
        ha-card.hse.hlt .hcp .hp0 { stroke: #22303f; stroke-opacity: 0.3; stroke-width: 1; }
        ha-card.hse .hcp .hp1 { fill: none; stroke: var(--h-pin2); stroke-opacity: 0.18; stroke-width: 3.4; }
        ha-card.hse .hcp .hp2 { fill: none; stroke-width: 3.4; stroke-linecap: round; }
        ha-card.hse .hcp .hp3 { fill: var(--h-pin2); }
        @keyframes vaw-hover { from { transform: translateY(0); } to { transform: translateY(calc(-5 * var(--u))); } }
        ha-card.hse .hov svg:has(> .hcp.on) { animation: vaw-hover 1.8s ease-in-out infinite alternate; }
        ha-card.hse.calm .hov svg:has(> .hcp.on) { animation: none; }
        @media (prefers-reduced-motion: reduce) { ha-card.hse .hov svg:has(> .hcp.on) { animation: none; } }
        ha-card.hse #hcar { transition: opacity 0.8s; }
        ha-card.hse g.node text { text-anchor: start; }
        ha-card.hse .hv { font-weight: 700; font-variant-numeric: tabular-nums; }
        ha-card.hse .hu { font-weight: 600; }
        ha-card.hse .hn { fill: var(--secondary-text-color); font-weight: 500; }
        ha-card.hse .hsl { fill: var(--secondary-text-color); }
        ha-card.hse .hll { fill: none; stroke: var(--secondary-text-color); stroke-width: 1.2; stroke-opacity: 0.7; }
        ha-card.hse .hla { stroke: var(--card-background-color, #1c1c1c); stroke-width: 1.4; transition: fill 0.4s; }
        ha-card.hse path[id^="l_h_"] { stroke-width: 2.8; stroke-linecap: round; }
        ha-card.hse path[id^="lb_"] { stroke: #000; stroke-width: 5.6; stroke-linecap: round; opacity: 0.22; }
        ha-card.hse.la g.node .hit { stroke: var(--primary-color, #03a9f4); stroke-dasharray: 4 3; stroke-opacity: 0.7; }
        ha-card.hse.tap [data-hk] { cursor: pointer; }
        ha-card.hse.calm .hbf.chg { animation: none; }
        @media (prefers-reduced-motion: reduce) { ha-card.hse .hbf.chg { animation: none; } }
        ha-card.hse { --h-slab: color-mix(in srgb, var(--h-wall), #fff 12%); --h-slabt: #ffffff; }
        ha-card.hse.hlt { --h-slab: #c3cbd5; --h-slabt: #1f2933; }
        ha-card.hse .hsb { fill: var(--h-slab); }
        ha-card.hse .hsc text.hsv { fill: var(--h-slabt); font-size: 11.8px; font-weight: 700; text-anchor: middle; font-variant-numeric: tabular-nums; }
        ha-card.hse .hsc text.hsv.off { opacity: 0.55; font-weight: 500; }
        ha-card.hse .hdl { opacity: 0; transition: opacity 0.6s; }
        ha-card.hse .hrk { fill: #080c12; opacity: 0; transition: opacity 0.8s; pointer-events: none; }
        ha-card.hse .hrk1 { fill-opacity: 0.5; }
        ha-card.hse .hrk2 { fill-opacity: 0.42; }
        ha-card.hse .hli { transition: transform 0.6s ease, opacity 0.4s; }
        ha-card.hse ha-icon.hdi { transition: top 0.6s ease, opacity 0.4s; }
        ha-card.hse svg text.hln { font-size: 14px; text-anchor: start; }
        ha-card.hse svg text.hlv { font-size: 14px; font-weight: 700; text-anchor: end; font-variant-numeric: tabular-nums; }
        ha-card.hse .hlt { fill: var(--primary-text-color); fill-opacity: 0.12; }
        ha-card.hse .hbu { fill: none; stroke: var(--h-wire); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; stroke-opacity: 0.75; }
        ha-card.hse .htr { fill: var(--primary-text-color); fill-opacity: 0.06; stroke: var(--primary-text-color); stroke-opacity: 0.14; stroke-width: 1.3; transition: stroke 0.4s, stroke-opacity 0.4s; }
        ha-card.hse .htg.on .htr { stroke: var(--c); stroke-opacity: 0.8; }
        ha-card.hse .htc { fill: var(--c); fill-opacity: 0.09; }
        ha-card.hse .htg.on .htc { fill-opacity: 0.22; }
        ha-card.hse svg text.htn { font-size: 13px; text-anchor: start; fill: var(--secondary-text-color); }
        ha-card.hse svg text.htv { font-size: 18px; font-weight: 700; text-anchor: start; font-variant-numeric: tabular-nums; }
        ha-card.hse .htg:not(.on) text.htv { fill: var(--secondary-text-color); font-weight: 500; }
        ha-card.hse svg text.htw { font-size: 13px; font-weight: 600; text-anchor: middle; font-variant-numeric: tabular-nums; }
        ha-card.hse.tap [data-hd] { cursor: pointer; }
        .hpk { position: absolute; top: 4px; right: 8px; z-index: 5; }
        .hpk ha-icon { position: static; transform: none; pointer-events: none; --mdc-icon-size: 18px; }
        .hpb { width: 32px; height: 32px; border-radius: 50%; border: 0; padding: 0; display: flex; align-items: center; justify-content: center; background: rgba(127, 127, 127, 0.22); color: var(--primary-text-color); cursor: pointer; }
        .hpm { display: none; position: absolute; top: 38px; right: 0; min-width: 208px; padding: 6px; border-radius: 14px; background: var(--card-background-color, #1c1c1c); box-shadow: 0 6px 24px rgba(0, 0, 0, 0.45); }
        .hpk.open .hpm { display: block; }
        .hpk.open .hpb, .hpm button.on { background: var(--primary-color, #03a9f4); color: #fff; }
        .hpm button { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 42px; padding: 0 12px; border: 0; border-radius: 10px; background: none; color: var(--primary-text-color); font: inherit; font-size: 14px; text-align: left; cursor: pointer; }
        ha-card.hse { --h-earth: #5a4636; --h-earth2: #3d2f24; --h-grass: #26382d; }
        ha-card.hse.hlt { --h-earth: #a98d73; --h-earth2: #8b725b; --h-grass: #a9cbb0; }
        ha-card.hse .hgg { fill: var(--h-grass); }
        ha-card.hse .hgs { fill: color-mix(in srgb, var(--h-gnd), #fff 6%); }
        ha-card.hse .hgm { fill: color-mix(in srgb, var(--h-wall), #fff 10%); }
        ha-card.hse.hlt .hgm { fill: color-mix(in srgb, var(--h-wall), #000 10%); }
        ha-card.hse .hgr { fill: #2b313a; }
        ha-card.hse.hlt .hgr { fill: #8b95a2; }
        ha-card.hse .hgl { stroke: #59626f; stroke-width: 1; opacity: 0.7; }
        ha-card.hse.hlt .hgl { stroke: #c3cad3; }
        ha-card.hse .hqf { fill: #262c35; }
        ha-card.hse .hqb { fill: color-mix(in srgb, #4b5360, #000 16%); }
        ha-card.hse .hqw { fill: color-mix(in srgb, #4b5360, #000 34%); }
        ha-card.hse .hgb { fill: #c3c9d2; }
        ha-card.hse .hnf { fill: #6b6250; }
        ha-card.hse .hnb { fill: color-mix(in srgb, #4b5360, #ffcf7a 42%); }
        ha-card.hse .hnw { fill: color-mix(in srgb, #4b5360, #ffb84d 26%); }
        ha-card.hse .hgi { opacity: 0; transition: opacity 0.8s; pointer-events: none; }
        ha-card.hse #hgar.on .hgi { opacity: 1; }
        ha-card.hse .hgx { fill: #ffcf7a; }
        ha-card.hse #hgar.on .hgx { opacity: 0.16; }
        ha-card.hse .hgc { fill: color-mix(in srgb, var(--h-wall), #fff 26%); }
        ha-card.hse.hlt .hgc { fill: color-mix(in srgb, var(--h-wall), #000 22%); }
        ha-card.hse .hgk { fill: var(--h-sod); }
        ha-card.hse .hgf { fill: color-mix(in srgb, var(--h-wall), #000 30%); }
        ha-card.hse.hlt .hgf { fill: color-mix(in srgb, var(--h-wall), #000 18%); }
        ha-card.hse .hgz { fill: none; stroke: color-mix(in srgb, var(--h-wall), #fff 34%); stroke-width: 1.6; }
        ha-card.hse .hgp { fill: #b3bbc7; }
        ha-card.hse .hgq { fill: #6d7785; }
        ha-card.hse .hgw { fill: #2a323d; transition: fill 0.8s; }
        ha-card.hse #hgar.on #hgd .hgw { fill: #ffd98f; }
        ha-card.hse .hgh { fill: transparent; }
        ha-card.hse [data-hg] { cursor: pointer; }
        ha-card.hse .hga { transition: fill 0.4s; }
        ha-card.hse .hga.off .hgy { opacity: 0; }
        ha-card.hse .hga.chg .hgy { animation: vaw-pulse 1s ease-in-out infinite; }
        ha-card.hse.calm .hga.chg .hgy { animation: none; }
        ha-card.hse .hgu { stroke: #fff; stroke-opacity: 0.35; stroke-width: 0.8; }
        ha-card.hse .hgn { stroke: #59626f; stroke-width: 2.8; stroke-linecap: round; }
        ha-card.hse .hgj { stroke: #fff3cf; }
        @media (prefers-reduced-motion: reduce) { ha-card.hse .hga.chg .hgy { animation: none; } }
        ha-card.hse { --h-sod: #4f8560; --h-s1: #e4ecf6; --h-s2: #c3d1e2; --h-s3: #a5b7cc; }
        ha-card.hse.hlt { --h-s1: #fbfdff; --h-s2: #e3ebf4; --h-s3: #c6d3e1; }
        ha-card.hse .sesp { --h-grass: #4f7f47; --h-sod: #7cb35f; }
        ha-card.hse .sesu { --h-grass: #3c7040; --h-sod: #5da35f; }
        ha-card.hse .seau { --h-grass: #55573a; --h-sod: #8a8648; }
        ha-card.hse .sewi { --h-grass: #353f34; --h-sod: #6d7a55; }
        ha-card.hse.hlt .sesp { --h-grass: #a8d59b; }
        ha-card.hse.hlt .sesu { --h-grass: #93c796; }
        ha-card.hse.hlt .seau { --h-grass: #c9c08d; }
        ha-card.hse.hlt .sewi { --h-grass: #b9c3ab; }
        ha-card.hse .sesn { --h-grass: #b4c4d7; --h-sod: #e4ecf6; --h-gnd: #6f849f; --h-shade: rgba(24, 38, 62, 0.34); }
        ha-card.hse.hlt .sesn { --h-grass: #eef3f9; --h-sod: #ffffff; --h-gnd: #d3dee9; --h-shade: rgba(60, 84, 120, 0.2); }
        ha-card.hse .hs1 { fill: var(--h-s1); }
        ha-card.hse .hs2 { fill: var(--h-s2); }
        ha-card.hse .hs3 { fill: var(--h-s3); }
        ha-card.hse .hs4 { stroke: var(--h-s1); }
        ha-card.hse .hs5 { fill: #dbe9f7; opacity: 0.9; }
        ha-card.hse.hlt .hs5 { fill: #b9d3ec; }
        ha-card.hse .hs6 { stroke: var(--h-s2); }
        ha-card.hse .hs7 { fill: #5f6b7b; }
        ha-card.hse.hlt .hs7 { fill: #b4bec9; }
        ha-card.hse .hs8 { fill: #dfe6ee; }
        ha-card.hse.hlt .hs8 { fill: #8f9bab; }
        ha-card.hse .hxb .hxg { opacity: 0; transition: opacity 0.8s; }
        ha-card.hse .hxb .hxc { opacity: 0.55; transition: opacity 0.8s; }
        ha-card.hse .hsc.xon .hxb .hxg { opacity: 0.28; }
        ha-card.hse .hsc.xon .hxb .hxc { opacity: 1; }
        ha-card.hse .hsk2 circle { animation: vaw-smoke 7s ease-in-out infinite alternate; }
        ha-card.hse .hsk2 circle:nth-child(2) { animation-delay: -2s; }
        ha-card.hse .hsk2 circle:nth-child(3) { animation-delay: -4s; }
        ha-card.hse.calm .hsk2 circle { animation: none; }
        .hov { position: absolute; inset: 0; pointer-events: none; }
        .hov > svg { position: absolute; display: block; overflow: visible; transform: translateZ(0); }
        .zi.lift > svg { transform: translateZ(0); }
        .hdo { position: absolute; left: calc(var(--r) * -1 * var(--u)); top: calc(var(--r) * -1 * var(--u)); width: calc(var(--r) * 2 * var(--u)); height: calc(var(--r) * 2 * var(--u)); transform: translate(-200px, 0); }
        .hdo svg { display: block; width: 100%; height: 100%; overflow: visible; }
        .hov g.node, .hov g.stc, .hov g.stb, .hov g.sw, .hov [data-hg], .hov [data-hv] { pointer-events: auto; }
        .hsm { position: absolute; aspect-ratio: 1 / 1; border-radius: 50%; background: #dfe6ee; animation: vaw-puff 7s ease-in-out infinite alternate; }
        ha-card.hse.hlt .hsm { background: #8f9bab; }
        ha-card.hse.calm .hsm { animation: none; }
        @keyframes vaw-puff { from { transform: translate(calc(-2 * var(--u)), calc(1 * var(--u))); } to { transform: translate(calc(3 * var(--u)), calc(-4 * var(--u))); } }
        @media (prefers-reduced-motion: reduce) { .hsm { animation: none; } }
        ha-card.hse .hov .hbf.chg, ha-card.hse .hov .hmw.chg { animation: none; }
        ha-card.hse .hov svg:has(> .hbf.chg) { animation: vaw-pulse 1.8s ease-in-out infinite; }
        ha-card.hse .hov svg:has(> .hmw.chg) { animation: vaw-pulse 1.4s ease-in-out infinite; }
        ha-card.hse.calm .hov svg:has(> .chg) { animation: none; }
        @media (prefers-reduced-motion: reduce) { ha-card.hse .hov svg:has(> .chg) { animation: none; } }
        ha-card.hse .hdm { opacity: 0; transition: opacity 0.6s; pointer-events: none; }
        ha-card.hse .hdm.run { opacity: 1; }
        ha-card.hse .hstm { fill: #ffffff; opacity: 0; }
        ha-card.hse .hglo { opacity: 0.25; }
        ha-card.hse .hbl { opacity: 0.2; }
        ha-card.hse .htv2 { opacity: 0; }
        ha-card.hse .hdrp { opacity: 0.8; }
        ha-card.hse .hdm.run .hspin { animation: vaw-spin 2.6s linear infinite; }
        ha-card.hse .hdm.run .htum { animation: vaw-tumble 9s ease-in-out infinite; }
        ha-card.hse .hdm.run .hbob { animation: vaw-bob 1.6s ease-in-out infinite alternate; }
        ha-card.hse .hdm.run .hswp { animation: vaw-sweep 2.4s ease-in-out infinite alternate; }
        ha-card.hse .hdm.run .hstm { animation: vaw-steam 3.3s ease-out infinite; }
        ha-card.hse .hdm.run .hglo { animation: vaw-glo 2.2s ease-in-out infinite alternate; }
        ha-card.hse .hdm.run .hdrp { animation: vaw-drip 1.1s ease-in infinite; }
        ha-card.hse .hdm.run .htv2 { animation: vaw-tv 14s ease-in-out infinite; }
        ha-card.hse .hdm.run .hbl { animation: vaw-blink 1.9s steps(1) infinite; }
        ha-card.hse .hdm.run .hty { animation: vaw-type 3.6s steps(9) infinite; }
        ha-card.hse .hdm.run .hair { animation: vaw-air 1.5s ease-out infinite; }
        ha-card.hse .hdm.run .hflk { animation: vaw-flame 0.9s ease-in-out infinite alternate; }
        ha-card.hse .hdm.run .hprt { animation: vaw-print 1.7s ease-in-out infinite alternate; }
        ha-card.hse [data-hv] { cursor: pointer; }
        ha-card.hse .hvc.go { animation: vaw-robot 30s ease-in-out infinite; }
        ha-card.hse .hvc.halt { animation-play-state: paused; }
        ha-card.hse.calm .hdm *, ha-card.hse.calm .hvc { animation: none !important; }
        @keyframes vaw-spin { to { transform: rotate(360deg); } }
        @keyframes vaw-tumble { 0% { transform: rotate(0); } 42% { transform: rotate(900deg); } 50% { transform: rotate(900deg); } 92% { transform: rotate(0); } 100% { transform: rotate(0); } }
        @keyframes vaw-bob { from { transform: translateY(-0.7px); } to { transform: translateY(0.7px); } }
        @keyframes vaw-sweep { from { transform: translateX(0); } to { transform: translateX(17px); } }
        @keyframes vaw-steam { 0% { opacity: 0; transform: translateY(0) scale(0.6); } 25% { opacity: 0.5; } 100% { opacity: 0; transform: translateY(-17px) scale(1.7); } }
        @keyframes vaw-glo { from { opacity: 0.1; } to { opacity: 0.45; } }
        @keyframes vaw-drip { from { transform: translateY(0); } to { transform: translateY(5px); opacity: 0; } }
        @keyframes vaw-tv { 0%, 38% { opacity: 0; } 50%, 88% { opacity: 1; } 100% { opacity: 0; } }
        @keyframes vaw-blink { 0% { opacity: 1; } 45% { opacity: 0.2; } 70% { opacity: 1; } 82% { opacity: 0.2; } }
        @keyframes vaw-type { from { transform: scaleX(0); } 70%, to { transform: scaleX(1); } }
        @keyframes vaw-air { from { opacity: 0.9; transform: translate(0, 0); } to { opacity: 0; transform: translate(-5px, 11px); } }
        @keyframes vaw-flame { from { transform: scale(1, 0.8); } to { transform: scale(0.9, 1.12); } }
        @keyframes vaw-print { from { transform: translate(0, 0); } to { transform: translate(15.6px, 9px); } }
        @keyframes vaw-robot { 0%, 4% { transform: translate(0, 0); } 46%, 52% { transform: translate(155px, 89.5px); } 94%, 100% { transform: translate(0, 0); } }
        @media (prefers-reduced-motion: reduce) { ha-card.hse .hdm *, ha-card.hse .hvc { animation: none !important; } }
        @keyframes vaw-smoke { from { transform: translate(-2px, 1px); } to { transform: translate(3px, -4px); } }
        @media (prefers-reduced-motion: reduce) { ha-card.hse .hsk2 circle { animation: none; } }
        .tbw { container-type: inline-size; padding: 10px 0 2px; position: relative; z-index: 2; }
        ha-card.hasfs .tbw, ha-card.haszm .tbw { padding-right: 0; }
        ha-card.fs .tbw { align-self: stretch; padding: 10px 2.6vw 2.4vh; }
        .tb { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); border: 2px solid color-mix(in srgb, var(--primary-text-color, #dee7f4) 85%, transparent); overflow: hidden; font-family: var(--vaw-mono, monospace); }
        .tb .tbx { display: contents; padding: 0; }
        .tbc { min-width: 0; padding: clamp(5px, 1.2cqw, 22px) clamp(7px, 1.1cqw, 20px); box-shadow: 1px 0 0 color-mix(in srgb, var(--primary-text-color, #dee7f4) 50%, transparent), 0 1px 0 color-mix(in srgb, var(--primary-text-color, #dee7f4) 50%, transparent); }
        .tbc.tt { grid-column: span 2; }
        .tbc[data-e] { cursor: pointer; }
        .tbl { font-size: clamp(8px, 1.05cqw, 14px); letter-spacing: 0.24em; text-transform: uppercase; color: var(--secondary-text-color, #aab6ca); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .tbv { margin-top: clamp(2px, 0.5cqw, 8px); font-size: clamp(12px, 1.75cqw, 30px); font-weight: 700; color: var(--primary-text-color, #eef3fb); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
        .tbc.tt .tbv { font-size: clamp(14px, 2.15cqw, 38px); }
        .tbv .wx { font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif; margin-right: 0.35em; font-weight: 400; }
        .tbv .dot { display: inline-block; width: 0.5em; height: 0.5em; border-radius: 50%; margin-right: 0.35em; vertical-align: middle; }
        @container (max-width: 560px) {
          .tb { grid-template-columns: repeat(3, minmax(0, 1fr)); }
          .tbc.tt { grid-column: span 3; }
          .tbl { font-size: 8.5px; }
          .tbv { font-size: 13.5px; }
          .tbc.tt .tbv { font-size: 16px; }
        }
`;
let VAW_SHEET;
// eingehaengte Karten (Hinweis, wenn sich zwei denselben Speicherplatz fuer Positionen teilen)
const VAW_LIVE = new Set();
function vawSheet() {
  if (VAW_SHEET !== undefined) return VAW_SHEET;
  VAW_SHEET = null;
  try {
    if (typeof CSSStyleSheet === 'function' && 'replaceSync' in CSSStyleSheet.prototype && typeof ShadowRoot !== 'undefined' && 'adoptedStyleSheets' in ShadowRoot.prototype) {
      const s = new CSSStyleSheet();
      s.replaceSync(VAW_CSS);
      VAW_SHEET = s;
    }
  } catch (e) {
    VAW_SHEET = null;
  }
  return VAW_SHEET;
}

class FlowCardVAW extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  setConfig(config) {
    this._lg = vawLang(this._realHass);
    if (!config) throw new Error(vawT('Keine Konfiguration'));
    this._cfg0 = config;
    this._la = false;
    this._laTxt = false;
    this._ttOn = false;
    this._ttOver = null;
    this._ttMin = 0;
    if (this._realHass) this._hass = this._realHass;
    const vs = this._viewList();
    if (this._vi === undefined || this._vi >= vs.length) {
      let i = 0;
      const dv = config.default_view;
      if (typeof dv === 'number') i = dv;
      else if (typeof dv === 'string') {
        const j = vs.findIndex((v) => v.name === dv);
        if (j >= 0) i = j;
      }
      try {
        const sv = localStorage.getItem('flow-card-vaw-view:' + vs.map((v) => v.name).join('|'));
        if (sv !== null && Number(sv) < vs.length) i = Number(sv);
      } catch (e) { /* ignorieren */ }
      this._vi = Math.max(0, Math.min(Math.max(0, vs.length - 1), Math.floor(Number(i)) || 0));
    }
    this._applyCfg();
  }

  // Ausrichtung des Fensters: 'v' = hochkant, 'h' = quer. Die Positionen des
  // Layout-Assistenten werden je Ausrichtung getrennt gespeichert.
  _orient() {
    try {
      const w = window.innerWidth || 0;
      const h = window.innerHeight || 0;
      return w && h && w < h ? 'v' : 'h';
    } catch (e) {
      return 'h';
    }
  }

  // Layout: 'horizontal' oder 'vertical'. layout kann auch je Fenster-Ausrichtung
  // gesetzt werden: layout: {v: <hochkant>, h: <quer>}. Statt v/h gehen auch
  // portrait/hochkant bzw. landscape/quer. Fehlt eine Seite, gilt der naheliegende
  // Standard: hochkant senkrecht, quer waagrecht.
  // Dritte Art: 'engineer' zeichnet einen Schaltplan mit Symbolen statt Kreisen.
  // Vierte Art: 'house' zeichnet ein raeumliches Haus mit Modulen, Speicher, Netz und Auto.
  _layout(orient) {
    const c = this._c || {};
    const o = orient || this._orient();
    const norm = (x) => {
      const t = String(x === undefined || x === null ? '' : x).trim().toLowerCase();
      if (t === 'vertical' || t === 'senkrecht') return 'vertical';
      if (t === 'horizontal' || t === 'waagrecht') return 'horizontal';
      if (t === 'engineer' || t === 'engineering' || t === 'schaltplan') return 'engineer';
      if (t === 'house' || t === 'haus') return 'house';
      return null;
    };
    const auto = () => (o === 'v' ? 'vertical' : 'horizontal');
    const l = c.layout;
    if (l && typeof l === 'object') {
      const side = o === 'v' ? [l.v, l.portrait, l.hochkant] : [l.h, l.landscape, l.quer];
      for (let i = 0; i < side.length; i++) {
        const n = norm(side[i]);
        if (n) return n;
      }
      return auto();
    }
    const t = String(l === undefined || l === null ? '' : l).trim().toLowerCase();
    if (t === 'orientation' || t === 'auto') return auto();
    return norm(l) || 'horizontal';
  }

  // legacy = Schluessel ohne layout_id (Titel bzw. "karte"): von dort uebernimmt eine neu gesetzte
  // layout_id die bisherigen Positionen
  _posKeyBase(legacy) {
    const c0 = this._cfg0 || {};
    const v = this._viewList()[this._vi || 0];
    return String((legacy ? '' : c0.layout_id) || c0.title || 'karte') + '|' + (v && v.name ? v.name : '');
  }

  // Schaltplan (engineer) und Haus-Ansicht (house) haben eigene Positionen, getrennt von den Kreis-Layouts
  _posKey(orient, legacy) {
    const o = orient || this._orient();
    return this._posKeyBase(legacy) + '|' + o + ({ engineer: '|eng', house: '|house' + (this._layout(o) === 'house' && this._hseMode().cut ? '-cut' : '') }[this._layout(o)] || '');
  }

  // Teilt sich eine andere eingehaengte Karte denselben Speicherplatz (beide ohne Titel und layout_id)?
  _posShared() {
    const me = this._posKeyBase();
    for (const o of VAW_LIVE) if (o !== this && o.isConnected && o._cfg0 && o._posKeyBase() === me) return true;
    return false;
  }

  _posStore() {
    if (!this._posObj) {
      try {
        this._posObj = JSON.parse(localStorage.getItem('flow-card-vaw-pos') || '{}') || {};
      } catch (e) {
        this._posObj = {};
      }
    }
    return this._posObj;
  }

  _posSave(clear) {
    const P = this._pos || {};
    const ks = Object.keys(P).filter((k) => vawPosUsed(P[k]));
    const o = {};
    ks.forEach((k) => { o[k] = vawPosEntry(P[k]); });
    this._posWrite(this._posKey(), clear || !ks.length ? null : o);
  }

  // Einen Schritt fuer "Rueckgaengig" sichern (Stand vor der Aenderung)
  _laPush() {
    this._laU = this._laU || [];
    this._laU.push(JSON.stringify(this._pos || {}));
    if (this._laU.length > 40) this._laU.shift();
  }

  // Letzten Schritt zuruecknehmen
  _laUndo() {
    if (!this._laU || !this._laU.length) return;
    let prev = null;
    try { prev = JSON.parse(this._laU.pop()); } catch (e) { return; }
    this._pos = prev || {};
    this._posSave();
    this._applyCfg();
  }

  // Anordnung der aktuellen Ausrichtung in die andere uebernehmen (hochkant <-> quer)
  _posCopyOther() {
    const P = this._pos || {};
    const ks = Object.keys(P).filter((k) => vawPosUsed(P[k]));
    const o = {};
    ks.forEach((k) => { o[k] = vawPosEntry(P[k]); });
    this._posWrite(this._posKey(this._orient() === 'v' ? 'h' : 'v'), ks.length ? o : null);
    this._laFlip = true;
    try {
      clearTimeout(this._laFlipT);
      this._laFlipT = setTimeout(() => { this._laFlip = false; if (this._la && this.shadowRoot) this._render(); }, 1600);
    } catch (e) { /* ignorieren */ }
  }

  // Einen Eintrag sichern: null bleibt als Loeschvermerk stehen, damit auch das Zuruecksetzen
  // auf den anderen Geraeten ankommt
  _posWrite(key, val) {
    const st = this._posStore();
    st[key] = val || null;
    try { localStorage.setItem('flow-card-vaw-pos', JSON.stringify(st)); } catch (e) { /* ignorieren */ }
    this._posPend = this._posPend || {};
    this._posPend[key] = val ? JSON.parse(JSON.stringify(val)) : null;
    this._posPush();
  }

  // Vor dem Schreiben den Stand aus Home Assistant holen und nur die eigenen Eintraege
  // darueberlegen. Frueher schob jedes Geraet seinen ganzen lokalen Speicher hoch und
  // loeschte damit die Positionen der anderen Geraete.
  _posPush() {
    const h = this._realHass;
    if (!h || typeof h.callWS !== 'function' || this._posBusy) {
      if (this._posBusy) this._posAgain = true;
      return;
    }
    const pend = Object.assign({}, this._posPend || {});
    if (!Object.keys(pend).length) return;
    this._posBusy = true;
    // Lesen fehlgeschlagen (Verbindung kurz weg): NICHT schreiben. Sonst landet nur der eigene
    // Teil auf dem Server und die Positionen aller anderen Karten und Geraete sind weg.
    Promise.resolve(h.callWS({ type: 'frontend/get_user_data', key: 'flow_card_vaw_positions' }))
      .then((r) => {
        const srv = r && r.value && typeof r.value === 'object' ? r.value : {};
        const out = Object.assign({}, srv);
        Object.keys(pend).forEach((k) => { out[k] = pend[k] || null; });
        this._posObj = Object.assign({}, out);
        try { localStorage.setItem('flow-card-vaw-pos', JSON.stringify(out)); } catch (e) { /* ignorieren */ }
        return h.callWS({ type: 'frontend/set_user_data', key: 'flow_card_vaw_positions', value: out });
      })
      .then(() => {
        this._posFail = 0;
        const cur = this._posPend || {};
        Object.keys(pend).forEach((k) => {
          if (Object.prototype.hasOwnProperty.call(cur, k) && JSON.stringify(cur[k]) === JSON.stringify(pend[k])) delete cur[k];
        });
      })
      .catch(() => { this._posFail = Date.now(); })
      .then(() => {
        this._posBusy = false;
        if (this._posAgain) {
          this._posAgain = false;
          this._posPush();
        }
      });
  }

  // Positionen aus Home Assistant nachladen, auch waehrend die Karte offen ist: sonst sieht
  // ein zweites Geraet die Aenderung erst nach einem Neuladen der Seite
  _posLoadWs(force) {
    const h = this._realHass;
    if (!h || typeof h.callWS !== 'function' || !this._c || this._c.layout_assistant !== true) return;
    if (this._posBusy || this._drag || this._ttDrag) return;
    const now = Date.now();
    if (!force) {
      if (this._posGot && now - this._posGot < 15000) return;
      try { if (typeof document !== 'undefined' && document.hidden) return; } catch (e) { /* ignorieren */ }
    }
    this._posGot = now;
    Promise.resolve(h.callWS({ type: 'frontend/get_user_data', key: 'flow_card_vaw_positions' }))
      .then((r) => {
        const v = r && r.value;
        if (!v || typeof v !== 'object' || this._drag) return;
        const key = this._posKey();
        const before = JSON.stringify(this._posStore()[key] || null);
        const merged = Object.assign({}, this._posStore(), v);
        const pend = this._posPend || {};
        Object.keys(pend).forEach((k) => { merged[k] = pend[k] || null; });
        this._posObj = merged;
        try { localStorage.setItem('flow-card-vaw-pos', JSON.stringify(merged)); } catch (e) { /* ignorieren */ }
        if (JSON.stringify(merged[key] || null) !== before) this._applyCfg();
      })
      .catch(() => {});
  }

  _viewList() {
    const v = this._cfg0 && this._cfg0.views;
    return Array.isArray(v) ? v.filter((x) => x && typeof x === 'object').slice(0, 8) : [];
  }

  // Grundkonfiguration + Einstellungen der gew\u00e4hlten Ansicht (null entfernt einen Eintrag), dann Design-Vorlage
  _applyCfg() {
    // leere Werte (z. B. "icon: null" aus dem Editor) wie nicht vorhanden behandeln, damit die Standardwerte gelten
    const strip = (o) => {
      if (Array.isArray(o)) return o.map(strip);
      if (o && typeof o === 'object') {
        const r = {};
        Object.keys(o).forEach((k) => {
          if (o[k] !== null && o[k] !== '') r[k] = strip(o[k]);
        });
        return r;
      }
      return o;
    };
    const vs = this._viewList();
    this._views = vs;
    const base = Object.assign({}, this._cfg0);
    delete base.views;
    delete base.default_view;
    const v = vs[this._vi] || null;
    this._stOnly = false;
    if (vs.length && v) {
      Object.keys(v).forEach((k) => {
        if (k === 'name' || k === 'icon' || k === 'show' || k === 'hide') return;
        if (v[k] === null) delete base[k];
        // house und car einer Ansicht ergaenzen die allgemeinen Angaben, statt sie zu ersetzen
        else if ((k === 'house' || k === 'car') && base[k] && typeof base[k] === 'object' && v[k] && typeof v[k] === 'object') base[k] = { ...base[k], ...v[k] };
        else base[k] = v[k];
      });
      // show: nur diese Teile zeigen (grid, solar, battery, devices, rest, status, status_circles, status_chips, zones oder Zonen-Namen, home); hide: diese ausblenden. Das Haus bleibt als Mitte sichtbar, ausser show nennt nur Status-Teile oder hide enthaelt home: dann nur die Status-Anzeige.
      const lst = (x) => (Array.isArray(x) ? x : typeof x === 'string' && x ? [x] : []).map((t) => String(t).trim().toLowerCase());
      const sh = lst(v.show);
      const hi = lst(v.hide);
      if (sh.length || hi.length) {
        const vis = (key, nm) => {
          const n = nm ? String(nm).trim().toLowerCase() : null;
          if (hi.includes(key) || (n && hi.includes(n))) return false;
          if (!sh.length) return true;
          return sh.includes(key) || !!(n && sh.includes(n));
        };
        ['grid', 'solar', 'battery', 'devices', 'car'].forEach((k) => { if (!vis(k)) delete base[k]; });
        // Sammelkreis "Rest" gehört zu den Geräten: ohne sie fällt er weg, außer er steht selbst in show
        if (base.rest !== undefined && !(sh.length && sh.includes('rest')) && (hi.includes('rest') || !vis('devices'))) delete base.rest;
        // Status: ganz (status) oder getrennt - nur die Kreise unten (status_circles), nur die Chips in Kopf- und Infozeile (status_chips)
        if (base.status !== undefined) {
          const named = (k) => sh.includes(k) || hi.includes(k);
          const stAll = vis('status');
          const stCirc = named('status_circles') ? vis('status_circles') : stAll;
          const stChip = named('status_chips') ? vis('status_chips') : stAll;
          if (!stCirc && !stChip) delete base.status;
          else if (!stCirc || !stChip) {
            const keep = (Array.isArray(base.status) ? base.status : [])
              .map((e) => {
                const o = typeof e === 'string' ? { entity: e } : { ...e };
                const pl = Array.isArray(o.show) ? o.show : o.show ? [o.show] : ['header'];
                o.show = pl.filter((x) => (String(x).trim().toLowerCase() === 'circles' ? stCirc : stChip));
                return o;
              })
              .filter((o) => o.show.length);
            if (keep.length) base.status = keep;
            else delete base.status;
          }
        }
        // Nur Status: Haus und Energiefluss weg, wenn show nur Status-Teile nennt (ohne home) oder hide home enthaelt
        const HOME = ['home', 'haus', 'diagram'];
        const ST_K = ['status', 'status_circles', 'status_chips'];
        this._stOnly = hi.some((x) => HOME.includes(x)) || (sh.length > 0 && !sh.some((x) => HOME.includes(x)) && sh.every((x) => ST_K.includes(x)));
        if (Array.isArray(base.zones)) {
          const zs = base.zones.filter((z) => z && vis('zones', z.name));
          if (zs.length) base.zones = zs;
          else delete base.zones;
        }
      }
    }
    const c0 = vawClean(strip(base));
    const T = VAW_THEMES[c0.theme];
    this._c = T ? Object.assign({}, T, c0) : c0;
    // Schaltplan: feste Positionen stehen unter engineer.positions (die Kreis-Positionen passen dort nicht)
    // ebenso die Haus-Ansicht unter house.positions
    const lay0 = this._layout();
    const engL = lay0 === 'engineer' || lay0 === 'house';
    // (das aufgeschnittene Haus hat andere Masse und deshalb eigene: positions_cutaway)
    const p = engL ? this._c[lay0] && this._c[lay0][lay0 === 'house' && this._hseMode().cut ? 'positions_cutaway' : 'positions'] : this._c.positions;
    this._pos = {};
    if (p && typeof p === 'object') Object.keys(p).forEach((k) => { if (p[k] && typeof p[k] === 'object') this._pos[k] = vawPosEntry(p[k]); });
    // im Layout-Assistenten verschobene Positionen (pro Benutzer in Home Assistant und im Browser gespeichert) haben Vorrang
    if (this._c.layout_assistant === true) {
      const ps = this._posStore();
      // eigene Positionen der aktuellen Ausrichtung, sonst die alten gemeinsamen.
      // null ist ein Loeschvermerk (zurueckgesetzt) und faellt nicht auf die alten zurueck.
      const k0 = this._posKey();
      const has = (k) => Object.prototype.hasOwnProperty.call(ps, k);
      // layout_id neu gesetzt und dort noch nichts gespeichert: die bisherigen Positionen weiterverwenden
      const kL = this._cfg0 && this._cfg0.layout_id ? this._posKey(undefined, true) : null;
      const sv = has(k0) ? ps[k0] : kL && has(kL) ? ps[kL] : engL ? null : has(this._posKeyBase()) ? ps[this._posKeyBase()] : kL ? ps[this._posKeyBase(true)] : undefined;
      if (sv && typeof sv === 'object') Object.keys(sv).forEach((k) => { if (sv[k] && typeof sv[k] === 'object') this._pos[k] = vawPosEntry(sv[k]); });
    }
    this._render();
  }

  // Visueller Editor in Home Assistant
  static getConfigElement() {
    return document.createElement('flow-card-vaw-editor');
  }

  static getStubConfig() {
    return { grid: {}, solar: {}, battery: {}, home: {} };
  }

  getCardSize() {
    return 6;
  }

  // Sections-Ansicht: standardm\u00e4\u00dfig volle Breite (per grid_options in der YAML \u00e4nderbar)
  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: 'auto' };
  }

  connectedCallback() {
    VAW_LIVE.add(this);
    this._onFsChange = () => {
      // Vollbild per Esc / Browser verlassen
      if (this._fs === 'native' && !(document.fullscreenElement || document.webkitFullscreenElement)) {
        this._fs = null;
        this._applyFs();
      }
    };
    this._onKey = (e) => {
      if (e.key === 'Escape' && this._fs === 'overlay') this._setFs(false);
    };
    document.addEventListener('fullscreenchange', this._onFsChange);
    document.addEventListener('webkitfullscreenchange', this._onFsChange);
    window.addEventListener('keydown', this._onKey);
    // beim Drehen die Positionen der anderen Ausrichtung laden
    this._orientNow = this._orient();
    this._onOrient = () => {
      const o = this._orient();
      if (o === this._orientNow) return;
      this._orientNow = o;
      if (this._c && !this._drag) this._applyCfg();
    };
    window.addEventListener('resize', this._onOrient);
    window.addEventListener('orientationchange', this._onOrient);
    // zurueck im Fenster: Positionen sofort nachsehen, falls ein anderes Geraet sie geaendert hat
    this._onVis = () => { try { this._posLoadWs(true); } catch (e) { /* ignorieren */ } };
    document.addEventListener('visibilitychange', this._onVis);
    window.addEventListener('focus', this._onVis);
    // Zug am Zeitreise-Regler beendet (bei jedem Einhaengen neu, disconnectedCallback meldet ab)
    this._ttDrag = false;
    this._ttEnd = this._ttEnd || (() => { this._ttDrag = false; });
    window.addEventListener('pointerup', this._ttEnd);
    window.addEventListener('pointercancel', this._ttEnd);
    if (this.shadowRoot && this.shadowRoot.querySelector('ha-card')) this._applyLook();
    // Ruhemodus mit Zeitfenster: einmal pro Minute pr\u00fcfen
    this._tickN = 0;
    this._tick = setInterval(() => {
      this._tickN++;
      if (this._stNext && Date.now() >= this._stNext) this._update(); // Status z\u00e4hlt Sekunden/Minuten bzw. erreicht warn_after
      else if (this._eng && this._tbOn && this._tickN % (this._c && this._c.time_seconds === true ? 1 : 15) === 0) this._update(); // Uhr im Schriftfeld
      else if (this._tickN % 60 === 0 && this._c && this._c.calm && (this._c.calm.from || this._c.calm.to)) this._update();
    }, 1000);
  }

  disconnectedCallback() {
    VAW_LIVE.delete(this);
    clearInterval(this._tick);
    if (this._ro) {
      this._ro.disconnect();
      this._ro = null;
    }
    document.removeEventListener('fullscreenchange', this._onFsChange);
    document.removeEventListener('webkitfullscreenchange', this._onFsChange);
    window.removeEventListener('keydown', this._onKey);
    window.removeEventListener('resize', this._onOrient);
    window.removeEventListener('orientationchange', this._onOrient);
    document.removeEventListener('visibilitychange', this._onVis);
    window.removeEventListener('focus', this._onVis);
    if (this._ttEnd) {
      window.removeEventListener('pointerup', this._ttEnd);
      window.removeEventListener('pointercancel', this._ttEnd);
    }
    try { clearTimeout(this._laFlipT); } catch (e) { /* ignorieren */ }
    try { clearTimeout(this._ttTm); } catch (e) { /* ignorieren */ }
    if (this._laRaf) {
      try { cancelAnimationFrame(this._laRaf); } catch (e) { /* ignorieren */ }
      this._laRaf = 0;
    }
    this._ttDrag = false;
    if (this._fs === 'native') {
      try {
        (document.exitFullscreen || document.webkitExitFullscreen || (() => {})).call(document);
      } catch (e) { /* ignorieren */ }
    }
    this._fs = null;
  }

  _toggleFs() {
    this._setFs(!this._fs);
  }

  // Vollbild: zuerst echtes Browser-Vollbild; wo das nicht geht (z. B. manche Apps/iPhone), Vollbild-Overlay in der Seite
  _setFs(on) {
    const card = this.shadowRoot.querySelector('ha-card');
    if (!card) return;
    if (!on) {
      const wasNative = this._fs === 'native';
      this._fs = null;
      if (wasNative && (document.fullscreenElement || document.webkitFullscreenElement)) {
        try {
          const r = (document.exitFullscreen || document.webkitExitFullscreen).call(document);
          if (r && r.catch) r.catch(() => {});
        } catch (e) { /* ignorieren */ }
      }
      this._applyFs();
      return;
    }
    // Vollbild am eigenen Element anfordern, nicht an der ha-card darin: beim Umschalten des
    // Layout-Assistenten wird der Inhalt neu aufgebaut, und der Browser beendet das Vollbild,
    // sobald sein Vollbild-Element aus dem Dokument faellt.
    const host = this;
    const req = host.requestFullscreen || host.webkitRequestFullscreen;
    this._fs = 'overlay';
    this._applyFs();
    if (req) {
      try {
        const r = req.call(host);
        if (r && r.then) {
          r.then(() => {
            this._fs = 'native';
          }).catch(() => {
            this._fs = 'overlay';
          });
        } else {
          this._fs = 'native';
        }
      } catch (e) {
        this._fs = 'overlay';
      }
    }
  }

  _applyFs() {
    const card = this.shadowRoot && this.shadowRoot.querySelector('ha-card');
    if (!card) return;
    card.classList.toggle('fs', !!this._fs);
    // Im Vollbild deckend machen: bei durchsichtigem Hintergrund (background: transparent)
    // scheinen sonst das Dashboard und andere Karten mitsamt ihren Leisten durch.
    // Eigene Hintergruende (dark, navy ...) behalten ihre Farbe, sonst wuerde z. B. ein helles
    // Design daraus eine weisse Flaeche mit heller Schrift machen.
    if (this._fs) {
      card.style.setProperty('background-color', this._fsFill());
      this._fsBgSet = true;
    } else if (this._fsBgSet) {
      this._fsBgSet = false;
      this._applyBg();
    }
    const ic = this.shadowRoot.querySelector('.fsbtn ha-icon');
    if (ic) ic.setAttribute('icon', this._fs ? 'mdi:fullscreen-exit' : 'mdi:fullscreen');
    // Zweiter Riegel: Geht das Vollbild beim Neuaufbau (Layout-Assistent, Ansichtswechsel)
    // doch verloren, sofort wieder anfordern - der Klick zaehlt dann noch als Benutzeraktion.
    // Lehnt der Browser ab, bleibt die bildschirmfuellende Ueberlagerung statt gar nichts.
    if (this._fs === 'native') {
      let out = false;
      try { out = !(document.fullscreenElement || document.webkitFullscreenElement); } catch (e) { out = false; }
      if (out) {
        const back = () => {
          this._fs = 'overlay';
          card.classList.add('fs');
        };
        const req = this.requestFullscreen || this.webkitRequestFullscreen;
        if (!req) back();
        else {
          try {
            const r = req.call(this);
            if (r && r.catch) r.catch(back);
          } catch (e) {
            back();
          }
        }
      }
    }
  }

  set hass(hass) {
    const prev = this._realHass;
    this._realHass = hass;
    this._hass = this._ttOn && this._ttOver ? this._ttMake(hass) : hass;
    // Sprache umgestellt (oder beim ersten Zeichnen noch unbekannt): alles neu aufbauen
    if (vawLang(hass) !== this._lg && this._cfg0) {
      this._lg = VAW_LG;
      this._applyCfg();
    }
    // Home Assistant schickt hass bei JEDER Zustandsaenderung im ganzen System: nur neu zeichnen,
    // wenn sich eine Entitaet geaendert hat, die die Karte auch zeigt
    if (this._hassChanged(prev, hass)) this._update();
    // noch nicht geschriebene Positionen nachholen (z. B. Verbindung war beim Ziehen kurz weg);
    // nach einem Fehler hoechstens alle 30 s, sonst zwei Anfragen bei jedem hass-Update
    try {
      if (this._posPend && Object.keys(this._posPend).length && !(this._posFail && Date.now() - this._posFail < 30000)) this._posPush();
    } catch (e) { /* ignorieren */ }
    try { this._posLoadWs(); } catch (e) { /* ignorieren */ }
  }

  // Hat sich seit dem letzten hass etwas geaendert, das die Karte betrifft?
  _hassChanged(prev, h) {
    if (!prev || !prev.states || !h || !h.states || this._ttOn) return true;
    if (prev.locale !== h.locale || prev.language !== h.language) return true;
    const ids = this._watchIds();
    if (!ids) return true;
    for (let i = 0; i < ids.length; i++) if (prev.states[ids[i]] !== h.states[ids[i]]) return true;
    return false;
  }

  // Alle Entitaeten aus der Konfiguration (auch noch nicht vorhandene, damit ihr Erscheinen
  // auffaellt), dazu Tag/Nacht- und Wetter-Entitaet. Wird bei jedem Neuaufbau neu ermittelt.
  _watchIds() {
    if (this._wIds) return this._wIds;
    if (!this._c) return null;
    const set = {};
    const walk = (o) => {
      if (typeof o === 'string') {
        if (/^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/.test(o)) set[o] = 1;
      } else if (Array.isArray(o)) o.forEach(walk);
      else if (o && typeof o === 'object') Object.keys(o).forEach((k) => walk(o[k]));
    };
    walk(this._c);
    const c = this._c;
    if (c.background_night && c.background_night !== 'none') set[String(c.background_night_entity || 'sun.sun')] = 1;
    if (c.calm && c.calm.entity) set[String(c.calm.entity)] = 1;
    const wx = this._eng ? this._engWx() : null;
    if (wx) set[wx] = 1;
    this._wIds = Object.keys(set);
    return this._wIds;
  }

  // ---- Zeitreise: Zust\u00e4nde aller verwendeten Entit\u00e4ten zu einem fr\u00fcheren Zeitpunkt aus dem Verlauf holen ----
  _ttHours() {
    const h = Number(this._c && this._c.time_travel_hours);
    return h > 0 ? Math.min(168, Math.max(1, h)) : 24;
  }

  _ttEnts() {
    const h = this._realHass;
    const set = {};
    const walk = (o) => {
      if (typeof o === 'string') {
        if (/^[a-z0-9_]+\.[a-z0-9_]+$/.test(o) && !/^(sun|weather)\./.test(o) && h && h.states[o]) set[o] = 1;
      } else if (Array.isArray(o)) o.forEach(walk);
      else if (o && typeof o === 'object') Object.keys(o).forEach((k) => walk(o[k]));
    };
    walk(this._c);
    // Haus-Ansicht: das Licht haengt am Wetter von damals
    if (this._hse && h && h.states[this._hseWx()]) set[this._hseWx()] = 1;
    return Object.keys(set);
  }

  _ttMake(h) {
    const st = Object.assign({}, h.states);
    Object.keys(this._ttOver).forEach((id) => {
      const o = h.states[id];
      if (o) st[id] = Object.assign({}, o, { state: this._ttOver[id] });
    });
    return Object.assign({}, h, { states: st });
  }

  _ttApply() {
    const h = this._realHass;
    if (!h) return;
    this._hass = this._ttOver ? this._ttMake(h) : h;
    this._update();
  }

  _ttLabel(back) {
    if (back <= 0) return vawT('Jetzt');
    const lang = (this._realHass && this._realHass.locale && this._realHass.locale.language) || undefined;
    const d = new Date(Date.now() - back * 60000);
    // ab 100 h in Tagen: _fmtDur zeigt dort nur noch "> 99 h" (Regler reicht bis 168 h)
    const ago = back >= 6000 ? Math.floor(back / 1440) + ' d ' + Math.floor((back % 1440) / 60) + ' h' : this._fmtDur(back / 60);
    return d.toLocaleString(lang, { weekday: 'short', hour: '2-digit', minute: '2-digit' }) + ' \u00b7 ' + vawT('vor {0}', ago);
  }

  _ttGo(back) {
    this._ttMin = back;
    clearTimeout(this._ttTm);
    const h = this._realHass;
    if (!h) return;
    if (back <= 0) {
      this._ttSeq = (this._ttSeq || 0) + 1;
      this._ttOver = null;
      this._ttApply();
      return;
    }
    this._ttTm = setTimeout(() => {
      const t = Date.now() - back * 60000;
      const ids = this._ttEnts();
      const seq = (this._ttSeq = (this._ttSeq || 0) + 1);
      if (!ids.length || typeof h.callWS !== 'function') return;
      h.callWS({ type: 'history/history_during_period', start_time: new Date(t).toISOString(), end_time: new Date(t + 60000).toISOString(), entity_ids: ids, include_start_time_state: true, significant_changes_only: false, minimal_response: true, no_attributes: true })
        .then((res) => {
          if (seq !== this._ttSeq || !this._ttOn) return;
          const over = {};
          ids.forEach((id) => {
            const it = res && res[id] && res[id][0];
            const v = it ? (it.s !== undefined ? it.s : it.state) : undefined;
            if (id.indexOf('weather.') === 0 && !v) return; // kein Verlauf: aktuelles Wetter behalten
            over[id] = v === undefined || v === null ? 'unavailable' : v;
          });
          this._ttOver = over;
          this._ttApply();
        })
        .catch(() => {});
    }, 300);
  }

  // eigene Icons und Bilder: "my:name" (aus custom_icons), Bild-URL oder "img:URL" statt mdi-Icon (URL mit #tint am Ende = mit Icon-Farbe einf\u00e4rben)
  _iconFix(root) {
    const m = this._c && this._c.custom_icons && typeof this._c.custom_icons === 'object' ? this._c.custom_icons : {};
    root.querySelectorAll('ha-icon[icon]').forEach((el) => {
      const ic = el.getAttribute('icon') || '';
      let url = null;
      let tint = false;
      if (ic.indexOf('my:') === 0) {
        const v = m[ic.slice(3)];
        if (v) {
          if (typeof v === 'string') url = v;
          else {
            url = v.url;
            tint = !!v.tint;
          }
        }
      } else if (/^(https?:\/\/|\/|data:image|img:)/i.test(ic) || /\.(png|jpe?g|svg|webp|gif)([?#].*)?$/i.test(ic)) url = ic.replace(/^img:/, '');
      if (!url) return;
      url = String(url);
      if (/#tint$/.test(url)) {
        tint = true;
        url = url.replace(/#tint$/, '');
      }
      const n = document.createElement(tint ? 'span' : 'img');
      n.className = 'ci' + (tint ? ' tint' : '') + (el.parentElement && el.parentElement.classList.contains('zi') ? '' : ' inl');
      if (el.id) n.id = el.id;
      n.setAttribute('icon', ic);
      n.style.cssText = el.style.cssText;
      if (tint) n.style.webkitMaskImage = n.style.maskImage = 'url("' + url.replace(/"/g, '%22') + '")';
      else {
        n.src = url;
        n.alt = '';
      }
      el.replaceWith(n);
    });
  }

  // Tag/Nacht: Nacht, wenn sun.sun unter dem Horizont steht (oder die gew\u00e4hlte Entit\u00e4t "on" ist)
  _isNight() {
    const c = this._c || {};
    if (!c.background_night || c.background_night === 'none') return false;
    const e = String(c.background_night_entity || 'sun.sun');
    const st = this._hass && this._hass.states[e];
    if (!st) return false;
    return e.indexOf('sun.') === 0 ? st.state === 'below_horizon' : st.state === 'on';
  }

  // Wetter-Zustand der gew\u00e4hlten weather-Entit\u00e4t (leer = kein Wetter-Hintergrund)
  _wxKey() {
    const e = this._c && this._c.background_weather;
    if (!e) return '';
    const st = this._hass && this._hass.states[String(e)];
    return st ? String(st.state) : '';
  }

  // Hintergrund: Vorlage (background, nachts background_night) oder eigene Farbe / Verlauf / Bild, dazu Animation
  _applyBg() {
    const card = this.shadowRoot && this.shadowRoot.querySelector('ha-card');
    const c = this._c || {};
    if (!card) return;
    card.querySelectorAll(':scope > .bgl, :scope > .bga, :scope > .bgw').forEach((n) => n.remove());
    ['background', 'box-shadow', 'border', '--card-background-color', '--primary-text-color', '--secondary-text-color'].forEach((p) => card.style.removeProperty(p));
    card.classList.remove('bgd');
    const night = this._isNight();
    this._bgNight = night;
    // Schaltplan ohne eigenen Hintergrund: Marineblau wie ein Bauplan
    const kind = night ? String(c.background_night) : String(c.background || (this._eng ? 'navy' : 'default'));
    const num = (v, d, lo, hi) => (v !== undefined && v !== null && v !== '' && !isNaN(Number(v)) ? Math.max(lo, Math.min(hi, Number(v))) : d);
    let bg = null;
    let fill = null;
    let text = null;
    let plain = false;
    const P = VAW_BG[kind];
    if (P) {
      bg = P.bg;
      fill = P.fill;
      text = P.text || null;
      plain = !!P.plain;
    } else if (kind === 'color' && c.background_color) {
      bg = String(c.background_color);
      const rgb = vawParseColor(bg);
      if (rgb) {
        text = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255 > 0.55 ? 'dark' : 'light';
        fill = bg;
      }
    } else if (kind === 'gradient' && c.background_gradient) {
      bg = String(c.background_gradient);
      text = 'light';
      fill = '#111827';
    } else if (kind === 'image' && c.background_image) {
      bg = '#111827';
      text = 'light';
      fill = '#111827';
    }
    if (bg && (c.background_text === 'light' || c.background_text === 'dark') && !night) {
      text = c.background_text;
      if (kind === 'gradient' || kind === 'image') fill = text === 'dark' ? '#f3f4f6' : '#111827';
    }
    let lastLayer = null;
    if (bg) {
      card.classList.add('bgd');
      card.style.setProperty('background', bg);
      if (plain) {
        card.style.setProperty('box-shadow', 'none');
        card.style.setProperty('border', 'none');
      }
      if (fill) card.style.setProperty('--card-background-color', fill);
      if (text && VAW_TEXT[text]) {
        card.style.setProperty('--primary-text-color', VAW_TEXT[text][0]);
        card.style.setProperty('--secondary-text-color', VAW_TEXT[text][1]);
      }
      if (kind === 'image' && c.background_image) {
        const blur = num(c.background_blur, 0, 0, 30);
        const dim = num(c.background_dim, 0.35, 0, 0.9);
        const lay = document.createElement('div');
        lay.className = 'bgl' + (blur ? ' blur' : '');
        const img = document.createElement('i');
        img.style.backgroundImage = 'url("' + String(c.background_image).replace(/["\\\r\n]/g, '') + '")';
        if (blur) img.style.filter = 'blur(' + blur + 'px)';
        const shade = document.createElement('b');
        shade.style.background = 'rgba(0, 0, 0, ' + dim + ')';
        lay.appendChild(img);
        lay.appendChild(shade);
        card.insertBefore(lay, card.firstChild);
        lastLayer = lay;
      }
    }
    // Animation: wandernde Farbfl\u00e4chen oder funkelnde Sterne (im Ruhemodus angehalten)
    const wk = this._wxKey();
    this._wxShown = wk;
    let an = String(c.background_animation || 'none');
    if (wk === 'clear-night' && an === 'none') an = 'stars';
    if (an === 'drift' || an === 'stars') {
      card.classList.add('bgd');
      const L = document.createElement('div');
      L.className = 'bga ' + an + (text === 'dark' ? ' dk' : '');
      if (an === 'stars') {
        let seed = 7;
        const rnd = () => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        };
        for (let k = 0; k < 48; k++) {
          const d = document.createElement('i');
          const z = (1 + rnd() * 1.8).toFixed(1);
          d.style.cssText = 'left:' + (rnd() * 100).toFixed(1) + '%;top:' + (rnd() * 100).toFixed(1) + '%;width:' + z + 'px;height:' + z + 'px;animation-delay:' + (rnd() * 6).toFixed(1) + 's;animation-duration:' + (2.5 + rnd() * 4).toFixed(1) + 's';
          L.appendChild(d);
        }
      }
      card.insertBefore(L, lastLayer ? lastLayer.nextSibling : card.firstChild);
    }
    // Wetter-Effekt: Regen, Schnee, Wolken, Nebel, Blitz, Sonne
    const KINDS = { rainy: ['rain'], pouring: ['rain', 'heavy'], hail: ['rain', 'hail'], lightning: ['cloud', 'flash', 'bolt'], 'lightning-rainy': ['rain', 'heavy', 'flash', 'bolt'], snowy: ['snow'], 'snowy-rainy': ['rain', 'snow'], fog: ['fog'], cloudy: ['cloud', 'cloud2'], partlycloudy: ['cloud', 'sun'], windy: ['cloud', 'fast', 'wind'], 'windy-variant': ['cloud', 'fast', 'wind'], sunny: ['sun', 'rays'], exceptional: ['fog'] };
    const kd0 = KINDS[wk];
    const prevWx = this._wxPrevState;
    if (wk !== prevWx) {
      if (/rainy|pouring/.test(prevWx || '') && /^(sunny|partlycloudy|cloudy)$/.test(wk)) this._rbUntil = Date.now() + 20 * 60000;
      this._wxPrevState = wk;
    }
    const rbOn = !!(this._rbUntil && Date.now() < this._rbUntil && (wk === 'sunny' || wk === 'partlycloudy'));
    this._rbOn = rbOn;
    const kd = kd0 ? (rbOn ? kd0.concat(['rainbow']) : kd0) : kd0;
    if (kd) {
      card.classList.add('bgd');
      const W = document.createElement('div');
      W.className = 'bgw ' + kd.join(' ') + (text === 'dark' ? ' dk' : '');
      const rnd = vawRnd(11);
      const add = (tag, cls, css) => {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        e.style.cssText = css;
        W.appendChild(e);
      };
      const has = (k) => kd.indexOf(k) >= 0;
      if (has('rain')) {
        const cnt = has('heavy') ? 90 : 55;
        for (let k = 0; k < cnt; k++) add('i', 'r', 'left:' + (rnd() * 100).toFixed(1) + '%;height:' + (10 + rnd() * 14).toFixed(0) + 'px;opacity:' + (0.35 + rnd() * 0.45).toFixed(2) + ';animation-duration:' + ((has('heavy') ? 0.45 : 0.75) + rnd() * 0.4).toFixed(2) + 's;animation-delay:-' + (rnd() * 2).toFixed(2) + 's');
      }
      if (has('snow')) {
        for (let k = 0; k < 45; k++) {
          const z = (2 + rnd() * 2.6).toFixed(1);
          add('i', 's', 'left:' + (rnd() * 100).toFixed(1) + '%;width:' + z + 'px;height:' + z + 'px;--dx:' + ((rnd() - 0.5) * 50).toFixed(0) + 'px;animation-duration:' + (7 + rnd() * 7).toFixed(1) + 's;animation-delay:-' + (rnd() * 12).toFixed(1) + 's');
        }
      }
      if (has('cloud')) {
        const cnt = has('cloud2') ? 6 : 3;
        for (let k = 0; k < cnt; k++) {
          const d = has('fast') ? 22 + rnd() * 14 : 70 + rnd() * 50;
          add('i', 'c', '--t:' + (rnd() * 50 - 10).toFixed(0) + '%;--w:' + (45 + rnd() * 35).toFixed(0) + '%;animation-duration:' + d.toFixed(0) + 's;animation-delay:-' + (rnd() * d).toFixed(0) + 's');
        }
      }
      if (has('fog')) {
        add('i', 'f', 'top:8%');
        add('i', 'f', 'top:48%;animation-delay:-14s');
      }
      if (has('sun')) add('i', 'sn', '');
      if (has('rays')) add('i', 'sr', '');
      if (has('rainbow')) add('i', 'rb', '');
      if (has('wind')) {
        for (let k = 0; k < 16; k++) add('i', 'wd', '--t:' + (rnd() * 96).toFixed(0) + '%;--w:' + (40 + rnd() * 90).toFixed(0) + 'px;--d:' + (1.1 + rnd() * 1.6).toFixed(2) + 's;animation-delay:-' + (rnd() * 3).toFixed(2) + 's;opacity:' + (0.5 + rnd() * 0.5).toFixed(2));
      }
      if (has('bolt')) add('b', 'bolt', '--l:' + (12 + rnd() * 70).toFixed(0) + '%');
      if (has('flash')) add('b', 'fl', '');
      card.insertBefore(W, lastLayer ? lastLayer.nextSibling : card.firstChild);
    }
    // Deckende Farbe fuers Vollbild: die eigene Hintergrundfarbe, nur ohne eigene (Standard,
    // transparent) die Kartenfarbe des Home-Assistant-Designs
    this._bgFill = bg && !plain && fill ? fill : null;
    this.style.setProperty('--vaw-fs-bg', this._fsFill());
    if (this._fs) {
      card.style.setProperty('background-color', this._fsFill());
      this._fsBgSet = true;
    }
  }

  _fsFill() {
    return this._bgFill || 'var(--ha-card-background, var(--card-background-color, #111))';
  }

  // Kreisstil (flach, Glas, Neon) und kompakter Modus (aus / automatisch bei schmaler Karte / immer)
  _applyLook() {
    const card = this.shadowRoot && this.shadowRoot.querySelector('ha-card');
    const c = this._c || {};
    if (!card) return;
    const cs = String(c.circle_style || 'default');
    ['flat', 'glass', 'neon'].forEach((k) => card.classList.toggle('cs-' + k, cs === k));
    card.classList.toggle('lc-square', c.line_corners === 'square');
    const ls = String(c.line_style || 'solid');
    ['dashed', 'dotted', 'flow', 'neon'].forEach((k) => card.classList.toggle('ls-' + k, ls === k));
    if (this._ro) {
      this._ro.disconnect();
      this._ro = null;
    }
    const mode = c.compact === true ? 'on' : c.compact === undefined || c.compact === false ? 'off' : String(c.compact);
    if (mode === 'on' || mode === 'auto') {
      const apply = () => {
        const w = card.getBoundingClientRect().width;
        card.classList.toggle('compact', !card.classList.contains('fs') && (mode === 'on' || (w > 0 && w < 440)));
      };
      apply();
      if (typeof ResizeObserver !== 'undefined') {
        this._ro = new ResizeObserver(apply);
        this._ro.observe(card);
      }
    }
  }

  _render() {
    this._hsHtml = null;
    this._infoHtml = null;
    this._wIds = null;
    this._engWxC = undefined;
    // Das gerade gezogene Element bleibt bei der Groesse der Zeichenflaeche aussen vor:
    // sonst waechst die Flaeche mit, alles skaliert neu und der Kreis zappelt unter dem Finger.
    const dragKey = this._drag ? this._drag.key : null;
    const c = this._c;
    // Optik-Optionen (alle einzeln abschaltbar)
    const optOn = (k) => c[k] !== false;
    const SH = ['square', 'hexagon'].includes(c.node_shape) ? c.node_shape : 'circle';
    const SZ = c.node_size !== undefined && c.node_size !== '' && !isNaN(Number(c.node_size)) ? Math.max(0.6, Math.min(1.4, Number(c.node_size))) : 1;
    const SPARK = c.sparkline === true;
    const OPT = {
      lineW: optOn('line_width'),
      numAnim: c.number_animation === true,
      ndot: c.flow_dots === 'auto' ? 3 : Math.max(1, Math.min(3, Number(c.flow_dots) || 1)),
      dotsAuto: c.flow_dots === 'auto',
      lgrad: c.line_gradient === true,
      fill: c.fill_level === true,
      mk: ['arrow', 'diamond', 'spark', 'drop', 'particles'].includes(c.flow_marker) ? c.flow_marker : 'dot',
      lineMax: Math.max(3, Number(c.line_width_max) || 6),
      glow: optOn('glow'),
      pulse: optOn('pulse'),
      pulseW: c.pulse_above_w !== undefined ? Number(c.pulse_above_w) : 1000,
      grad: optOn('gradient'),
      tap: optOn('tap_action'),
      lim: optOn('limit_colors'),
      zoom: optOn('zoom'),
      zmax: Math.max(1.5, Math.min(10, Number(c.zoom_max) || 4)),
      ns: c.number_scale !== undefined ? Math.max(0.5, Math.min(1.6, Number(c.number_scale) || 1)) : 1,
    };
    this._o = OPT;
    // Schriftgr\u00f6\u00dfe pro Kreis: font_size (Faktor) oder mit der Kreisgr\u00f6\u00dfe (font_follow_size)
    const FOL = c.font_follow_size === true;
    const fmOf = (cfg, sf) => {
      const m = cfg ? Number(cfg.font_size) : NaN;
      if (!isNaN(m) && m > 0) return Math.max(0.5, Math.min(2.5, m));
      return FOL ? Math.max(0.6, Math.min(1.8, sf || 1)) : 1;
    };
    const L0 = c.limits && typeof c.limits === 'object' ? c.limits : {};
    const numOr = (v, d) => (v !== undefined && v !== null && v !== '' && !isNaN(Number(v)) ? Number(v) : d);
    this._lim = {
      vmin: numOr(L0.voltage_min, 207),
      vmax: numOr(L0.voltage_max, 253),
      imax: numOr(L0.current_max, null),
      fmin: numOr(L0.frequency_min, 49.8),
      fmax: numOr(L0.frequency_max, 50.2),
      color: L0.color || '#e53935',
    };
    // Schalter am Kreis (switch: switch.xyz): kleiner Ein/Aus-Knopf oben rechts am Kreis
    this._sw = [];
    let swSvg = '';
    let swSvgSt = '';
    const swBtn = (key, o, x, y, r, col) => {
      const rr = r >= 40 ? 12.5 : r >= 30 ? 11 : 9;
      this._sw.push({ key, entity: o.switch, confirm: o.switch_confirm === true, name: o.name });
      const k = (rr / 11).toFixed(2);
      const swP = `<g class="sw un" id="sw_${key}" data-sw="${key}" transform="translate(${(x + r * 0.74).toFixed(1)} ${(y - r * 0.68).toFixed(1)})" style="--sc:${vawEsc(col)}"><title>${vawEsc(vawT('{0} schalten', o.name || vawT('Schalter')))}</title><circle r="${rr + 5}" fill="transparent"/><circle class="swb" r="${rr}"/><path class="swi" transform="scale(${k})" d="M-3.6,-3.8 A5.2,5.2 0 1 0 3.6,-3.8 M0,-6.2 V-0.8"/></g>`;
      if (String(key).indexOf('st_') === 0) swSvgSt += swP;
      else swSvg += swP;
    };
    // Farbverl\u00e4ufe f\u00fcr die Kreise (eine Definition pro Farbe)
    const gradDefs = new Map();
    const gradId = (col) => {
      if (!gradDefs.has(col)) gradDefs.set(col, 'vg' + gradDefs.size);
      return gradDefs.get(col);
    };
    // Sammelkreis "Rest": Hausverbrauch minus alle Zonen und Ger\u00e4te (rest: true oder {name, icon, color, size, no_link})
    const restOn = c.rest === true || (c.rest && typeof c.rest === 'object');
    const restDev = restOn ? { name: vawT('Rest'), icon: 'mdi:dots-horizontal-circle-outline', color: '#9e9e9e', ...(typeof c.rest === 'object' ? c.rest : {}), rest: true } : null;
    const devs = (c.devices || []).concat(restDev ? [restDev] : []);
    const kidsCfg = c.solar && Array.isArray(c.solar.children) ? c.solar.children.slice(0, 10) : [];
    // Z\u00e4hlerst\u00e4nde (kWh) unter dem Netz-Kreis: grid.meter {import, export}
    const gridMeter = c.grid && c.grid.meter && typeof c.grid.meter === 'object' ? c.grid.meter : null;
    this._gridMeter = gridMeter;
    // 15-Minuten-Spitze (Netzentgelte): grid.peak {max, live, last}
    const peakCfg = c.grid && c.grid.peak && typeof c.grid.peak === 'object' ? c.grid.peak : null;
    this._peakCfg = peakCfg;
    // Batterien als kleine Kreise: battery.soc (Gesamt) und/oder battery.children (einzelne Batterien)
    const bc = c.battery || {};
    const batKidsCfg = [];
    if (bc.soc && !bc.soc_in_circle) batKidsCfg.push({ soc: bc.soc });
    (Array.isArray(bc.children) ? bc.children : []).forEach((x) => batKidsCfg.push(typeof x === 'string' ? { soc: x } : { ...x }));
    batKidsCfg.splice(10);
    // Status (Tore, Fenster, Rauchmelder, Sensoren ...): status [{name, entity|entities, show, at, kind, warn_after, ...}]
    const stCfg = (Array.isArray(c.status) ? c.status : [])
      .slice(0, 40)
      .map((e) => {
        const o = typeof e === 'string' ? { entity: e } : { ...e };
        const ents = [];
        if (o.entity) ents.push({ entity: o.entity });
        (Array.isArray(o.entities) ? o.entities : []).forEach((x) => ents.push(typeof x === 'string' ? { entity: x } : { ...x }));
        o.ents = ents.filter((x) => x.entity).slice(0, 16);
        o.show = Array.isArray(o.show) ? o.show : o.show ? [o.show] : ['header'];
        return o;
      })
      .filter((o) => o.ents.length);
    this._st = stCfg;
    const batRingOn = !!c.battery && bc.soc_ring !== false && !!(bc.soc || batKidsCfg.length); // Ring mit dem Ladestand
    const solRingOn = !!(c.solar && c.solar.max_power); // Ring mit der Auslastung
    this._solMax = c.solar ? c.solar.max_power : null;
    // Netz: einzelne Phasen (L1/L2/L3) als kleine Kreise: grid.phases [{name, power, current, voltage}]
    const gridPhCfg = c.grid && Array.isArray(c.grid.phases)
      ? c.grid.phases.slice(0, 6).map((x, i) => {
        const o = typeof x === 'string' ? { power: x } : { ...x };
        if (o.name === undefined) o.name = 'L' + (i + 1);
        return o;
      })
      : [];
    // Zonen (z. B. Stockwerke) mit eigenen Ger\u00e4ten
    const groups = (Array.isArray(c.zones) ? c.zones.slice(0, 6) : []).map((z) => ({
      z,
      devs: (Array.isArray(z.devices) ? z.devices.slice(0, 40) : []).map((d) => (typeof d === 'string' ? { power: d } : d)),
    }));
    if (groups.length && devs.length) {
      groups.push({ z: { name: c.devices_name || vawT('Sonstige'), icon: 'mdi:dots-horizontal-circle-outline' }, devs });
    }
    const vert = this._layout() === 'vertical';
    // Schaltplan (layout: engineer): Symbole, Sammelschienen und Schriftfeld statt Kreisen
    const ENG = this._layout() === 'engineer';
    this._eng = ENG;
    // Haus-Ansicht (layout: house): gezeichnetes Haus mit Beschriftungen statt Kreisen
    const HSE = this._layout() === 'house';
    // Haus-Ansicht: Bewegtes auf eigene kleine Ebenen legen (_hseLift), im Layout-Assistenten nicht
    const LIFT = HSE && !this._la && typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function';
    this._hse = HSE;
    const SCH = ENG || HSE; // eigene Zeichnung statt der Kreise
    if (SCH) {
      OPT.lineW = false;
      OPT.lgrad = false;
    }
    // Phasen (L1/L2/L3) als kleine Kreise \u00fcber einer Zone (im senkrechten Layout links daneben): zones[].phases (max. 6)
    const phasesOf = (z) => (Array.isArray(z.phases) ? z.phases.slice(0, 6) : []);
    const PH = 80; // Platz \u00fcber einer Zone mit Phasen (waagrechtes Layout)
    const anyPh = groups.some((g) => phasesOf(g.z).length);
    // senkrechtes Layout: Phasen-Kreise stehen als Spalte links neben der Zone
    const maxPh = Math.max(0, ...groups.map((g) => phasesOf(g.z).length));
    const phR = maxPh <= 3 ? 24 : 20;
    const phStep = 2 * phR + 6;
    const phTop = ((maxPh - 1) / 2) * phStep + phR; // so weit reicht die Spalte \u00fcber/unter die Zonenmitte
    const PHV = maxPh ? Math.max(0, Math.round(2 * phTop + 36 - 150)) : 0; // zus\u00e4tzlicher Abstand Haus -> Zonen
    const DYV = maxPh >= 4 ? 190 : 156; // senkrecht: Abstand Zone -> Ger\u00e4te (mehr bei vielen Phasen)
    const PHL = 70; // zus\u00e4tzliche Breite links einer Zone mit Phasen (senkrechtes Layout)
    const DS = 72; // Abstand der Ger\u00e4te untereinander
    // Unterger\u00e4te (devices[].children, max. 6) als kleine Kreise unter dem Ger\u00e4t
    const DKR = 22; // Radius
    const DKG = 2 * DKR + 6; // Abstand der Unterger\u00e4te in der Reihe
    const KDIST = 38; // Abstand Ger\u00e4tekante -> Mitte der Unterger\u00e4te
    const kidListOf = (d) => (Array.isArray(d.children) ? d.children.slice(0, 6).map((x) => (typeof x === 'string' ? { power: x } : { ...x })) : []);
    const devKidsN = (d) => kidListOf(d).length;
    const lblW = (d) => Math.ceil(7.6 * String(d.name || vawT('Ger\u00e4t')).length);
    const anyDK = groups.some((g) => g.devs.some(devKidsN)) || devs.some(devKidsN);
    const b = c.battery;
    let yoff = 0;
    let VH = 410;
    let VW = 620;
    let bFour = !!(b && (b.charge_power || b.discharge_power));
    const batR = bFour ? 60 : 52; // gleich gro\u00df wie die anderen Kreise
    const nodes = [];
    let gridFan = 0.45; // Auff\u00e4cherung der Linien der Netz-Kreise (senkrecht)
    const add = (key, x, y, r, cfg, def) => {
      if (cfg) nodes.push({ key, x, y: y + yoff, r, cfg: { ...def, ...cfg } });
    };
    if (ENG) {
      const nz = Array.isArray(c.zones) ? Math.min(6, c.zones.length) : 0;
      const dim = this._engPlace({ c, nodes, devs, zones: groups.slice(0, nz), kidListOf, kidsCfg, batKidsCfg: (Array.isArray(bc.children) ? bc.children : []).slice(0, 10).map((x) => (typeof x === 'string' ? { soc: x } : { ...x })), gridPhCfg, peakCfg, gridMeter });
      VW = dim.VW;
      VH = dim.VH;
    } else if (HSE) {
      const dim = this._hsePlace({ c, nodes, peakCfg });
      VW = dim.VW;
      VH = dim.VH;
    } else if (!vert) {
      // Phasen-Kreise stehen als Spalte links vom Netz-Kreis -> alles etwas nach rechts schieben
      const gx0 = peakCfg ? 80 : 70;
      const phNameW = Math.max(14, ...gridPhCfg.map((o) => Math.ceil(6.2 * String(o.name).length)));
      const ox = gridPhCfg.length ? Math.max(0, Math.ceil(155 + phNameW - gx0)) : 0;
      const blocks = [];
      // Ger\u00e4te mit Unterger\u00e4ten brauchen darunter mehr Platz
      const kExtraZ = (d) => (devKidsN(d) ? 78 : 0);
      const spanOf = (g) => g.devs.reduce((a, d, j) => (j < g.devs.length - 1 ? a + DS + kExtraZ(d) : a), 0); // Abstand erstes -> letztes Ger\u00e4t
      const tailOf = (g) => (g.devs.length && devKidsN(g.devs[g.devs.length - 1]) ? 74 : 0);
      const innerOf = (g) => Math.max(130, g.devs.length ? spanOf(g) + 72 + tailOf(g) : 0);
      const hOf = (g) => innerOf(g) + (phasesOf(g.z).length ? PH : 0);
      const total = groups.reduce((acc, g) => acc + hOf(g) + 10, -10);
      let cursor = 180 - total / 2;
      groups.forEach((g) => {
        const hgt = hOf(g);
        blocks.push({ top: cursor, hgt, ph: phasesOf(g.z).length ? PH : 0, inner: innerOf(g) });
        cursor += hgt + 10;
      });
      const yoffZ = groups.length ? Math.max(0, 20 - (180 - total / 2)) : 0;
      const bottomPre = groups.length ? 180 + total / 2 + 30 : 0;
      // Ger\u00e4te direkt am Haus (ohne Zonen): ab 4 Ger\u00e4ten kleiner und mit mehr Abstand, damit nichts \u00fcberlappt
      const dn = devs.length;
      const devR = dn <= 3 ? 42 : 34;
      const devSpan = Math.max(260, (dn - 1) * (2 * devR + 30)); // Platz f\u00fcr die Namen unter den Kreisen
      const dStep = dn > 1 ? devSpan / (dn - 1) : 0;
      const dExtra = (d) => (devKidsN(d) ? Math.max(0, 2 * devR + 112 - dStep) : 0); // mehr Abstand nach Ger\u00e4ten mit Unterger\u00e4ten
      const dSpanTot = dn > 1 ? devSpan + devs.slice(0, -1).reduce((a, d) => a + dExtra(d), 0) : 0;
      const dTail = dn && devKidsN(devs[dn - 1]) ? 76 : 0;
      const yoffD = !groups.length && dn > 1 ? Math.max(0, Math.ceil(dSpanTot / 2 + devR + 15 - 180)) : 0;
      const devBottom = !groups.length && dn >= 1 ? 180 + dSpanTot / 2 + devR + 30 + dTail : 0;
      const khD = Math.max(0, ...devs.map((d) => (devKidsN(d) * DKG) / 2));
      const devX = (khD ? Math.max(555, Math.round(2 * khD + 488 - devR)) : 555) + ox; // weiter rechts, wenn Unterger\u00e4te-Reihen breit sind
      yoff = Math.max(kidsCfg.length ? 88 : 0, yoffZ, yoffD) + (solRingOn ? 12 : 0); // Platz oben (Panels / Zonen / viele Ger\u00e4te / Auslastungs-Ring)
      VH = Math.max(410, bottomPre, devBottom) + yoff;
      // Zonen/Ger\u00e4te weiter nach rechts, wenn Phasen-Kreise \u00fcber den Zonen Platz brauchen (je mehr Phasen, desto mehr)
      const hsP = ((maxPh - 1) * phStep) / 2 + phR; // halbe Breite der Phasen-Reihe
      const ZX = (anyPh ? Math.max(525, Math.round(2 * hsP + 404)) : 525) + ox;
      const khZ = Math.max(0, ...groups.flatMap((g) => g.devs.map((d) => (devKidsN(d) * DKG) / 2)));
      const DX = Math.max(anyPh ? Math.max(650 + ox, Math.round(ZX + 2 * hsP + 36)) : 650 + ox, khZ ? Math.round(ZX + 2 * khZ + 64) : 0);
      // Breite: genug Platz rechts f\u00fcr den l\u00e4ngsten Ger\u00e4tenamen
      const maxDevLen = Math.max(0, ...groups.flatMap((g) => g.devs.map((d) => String(d.name || vawT('Ger\u00e4t')).length)));
      const maxKidLbl = Math.max(0, ...devs.filter(devKidsN).map(lblW));
      VW = groups.length
        ? Math.max(anyPh ? DX + 135 : 780 + ox, Math.ceil(DX + 56 + 7.6 * maxDevLen), Math.ceil(DX + khZ + 10))
        : Math.max(620 + ox, khD ? Math.ceil(devX + devR + 12 + maxKidLbl + 10) : 0, Math.ceil(devX + khD + 10));
      add('grid', gx0 + ox, 180, 60, c.grid, { name: vawT('Netz'), icon: 'mdi:transmission-tower', color: '#4c8dbe' });
      add('solar', 230 + ox, 85, 52, c.solar, { name: vawT('Solar'), icon: 'mdi:solar-power', color: '#ff9800', label_pos: kidsCfg.length ? 'right' : 'top' });
      bFour = !!(b && (b.charge_power || b.discharge_power));
      add('battery', 230 + ox, 295, batR, b, { name: vawT('Batterie'), icon: 'mdi:battery', color: '#e91e63', label_pos: batKidsCfg.length ? 'right' : 'bottom' });
      this._home = { key: 'home', x: 380 + ox, y: 180 + yoff, r: 56, cfg: { name: vawT('Haus'), icon: 'mdi:home', color: '#1e88e5', ...(c.home || {}) } };
      nodes.push(this._home);
      if (!groups.length) {
        devs.forEach((d, i) => {
          const n = devs.length;
          const y = (n === 1 ? 180 : 180 - dSpanTot / 2 + i * dStep + devs.slice(0, i).reduce((a, dd) => a + dExtra(dd), 0)) + yoff;
          nodes.push({ key: 'd' + i, x: devX, y, r: devR, dev: true, devKids: kidListOf(d), cfg: { name: vawT('Ger\u00e4t'), icon: 'mdi:flash', color: PALETTE[i % PALETTE.length], ...(devKidsN(d) ? { label_pos: 'right' } : {}), ...d } });
        });
      } else {
        groups.forEach((g, gi) => {
          const blk = blocks[gi];
          const kz = g.devs.length;
          const Sz = spanOf(g);
          const y0 = blk.top + blk.ph + (blk.inner - (kz ? Sz + 72 + tailOf(g) : 0)) / 2 + 36 + yoff; // Mitte des ersten Ger\u00e4ts
          const zy = kz ? y0 + Sz / 2 : blk.top + blk.ph + blk.inner / 2 + yoff;
          const zc = g.z.color || PALETTE[gi % PALETTE.length];
          const zcfg = { ...g.z };
          delete zcfg.devices;
          delete zcfg.phases;
          const zn = { key: 'z' + gi, x: ZX, y: zy, r: 44, dev: true, devNodes: [], phases: phasesOf(g.z), cfg: { name: vawT('Zone'), icon: 'mdi:floor-plan', ...zcfg, color: zc } };
          nodes.push(zn);
          let dy = y0;
          g.devs.forEach((d, j) => {
            const dn = { key: 'z' + gi + 'd' + j, x: DX, y: dy, r: 32, dev: true, parent: zn, devKids: kidListOf(d), cfg: { name: vawT('Ger\u00e4t'), icon: 'mdi:flash', label_pos: 'right', ...d, color: d.color || zc } };
            nodes.push(dn);
            zn.devNodes.push(dn);
            dy += DS + kExtraZ(d);
          });
        });
      }
    } else {
      // ---- Senkrechtes Layout: oben Solar | Netz | Batterie, darunter Haus, darunter Zonen/Ger\u00e4te ----
      // Breite eines Ger\u00e4ts samt Unterger\u00e4ten (Name rechts neben dem Kreis, Unterger\u00e4te darunter) und Lage des Kreises darin
      const slotOf = (d, base, r) => {
        const kn = devKidsN(d);
        if (!kn) return { w: base, off: base / 2 };
        const kw = kn * DKG;
        const a = Math.max(r + 4, kw / 2);
        return { w: Math.max(kw, a + r + 10 + lblW(d) + 6) + 4, off: a + 2 };
      };
      const sumSlots = (g) => g.devs.reduce((a, d) => a + slotOf(d, 92, 32).w, 0);
      const GWi = (g) => Math.max(150, sumSlots(g) + 10, Math.ceil(15 * String(g.z.name || vawT('Zone')).length - 8)); // Breite der Zone mit ihren Ger\u00e4ten (und ihrem Namen)
      const GW = (g) => GWi(g) + (phasesOf(g.z).length ? PHL : 0); // Breite einer Zone mit ihren Ger\u00e4ten
      let contentW = 620;
      if (groups.length) contentW = Math.max(620, groups.reduce((acc, g) => acc + GW(g), 0) + 40);
      else if (devs.length) contentW = Math.max(620, devs.reduce((a, d) => a + slotOf(d, 100, 42).w, 0) + 40);
      VW = Math.max(contentW, kidsCfg.length || batKidsCfg.length ? 700 : 0); // Platz f\u00fcr die Namen links/rechts neben Solar und Batterie
      // Reihe \u00fcber dem Netz (Phasen + Spitze) ist breit: Solar und Batterie r\u00fccken nach au\u00dfen, damit ihre kleinen Kreise nicht ansto\u00dfen
      const nGP = gridPhCfg.length;
      const gridHalf = (nGP ? ((nGP - 1) * 50 + 44 + (peakCfg ? 14 + 66 : 0)) : peakCfg ? 66 : 0) / 2;
      const kHalfOf = (n) => { const r0 = n <= 6 ? 26 : 20; return ((n - 1) * (2 * r0 + 6)) / 2 + r0; };
      const sideSD = (n) => Math.max(190, n && gridHalf ? Math.ceil(gridHalf + kHalfOf(n) + 22) : 0);
      gridFan = Math.min(0.45, 46 / Math.max(1, gridHalf - 22));
      const SDs = sideSD(kidsCfg.length);
      const SDb = sideSD(batKidsCfg.length);
      if (kidsCfg.length || batKidsCfg.length) VW = Math.max(VW, 2 * (Math.max(SDs, SDb) + 160));
      const cx = VW / 2;
      yoff = Math.max(kidsCfg.length || batKidsCfg.length ? 88 : 0, peakCfg || gridPhCfg.length ? 100 : 0) + (solRingOn || batRingOn ? 12 : 0); // Platz oben f\u00fcr Panels / Batterien / Spitze / Phasen / Ringe
      const topY = 100;
      const homeY = gridMeter ? 340 : 300; // bei Z\u00e4hlerstand mehr Platz unter dem Netz-Kreis
      add('grid', cx, topY, 60, c.grid, { name: vawT('Netz'), icon: 'mdi:transmission-tower', color: '#4c8dbe', label_pos: kidsCfg.length || peakCfg || gridMeter ? 'bottom' : 'top' });
      add('solar', cx - SDs, topY, 52, c.solar, { name: vawT('Solar'), icon: 'mdi:solar-power', color: '#ff9800', label_pos: kidsCfg.length ? 'left' : 'top' });
      add('battery', cx + SDb, topY, batR, b, { name: vawT('Batterie'), icon: 'mdi:battery', color: '#e91e63', label_pos: batKidsCfg.length ? 'right' : 'top' });
      this._home = { key: 'home', x: cx, y: homeY + yoff, r: 56, cfg: { name: vawT('Haus'), icon: 'mdi:home', color: '#1e88e5', label_pos: 'right', ...(c.home || {}) } };
      nodes.push(this._home);
      const rowY = homeY + 150 + yoff + (anyPh ? PHV : 0);
      let bottom;
      if (!groups.length) {
        const n = devs.length;
        let sx = cx - devs.reduce((a, d) => a + slotOf(d, 100, 42).w, 0) / 2;
        devs.forEach((d, i) => {
          const sl = slotOf(d, 100, 42);
          nodes.push({ key: 'd' + i, x: sx + sl.off, y: rowY, r: 42, dev: true, devKids: kidListOf(d), cfg: { name: vawT('Ger\u00e4t'), icon: 'mdi:flash', color: PALETTE[i % PALETTE.length], label_pos: devKidsN(d) ? 'right' : 'bottom', ...d } });
          sx += sl.w;
        });
        bottom = n ? homeY + 150 + 42 + (anyDK ? 118 : 45) : homeY + 56 + 45;
      } else {
        let curX = cx - groups.reduce((acc, g) => acc + GW(g), 0) / 2;
        groups.forEach((g, gi) => {
          const w = GW(g);
          const zx = curX + w - GWi(g) / 2;
          curX += w;
          const zc = g.z.color || PALETTE[gi % PALETTE.length];
          const zcfg = { ...g.z };
          delete zcfg.devices;
          delete zcfg.phases;
          const zn = { key: 'z' + gi, x: zx, y: rowY, r: 44, dev: true, devNodes: [], phases: phasesOf(g.z), cfg: { name: vawT('Zone'), icon: 'mdi:floor-plan', ...zcfg, color: zc } };
          nodes.push(zn);
          let sx = zx - sumSlots(g) / 2;
          g.devs.forEach((d, j) => {
            const sl = slotOf(d, 92, 32);
            const dn = { key: 'z' + gi + 'd' + j, x: sx + sl.off, y: rowY + DYV, r: 32, dev: true, parent: zn, devKids: kidListOf(d), cfg: { name: vawT('Ger\u00e4t'), icon: 'mdi:flash', label_pos: devKidsN(d) ? 'right' : 'bottom', ...d, color: d.color || zc } };
            sx += sl.w;
            nodes.push(dn);
            zn.devNodes.push(dn);
          });
        });
        bottom = homeY + 150 + DYV + 32 + (anyDK ? 118 : 45) + (anyPh ? PHV : 0);
      }
      VH = Math.max(bottom, 400) + yoff;
    }
    if (!SCH) {
      const seen = new Set();
      let grow = 0;
      const szOf = (n) => {
        const k = n.cfg && n.cfg.size !== undefined && !isNaN(Number(n.cfg.size)) ? Math.max(0.5, Math.min(1.6, Number(n.cfg.size))) : 1;
        return SZ * k;
      };
      nodes.concat(this._home ? [this._home] : []).forEach((n) => {
        if (seen.has(n)) return;
        seen.add(n);
        const r0 = n.r;
        n.szf = szOf(n);
        n.r = Math.round(n.r * n.szf);
        if (n.key === 'solar' || n.key === 'battery') grow = Math.max(grow, n.r - r0);
        if (n.kidR) n.kidR = Math.round(n.kidR * SZ);
      });
      // gr\u00f6\u00dfere Kreise: oben mehr Platz, damit nichts abgeschnitten wird
      const gk = Math.max(0, SZ - 1) * 56;
      const dyT = Math.round(Math.max(0, grow) + gk);
      if (dyT > 0) {
        const seen2 = new Set();
        nodes.concat(this._home ? [this._home] : []).forEach((n) => {
          if (seen2.has(n)) return;
          seen2.add(n);
          n.y += dyT;
        });
        VH += dyT;
      }
    }
    nodes.forEach((n) => { n.four = !SCH && (n.key === 'grid' || (n.key === 'battery' && bFour)); });
    this._nodes = nodes;

    const gridNode = nodes.find((n) => n.key === 'grid');
    if (gridNode && peakCfg) {
      gridNode.ring = true;
      gridNode.pad = 12; // Platz f\u00fcr den Ring
    }
    const batNode0 = nodes.find((n) => n.key === 'battery');
    if (batNode0 && batRingOn) {
      batNode0.capRing = 'soc';
      batNode0.pad = 12;
    }
    const solNode0 = nodes.find((n) => n.key === 'solar');
    if (solNode0 && solRingOn) {
      solNode0.capRing = 'solar';
      solNode0.pad = 12;
    }
    // Haus: \u00e4u\u00dferer Ring, aufgeteilt nach den Untergruppen (Zonen bzw. Ger\u00e4te direkt am Haus)
    const homeNode = nodes.find((n) => n.key === 'home');
    if (homeNode && !(c.home && c.home.ring === false)) {
      // Kreise ohne Verbindungslinie (no_link / connected: false) h\u00e4ngen nicht am Haus und z\u00e4hlen im Ring nicht mit
      const grp = nodes.filter((n) => n.dev && !n.parent && !(n.cfg && (n.cfg.no_link === true || n.cfg.connected === false)));
      if (grp.length) {
        homeNode.groups = grp;
        homeNode.pad = 12;
      }
    }

    // Positionen aus dem Layout-Assistenten (positions: Name: {x, y} = Verschiebung)
    {
      const P = this._pos || {};
      nodes.forEach((n) => {
        const q = P[n.key];
        if (q) {
          n.x += Number(q.x) || 0;
          n.y += Number(q.y) || 0;
          n._mv = true;
        }
      });
      // verschobene Kreise nie abschneiden: Zeichenfl\u00e4che erweitern und ggf. alles nach rechts/unten schieben
      const mvd = HSE ? [] : nodes.filter((n) => n._mv && n.key !== dragKey);
      if (HSE) ({ VW, VH } = this._hseFit(nodes, VW, VH, dragKey));
      if (mvd.length) {
        const rr = (n) => (n.r || 40);
        let x0 = Math.min(...mvd.map((n) => n.x - rr(n) - 70));
        let y0 = Math.min(...mvd.map((n) => n.y - rr(n) - 18));
        const x1 = Math.max(...mvd.map((n) => n.x + rr(n) + 70));
        const y1 = Math.max(...mvd.map((n) => n.y + rr(n) + 36));
        const dx = x0 < 0 ? -x0 : 0;
        const dy = y0 < 0 ? -y0 : 0;
        if (dx || dy) nodes.forEach((n) => { n.x += dx; n.y += dy; });
        VW = Math.max(VW + dx, x1 + dx);
        VH = Math.max(VH + dy, y1 + dy);
      }
    }
    {
      const S = this._kShift;
      if (S && (S.x || S.y)) {
        const seenS = new Set();
        nodes.concat(this._home ? [this._home] : []).forEach((n) => {
          if (seenS.has(n)) return;
          seenS.add(n);
          n.x += S.x;
          n.y += S.y;
        });
        VW += S.x;
        VH += S.y;
        if (HSE) this._hsO = { x: this._hsO.x + S.x, y: this._hsO.y + S.y };
      }
    }
    // ---- Verbindungen ----
    const by = {};
    nodes.forEach((n) => { by[n.key] = n; });
    const links = [];
    const R = 36; // Kurvenradius der Linien
    // Streckenzug durch Stuetzpunkte, Ecken abgerundet (fuer im Assistenten verschobene Linien)
    const poly = (pts) => {
      let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const d1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
        const d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
        const rr = Math.max(0, Math.min(R, d1 / 2, d2 / 2));
        if (!(rr >= 2) || !d1 || !d2) {
          d += ` L${p1[0].toFixed(1)},${p1[1].toFixed(1)}`;
          continue;
        }
        const a1 = [p1[0] + ((p0[0] - p1[0]) / d1) * rr, p1[1] + ((p0[1] - p1[1]) / d1) * rr];
        const a2 = [p1[0] + ((p2[0] - p1[0]) / d2) * rr, p1[1] + ((p2[1] - p1[1]) / d2) * rr];
        d += ` L${a1[0].toFixed(1)},${a1[1].toFixed(1)} Q${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${a2[0].toFixed(1)},${a2[1].toFixed(1)}`;
      }
      const e = pts[pts.length - 1];
      return d + ` L${e[0].toFixed(1)},${e[1].toFixed(1)}`;
    };
    // Verschobene Linie: gleiche Art der Fuehrung wie sonst (rechte Winkel), nur der Knick wandert.
    // Liegen beide Kreise auf gleicher Hoehe, entsteht ein Umweg mit vier Ecken statt eines Knicks.
    const orth = (a, b, o) => {
      const ox = Number(o.x) || 0;
      const oy = Number(o.y) || 0;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      if (!vert) {
        if (Math.abs(dy) >= 1) {
          const xm = (a.x + b.x) / 2 + ox;
          return poly([[a.x, a.y], [xm, a.y], [xm, b.y], [b.x, b.y]]);
        }
        const yy = a.y + oy;
        const mx = (a.x + b.x) / 2;
        const w = Math.max(40, Math.abs(dx) / 4);
        return poly([[a.x, a.y], [mx - w, a.y], [mx - w, yy], [mx + w, yy], [mx + w, b.y], [b.x, b.y]]);
      }
      if (Math.abs(dx) >= 1) {
        const ym = (a.y + b.y) / 2 + oy;
        return poly([[a.x, a.y], [a.x, ym], [b.x, ym], [b.x, b.y]]);
      }
      const xx = a.x + ox;
      const my = (a.y + b.y) / 2;
      const h = Math.max(40, Math.abs(dy) / 4);
      return poly([[a.x, a.y], [a.x, my - h], [xx, my - h], [xx, my + h], [b.x, my + h], [b.x, b.y]]);
    };
    const lc = (n) => n.cfg.line_color || n.cfg.color;
    const straight = (a, bb) => `M${a.x},${a.y} L${bb.x},${bb.y}`;
    const vv = (a, bb) => (Math.abs(a.x - bb.x) < 1 ? `M${a.x},${a.y} V${bb.y}` : `M${a.x},${a.y} L${bb.x},${bb.y}`);
    // senkrecht los, dann abgerundet in die Waagrechte
    const vh = (x1, y1, x2, y2) => {
      const sy = Math.sign(y2 - y1);
      const sx = Math.sign(x2 - x1);
      const r = Math.min(R, Math.abs(y2 - y1), Math.abs(x2 - x1));
      return `M${x1},${y1} V${y2 - sy * r} Q${x1},${y2} ${x1 + sx * r},${y2} H${x2}`;
    };
    // Haus -> Ger\u00e4t: waagrecht, abgerundet senkrecht, abgerundet waagrecht
    const dev = (a, bb) => {
      const dy = bb.y - a.y;
      if (Math.abs(dy) < 1) return `M${a.x},${a.y} H${bb.x}`;
      const xm = (a.x + a.r + bb.x - bb.r) / 2;
      const sg = Math.sign(dy);
      const r = Math.min(R, Math.abs(dy) / 2, xm - a.x);
      return `M${a.x},${a.y} H${xm - r} Q${xm},${a.y} ${xm},${a.y + sg * r} V${bb.y - sg * r} Q${xm},${bb.y} ${xm + r},${bb.y} H${bb.x}`;
    };
    // senkrechtes Layout: Haus -> Zone/Ger\u00e4t (senkrecht, abgerundet waagrecht, abgerundet senkrecht)
    const devV = (a, bb, ymFixed) => {
      const dx = bb.x - a.x;
      if (Math.abs(dx) < 1) return `M${a.x},${a.y} V${bb.y}`;
      const ym = ymFixed !== undefined ? ymFixed : (a.y + a.r + bb.y - bb.r) / 2;
      const sg = Math.sign(dx);
      const r = Math.min(R, Math.abs(dx) / 2, ym - a.y, bb.y - ym);
      return `M${a.x},${a.y} V${ym - r} Q${a.x},${ym} ${a.x + sg * r},${ym} H${bb.x - sg * r} Q${bb.x},${ym} ${bb.x},${ym + r} V${bb.y}`;
    };
    // Linien von einem Kreis (Haus/Zone) zu mehreren Kindern (Zonen/Ger\u00e4te), ohne dass sie sich \u00fcberlappen:
    // jede Linie startet an einem eigenen Punkt mittig an der Kreisseite, die Knicke sind gestaffelt
    const fanPaths = (par, kids, vt, umFixed) => {
      const U = (o) => (vt ? o.y : o.x);
      const V = (o) => (vt ? o.x : o.y);
      const P = (u, v) => (vt ? `${v},${u}` : `${u},${v}`);
      // Ausgangspunkte sitzen mittig auf der Seite des Kreises und sind gleichm\u00e4\u00dfig um diese
      // Mitte verteilt - unabh\u00e4ngig davon, wie viele Ziele ober- und unterhalb liegen.
      const sorted = kids.slice().sort((a, b) => V(a) - V(b));
      const nK = sorted.length;
      const sp = nK > 1 ? Math.min(20, (par.r * 1.9) / (nK - 1)) : 0;
      // Abstand der Knicke: so weit wie der Platz zwischen den Kreisen hergibt, mindestens 8,
      // damit auch dicke Linien nebeneinander passen und nicht aufeinander liegen
      const gapMin = Math.max(30, Math.min(...sorted.map((k) => Math.abs(U(k) - U(par)) - k.r - par.r)));
      const stepFan = nK > 1 ? Math.max(10, Math.min(20, (gapMin * 0.8) / (nK - 1))) : 0;
      const res = {};
      const place = (k, off, rank, cnt) => {
        const ua = U(par);
        const ub = U(k);
        const va = V(par) + off;
        const vb = V(k);
        const umBase = umFixed !== undefined ? umFixed : (ua + par.r + ub - k.r) / 2;
        const stepU = stepFan;
        // Aussen zuerst knicken: die aeusserste Linie turnt am naechsten am Kreis ab, die
        // mittlere zuletzt. Sonst muss eine Linie das senkrechte Stueck einer anderen kreuzen.
        const dist = Math.abs(rank - (cnt - 1) / 2);
        const um = umBase + ((cnt - 1) / 4 - dist) * stepU;
        const dv = vb - va;
        if (Math.abs(dv) < 1) return `M${P(ua, va)} L${P(ub, vb)}`;
        const sg = Math.sign(dv);
        const r = Math.max(2, Math.min(R, Math.abs(dv) / 2, um - ua, ub - um));
        return `M${P(ua, va)} L${P(um - r, va)} Q${P(um, va)} ${P(um, va + sg * r)} L${P(um, vb - sg * r)} Q${P(um, vb)} ${P(um + r, vb)} L${P(ub, vb)}`;
      };
      sorted.forEach((k, i) => { res[k.key] = place(k, (i - (nK - 1) / 2) * sp, i, nK); });
      return res;
    };
    const fanLinks = () => {
      const groupsBy = new Map();
      nodes.filter((n) => n.dev && !(n.cfg && (n.cfg.no_link === true || n.cfg.connected === false))).forEach((n) => {
        const par = n.parent || this._home;
        if (!groupsBy.has(par)) groupsBy.set(par, []);
        groupsBy.get(par).push(n);
      });
      groupsBy.forEach((kids, par) => {
        // senkrecht: Linien zu den Ger\u00e4ten einer Zone knicken unterhalb der Phasen-Spalte ab (links neben der Zone)
        const nPh = par.phases ? par.phases.length : 0;
        const umF = vert && par !== this._home ? par.y + Math.max(par.r + 52, nPh ? ((nPh - 1) / 2) * phStep + phR + 14 + (kids.length > 4 ? 12 : 0) : 0) : undefined;
        const paths = fanPaths(par, kids, vert, umF);
        kids.forEach((n) => links.push({ id: n.key, a: par, b: n, d: paths[n.key], ca: lc(n), cb: lc(n) }));
      });
    };
    const L = (id, ka, kb, fn) => {
      if (by[ka] && by[kb]) links.push({ id, a: by[ka], b: by[kb], d: fn(by[ka], by[kb]), ca: lc(by[ka]), cb: lc(by[kb]) });
    };
    if (ENG) {
      this._engWires(nodes, by, links);
    } else if (HSE) {
      this._hseWires(by, links, lc);
    } else if (!vert) {
      L('grid_home', 'grid', 'home', straight);
      L('solar_home', 'solar', 'home', (a, bb) => vh(a.x + 14, a.y, bb.x, bb.y - 14));
      L('solar_grid', 'solar', 'grid', (a, bb) => vh(a.x - 14, a.y, bb.x, bb.y - 14));
      L('solar_battery', 'solar', 'battery', vv);
      L('battery_home', 'battery', 'home', (a, bb) => vh(a.x + 14, a.y, bb.x, bb.y + 14));
      L('battery_grid', 'battery', 'grid', (a, bb) => vh(a.x - 14, a.y, bb.x, bb.y + 14));
      fanLinks();
    } else {
      L('grid_home', 'grid', 'home', vv);
      L('solar_home', 'solar', 'home', (a, bb) => vh(a.x - 14, a.y, bb.x, bb.y - 14));
      L('battery_home', 'battery', 'home', (a, bb) => vh(a.x + 14, a.y, bb.x, bb.y - 14));
      L('solar_grid', 'solar', 'grid', straight);
      L('battery_grid', 'battery', 'grid', straight);
      L('solar_battery', 'solar', 'battery', (a, bb) => {
        const yb = a.y + 115 + (gridMeter ? 40 : 0);
        return `M${a.x + 14},${a.y} V${yb - R} Q${a.x + 14},${yb} ${a.x + 14 + R},${yb} H${bb.x - 14 - R} Q${bb.x - 14},${yb} ${bb.x - 14},${yb - R} V${bb.y}`;
      });
      fanLinks();
    }
    // ---- kleine Kreise: Solar-Panels (oben) und Batterien (oben bzw. im waagrechten Layout unten) ----
    let kidSvg = '';
    this._kids = [];
    this._kAbs = {};
    this._kidBox = null;
    this._peakKid = null;
    const makeKids = (parent, list, prefix, mode, main, opt = {}) => {
      if (SCH || !parent || !list.length) return;
      const k = list.length;
      const rB = Math.round((opt.r || parent.kidR || (main === 'm' ? 33 : k <= 6 ? 26 : 20)) * (parent.kidR ? 1 : SZ));
      const kd = opt.dist !== undefined ? opt.dist : parent.kidDist; // Abstand zum Elternkreis
      const gap = 2 * rB + 6;
      const tiny = rB < 22;
      const w = (k - 1) * gap;
      let x0 = Math.max(parent.x - w / 2 + (opt.shiftX || 0), rB + 4);
      x0 = Math.min(x0, Math.max(rB + 4, VW - rB - 4 - w));
      const below = mode === 'below';
      const padK = parent.pad || 0;
      const left = mode === 'left'; // Spalte links neben dem Kreis
      const cy0 = below ? parent.y + parent.r + (kd !== undefined ? kd : 64) + padK : parent.y - parent.r - (kd || 75) - padK;
      const kmax = Math.max(1, ...list.map((x) => (x && typeof x === 'object' && !isNaN(Number(x.size)) ? Math.min(1.6, Number(x.size)) : 1)));
      if (below && parent.key !== dragKey) VH = Math.max(VH, cy0 + rB * kmax + 30 + (parent.mtail || 0));
      list.forEach((raw, i) => {
        const o = typeof raw === 'string' ? { [main === 's' ? 'soc' : 'power']: raw } : { ...raw };
        const id = prefix + i;
        const ksz = o.size !== undefined && !isNaN(Number(o.size)) ? Math.max(0.5, Math.min(1.6, Number(o.size))) : 1;
        const r = Math.round(rB * ksz);
        const pk = this._pos && this._pos[id];
        const cx = (left ? parent.x - parent.r - (kd || 22) - r : x0 + i * gap) + (pk ? Number(pk.x) || 0 : 0);
        const cy = (left ? parent.y + (i - (k - 1) / 2) * gap : cy0 + (below ? 0 : Math.max(0, r - rB))) + (pk ? Number(pk.y) || 0 : 0);
        this._kAbs[id] = { x: cx, y: cy, r };
        if (pk && (pk.x || pk.y) && id !== dragKey) {
          const kbx = this._kidBox || (this._kidBox = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
          kbx.x0 = Math.min(kbx.x0, cx - r - (left ? 70 : 40));
          kbx.x1 = Math.max(kbx.x1, cx + r + 40);
          kbx.y0 = Math.min(kbx.y0, cy - r - 16);
          kbx.y1 = Math.max(kbx.y1, cy + r + 20);
        }
        const FK = fmOf(o, ksz);
        if (main === 'm') this._peakKid = { cx, cy, r };
        {
          const kb = parent._kb || (parent._kb = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
          kb.x0 = Math.min(kb.x0, cx - r - 4);
          kb.x1 = Math.max(kb.x1, cx + r + 4);
          kb.y0 = Math.min(kb.y0, cy - r - 14);
          kb.y1 = Math.max(kb.y1, cy + r + 16);
        }
        const col = o.color || parent.cfg.color;
        let dpath;
        if (left) {
          const dya = Math.max(-parent.r * 0.7, Math.min(parent.r * 0.7, (cy - parent.y) * 0.3));
          const ey = parent.y + dya;
          const ex = parent.x - Math.sqrt(parent.r * parent.r - dya * dya);
          const mx = (cx + r + ex) / 2;
          dpath = `M${cx + r},${cy} C${mx},${cy} ${mx},${ey} ${ex},${ey}`;
        } else {
          const dxa = Math.max(-parent.r * 0.8, Math.min(parent.r * 0.8, (cx - parent.x) * (opt.fan || 0.2)));
          const ex = parent.x + dxa;
          const arc = Math.sqrt(parent.r * parent.r - dxa * dxa);
          const ey = below ? parent.y + arc : parent.y - arc;
          const mid = cy + (ey - cy) / 2;
          dpath = `M${cx},${cy} C${cx},${mid} ${ex},${mid} ${ex},${ey}`;
        }
        links.push({
          id,
          a: { key: id, cfg: { color: col } },
          b: parent,
          d: dpath,
          ca: col,
          cb: col,
        });
        // Phasen nur mit Strom/Spannung: keine leere Leistungszeile
        const kk = main === 's' ? ['s'] : main === 'm' ? ['m'] : o.power || !(o.current || o.voltage || o.temperature) ? ['p'] : [];
        if (main === 's' && o.power) kk.push('p');
        if (main === 'm') {
          if (o.live) kk.push('l');
          if (o.last) kk.push('z');
        }
        if (o.current) kk.push('a');
        if (o.voltage) kk.push('v');
        if (o.temperature) kk.push('t');
        if (o.switch && /^(z\d+)?d\d+c\d+$/.test(id)) swBtn(id, o, cx, cy, r, col);
        const socRing = main === 's' && batRingOn;
        const KC = vawRingLen(SH, r, 0);
        this._kids.push({ o, id, col, socRing, KC });
        const KN = kk.length;
        const lineH = (KN >= 4 ? (tiny ? 8 : 9.5) : tiny ? 9 : 10) * FK;
        const kfirst = cy + 4 - ((KN - 1) * lineH) / 2;
        const ktxt = kk
          .map((q, qi) => {
            const yy = kfirst + qi * lineH;
            if (qi === 0) return `<text id="k${q}_${id}" x="${cx}" y="${yy}" class="p" style="font-size:${(tiny ? 10 : 12) * FK}px">\u2013</text>`;
            return `<text id="k${q}_${id}" x="${cx}" y="${yy}" class="s" style="font-size:${(tiny ? 7.5 : 8.5) * FK}px">\u2013</text>`;
          })
          .join('\n            ');
        kidSvg += `
          <g class="kid" id="kg_${id}">
            ${vawShapeEl(SH, cx, cy, r, `id="kc_${id}" fill="var(--card-background-color, #fff)" stroke="${vawEsc(col)}" stroke-width="3"${socRing ? ' stroke-opacity="0.3"' : ''}`)}
            ${OPT.grad && main !== 'm' ? vawShapeEl(SH, cx, cy, r, `fill="url(#${gradId(col)})" pointer-events="none"`) : ''}
            ${socRing ? vawRingEl(SH, cx, cy, r, 0, `id="kr_${id}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 ${KC.toFixed(1)}" opacity="0"`) : ''}
            ${ktxt}
            ${o.name ? (left ? `<text x="${cx - r - 5}" y="${cy + 3}" class="n" style="font-size:${9 * FK}px;text-anchor:end">${vawEsc(o.name)}</text>` : `<text x="${cx}" y="${below ? cy + r + 12 : cy - r - 5}" class="n" style="font-size:${9 * FK}px">${vawEsc(o.name)}</text>`) : ''}
          </g>`;
      });
    };
    makeKids(by.solar, kidsCfg, 'solar_c', 'above', 'p');
    makeKids(by.battery, batKidsCfg, 'bat_c', vert ? 'above' : 'below', 's');
    // senkrecht liegen Phasen und Spitze in einer Reihe \u00fcber dem Netz-Kreis (Spitze rechts neben den Phasen)
    let shiftPeak = 0;
    let shiftPh = 0;
    if (vert && by.grid && gridPhCfg.length && peakCfg) {
      const nP = gridPhCfg.length;
      const Wp = (nP - 1) * 50 + 44;
      const left0 = by.grid.x - (Wp + 14 + 66) / 2;
      shiftPeak = left0 + Wp + 14 + 33 - by.grid.x;
      shiftPh = left0 + 22 - (by.grid.x - ((nP - 1) * 50) / 2);
    }
    if (by.grid && gridPhCfg.length) {
      if (vert) makeKids(by.grid, gridPhCfg, 'gph_', 'above', 'p', { r: 22, dist: 75, shiftX: shiftPh, fan: gridFan });
      else makeKids(by.grid, gridPhCfg, 'gph_', 'left', 'p', { r: 22, dist: 22 + (by.grid.pad || 0) });
    }
    if (peakCfg) {
      const okC = peakCfg.ok_color || '#43a047';
      makeKids(by.grid, [{ ...peakCfg, color: okC, name: peakCfg.name || vawT('Spitze 15 min') }], 'peak_c', vert ? 'above' : 'below', 'm', { shiftX: shiftPeak, fan: gridFan });
    }
    // Phasen \u00fcber den Zonen: kleine Kreise (Standard: Strom flie\u00dft von der Zone zur Phase = Aufteilung der Zonenleistung)
    nodes.filter((n) => n.phases && n.phases.length).forEach((zn) => {
      zn.kidR = phR;
      zn.kidDist = vert ? 22 : 40;
      zn.phKids = [];
      const list = zn.phases.map((raw, i) => {
        const o = typeof raw === 'string' ? { power: raw } : { ...raw };
        if (o.name === undefined) o.name = 'L' + (i + 1);
        if (o.invert === undefined) o.invert = true;
        return o;
      });
      list.forEach((o, i) => zn.phKids.push(zn.key + 'p' + i));
      makeKids(zn, list, zn.key + 'p', vert ? 'left' : 'above', 'p');
    });
    // Unterger\u00e4te (kleine Kreise unter einem Ger\u00e4t); Punkte laufen standardm\u00e4\u00dfig vom Ger\u00e4t zum Unterger\u00e4t
    nodes.filter((n) => n.devKids && n.devKids.length).forEach((dn) => {
      dn.kidR = DKR;
      dn.kidDist = KDIST;
      const list = dn.devKids.map((o) => {
        const oo = { ...o };
        if (oo.invert === undefined) oo.invert = true;
        return oo;
      });
      dn.phKids = list.map((o, i) => dn.key + 'c' + i);
      makeKids(dn, list, dn.key + 'c', 'below', 'p');
    });
    // Schaltplan: Panels, einzelne Batterien, Spitze und Untergeräte als kleine Symbole mit eigenen Leitungen
    if (ENG) kidSvg = this._engKids(nodes, by, links, dragKey, swBtn);
    if (HSE) this._hseKids(by.solar ? kidsCfg : [], by.battery && Array.isArray(bc.children) ? bc.children.slice(0, 10) : [], by.grid ? gridPhCfg : []);
    // verschobene kleine Kreise nie abschneiden: links/oben alles verschieben (zweiter Durchlauf), rechts/unten erweitern
    {
      const S0 = this._kShift || { x: 0, y: 0 };
      const kb = this._kidBox;
      const needX = kb ? Math.max(0, -(kb.x0 - S0.x)) : 0;
      const needY = kb ? Math.max(0, -(kb.y0 - S0.y)) : 0;
      if ((needX !== S0.x || needY !== S0.y) && !this._kRe && !this._drag) {
        this._kShift = { x: needX, y: needY };
        this._kRe = true;
        try { return this._render(); } finally { this._kRe = false; }
      }
      if (kb && !this._drag) {
        VW = Math.max(VW, Math.ceil(kb.x1));
        VH = Math.max(VH, Math.ceil(kb.y1));
      }
    }
    // Waehrend des Ziehens bleibt die Zeichenflaeche genau so gross wie davor. Sonst skaliert
    // die ganze Karte bei jedem Einzelbild neu - sichtbar am wandernden Raster.
    if (!this._drag) {
      this._vwHold = VW;
      this._vhHold = VH;
    } else if (this._vhHold !== undefined) {
      VW = this._vwHold;
      VH = this._vhHold;
    }
    // Unabh\u00e4ngige Status-Kreise unten: ein Kreis pro Sensor (nicht mit dem Diagramm verbunden)
    const stCirc = [];
    stCfg.forEach((o, i) => { if (o.show.includes('circles')) o.ents.forEach((e, j) => stCirc.push({ i, j })); });
    this._stCirc = stCirc;
    let stSvg = '';
    let stIcons = '';
    this._stAbsNew = {};
    const SO = !!this._stOnly && stCirc.length > 0; // Ansicht nur mit Status-Kreisen
    this._so = SO;
    if (SO) VH = 0;
    if (stCirc.length) {
      const R2 = 24;
      const GX = 26;
      // Durchmesser ohne feste Obergrenze: begrenzt nur durch die Kartenbreite
      const szMax = Math.max(1, (VW - 12) / 2 / R2);
      const szS = (q) => {
        const z = Number(stCfg[q.i] && stCfg[q.i].size);
        return isNaN(z) || !(z > 0) ? 1 : Math.max(0.5, Math.min(szMax, z));
      };
      // Schrift: font_size (bis 10), sonst mit font_follow_size die Kreisgroesse, sonst ab Groesse 1.6
      // mitwachsend (darunter wie bisher 1). Der Text passt sich ohnehin dem Platz im Kreis an.
      const fmSt = (cfg, sf) => {
        const m = cfg ? Number(cfg.font_size) : NaN;
        if (!isNaN(m) && m > 0) return Math.max(0.5, Math.min(10, m));
        return FOL ? Math.max(0.6, sf || 1) : Math.max(1, (sf || 1) / 1.6);
      };
      const nfOf = (q) => Math.min(2.5, fmSt(stCfg[q.i], szS(q))); // Namen unter dem Kreis: hoechstens 2.5
      const RM = Math.max(R2, ...stCirc.map((q) => Math.round(R2 * szS(q))));
      const perRow = Math.max(1, Math.floor((VW - 40) / (2 * RM + GX)));
      const rows = Math.ceil(stCirc.length / perRow);
      const y0 = VH + 6;
      // Zeilenabstand wie bisher (gespeicherte Positionen sind Versaetze dazu und bleiben so am Platz)
      const rowH = 82 + 2 * (RM - R2);
      VH = y0 + rows * rowH + 6;
      const stIconQ = [];
      stCirc.forEach((q, k) => {
        const row = Math.floor(k / perRow);
        const inRow = row === rows - 1 ? stCirc.length - row * perRow : perRow;
        const rs = Math.round(R2 * szS(q));
        const id = q.i + '_' + q.j;
        q.fm = fmSt(stCfg[q.i], szS(q)); // Schriftfaktor, damit _update ihn beim Text beibehaelt
        const nf = nfOf(q);
        const pq = (this._pos && this._pos['st_' + id]) || null;
        // (Position wird unten fuer den Layout-Assistenten gemerkt)
        const cx = Math.max(rs + 4, Math.min(VW - rs - 4, VW / 2 + (k - row * perRow - (inRow - 1) / 2) * (2 * RM + GX) + (pq ? pq.x : 0)));
        const cy = Math.max(rs + 4, y0 + RM + 4 + row * rowH + (pq ? pq.y : 0));
        const below = 16 + 10 * nf; // Platz unter dem Kreis fuer den Namen
        if (pq && 'st_' + id !== dragKey && cy + rs + below > VH) VH = cy + rs + below;
        (this._stAbsNew = this._stAbsNew || {})['st_' + id] = { x: cx, y: cy, r: rs };
        q.cx = cx;
        q.cy = cy;
        q.rs = rs;
        q.nf = nf;
        // Erste Aufteilung mit geschaetzter Textbreite; _update misst den echten Text und setzt neu
        const L0 = vawStLay(SH, rs, 9 * q.fm, 0.58);
        stSvg += `<g class="stc" id="stc_${id}" data-st="${q.i}:${q.j}">${vawShapeEl(SH, cx, cy, rs, 'fill="var(--card-background-color, #fff)"')}${vawShapeEl(SH, cx, cy, rs, `id="stk_${id}" fill="none" stroke="#888" stroke-width="3"`)}<text id="stt_${id}" x="${cx}" y="${(cy + L0.ty).toFixed(1)}" class="s" style="font-size:${L0.fs.toFixed(2)}px">–</text><text id="stn_${id}" x="${cx}" y="${(cy + rs + 6.5 + 7.5 * nf).toFixed(1)}" class="n" style="font-size:${(10 * nf).toFixed(2)}px"></text></g>`;
        const se = this._stSwEnt(stCfg[q.i], q.j);
        if (se) swBtn('st_' + id, { switch: se, switch_confirm: stCfg[q.i].switch_confirm, name: stCfg[q.i].ents.length === 1 && stCfg[q.i].name ? stCfg[q.i].name : stCfg[q.i].ents[q.j].name || stCfg[q.i].name }, cx, cy, rs, stCfg[q.i].open_color || '#fb8c00');
        stIconQ.push({ id, cx, cy, rs, L0 });
      });
      // Symbole erst nach der Schleife setzen: VH kann oben noch wachsen (verschobener Kreis haengt
      // nach unten ueber). Fruehere Symbole hingen sonst mit altem VH unter ihren Kreisen.
      stIconQ.forEach((o) => {
        stIcons += `<ha-icon id="sti_${o.id}" icon="mdi:door-closed" style="left:${(o.cx / VW) * 100}%;top:${((o.cy + o.L0.iy) / VH) * 100}%;color:#888;--mdc-icon-size:${((o.L0.is / VW) * 100).toFixed(3)}cqw"></ha-icon>`;
      });
    }
    // Im Layout-Assistenten verschobene Linien (ln_<Linie>): die Linie laeuft dann als Bogen
    // durch den gezogenen Punkt statt ueber die berechnete Fuehrung. Die Flusspunkte folgen,
    // sie gleiten auf derselben Bahn.
    let lnhSvg = '';
    // Endpunkt einer Bahn ermitteln (M/L/H/V/Q/C werden mitgezaehlt)
    const pathEnd = (dd) => {
      let x = 0;
      let y = 0;
      const re = /([MLHVQC])([^MLHVQCZ]*)/g;
      let m;
      while ((m = re.exec(dd))) {
        const v = (m[2].match(/-?[\d.]+/g) || []).map(Number);
        const k = m[1];
        if (k === 'M' || k === 'L') { x = v[0]; y = v[1]; } else if (k === 'H') { x = v[v.length - 1]; } else if (k === 'V') { y = v[v.length - 1]; } else if (k === 'Q') { x = v[2]; y = v[3]; } else if (k === 'C') { x = v[4]; y = v[5]; }
      }
      return [x, y];
    };
    // Ecken einer Bahn: die Steuerpunkte der Q-Befehle sind genau die rechten Winkel
    const pathCorners = (dd) => {
      const out = [];
      const re = /Q(-?[\d.]+),(-?[\d.]+)/g;
      let m;
      while ((m = re.exec(dd))) out.push([Number(m[1]), Number(m[2])]);
      return out;
    };
    // Bahn ueber zwei frei gesetzte Ecken. Auf welcher Seite die Linie den Kreis verlaesst
    // bzw. erreicht, ergibt sich daraus, wo die jeweilige Ecke liegt: rechts, links, oben
    // oder unten. Der Ansatzpunkt wandert dabei auf dem Kreisrand mit.
    const route2 = (A, B, c1, c2) => {
      const near = (u, v) => Math.abs(u - v) < 0.5;
      const edge = (C, pt1) => {
        const r = Math.max(8, C.r || 40);
        const dx = pt1[0] - C.x;
        const dy = pt1[1] - C.y;
        if (Math.abs(dx) >= Math.abs(dy)) {
          const oy = Math.max(-0.75 * r, Math.min(0.75 * r, dy));
          return { x: C.x + (dx > 0 ? 1 : -1) * Math.sqrt(Math.max(1, r * r - oy * oy)), y: C.y + oy, h: true };
        }
        const ox = Math.max(-0.75 * r, Math.min(0.75 * r, dx));
        return { x: C.x + ox, y: C.y + (dy > 0 ? 1 : -1) * Math.sqrt(Math.max(1, r * r - ox * ox)), h: false };
      };
      const E = edge(A, c1);
      const N = edge(B, c2);
      const p1 = E.h ? [c1[0], E.y] : [E.x, c1[1]];
      const p2 = N.h ? [c2[0], N.y] : [N.x, c2[1]];
      // Zwischenstueck: nach der ersten Ecke geht es quer zur Austrittsachse weiter, vor der
      // zweiten Ecke quer zur Eintrittsachse. Daraus ergibt sich, wo die Zwischenecken liegen.
      const pts = [[E.x, E.y], p1];
      const dxp = Math.abs(p1[0] - p2[0]);
      const dyp = Math.abs(p1[1] - p2[1]);
      if (E.h && N.h) {
        if (dxp > 0.5 && dyp > 0.5) {
          const my = (p1[1] + p2[1]) / 2;
          pts.push([p1[0], my], [p2[0], my]);
        }
      } else if (!E.h && !N.h) {
        if (dxp > 0.5 && dyp > 0.5) {
          const mx = (p1[0] + p2[0]) / 2;
          pts.push([mx, p1[1]], [mx, p2[1]]);
        }
      } else if (E.h) {
        if (dxp > 0.5 && dyp > 0.5) pts.push([p1[0], p2[1]]);
      } else if (dxp > 0.5 && dyp > 0.5) pts.push([p2[0], p1[1]]);
      pts.push(p2, [N.x, N.y]);
      const cl = pts.filter((pp, i) => i === 0 || !(near(pp[0], pts[i - 1][0]) && near(pp[1], pts[i - 1][1])));
      return cl.length > 2 ? poly(cl) : `M${cl[0][0].toFixed(1)},${cl[0][1].toFixed(1)} L${cl[cl.length - 1][0].toFixed(1)},${cl[cl.length - 1][1].toFixed(1)}`;
    };
    this._lnG = {};
    links.forEach((l) => {
      const q = this._pos && this._pos['ln_' + l.id];
      // Ansatz- und Zielpunkt der bisherigen Bahn behalten: sonst rutscht eine verschobene
      // Linie in die Kreismitte und verliert ihren Platz im Buendel
      let pa = null;
      let pb = null;
      const m0 = /^M(-?[\d.]+),(-?[\d.]+)/.exec(l.d || '');
      if (m0) {
        pa = { x: Number(m0[1]), y: Number(m0[2]) };
        const e0 = pathEnd(l.d);
        pb = { x: e0[0], y: e0[1] };
      }
      const A = l.a && l.a.r !== undefined ? l.a : (this._kAbs && this._kAbs[l.a.key]) || null;
      const B = l.b && l.b.r !== undefined ? l.b : (this._kAbs && this._kAbs[l.b.key]) || null;
      if (SCH) {
        // Schaltplan und Haus: Leitungen folgen immer der Zeichnung, keine eigenen Griffe
      } else if (q && q.c1 && q.c2 && A && B) {
        l.d = route2(A, B, q.c1, q.c2);
      } else if (q && (q.x || q.y) && pa && pb) {
        // alte Form (ein Griff in der Mitte) bleibt lesbar
        if (A && B) l.d = orth(pa, pb, q);
        else {
          const cx2 = (pa.x + pb.x) / 2 + 2 * (Number(q.x) || 0);
          const cy2 = (pa.y + pb.y) / 2 + 2 * (Number(q.y) || 0);
          l.d = `M${pa.x.toFixed(1)},${pa.y.toFixed(1)} Q${cx2.toFixed(1)},${cy2.toFixed(1)} ${pb.x.toFixed(1)},${pb.y.toFixed(1)}`;
        }
      }
      if (this._la && !SCH) {
        // Griffe sitzen auf den beiden rechten Winkeln; hat die Bahn keine oder nur eine Ecke,
        // werden zwei Punkte auf der Strecke genommen, damit sich beide ziehen lassen
        const cs = pathCorners(l.d);
        const s0 = pa || { x: 0, y: 0 };
        const e0 = pb || { x: 0, y: 0 };
        let g1;
        let g2;
        if (cs.length >= 2) {
          g1 = cs[0];
          g2 = cs[cs.length - 1];
        } else if (cs.length === 1) {
          g1 = cs[0];
          g2 = [(cs[0][0] + e0.x) / 2, (cs[0][1] + e0.y) / 2];
        } else {
          g1 = [s0.x + (e0.x - s0.x) / 3, s0.y + (e0.y - s0.y) / 3];
          g2 = [s0.x + ((e0.x - s0.x) * 2) / 3, s0.y + ((e0.y - s0.y) * 2) / 3];
        }
        this._lnG[l.id] = [g1, g2];
        lnhSvg += `<circle class="lnh" data-ln="${l.id}" data-c="1" r="7" cx="${g1[0].toFixed(1)}" cy="${g1[1].toFixed(1)}"><title>${vawT('Ecke am Startkreis')}</title></circle>`
          + `<circle class="lnh" data-ln="${l.id}" data-c="2" r="7" cx="${g2[0].toFixed(1)}" cy="${g2[1].toFixed(1)}"><title>${vawT('Ecke am Zielkreis')}</title></circle>`;
      }
    });
    if (c.line_corners === 'square') links.forEach((l) => { l.d = l.d.replace(/Q(-?[\d.]+),(-?[\d.]+) (-?[\d.]+),(-?[\d.]+)/g, 'L$1,$2 L$3,$4'); });
    // Positionen aller verschiebbaren Kreise merken (f\u00fcr Raster und Hilfslinien im Layout-Assistenten)
    this._abs = {};
    nodes.forEach((n) => { this._abs[n.key] = { x: n.x, y: n.y, r: n.r }; });
    Object.keys(this._stAbsNew || {}).forEach((k) => { this._abs[k] = this._stAbsNew[k]; });
    Object.keys(this._kAbs || {}).forEach((k) => { this._abs[k] = this._kAbs[k]; });
    // Rahmen um Zonen samt Ger\u00e4ten (zone_frames: true oder pro Zone frame: true/false)
    let frameSvg = '';
    let zfSvg = '';
    this._zfAbs = {};
    nodes.filter((n) => !SCH && /^z\d+$/.test(n.key)).forEach((zn) => {
      const on = zn.cfg && (zn.cfg.frame === true || (c.zone_frames === true && zn.cfg.frame !== false));
      if (!on) return;
      const grp = [zn].concat(nodes.filter((n) => n.key.indexOf(zn.key + 'd') === 0 && /^z\d+d\d+$/.test(n.key)));
      const lone = grp.length < 2; // Zone ohne Ger\u00e4te: Rahmen nur um den Zonen-Kreis samt Namen
      let x0 = 1e9;
      let y0 = 1e9;
      let x1 = -1e9;
      let y1 = -1e9;
      grp.forEach((n) => {
        const rr = n.r || 40;
        x0 = Math.min(x0, n.x - rr);
        x1 = Math.max(x1, n.x + rr + (n === zn ? 0 : 74));
        y0 = Math.min(y0, n.y - rr);
        y1 = Math.max(y1, n.y + rr + 16);
        if (n._kb) {
          x0 = Math.min(x0, n._kb.x0);
          x1 = Math.max(x1, n._kb.x1);
          y0 = Math.min(y0, n._kb.y0);
          y1 = Math.max(y1, n._kb.y1);
        }
      });
      if (lone) {
        // Name (und zweite Zeile) des Zonen-Kreises mit in den Rahmen nehmen
        const rr = zn.r || 40;
        const pd = zn.pad || 0;
        const fm = fmOf(zn.cfg, zn.szf);
        const lw = 7.6 * fm * String(zn.cfg.name === undefined || zn.cfg.name === null ? '' : zn.cfg.name).length;
        const lp = zn.cfg.label_pos;
        if (lp === 'right') x1 = Math.max(x1, zn.x + rr + 10 + pd + lw);
        else if (lp === 'left') x0 = Math.min(x0, zn.x - rr - 10 - pd - lw);
        else {
          x0 = Math.min(x0, zn.x - lw / 2);
          x1 = Math.max(x1, zn.x + lw / 2);
          if (lp === 'top') y0 = Math.min(y0, zn.y - rr - 36 * fm - pd);
          else y1 = Math.max(y1, zn.y + rr + 22 * fm + pd + (zn.cfg.secondary ? 15 * fm : 0));
        }
      }
      const col = zn.cfg.color || '#888';
      const P = 8;
      // eigener Rahmen: im Layout-Assistenten verschiebbar (zf_<Zone>.x/y) und an den Ecken
      // groessenverstellbar (.w/.h). Die Kreise darin bleiben, wo sie sind.
      const fk = 'zf_' + zn.key;
      const fo = (this._pos && this._pos[fk]) || null;
      const bw = x1 - x0 + 2 * P;
      const bh = y1 - y0 + 2 * P;
      const fw = Math.max(60, bw + (fo ? Number(fo.w) || 0 : 0));
      const fh = Math.max(60, bh + (fo ? Number(fo.h) || 0 : 0));
      const fx = Math.max(0, Math.min(VW - fw, x0 - P + (fo ? Number(fo.x) || 0 : 0)));
      const fy = Math.max(0, Math.min(VH - fh, y0 - P + (fo ? Number(fo.y) || 0 : 0)));
      this._zfAbs[fk] = { x: fx, y: fy, w: fw, h: fh, bw, bh };
      frameSvg += `<rect class="zf" id="zf_${zn.key}" data-zf="${zn.key}" x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" width="${fw.toFixed(1)}" height="${fh.toFixed(1)}" rx="20" fill="${col}" fill-opacity="0.07" stroke="${col}" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="5 4"${this._la ? '' : ' pointer-events="none"'}/>`;
      if (this._la) {
        const hs = 9;
        [['nw', fx, fy], ['ne', fx + fw, fy], ['sw', fx, fy + fh], ['se', fx + fw, fy + fh]].forEach(([h, hx, hy]) => {
          zfSvg += `<rect class="zfh" data-zf="${zn.key}" data-h="${h}" x="${(hx - hs).toFixed(1)}" y="${(hy - hs).toFixed(1)}" width="${2 * hs}" height="${2 * hs}" rx="3" fill="${col}" fill-opacity="0.85" stroke="var(--card-background-color, #1c1c1c)" stroke-width="1.5"/>`;
        });
      }
    });
    // schwebende Wert-Labels an den Linien (line_labels: true / Liste von Linien-Namen, oder pro Kreis line_label: true/false)
    const llOn = (l) => {
      const f = [l.a.cfg && l.a.cfg.line_label, l.b.cfg && l.b.cfg.line_label];
      if (f.includes(false)) return false;
      if (f.includes(true)) return true;
      const g = c.line_labels;
      return g === true || (Array.isArray(g) && g.includes(l.id));
    };
    let llSvg = '';
    links.forEach((l) => {
      if (llOn(l)) {
        l._ll = true;
        llSvg += `<text class="ll" id="ll_${l.id}" text-anchor="middle" visibility="hidden">\u2013</text>`;
      }
    });
    // Raster und Hilfslinien (nur im Layout-Assistenten)
    let gridSvg = '';
    let guideSvg = '';
    if (this._la) {
      if (this._laGrid !== false) gridSvg = `<defs><pattern id="vawgrid" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="0.8" fill="#9e9e9e" opacity="0.55"/></pattern></defs><rect x="0" y="0" width="${VW}" height="${VH}" fill="url(#vawgrid)" pointer-events="none"/>`;
      (this._guides || []).forEach((g) => {
        guideSvg += `<line x1="${g[0]}" y1="${g[1]}" x2="${g[2]}" y2="${g[3]}" stroke="#ff4081" stroke-width="1.2" stroke-dasharray="4 3" pointer-events="none"/>`;
      });
    }
    this._links = links;

    let paths = '';
    let dots = '';
    let lgDefs = '';
    for (const l of links) {
      if (ENG) {
        // Leitung: schwacher Schein darunter (nur bei Fluss), dar\u00fcber die d\u00fcnne Leitung
        paths += `<path id="lb_${l.id}" class="ewb" d="${l.d}" fill="none" stroke="${l.ci}" stroke-width="4" opacity="0"/><path id="l_${l.id}" class="ew${l.sum ? '' : ' es0'}" d="${l.d}" fill="none" stroke="${l.ci}" stroke-width="1.5" opacity="0.55"/>`;
        if (!l.sum) continue;
        let mks = '';
        for (let i = 0; i < OPT.ndot; i++) {
          const sf = i ? '_' + i : '';
          mks += `<circle id="dot_${l.id}${sf}" r="2.8" fill="${l.ca}" visibility="hidden"><animateMotion id="am_${l.id}${sf}" dur="3s" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1" calcMode="linear"><mpath href="#p_${l.id}"/></animateMotion></circle>`;
        }
        l._mk = 'dot';
        dots += `<path id="p_${l.id}" d="${l.d}" fill="none" stroke="none"/>${mks}`;
        continue;
      }
      if (HSE) paths += `<path id="lb_${l.id}" d="${l.d}" fill="none"/>`;
      paths += `<path id="l_${l.id}" d="${l.d}" fill="none" stroke="${l.ca}" stroke-width="2" opacity="0.3"/>`;
      // Partikel nach Quelle: Funken bei Solar/Batterie, Tropfen sonst
      const mkk = OPT.mk === 'particles' ? (['solar', 'battery'].includes(l.a.key) || ['solar', 'battery'].includes(l.b.key) ? 'spark' : 'drop') : OPT.mk;
      l._mk = mkk;
      const part = mkk === 'spark' || mkk === 'drop';
      const mkEnd = mkk === 'dot' ? 'circle' : part ? 'g' : 'path';
      let mks = '';
      for (let i = 0; i < OPT.ndot; i++) {
        const sf = i ? '_' + i : '';
        const mkEl = mkk === 'dot' ? `<circle id="dot_${l.id}${sf}" r="${HSE ? 3.8 : 4.5}"` : part ? `<g id="dot_${l.id}${sf}"` : `<path id="dot_${l.id}${sf}" d="${vawMk(mkk, 5)}"`;
        const body = part ? `<g transform="scale(1.7)">${mkk === 'spark' ? vawSpark(i) : vawDrop()}</g>` : '';
        mks += LIFT
          ? `${mkEl} fill="${l.ca}" visibility="hidden"><g id="am_${l.id}${sf}"></g>${body}</${mkEnd}>`
          : `${mkEl} fill="${l.ca}" visibility="hidden"><animateMotion id="am_${l.id}${sf}" dur="3s" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1" calcMode="linear"${mkk === 'dot' ? '' : ' rotate="auto"'}><mpath href="#p_${l.id}"/></animateMotion>${body}</${mkEnd}>`;
      }
      dots += `<path id="p_${l.id}" d="${l.d}" fill="none" stroke="none"/>${mks}`;
      if (OPT.lgrad) lgDefs += `<linearGradient id="lg_${l.id}" gradientUnits="userSpaceOnUse" x1="${l.a.x}" y1="${l.a.y}" x2="${l.b.x}" y2="${l.b.y}"><stop id="lgs0_${l.id}" offset="0" style="stop-color:${lc(l.a)}"/><stop id="lgs1_${l.id}" offset="1" style="stop-color:${lc(l.b)}"/></linearGradient>`;
    }

    // ---- Kreise ----
    let circles = '';
    let icons = '';
    // Linien als Punktfolgen: Namen neben den Kreisen sollen keine Linie ber\u00fchren
    const lnPts = SCH ? [] : links.map((l) => vawPathPts(l.d)).filter((pp) => pp.length).map((pp) => {
      let x0 = 1e9;
      let y0 = 1e9;
      let x1 = -1e9;
      let y1 = -1e9;
      pp.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
      return { pp, x0, y0, x1, y1 };
    });
    const lnHit = (x0, y0, x1, y1) => lnPts.some((L) => !(L.x1 < x0 || L.x0 > x1 || L.y1 < y0 || L.y0 > y1) && L.pp.some(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1));
    if (ENG) circles = this._engJunctionSvg() + nodes.map((n) => this._engSymSvg(n, false, swBtn)).join('');
    if (HSE) circles = nodes.map((n) => this._hseLabel(n, swBtn)).join('');
    for (const n of SCH ? [] : nodes) {
      const col = n.cfg.color;
      const s = n.dev ? (n.r <= 34 ? 0.7 : 0.85) : 1;
      const lbl = '';
      const hasSoc = n.key === 'battery' && !!n.cfg.soc && !!n.cfg.soc_in_circle;
      const ic = n.cfg.icon_color || col;
      const tc = n.cfg.text_color ? `fill:${n.cfg.text_color};` : '';
      const c2 = n.cfg.export_color || n.cfg.charge_color || '#43a047';
      const top = n.cfg.label_pos === 'top';
      const side = n.cfg.label_pos === 'right' ? 1 : n.cfg.label_pos === 'left' ? -1 : 0;
      const pad = n.pad || 0;
      let ringSvg = '';
      if (n.ring) {
        n.ringC = vawRingLen(SH, n.r, 9);
        ringSvg = `${vawRingEl(SH, n.x, n.y, n.r, 9, 'fill="none" stroke="#888" stroke-width="5" opacity="0.22"')}
          ${vawRingEl(SH, n.x, n.y, n.r, 9, `id="rg_${n.key}" fill="none" stroke="#43a047" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 ${n.ringC}" opacity="0"`)}`;
      } else if (n.groups) {
        n.ringC = vawRingLen(SH, n.r, 9);
        ringSvg = `${vawRingEl(SH, n.x, n.y, n.r, 9, 'fill="none" stroke="#888" stroke-width="5" opacity="0.22"')}
          ${n.groups
            .map((g) => vawRingEl(SH, n.x, n.y, n.r, 9, `id="hs_${g.key}" fill="none" stroke="${vawEsc(g.cfg.color)}" stroke-width="5" stroke-dasharray="0 ${n.ringC}" opacity="0"`))
            .join('\n          ')}`;
      }
      if (n.dev && n.cfg.switch) swBtn(n.key, n.cfg, n.x, n.y, n.r, col);
      if (!ringSvg && n.capRing) {
        n.ringC = vawRingLen(SH, n.r, 9);
        ringSvg = `${vawRingEl(SH, n.x, n.y, n.r, 9, 'fill="none" stroke="#888" stroke-width="5" opacity="0.22"')}
          ${vawRingEl(SH, n.x, n.y, n.r, 9, `id="cg_${n.key}" fill="none" stroke="${n.capRing === 'solar' ? col : '#43a047'}" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 ${n.ringC.toFixed(1)}" opacity="0"`)}`;
      }
      // unter dem Netz-Kreis l\u00e4uft eine Linie (senkrecht: zum Haus, waagrecht: zur Spitze) -> Name links neben die Linie
      const besideLine = n.key === 'grid' && !side && !top && (vert || !!peakCfg);
      // Zone mit Ger\u00e4ten (senkrecht): unter der Zone laufen die Linien zu den Ger\u00e4ten -> Name rechts daneben
      const zoneRight = vert && !!(n.devNodes && n.devNodes.length) && !side && !top;
      let lx = side ? n.x + side * (n.r + 10 + pad) : besideLine ? n.x - 8 : zoneRight ? n.x + 34 : n.x;
      const lan = side > 0 ? 'start' : side < 0 ? 'end' : besideLine ? 'end' : zoneRight ? 'start' : 'middle';
      let ny = side ? n.y + 2 : top ? n.y - n.r - 8 - pad : n.y + n.r + 17 + pad;
      let sy2 = side ? n.y + 17 : top ? n.y - n.r - 22 - pad : n.y + n.r + 32 + pad;
      // Ber\u00fchrt der Name (samt zweiter Zeile) eine Linie, rutscht er ein St\u00fcck weiter:
      // neben dem Kreis nach oben/unten, \u00fcber/unter dem Kreis zur Seite
      if (lnPts.length && !(n.cfg.name === undefined || n.cfg.name === null || n.cfg.name === '')) {
        const FMl = fmOf(n.cfg, n.szf);
        const fsB = 15 * FMl;
        const ww = Math.max(String(n.cfg.name).length * 0.62 * fsB, n.cfg.secondary ? 12 * 0.6 * 11 * FMl : 0);
        const box = (ddx, ddy) => {
          const ax = lx + ddx;
          const x0 = lan === 'start' ? ax : lan === 'end' ? ax - ww : ax - ww / 2;
          const yTop = (n.cfg.secondary ? Math.min(ny, sy2) : ny) + ddy;
          const yBot = (n.cfg.secondary ? Math.max(ny, sy2) : ny) + ddy;
          return [x0 - 4, yTop - 0.8 * fsB - 5, x0 + ww + 4, yBot + 0.25 * fsB + 5];
        };
        if (lnHit(...box(0, 0))) {
          const lim = n.r + 12;
          let got = null;
          for (let k = 1; k * 3 <= lim && !got; k++) {
            for (const sg of [-1, 1]) {
              const d = sg * k * 3;
              const dd = side ? [0, d] : [d, 0];
              if (!lnHit(...box(dd[0], dd[1]))) { got = dd; break; }
            }
          }
          if (got) {
            lx += got[0];
            ny += got[1];
            sy2 += got[1];
          }
        }
      }
      // Z\u00e4hlerstand-Zeilen so platzieren, dass sie nicht \u00fcber Linien laufen:
      // waagrecht -> \u00fcber dem Netz-Kreis; senkrecht -> links/rechts neben der Linie
      let meterSvg = '';
      if (n.key === 'grid' && gridMeter) {
        meterSvg = [0, 1]
          .map((mi) => {
            let mx = lx;
            let my = sy2 + (top ? -1 : 1) * (14 + mi * 13);
            let man = lan;
            if (vert) {
              mx = n.x + (mi === 0 ? -8 : 8);
              man = mi === 0 ? 'end' : 'start';
              my = sy2 + 14;
            } else {
              // waagrecht: \u00fcber dem Netz-Kreis (bzw. \u00fcber dem Ring), dort l\u00e4uft keine Linie und es ist klar,
              // dass die Werte zum Z\u00e4hler und nicht zur 15-Minuten-Spitze geh\u00f6ren
              mx = n.x;
              my = n.y - n.r - 12 - (n.ring ? 12 : 0) - (1 - mi) * 13;
              man = 'middle';
            }
            return `<text id="mt_${mi}" x="${mx}" y="${my}" class="sec" style="text-anchor:${man};font-size:10.5px"></text>`;
          })
          .join('\n          ');
      }
      // Zeilen im Kreis: Leistung, dann nur das, was konfiguriert ist (current, voltage, temperature)
      const kinds = n.four ? ['in', 'out'] : ['p'];
      if (n.cfg.current) kinds.push('a');
      if (n.cfg.voltage) kinds.push('v');
      if (n.cfg.temperature) kinds.push('t');
      if (n.cfg.frequency) kinds.push('f');
      (Array.isArray(n.cfg.extra) ? n.cfg.extra.slice(0, 4) : []).forEach((_, xi) => kinds.push('x' + xi));
      n.lines = kinds;
      const N = kinds.length;
      const sc = n.four ? 1 : s;
      const FM = fmOf(n.cfg, n.szf);
      let step = (N <= 2 ? 17 : N === 3 ? 15 : N === 4 ? 13.5 : 12.5) * sc * FM;
      let first = n.y + 8 * sc * FM - ((N - 1) * step) / 2;
      let iconY = n.y - n.r * (n.r <= 34 ? 0.62 : 0.65);
      let socY = null;
      if (hasSoc) {
        // wie bei den anderen Kreisen: Icon oben, darunter der Ladestand, dann die Werte
        socY = iconY + 10 + 15 * FM;
        first = Math.max(first, socY + 6 + 16 * sc * FM);
        if (N > 1) step = Math.min(step, (n.y + n.r - 14 - first) / (N - 1));
      } else if (N >= 5) {
        // viele Zeilen: unter dem Icon beginnen und enger setzen, Kreis bleibt gleich gro\u00df
        first = Math.max(first, iconY + 22);
        step = Math.min(step, (n.y + n.r - 14 - first) / (N - 1));
      }
      const smallFs = Math.min(n.four ? 11 : 12 * s, Math.max(8, (step * 0.9) / FM)) * FM;
      const body = kinds
        .map((k, i) => {
          const yy = first + i * step;
          if (k === 'p' || k === 'in') return `<text x="${n.x}" y="${yy}" class="p" style="font-size:${(n.four ? 14 : 16 * s) * FM}px;${tc}">\u2013</text>`;
          if (k === 'out') return `<text x="${n.x}" y="${yy}" class="p" style="font-size:${14 * FM}px;fill:${c2}">\u2013</text>`;
          return `<text x="${n.x}" y="${yy}" class="s" style="font-size:${smallFs}px;${tc}">\u2013</text>`;
        })
        .join('\n           ');
      const isz = n.r <= 34 ? 14 : 20;
      icons += `<ha-icon id="i_${n.key}" icon="${vawEsc(n.cfg.icon)}" style="left:${(n.x / VW) * 100}%;top:${(iconY / VH) * 100}%;color:${vawEsc(ic)};--mdc-icon-size:${((isz / VW) * 100).toFixed(3)}cqw"></ha-icon>`;
      let fillSvg = '';
      if ((n.cfg.fill_level !== undefined ? n.cfg.fill_level === true : OPT.fill) && (n.key === 'battery' || n.key === 'solar')) {
        fillSvg = `<clipPath id="fc_${n.key}">${vawShapeEl(SH, n.x, n.y, n.r - 2, '')}</clipPath><rect id="fv_${n.key}" x="${n.x - n.r}" y="${n.y - n.r}" width="${2 * n.r}" height="${2 * n.r}" fill="${col}" fill-opacity="0.22" clip-path="url(#fc_${n.key})" pointer-events="none" style="transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);transition:transform 0.8s ease"/>`;
      }
      let sparkSvg = '';
      n.spE = null;
      if (n.cfg.sparkline !== undefined ? n.cfg.sparkline === true && n.r >= 26 : SPARK && n.r >= 40) {
        const se = vawSparkEnts(n);
        if (se.length) {
          n.spE = se;
          n.spG = { x: n.x - n.r * 0.75, y: n.y + n.r * 0.14, w: n.r * 1.5, h: n.r * 0.48 };
          sparkSvg = `<g class="spk" id="spk_${n.key}" pointer-events="none"><path class="spa" fill="${col}" fill-opacity="0.16" stroke="none"/><path class="spl" fill="none" stroke="${col}" stroke-opacity="0.6" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></g>`;
        }
      }
      // fester Hintergrund au\u00dferhalb der Gruppe: beim Ausgrauen (opacity) scheinen sonst die Linien durch den Kreis
      circles += `
        ${vawShapeEl(SH, n.x, n.y, n.r, 'fill="var(--card-background-color, #fff)"')}
        <g class="node" id="g_${n.key}">
          ${ringSvg}
          ${vawShapeEl(SH, n.x, n.y, n.r, `id="c_${n.key}" fill="var(--card-background-color, #fff)" stroke="${col}" stroke-width="4" style="--gc:${col}"`)}
          ${OPT.grad ? vawShapeEl(SH, n.x, n.y, n.r, `fill="url(#${gradId(col)})" pointer-events="none"`) : ''}
          ${fillSvg}
          ${sparkSvg}
          ${body}
          ${hasSoc ? `<text id="soc_${n.key}" x="${n.x}" y="${socY}" class="p" style="font-size:${14 * FM}px;${tc}"></text>` : ''}
          <text x="${lx}" y="${ny}" class="n" style="text-anchor:${lan}${FM !== 1 ? ';font-size:' + 13 * FM + 'px' : ''}">${vawEsc(n.cfg.name === undefined || n.cfg.name === null ? '' : n.cfg.name)} ${lbl}</text>
          <text id="sec_${n.key}" x="${lx}" y="${sy2}" class="sec" style="text-anchor:${lan}${FM !== 1 ? ';font-size:' + 11 * FM + 'px' : ''}"></text>
          ${meterSvg}
        </g>`;
    }

    // Abzeichen am Kreis (status[].at = Name des Kreises, z. B. "Garage / Keller")
    this._stb = [];
    let stbSvg = '';
    let stbIcons = '';
    stCfg.forEach((o, i) => {
      if (!o.at) return;
      const nd = nodes.find((n) => String(n.cfg.name).toLowerCase() === String(o.at).toLowerCase() || n.key === o.at);
      if (!nd) return;
      const rb = nd.r >= 40 ? 13 : 11;
      // Haus-Ansicht: Abzeichen am Gegenstand selbst, nicht auf der Beschriftung
      const ap = HSE ? this._hseP(...nd.hs.at) : null;
      const bx = ap ? ap[0] - 18 : nd.x - nd.r * 0.74;
      const by0 = ap ? ap[1] - 14 : nd.y - nd.r * 0.68;
      this._stb.push({ i });
      stbSvg += `<g class="stb" id="stb_${i}" data-st="${i}:-1"><circle cx="${bx.toFixed(1)}" cy="${by0.toFixed(1)}" r="${rb + 4}" fill="transparent"/><circle cx="${bx.toFixed(1)}" cy="${by0.toFixed(1)}" r="${rb}" fill="var(--card-background-color, #fff)"/><circle id="stbk_${i}" cx="${bx.toFixed(1)}" cy="${by0.toFixed(1)}" r="${rb}" fill="none" stroke="#888" stroke-width="2.5"/><g id="stbc_${i}" visibility="hidden"><circle cx="${(bx - rb * 0.75).toFixed(1)}" cy="${(by0 - rb * 0.75).toFixed(1)}" r="7" fill="#e53935"/><text id="stbn_${i}" x="${(bx - rb * 0.75).toFixed(1)}" y="${(by0 - rb * 0.75 + 3).toFixed(1)}" style="font-size:9px;font-weight:600;fill:#fff">0</text></g></g>`;
      stbIcons += `<ha-icon id="stbi_${i}" icon="mdi:door-closed" style="left:${(bx / VW) * 100}%;top:${(by0 / VH) * 100}%;color:#888;--mdc-icon-size:${(((rb + 1) / VW) * 100).toFixed(3)}cqw"></ha-icon>`;
    });
    // Kopfzeile links oben: Titel, darunter Datum und Uhrzeit
    const esc = vawEsc;
    const stHdr = stCfg.some((o) => o.show.includes('header'));
    const stInfo = stCfg.some((o) => o.show.includes('info'));
    // Schaltplan: auf Wunsch (engineer.title_block: true) stehen Titel, Datum, Uhrzeit, Werte und
    // Infozeile im Schriftfeld unter dem Plan; sonst Kopf- und Infozeile wie bei den Kreisen
    const engC = ENG && c.engineer && typeof c.engineer === 'object' ? c.engineer : {};
    const TB = ENG && engC.title_block === true;
    this._tbOn = TB;
    // Groesse von Datum und Uhrzeit in der Kopfzeile (datetime_size, Faktor, 1 = 13 px)
    const dtZ = Number(c.datetime_size);
    const dtSt = c.datetime_size !== undefined && c.datetime_size !== '' && !isNaN(dtZ) && dtZ > 0 && dtZ !== 1 ? ` style="font-size:${(13 * Math.max(0.5, Math.min(6, dtZ))).toFixed(1)}px"` : '';
    const hdr = TB
      ? (stHdr ? '<div class="hdr"><div class="hs"></div></div>' : '')
      : c.title || c.date || c.time || stHdr
      ? `<div class="hdr">${c.title || c.date || c.time ? `<div class="hl">${c.title ? `<div class="t">${esc(c.title)}</div>` : ''}${c.date || c.time ? '<div class="dt"' + dtSt + '><span class="hd"></span>' + (c.date && c.time ? ' \u00b7 ' : '') + '<span class="ht"></span></div>' : ''}</div>` : ''}${stHdr ? '<div class="hs"></div>' : ''}</div>`
      : '';
    const defsSvg = gradDefs.size || lgDefs
      ? '<defs>' + [...gradDefs].map(([gc, gi]) => `<radialGradient id="${gi}" cx="35%" cy="28%" r="80%"><stop offset="0" style="stop-color:${gc};stop-opacity:0.22"/><stop offset="1" style="stop-color:${gc};stop-opacity:0.03"/></radialGradient>`).join('') + lgDefs + '</defs>'
      : '';
    const I0 = c.info && typeof c.info === 'object' ? c.info : {};
    const infoOn = TB || !!(stInfo || I0.autarky || I0.self_consumption || I0.battery_time || I0.co2_entity || I0.co2 || (Array.isArray(I0.items) && I0.items.length) || (c.grid && c.grid.price));
    this._infoOn = infoOn;
    // Schriftfeld: erste Zeile fest (Titel, Datum, Uhrzeit, in Betrieb, autark), danach Wetter und Infozeile
    let tbHtml = '';
    let tbRows = 0;
    if (TB) {
      const nX = (this._engWx() || !this._realHass ? 1 : 0) + (I0.self_consumption ? 1 : 0) + (I0.battery_time ? 1 : 0) + (I0.co2_entity || I0.co2 ? 1 : 0) + (c.grid && c.grid.price ? 1 : 0) + (Array.isArray(I0.items) ? Math.min(8, I0.items.length) : 0) + stCfg.filter((o) => o.show.includes('info')).length;
      tbRows = 1 + Math.ceil(nX / 6);
      const cell = (lbl, id, cls) => `<div class="tbc${cls ? ' ' + cls : ''}"><div class="tbl">${esc(lbl)}</div><div class="tbv"${id ? ` id="${id}"` : ''}>${id ? '\u2013' : ''}</div></div>`;
      const ttl = c.title === undefined || c.title === null || c.title === '' ? vawT('Energiefluss') : String(c.title);
      tbHtml = `<div class="tbw"><div class="tb">`
        + `<div class="tbc tt"><div class="tbl">${vawT('Titel')}</div><div class="tbv">${esc(ttl)}</div></div>`
        + cell(vawT('Datum'), 'tb_date') + cell(vawT('Uhrzeit'), 'tb_time') + cell(vawT('In Betrieb'), 'tb_load') + cell(vawT('Autark'), 'tb_aut')
        + '<div class="tbx info"></div></div></div>';
    }
    const viewsL = this._views || [];
    const tabsHtml = viewsL.length > 1
      ? `<div class="tabs">${viewsL.map((v, i) => `<button class="tab${i === this._vi ? ' on' : ''}" data-vi="${i}">${v.icon ? `<ha-icon icon="${esc(v.icon)}"></ha-icon>` : ''}<span>${esc(v.name || vawT('Ansicht {0}', i + 1))}</span></button>`).join('')}</div>`
      : '';
    const laYaml = () => {
      const P = this._pos || {};
      const ks = Object.keys(P).filter((k) => vawPosUsed(P[k]));
      const vn = viewsL.length > 1 && viewsL[this._vi] ? vawT('# in Ansicht "{0}" (unter views) einfuegen', viewsL[this._vi].name || this._vi + 1) + '\n' : '';
      const ind = SCH ? '    ' : '  ';
      const one = (k) => {
        const q = P[k];
        if (Array.isArray(q.c1) && Array.isArray(q.c2)) return `${ind}${k}: {c1: [${q.c1[0]}, ${q.c1[1]}], c2: [${q.c2[0]}, ${q.c2[1]}]}`;
        const wh = q.w || q.h ? `, w: ${q.w || 0}, h: ${q.h || 0}` : '';
        return `${ind}${k}: {x: ${q.x || 0}, y: ${q.y || 0}${wh}}`;
      };
      // Schaltplan: eigene Positionen unter engineer.positions
      if (SCH) return vn + (ENG ? 'engineer' : 'house') + ':\n' + (ks.length ? '  positions' + (HSE && this._hsM.cut ? '_cutaway' : '') + ':\n' + ks.map(one).join('\n') : '  positions: {}');
      return vn + (ks.length ? 'positions:\n' + ks.map(one).join('\n') : 'positions: {}');
    };
    this._laYamlText = laYaml;
    // Positionen gelten je Fenster-Ausrichtung: Knopf, der sie in die andere uebernimmt
    const laOth = vawT(this._orient() === 'v' ? 'quer' : 'hochkant');
    const laHtml = (c.layout_assistant === true ? `<div class="labtn${this._la ? ' on' : ''}" data-act="la" title="${vawT('Layout bearbeiten')}"><ha-icon icon="mdi:cursor-move"></ha-icon></div>` : '')
      + (this._la ? `${this._laTxt ? `<textarea class="lat" readonly>${esc(laYaml())}</textarea>` : ''}<div class="labar"><span>${ENG ? vawT('Symbole ziehen') : HSE ? vawT('Beschriftungen ziehen') : vawT('Kreise ziehen')}${this._posShared() ? ' · <b class="lawarn">' + vawT('Eine andere Karte nutzt denselben Speicherplatz: layout_id setzen') + '</b>' : ''}</span><button data-act="lagrid">${vawT(this._laGrid === false ? 'Raster aus' : 'Raster an')}</button><button data-act="laflip" title="${vawT('Diese Anordnung auch f\u00fcr {0} \u00fcbernehmen', laOth)}">${this._laFlip ? vawT('\u00dcbernommen') : vawT('f\u00fcr {0} \u00fcbernehmen', laOth)}</button><button data-act="laundo"${this._laU && this._laU.length ? '' : ' disabled'} title="${vawT('Letzten Schritt zur\u00fccknehmen')}">${vawT('R\u00fcckg\u00e4ngig')}</button><button data-act="lareset" title="${vawT('Alle Positionen dieser Ansicht und Ausrichtung verwerfen')}">${vawT('Zur\u00fccksetzen')}</button><button data-act="lacopy">YAML</button><button data-act="ladone">${vawT('Fertig')}</button></div>` : '');
    const ttHrs = this._ttHours();
    const ttHtml = c.time_travel === true
      ? (this._ttOn
        ? `<div class="ttbar"><input type="range" class="tts" min="0" max="${ttHrs * 60}" step="5" value="${ttHrs * 60 - (this._ttMin || 0)}"><span class="ttl">${this._ttLabel(this._ttMin || 0)}</span><button data-act="ttnow">${vawT('Jetzt')}</button><div class="ttx" data-act="tt" title="${vawT('Schlie\u00dfen')}"><ha-icon icon="mdi:close"></ha-icon></div></div>`
        : `<div class="ttbtn" data-act="tt" title="${vawT('Zeitreise')}"><ha-icon icon="mdi:history"></ha-icon></div>`)
      : '';
    // Harte Klammer: waehrend eines Zugs bekommt die Zeichenflaeche exakt die Masse des
    // letzten ruhenden Durchlaufs. Im Vollbild sitzt der Inhalt mittig - dort verschiebt
    // schon eine Aenderung von wenigen Pixeln die ganze Karte.
    if (this._drag) {
      if (this._vwFin !== undefined) VW = this._vwFin;
      if (this._vhFin !== undefined) VH = this._vhFin;
    } else {
      this._vwFin = VW;
      this._vhFin = VH;
    }
    // Endgueltige Masse der Zeichenflaeche: _update setzt damit Symbol und Text der Status-Kreise
    this._stVW = VW;
    this._stVH = VH;
    this._stSH = SH;
    // Haus-Ansicht: Szene und Geraete (Symbole liegen als HTML ueber der Zeichnung)
    let hseSvg = '';
    let hseDev = '';
    let hsePk = '';
    if (HSE && !SO) {
      this._hsVW = VW;
      this._hsVH = VH;
      this._hsIcons = '';
      this._hsLs = null;
      hseSvg = this._hseScene(by, kidsCfg.length);
      if (this._hsM.list) hseDev += this._hseList();
      if (this._hsM.tiles) hseDev += this._hseTiles(swBtn);
      icons += this._hsIcons;
      hsePk = this._hsePicker();
    }
    const extraH = (hdr ? (TB ? 48 : 64) : 0) + (TB ? 40 + tbRows * 84 : infoOn ? 46 : 0) + (tabsHtml ? 40 : 0);
    // Im Vollbild haengt die Breite der Zeichenflaeche am Seitenverhaeltnis und der Inhalt ist
    // mittig gesetzt: aendert es sich beim Ziehen, wandert alles senkrecht. Also festhalten.
    const arNow = VW / VH;
    if (!this._drag) this._arHold = arNow;
    const arUse = this._drag && this._arHold ? this._arHold : arNow;
    // Stil einmal anlegen und teilen statt bei jedem Neuaufbau neu einzulesen (alte Browser: wie bisher als <style>)
    const sheet = vawSheet();
    if (sheet && this.shadowRoot.adoptedStyleSheets[0] !== sheet) this.shadowRoot.adoptedStyleSheets = [sheet];
    this.shadowRoot.innerHTML = `
      ${sheet ? '' : '<style>' + VAW_CSS + '</style>'}
      <ha-card class="${c.fullscreen_button === false ? '' : 'hasfs'}${OPT.zoom ? ' haszm' : ''}${hdr || infoOn ? ' hasx' : ''}${this._la ? ' la' : ''}${c.layout_assistant === true ? ' hasla' : ''}${c.time_travel === true ? ' hastb' : ''}${c.time_travel === true && this._ttOn ? ' hastt' : ''}${this._ttOn ? ' tton' : ''}${OPT.grad && !SCH ? ' grad' : ''}${OPT.glow && !SCH ? ' glow' : ''}${OPT.tap ? ' tap' : ''}${ENG ? ' eng' : ''}${HSE ? ' hse' : ''}${OPT.ns !== 1 ? ' nsc' : ''}" style="--ar:${arUse.toFixed(4)};--extra:${extraH}px;--ns:${OPT.ns};--vaw-lim:${this._lim.color};--calm-dim:${c.calm && c.calm.dim !== undefined && !isNaN(Number(c.calm.dim)) ? Math.max(0.2, Math.min(1, Number(c.calm.dim))) : 0.75}">
        ${hdr}
        ${tabsHtml}
        <div class="wrap${OPT.zoom ? ' zm' : ''}">
          <div class="zi">
            <svg viewBox="0 0 ${VW} ${VH}">${defsSvg}${ENG && !SO ? this._engSheetSvg(VW, VH) : ''}${hseSvg}${gridSvg}${SO ? '<g style="display:none">' : ''}${frameSvg}${paths}${LIFT ? '<g style="display:none">' + dots + '</g>' : dots}${circles}${hseDev}${kidSvg}${llSvg}${SO ? '' : stSvg}${swSvg}${stbSvg}${zfSvg}${lnhSvg}${SO ? '</g>' + stSvg : ''}${swSvgSt}${guideSvg}</svg>
            ${SO ? '<div style="display:none">' + icons + stbIcons + '</div>' + stIcons : icons + stIcons + stbIcons}
          </div>${hsePk}
        </div>
        ${OPT.zoom ? `<div class="zbtns${c.fullscreen_button === false ? ' nofs' : ''}"><div class="zb zr" data-z="r" title="${vawT('Zoom zur\u00fccksetzen')}"><ha-icon icon="mdi:fit-to-screen-outline"></ha-icon></div><div class="zb" data-z="-" title="${vawT('Verkleinern')}"><ha-icon icon="mdi:magnify-minus-outline"></ha-icon></div><div class="zb" data-z="+" title="${vawT('Vergr\u00f6\u00dfern')}"><ha-icon icon="mdi:magnify-plus-outline"></ha-icon></div></div>` : ''}
        ${TB ? tbHtml : infoOn ? '<div class="info"></div>' : ''}
        ${c.fullscreen_button === false ? '' : `<div class="fsbtn" title="${vawT('Vollbild')}"><ha-icon icon="mdi:fullscreen"></ha-icon></div>`}
        ${laHtml}
        ${ttHtml}
      </ha-card>`;
    this._hsLift = null;
    if (LIFT) this._hseLift(VW, VH);
    this._applyBg();
    this._applyLook();
    this._iconFix(this.shadowRoot);
    this._links.forEach((l) => {
      if (!l._ll) return;
      const p = this.shadowRoot.getElementById('l_' + l.id);
      const t = this.shadowRoot.getElementById('ll_' + l.id);
      if (!p || !t || !p.getTotalLength) return;
      try {
        const q = p.getPointAtLength(p.getTotalLength() * 0.5);
        t.setAttribute('x', q.x.toFixed(1));
        t.setAttribute('y', (q.y - 5).toFixed(1));
      } catch (er) { /* ohne Label-Position */ }
    });
    this._spDirty = true;
    // Skalierung der Zahlen um den eigenen Mittelpunkt (Ursprung in Nutzereinheiten, funktioniert auch in Safari)
    this.shadowRoot.querySelectorAll('svg text.p').forEach((t) => {
      const x = t.getAttribute('x');
      const y = t.getAttribute('y');
      if (x !== null && y !== null) t.style.transformOrigin = x + 'px ' + y + 'px';
    });
    const sr0 = this.shadowRoot;
    sr0.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => {
      this._vi = Number(b.getAttribute('data-vi')) || 0;
      try { localStorage.setItem('flow-card-vaw-view:' + this._viewList().map((v) => v.name).join('|'), String(this._vi)); } catch (e) { /* ignorieren */ }
      if (this._z) { this._z.s = 1; this._z.x = 0; this._z.y = 0; }
      this._applyCfg();
    }));
    const taEl = sr0.querySelector('.lat');
    if (taEl) {
      taEl.focus();
      taEl.select();
    }
    if (!this._laInit) {
      this._laInit = true;
      const pt = (e) => {
        const svg = sr0.querySelector('svg');
        const m = svg && svg.getScreenCTM();
        if (!m) return null;
        const p = svg.createSVGPoint();
        p.x = e.clientX;
        p.y = e.clientY;
        const q = p.matrixTransform(m.inverse());
        return [q.x, q.y];
      };
      this._laMv = (e) => {
        const d = this._drag;
        if (!d) return;
        const p = pt(e);
        if (!p) return;
        const cl = (v) => Math.max(-2000, Math.min(2000, Math.round(v)));
        // Linien-Ecke: setzt genau diesen rechten Winkel, die andere Ecke bleibt stehen
        if (d.cn) {
          const gr = (v) => (this._laGrid === false ? Math.round(v) : Math.round(v / 10) * 10);
          const nx = gr(d.ox + p[0] - d.sx);
          const ny = gr(d.oy + p[1] - d.sy);
          const cur = this._pos[d.key] || {};
          const keep = d.cn === 1 ? cur.c2 || d.other : cur.c1 || d.other;
          this._pos[d.key] = d.cn === 1 ? { c1: [nx, ny], c2: [keep[0], keep[1]] } : { c1: [keep[0], keep[1]], c2: [nx, ny] };
          this._guides = [];
          if (!this._laRaf) this._laRaf = requestAnimationFrame(() => { this._laRaf = 0; this._render(); });
          return;
        }
        // Zonenrahmen: bewegt bzw. vergroessert nur sich selbst, die Kreise bleiben stehen
        if (d.zf) {
          const gr = (v) => (this._laGrid === false ? Math.round(v) : Math.round(v / 10) * 10);
          const dx = gr(p[0] - d.sx);
          const dy = gr(p[1] - d.sy);
          const h = d.handle;
          let x = d.ox;
          let y = d.oy;
          let w = d.ow;
          let hh = d.oh;
          if (!h) {
            x += dx;
            y += dy;
          } else {
            if (h === 'nw' || h === 'sw') { x += dx; w -= dx; } else { w += dx; }
            if (h === 'nw' || h === 'ne') { y += dy; hh -= dy; } else { hh += dy; }
          }
          // Mindestgroesse 60, damit der Rahmen greifbar bleibt
          w = Math.max(60 - d.bw, w);
          hh = Math.max(60 - d.bh, hh);
          this._guides = [];
          this._pos[d.key] = { x: cl(x), y: cl(y), w: cl(w), h: cl(hh) };
          if (!this._laRaf) this._laRaf = requestAnimationFrame(() => { this._laRaf = 0; this._render(); });
          return;
        }
        let nx = d.ox + p[0] - d.sx;
        let ny = d.oy + p[1] - d.sy;
        this._guides = [];
        if (d.bx !== null && d.bx !== undefined) {
          // Raster (10) und Einrasten an der Mitte anderer Kreise mit Hilfslinien
          let ax = d.bx + nx;
          let ay = d.by + ny;
          if (this._laGrid !== false) {
            ax = Math.round(ax / 10) * 10;
            ay = Math.round(ay / 10) * 10;
          }
          const others = Object.keys(this._abs || {}).filter((k) => k !== d.key && k.indexOf('ln_') !== 0 && (!this._so || k.indexOf('st_') === 0)).map((k) => this._abs[k]);
          let gx = null;
          let gy = null;
          others.forEach((o) => {
            if (Math.abs(ax - o.x) <= 6 && (gx === null || Math.abs(ax - o.x) < Math.abs(ax - gx.x))) gx = o;
            if (Math.abs(ay - o.y) <= 6 && (gy === null || Math.abs(ay - o.y) < Math.abs(ay - gy.y))) gy = o;
          });
          if (gx) ax = gx.x;
          if (gy) ay = gy.y;
          if (gx) this._guides.push([ax, Math.min(ay, gx.y) - 20, ax, Math.max(ay, gx.y) + 20]);
          if (gy) this._guides.push([Math.min(ax, gy.x) - 20, ay, Math.max(ax, gy.x) + 20, ay]);
          nx = ax - d.bx;
          ny = ay - d.by;
        }
        // Status-Kreise: nie ueber den oberen Rand hinaus (sonst abgeschnitten)
        const abD = this._abs && this._abs[d.key];
        if (abD && d.key.indexOf('st_') === 0 && d.by !== null && d.by !== undefined && d.by + ny < abD.r + 4) ny = abD.r + 4 - d.by;
        this._pos[d.key] = { x: cl(nx), y: cl(ny) };
        if (!this._laRaf) this._laRaf = requestAnimationFrame(() => { this._laRaf = 0; this._render(); });
      };
      this._laUp = () => {
        window.removeEventListener('pointermove', this._laMv);
        window.removeEventListener('pointerup', this._laUp);
        window.removeEventListener('pointercancel', this._laUp);
        this._drag = null;
        this._guides = [];
        // Nur angetippt, nichts bewegt: den gemerkten Schritt wieder verwerfen
        if (this._laU && this._laU.length && this._laU[this._laU.length - 1] === JSON.stringify(this._pos || {})) this._laU.pop();
        this._posSave();
        this._render();
      };
      sr0.addEventListener('pointerdown', (e) => {
        if (!this._la) return;
        const zf = e.target.closest ? e.target.closest('rect.zf, rect.zfh') : null;
        if (zf) {
          e.stopPropagation();
          e.preventDefault();
          const p0 = pt(e);
          if (!p0) return;
          const zk = zf.getAttribute('data-zf');
          const key = 'zf_' + zk;
          const cur = (this._pos && this._pos[key]) || {};
          const ab = (this._zfAbs && this._zfAbs[key]) || { bw: 0, bh: 0 };
          this._pos = this._pos || {};
          this._laPush();
          this._drag = {
            key,
            zf: true,
            handle: zf.classList.contains('zfh') ? zf.getAttribute('data-h') : null,
            sx: p0[0],
            sy: p0[1],
            ox: Number(cur.x) || 0,
            oy: Number(cur.y) || 0,
            ow: Number(cur.w) || 0,
            oh: Number(cur.h) || 0,
            bw: ab.bw || 0,
            bh: ab.bh || 0,
          };
          window.addEventListener('pointermove', this._laMv);
          window.addEventListener('pointerup', this._laUp);
          window.addEventListener('pointercancel', this._laUp);
          return;
        }
        const lh = e.target.closest ? e.target.closest('circle.lnh') : null;
        if (lh) {
          e.stopPropagation();
          e.preventDefault();
          const p1 = pt(e);
          if (!p1) return;
          const lid = lh.getAttribute('data-ln');
          const cn = Number(lh.getAttribute('data-c')) === 2 ? 2 : 1;
          const key = 'ln_' + lid;
          const g = (this._lnG && this._lnG[lid]) || null;
          if (!g) return;
          this._pos = this._pos || {};
          this._laPush();
          const mine = cn === 1 ? g[0] : g[1];
          const other = cn === 1 ? g[1] : g[0];
          this._drag = {
            key,
            cn,
            other: [other[0], other[1]],
            sx: p1[0],
            sy: p1[1],
            ox: mine[0],
            oy: mine[1],
            bx: null,
            by: null,
          };
          window.addEventListener('pointermove', this._laMv);
          window.addEventListener('pointerup', this._laUp);
          window.addEventListener('pointercancel', this._laUp);
          return;
        }
        const g = e.target.closest ? e.target.closest('g.node, g.stc, g.kid') : null;
        if (!g || !g.id || (g.id.indexOf('g_') !== 0 && g.id.indexOf('stc_') !== 0 && g.id.indexOf('kg_') !== 0)) return;
        e.stopPropagation();
        e.preventDefault();
        const p = pt(e);
        if (!p) return;
        const key = g.id.indexOf('stc_') === 0 ? 'st_' + g.id.slice(4) : g.id.indexOf('kg_') === 0 ? g.id.slice(3) : g.id.slice(2);
        const cur = (this._pos && this._pos[key]) || {};
        this._pos = this._pos || {};
        const ab = (this._abs && this._abs[key]) || null;
        this._laPush();
        this._drag = { key, sx: p[0], sy: p[1], ox: Number(cur.x) || 0, oy: Number(cur.y) || 0, bx: ab ? ab.x - (Number(cur.x) || 0) : null, by: ab ? ab.y - (Number(cur.y) || 0) : null };
        window.addEventListener('pointermove', this._laMv);
        window.addEventListener('pointerup', this._laUp);
        window.addEventListener('pointercancel', this._laUp);
      }, true);
      sr0.addEventListener('pointerdown', (e) => {
        const t = e.target;
        if (t && t.classList && t.classList.contains('tts')) this._ttDrag = true;
      }, true);
      // Ende des Zugs am Zeitreise-Regler: wird in connectedCallback am Fenster angemeldet
      // (hier nur einmal je Karte ausgefuehrt - nach dem Wechsel der Dashboard-Ansicht fehlte er sonst)
      sr0.addEventListener('input', (e) => {
        const t = e.target;
        if (!t || !t.classList || !t.classList.contains('tts')) return;
        const back = Math.max(0, Number(t.max) - Number(t.value));
        const lb = sr0.querySelector('.ttl');
        if (lb) lb.textContent = this._ttLabel(back);
        this._ttGo(back);
      });
      sr0.addEventListener('click', (e) => {
        const b = e.target.closest ? e.target.closest('[data-act]') : null;
        if (b) {
          e.stopPropagation();
          const a = b.getAttribute('data-act');
          if (a === 'la') {
            this._la = !this._la;
            this._laTxt = false;
          } else if (a === 'tt') {
            this._ttOn = !this._ttOn;
            this._ttMin = 0;
            this._ttSeq = (this._ttSeq || 0) + 1;
            if (!this._ttOn) {
              this._ttOver = null;
              if (this._realHass) this._hass = this._realHass;
            }
          } else if (a === 'ttnow') {
            this._ttMin = 0;
            this._ttSeq = (this._ttSeq || 0) + 1;
            this._ttOver = null;
            if (this._realHass) this._hass = this._realHass;
          } else if (a === 'ladone') {
            this._la = false;
            this._laTxt = false;
          } else if (a === 'lagrid') {
            this._laGrid = this._laGrid === false;
          } else if (a === 'laflip') {
            this._posCopyOther();
          } else if (a === 'laundo') {
            this._laUndo();
          } else if (a === 'lareset') {
            this._laPush();
            this._posSave(true);
            this._applyCfg();
          } else if (a === 'lacopy') {
            this._laTxt = true;
            try { navigator.clipboard.writeText(this._laYamlText()); } catch (er) { /* Textfeld zum Kopieren wird angezeigt */ }
          }
          this._render();
        } else if (this._la && e.target.closest && e.target.closest('g.node, g.stc, g.kid, rect.zf, rect.zfh, circle.lnh')) {
          e.stopPropagation();
        }
      }, true);
    }
    const fsb = this.shadowRoot.querySelector('.fsbtn');
    if (fsb) fsb.addEventListener('click', () => this._toggleFs());
    // Antippen: \u00f6ffnet den Verlauf (more-info) des passenden Sensors
    const svgEl = this.shadowRoot.querySelector('svg');
    if (svgEl) {
      const onTap = (e) => {
        const sw = e.target.closest ? e.target.closest('g.sw') : null;
        if (sw) {
          e.stopPropagation();
          this._toggleSw(sw.getAttribute('data-sw'));
          return;
        }
        const sg = e.target.closest ? e.target.closest('g.stc, g.stb') : null;
        if (sg) {
          e.stopPropagation();
          this._stClick(sg.getAttribute('data-st'));
          return;
        }
        // Haus-Ansicht: Saugroboter
        if (e.target.closest && e.target.closest('[data-hv]')) {
          e.stopPropagation();
          const vc = this._hseVac();
          if (vc && OPT.tap) this._moreInfo(vc.entity);
          return;
        }
        // Haus-Ansicht: Nadel ueber dem Auto, oeffnet Standort oder Ladestand
        if (e.target.closest && e.target.closest('[data-hcp]')) {
          e.stopPropagation();
          const cc = (this._nodes.find((n) => n.key === 'car') || {}).cfg || {};
          if (OPT.tap) this._moreInfo(cc.distance || cc.soc || cc.power);
          return;
        }
        // Haus-Ansicht: Garagentor schalten
        if (e.target.closest && e.target.closest('[data-hg]')) {
          e.stopPropagation();
          this._hseGarTap();
          return;
        }
        if (!OPT.tap) return;
        // Haus-Ansicht: Antippen des Gegenstands wirkt wie auf seine Beschriftung
        const hd = e.target.closest ? e.target.closest('[data-hd]') : null;
        if (hd) {
          const [di, ki] = hd.getAttribute('data-hd').split('.');
          const dv = (this._hsDev || [])[Number(di)];
          const de = dv ? this._tapEntity(ki === undefined ? (dv.o.power ? dv.o : dv.ch[0]) : dv.ch[Number(ki)]) : null;
          if (de) this._moreInfo(de);
          return;
        }
        const hk = e.target.closest ? e.target.closest('[data-hk]') : null;
        if (hk) {
          const hn = this._nodes.find((n) => n.key === hk.getAttribute('data-hk'));
          const he = hn ? this._tapEntity(hn.cfg) : null;
          if (he) this._moreInfo(he);
          return;
        }
        const g = e.target.closest ? e.target.closest('g.node, g.kid') : null;
        if (!g) return;
        let ent = null;
        if (g.classList.contains('node')) {
          const idx = Array.prototype.indexOf.call(svgEl.querySelectorAll('g.node'), g);
          const nd = this._hsLift ? this._nodes.find((n) => 'g_' + n.key === g.id) : this._nodes[idx];
          if (nd) ent = nd.key === 'car' && this._hsGo && this._hsGr ? this._hsGr.entity : this._tapEntity(nd.cfg);
        } else {
          const kid = (this._kids || []).find((k) => 'kg_' + k.id === g.id);
          if (kid) ent = this._tapEntity(kid.o);
        }
        if (ent) this._moreInfo(ent);
      };
      svgEl.addEventListener('click', onTap);
      if (this._hsLift) this._hsLift.box.addEventListener('click', onTap);
    }
    // Haus-Ansicht: Geraete-Darstellung waehlen
    const hpk = this.shadowRoot.querySelector('.hpk');
    if (hpk) {
      hpk.querySelector('.hpb').addEventListener('click', (e) => { e.stopPropagation(); hpk.classList.toggle('open'); });
      hpk.querySelectorAll('[data-hp]').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const k = this._posKeyBase();
        (this._hsPick = this._hsPick || {})[k] = b.getAttribute('data-hp');
        try { localStorage.setItem('flow-card-vaw-house:' + k, this._hsPick[k]); } catch (er) { /* gilt dann bis zum Neuladen */ }
        this._applyCfg();
      }));
      this.shadowRoot.querySelector('ha-card').addEventListener('click', () => hpk.classList.remove('open'));
    }
    const infoEl0 = this.shadowRoot.querySelector('.info');
    if (infoEl0) {
      infoEl0.addEventListener('click', (e) => {
        const sw0 = e.target.closest ? e.target.closest('[data-stsw]') : null;
        if (sw0) return this._stSwClick(sw0.getAttribute('data-stsw'));
        const st0 = e.target.closest ? e.target.closest('[data-st]') : null;
        if (st0) return this._stClick(st0.getAttribute('data-st'));
        const ch = e.target.closest ? e.target.closest('[data-e]') : null;
        if (ch && OPT.tap) this._moreInfo(ch.getAttribute('data-e'));
      });
    }
    const hsEl0 = this.shadowRoot.querySelector('.hs');
    if (hsEl0) {
      hsEl0.addEventListener('click', (e) => {
        const sw1 = e.target.closest ? e.target.closest('[data-stsw]') : null;
        if (sw1) return this._stSwClick(sw1.getAttribute('data-stsw'));
        const sp = e.target.closest ? e.target.closest('[data-st]') : null;
        if (sp) this._stClick(sp.getAttribute('data-st'));
      });
    }
    this._setupZoom(OPT);
    this._applyFs();
    if (this._hass) this._update();
  }

  // ================= Schaltplan (layout: engineer) =================
  // Farben der Symbole und Leitungen; engineer.colors ueberschreibt einzelne davon
  _engColors() {
    const d = {
      solar: '#7bdc7e',
      battery: '#f0646e',
      grid: '#5b9cf5',
      inverter: 'var(--primary-text-color, #e6edf7)',
      home: '#f2b544',
      meter: '#a78bfa',
      load: '#f2b544',
      idle: 'var(--primary-text-color, #dfe6f1)',
      wire: 'var(--secondary-text-color, #c3cee0)',
      ok: '#7bdc7e',
      warn: '#f2b544',
      alert: '#ff5c5c',
    };
    const u = this._c && this._c.engineer && this._c.engineer.colors;
    if (u && typeof u === 'object') Object.keys(d).forEach((k) => { if (vawSafeCss(u[k])) d[k] = u[k]; });
    return d;
  }

  // halbe Breite eines Symbols: dort setzt die Leitung an
  // side 1 = rechte Seite: der Netzstecker hat rechts keine Leitung, dort setzt sie an den Stiften an
  _engHw(sym, small, side) {
    const w = (side === 1 && sym === 'plug' ? 11 : null) || { pv: 26, battery: 30, inverter: 28, pylon: 21, house: 25, meter: 28, board: 28, car: 27, resistor: 26, resistor_iec: 26, socket: 26, plug: 26, box: 26, lamp: 24, motor: 24, heat: 26 }[sym] || 26;
    return small ? Math.round(w * 0.72) : w;
  }

  // Grundsymbol fuer Verbraucher: engineer.load_symbol (resistor, resistor_iec, socket, plug, box)
  _engLoadSym() {
    const s = String((this._c && this._c.engineer && this._c.engineer.load_symbol) || '').toLowerCase();
    return VAW_ENG_LOADS.indexOf(s) >= 0 ? s : 'resistor';
  }

  // Symbol eines Verbrauchers: symbol (resistor, resistor_iec, socket, plug, box, car, lamp, motor, heat, meter, board),
  // sonst nach Icon/Name (Auto, Lampe, Motor), sonst das Grundsymbol
  _engSymOf(d, def) {
    const s = String((d && d.symbol) || '').toLowerCase();
    if (VAW_ENG_SYM[s] && s !== 'pv' && s !== 'battery' && s !== 'pylon' && s !== 'house' && s !== 'inverter') return s;
    const ic = String((d && d.icon) || '').toLowerCase();
    const nm = String((d && d.name) || '').toLowerCase();
    if (/car|ev-station|ev-plug|charging-station/.test(ic) || /wallbox|e-auto|ladestation|\bauto\b|\bev\b/.test(nm)) return 'car';
    if (/lightbulb|lamp|ceiling-light|floor-lamp|led-strip/.test(ic)) return 'lamp';
    if (/fan|pump|motor|engine/.test(ic)) return 'motor';
    return def || this._engLoadSym();
  }

  // Anordnung: Quellen links, Wechselrichter, dann Netz ueber Haus, rechts davon Spalten fuer
  // Zonen, Geraete und Untergeraete. Jede Spalte wird von oben nach unten ohne Ueberlappung gefuellt.
  _engPlace(x) {
    const { c, nodes, devs, zones, kidListOf, kidsCfg, batKidsCfg, gridPhCfg, peakCfg, gridMeter } = x;
    const E = (this._ecol = this._engColors());
    const COL = 172;
    const ROW = 110;
    const KROW = 88;
    const hasS = !!c.solar;
    const hasB = !!c.battery;
    const hasG = !!c.grid;
    const src = hasS || hasB;
    const invOn = src && c.inverter !== false;
    const obj = (o) => (o && typeof o === 'object' ? o : {});
    const mk = (key, cfg, def, sym) => ({ key, x: 0, y: 0, r: 22, szf: 1, cfg: { ...def, ...obj(cfg) }, eng: { sym, kids: [], ann: [] } });
    const grid = hasG ? mk('grid', c.grid, { name: vawT('Netz'), icon: 'mdi:transmission-tower', color: E.grid }, 'pylon') : null;
    const solar = hasS ? mk('solar', c.solar, { name: vawT('Solar'), icon: 'mdi:solar-power', color: E.solar }, 'pv') : null;
    const bat = hasB ? mk('battery', c.battery, { name: vawT('Batterie'), icon: 'mdi:battery', color: E.battery }, 'battery') : null;
    const inv = invOn ? mk('inverter', c.inverter, { name: vawT('Wechselrichter'), icon: 'mdi:sine-wave', color: E.inverter }, 'inverter') : null;
    const home = mk('home', c.home, { name: vawT('Haus'), icon: 'mdi:home', color: E.home }, 'house');
    // Spalten und Zeilen (yH = Haus, darueber das Netz)
    const xS = 0;
    // ohne Wechselrichter-Symbol liegen zwei Schienen zwischen den Spalten: etwas mehr Platz
    const xGH = invOn ? xS + 2 * COL : xS + Math.round(1.5 * COL);
    const yH = 0;
    const yT = -ROW;
    const yIn = hasG ? -ROW / 2 : yH;
    home.x = xGH;
    home.y = yH;
    if (grid) {
      grid.x = src ? xGH : xS;
      grid.y = src ? yT : yH;
    }
    if (solar && bat) {
      solar.y = yT;
      bat.y = yH;
    } else if (solar) solar.y = yIn;
    else if (bat) bat.y = yIn;
    if (solar) solar.x = xS;
    if (bat) bat.x = xS;
    if (inv) {
      inv.x = xS + COL;
      inv.y = solar && bat ? -ROW / 2 : yIn;
    }
    [grid, solar, bat, inv, home].forEach((n) => { if (n) nodes.push(n); });
    this._home = home;
    // Panels und einzelne Batterien: kleine Symbole links neben ihrer Quelle
    let lastY = -1e9;
    [[solar, kidsCfg, 'solar_c', 'pv', 'power'], [bat, batKidsCfg, 'bat_c', 'battery', 'soc']].forEach(([p, list, pre, sym, key]) => {
      if (!p || !list.length) return;
      const n = list.length;
      let y0 = p.y - ((n - 1) * KROW) / 2;
      if (y0 < lastY + KROW) y0 = lastY + KROW;
      p.eng.kids = list.map((raw, i) => ({ id: pre + i, o: typeof raw === 'string' ? { [key]: raw } : { ...raw }, dx: -0.8 * COL, dy: y0 + i * KROW - p.y, sym, small: true }));
      lastY = y0 + (n - 1) * KROW;
    });
    // Netz: 15-Minuten-Spitze als Zaehler-Symbol daneben, Phasen als Textzeile darunter
    if (grid && peakCfg) grid.eng.kids = [{ id: 'peak_c0', o: { ...peakCfg, name: peakCfg.name || vawT('Spitze 15 min') }, dx: src ? COL : -COL, dy: 0, sym: 'meter', peak: true }];
    if (grid) grid.eng.ann = gridPhCfg.map((o, i) => ({ id: 'gph_' + i, o }));
    // Belegung je Spalte (Spalte 1 = rechts neben dem Haus)
    const occ = {};
    const hit = (items, y) => items.some(([ci, dy]) => (occ[ci] || []).some((q) => Math.abs(q - (y + dy)) < ROW - 1));
    const take = (items, y) => items.forEach(([ci, dy]) => (occ[ci] = occ[ci] || []).push(y + dy));
    if (grid && peakCfg && src) take([[1, 0]], grid.y);
    const kidDy = (k, i) => (i - (k - 1) / 2) * ROW;
    const devItems = (d, ci) => [[ci, 0]].concat(kidListOf(d).map((o, i, a) => [ci + 1, kidDy(a.length, i)]));
    const zoneLay = (g) => {
      const loc = {};
      const out = [];
      g.devs.forEach((d, j) => {
        const it = devItems(d, 2);
        let y = j ? out[j - 1].y + ROW : 0;
        let guard = 0;
        while (it.some(([ci, dy]) => (loc[ci] || []).some((q) => Math.abs(q - (y + dy)) < ROW - 1)) && guard++ < 500) y += 10;
        it.forEach(([ci, dy]) => (loc[ci] = loc[ci] || []).push(y + dy));
        out.push({ d, j, y, it });
      });
      const mid = out.length ? (out[0].y + out[out.length - 1].y) / 2 : 0;
      out.forEach((q) => { q.y -= mid; });
      const items = [[1, 0]];
      out.forEach((q) => q.it.forEach(([ci, dy]) => items.push([ci, q.y + dy])));
      return { items, out };
    };
    const kidsH = [];
    devs.forEach((d, i) => kidsH.push({ t: 'd', d, i, items: devItems(d, 1) }));
    zones.forEach((g, gi) => {
      const zl = zoneLay(g);
      kidsH.push({ t: 'z', g, gi, items: zl.items, zl });
    });
    let yp = null;
    kidsH.forEach((k) => {
      let y = yp === null ? home.y : yp + ROW;
      let guard = 0;
      while (hit(k.items, y) && guard++ < 1000) y += 10;
      take(k.items, y);
      k.y = y;
      yp = y;
    });
    const devKids = (n) => n.devKids.map((o, j) => ({ id: n.key + 'c' + j, o: { ...o }, dx: COL, dy: kidDy(n.devKids.length, j), sym: this._engSymOf(o) }));
    const phasesOf = (z) => (Array.isArray(z.phases) ? z.phases.slice(0, 6) : []).map((raw, i) => {
      const o = typeof raw === 'string' ? { power: raw } : { ...raw };
      if (o.name === undefined) o.name = 'L' + (i + 1);
      return o;
    });
    kidsH.forEach((k) => {
      if (k.t === 'd') {
        const d = k.d;
        const n = { key: 'd' + k.i, x: home.x + COL, y: k.y, r: 22, szf: 1, dev: true, devKids: kidListOf(d), cfg: { name: vawT('Gerät'), icon: 'mdi:flash', ...d, color: E.load }, eng: { sym: this._engSymOf(d), ann: [] } };
        n.eng.kids = devKids(n);
        nodes.push(n);
        return;
      }
      const g = k.g;
      const zcfg = { ...g.z };
      delete zcfg.devices;
      delete zcfg.phases;
      const zn = { key: 'z' + k.gi, x: home.x + COL, y: k.y, r: 22, szf: 1, dev: true, devNodes: [], phases: phasesOf(g.z), cfg: { name: vawT('Zone'), icon: 'mdi:floor-plan', ...zcfg, color: E.meter }, eng: { sym: VAW_ENG_SYM[zcfg.symbol] ? this._engSymOf(zcfg, 'board') : 'board', kids: [] } };
      zn.eng.ann = zn.phases.map((o, i) => ({ id: zn.key + 'p' + i, o: { ...o, invert: o.invert === undefined ? true : o.invert } }));
      nodes.push(zn);
      k.zl.out.forEach((q) => {
        const dn = { key: zn.key + 'd' + q.j, x: home.x + 2 * COL, y: k.y + q.y, r: 22, szf: 1, dev: true, parent: zn, devKids: kidListOf(q.d), cfg: { name: vawT('Gerät'), icon: 'mdi:flash', ...q.d, color: E.load }, eng: { sym: this._engSymOf(q.d), ann: [] } };
        dn.eng.kids = devKids(dn);
        nodes.push(dn);
        zn.devNodes.push(dn);
      });
    });
    // Rand: Namen, Werte und Zusatzzeilen muessen hineinpassen
    let x0 = 1e9;
    let x1 = -1e9;
    let y0 = 1e9;
    let y1 = -1e9;
    const box = (cx, cy, nm, small, top, bot) => {
      const tw = Math.min(COL - 12, String(nm || '').length * (small ? 5.6 : 6.46));
      const hw = Math.max(small ? 26 : 36, tw / 2 + 4);
      x0 = Math.min(x0, cx - hw);
      x1 = Math.max(x1, cx + hw);
      y0 = Math.min(y0, cy - (small ? 30 : 38) - (top || 0));
      y1 = Math.max(y1, cy + (small ? 56 : 68) + (bot || 0));
    };
    nodes.forEach((n) => {
      // Netz: Zaehlerstaende und Phasen stehen ueber dem Mast, dort laeuft keine Leitung
      const isG = n.key === 'grid';
      const ann = (!isG && n.eng.ann && n.eng.ann.length ? 12 : 0) + (n.cfg.secondary ? 12 : 0);
      box(n.x, n.y, n.cfg.name, false, isG ? (gridMeter ? 24 : 0) + (gridPhCfg.length ? 12 : 0) : 0, ann);
      (n.eng.kids || []).forEach((k) => box(n.x + k.dx, n.y + k.dy, k.o.name, k.small));
    });
    const sx = 18 - x0;
    const sy = 16 - y0;
    nodes.forEach((n) => {
      n.x = Math.round(n.x + sx);
      n.y = Math.round(n.y + sy);
    });
    return { VW: Math.max(360, Math.ceil(x1 + sx + 18)), VH: Math.max(220, Math.ceil(y1 + sy + 10)) };
  }

  // Sammelschiene: Stamm vom Knoten bis zur Schiene, senkrechte Abschnitte, Abzweige zu den Zielen.
  // dir 1 = Ziele rechts (Fluss vom Knoten weg positiv), -1 = Ziele links (Fluss zum Knoten positiv).
  // Jeder Abschnitt fuehrt die Summe der Ziele, die hinter ihm liegen.
  _engBus(links, P, kids, id, dir, tcol) {
    if (!P || !kids.length) return;
    const E = this._ecol;
    const hw = (n, side) => (n && n.eng ? this._engHw(n.eng.sym, n.eng.small, side) : 0);
    const px = P.x + dir * hw(P, dir);
    const ends = kids.map((k) => k.n.x - dir * hw(k.n, -dir));
    const near = dir > 0 ? Math.min(...ends) : Math.max(...ends);
    const bx = Math.round((px + near) / 2);
    const r1 = (v) => Math.round(v * 10) / 10;
    const path = (pts) => 'M' + pts.map((p) => r1(p[0]) + ',' + r1(p[1])).join(' L');
    const mkL = (lid, a, b, pts, sum, col) => links.push({ id: lid, a, b, d: path(pts), ca: col, cb: col, ci: E.wire, sum });
    const pt = (key, x, y, col) => ({ key, x, y, cfg: { color: col } });
    const J = pt('j_' + id, bx, P.y, tcol);
    if (Math.abs(bx - px) >= 1) {
      const all = kids.map((k) => k.n.key);
      if (dir > 0) mkL('t_' + id, P, J, [[px, P.y], [bx, P.y]], all, tcol);
      else mkL('t_' + id, J, P, [[bx, P.y], [px, P.y]], all, tcol);
    }
    const branch = (k) => {
      const ex = k.n.x - dir * hw(k.n, -dir);
      const y = k.n.y;
      const T = pt('jt_' + k.n.key, bx, y, k.col);
      if (dir > 0) mkL('b_' + k.n.key, T, k.n, [[bx, y], [ex, y]], [k.n.key], k.col);
      else mkL('b_' + k.n.key, k.n, T, [[ex, y], [bx, y]], [k.n.key], k.col);
    };
    const up = kids.filter((k) => k.n.y < P.y - 0.5).sort((a, b) => b.n.y - a.n.y);
    const dn = kids.filter((k) => k.n.y > P.y + 0.5).sort((a, b) => a.n.y - b.n.y);
    const mid = kids.filter((k) => Math.abs(k.n.y - P.y) <= 0.5);
    mid.forEach(branch);
    [up, dn].forEach((side, si) => {
      let ya = P.y;
      side.forEach((k, i) => {
        const rest = side.slice(i);
        const sid = 's_' + id + (si ? 'd' : 'u') + i;
        const col = rest.every((q) => q.col === k.col) ? k.col : tcol;
        const A = pt('js_' + sid, bx, ya, col);
        const B = pt('js_' + sid + 'e', bx, k.n.y, col);
        if (dir > 0) mkL(sid, A, B, [[bx, ya], [bx, k.n.y]], rest.map((q) => q.n.key), col);
        else mkL(sid, B, A, [[bx, k.n.y], [bx, ya]], rest.map((q) => q.n.key), col);
        if (i < side.length - 1) this._engJ.push({ x: bx, y: k.n.y, l: sid });
        branch(k);
        ya = k.n.y;
      });
    });
    if ((up.length ? 1 : 0) + (dn.length ? 1 : 0) + (mid.length ? 1 : 0) >= 2) this._engJ.push({ x: bx, y: P.y, l: 't_' + id });
  }

  // Leitungen zwischen den Hauptsymbolen
  _engWires(nodes, by, links) {
    const E = this._ecol;
    this._engJ = [];
    const L = [by.solar, by.battery].filter(Boolean);
    const R = [by.grid, by.home].filter(Boolean);
    const cOf = { solar: E.solar, battery: E.battery, grid: E.grid, home: E.home };
    if (L.length) {
      let P = by.inverter || null;
      if (!P) {
        // ohne Wechselrichter-Symbol: unsichtbarer Knoten zwischen Quellen und Netz/Haus
        const lx = Math.max(...L.map((n) => n.x));
        const rx = Math.min(...R.map((n) => n.x));
        P = { key: 'inv_', x: (lx + rx) / 2, y: L.length === 2 ? (L[0].y + L[1].y) / 2 : L[0].y, cfg: { color: E.inverter } };
      }
      this._engBus(links, P, L.map((n) => ({ n, col: cOf[n.key] })), 'dc', -1, E.inverter);
      this._engBus(links, P, R.map((n) => ({ n, col: cOf[n.key] })), 'ac', 1, E.inverter);
    } else if (by.grid) {
      this._engBus(links, by.grid, [{ n: by.home, col: E.home }], 'ac', 1, E.grid);
    }
    const kidsOf = (par) => nodes.filter((n) => n.dev && (n.parent || by.home) === par && !(n.cfg.no_link === true || n.cfg.connected === false)).map((n) => ({ n, col: E.load }));
    this._engBus(links, by.home, kidsOf(by.home), 'home', 1, E.load);
    nodes.filter((n) => /^z\d+$/.test(n.key)).forEach((zn) => this._engBus(links, zn, kidsOf(zn), zn.key, 1, E.load));
  }

  // kleine Symbole (Panels, Batterien, Spitze, Untergeraete) samt Leitungen; Phasen nur als Werte
  _engKids(nodes, by, links, dragKey, swBtn) {
    const E = this._ecol;
    let svg = '';
    nodes.forEach((n) => {
      (n.eng.ann || []).forEach((a) => this._kids.push({ o: a.o, id: a.id, col: E.wire, socRing: false, KC: 0, ann: true }));
      const ks = n.eng.kids || [];
      if (!ks.length) return;
      const col = n.key === 'solar' ? E.solar : n.key === 'battery' ? E.battery : n.key === 'grid' ? E.meter : E.load;
      const made = [];
      ks.forEach((k) => {
        const pk = this._pos && this._pos[k.id];
        const kx = n.x + k.dx + (pk ? Number(pk.x) || 0 : 0);
        const ky = n.y + k.dy + (pk ? Number(pk.y) || 0 : 0);
        const ko = { key: k.id, x: kx, y: ky, r: k.small ? 16 : 22, cfg: { ...k.o }, eng: { sym: k.sym, small: !!k.small, peak: !!k.peak } };
        this._kAbs[k.id] = { x: kx, y: ky, r: ko.r };
        if (pk && (pk.x || pk.y) && k.id !== dragKey) {
          const kb = this._kidBox || (this._kidBox = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
          kb.x0 = Math.min(kb.x0, kx - 70);
          kb.x1 = Math.max(kb.x1, kx + 70);
          kb.y0 = Math.min(kb.y0, ky - 34);
          kb.y1 = Math.max(kb.y1, ky + 66);
        }
        this._kids.push({ o: k.o, id: k.id, col, socRing: false, KC: 0 });
        if (k.o.switch && /^(z\d+)?d\d+c\d+$/.test(k.id)) swBtn(k.id, k.o, kx, ky, 22, E.load);
        svg += this._engSymSvg(ko, true);
        made.push(ko);
      });
      if (n.key === 'grid') {
        // Messleitung zur Spitze: ohne Fluss, mit Messpunkt in der Mitte
        const pk0 = made[0];
        const dir = pk0.x >= n.x ? 1 : -1;
        const a = n.x + dir * this._engHw('pylon');
        const b = pk0.x - dir * this._engHw('meter');
        const m = (a + b) / 2;
        const r1 = (q) => Math.round(q * 10) / 10;
        const d = Math.abs(pk0.y - n.y) > 0.5
          ? `M${r1(a)},${r1(n.y)} L${r1(m)},${r1(n.y)} L${r1(m)},${r1(pk0.y)} L${r1(b)},${r1(pk0.y)}`
          : `M${r1(a)},${r1(n.y)} L${r1(b)},${r1(n.y)}`;
        links.push({ id: 'peak_c0', a: n, b: pk0, d, ca: E.grid, cb: E.grid, ci: E.wire });
        this._engJ.push({ x: m, y: n.y, c: E.grid });
        return;
      }
      const dir = ks[0].dx < 0 ? -1 : 1;
      this._engBus(links, n, made.map((q) => ({ n: q, col })), n.key + 'k', dir, col);
    });
    return svg;
  }

  // Ein Symbol mit Name, Wert und Zustand darunter
  _engSymSvg(n, kid, swBtn) {
    const E = this._ecol;
    const e = n.eng || {};
    const sm = !!e.small;
    const s = sm ? 0.72 : 1;
    const key = n.key;
    const nm = String(n.cfg.name === undefined || n.cfg.name === null ? '' : n.cfg.name).toLocaleUpperCase('de-DE');
    const maxW = 160;
    const sq = nm.length * (sm ? 5.6 : 6.46) > maxW ? ` textLength="${maxW}" lengthAdjust="spacingAndGlyphs"` : '';
    const yN = n.y + (sm ? 27 : 36);
    const yV = yN + (sm ? 12 : 14);
    const yS = yV + (sm ? 11 : 13);
    const col = key === 'grid' ? E.grid : key === 'solar' || /^solar_c/.test(key) ? E.solar : key === 'battery' || /^bat_c/.test(key) ? E.battery : key === 'inverter' ? E.inverter : key === 'home' ? E.home : /^z\d+$/.test(key) || e.peak ? E.meter : E.idle;
    const sym = VAW_ENG_SYM[e.sym] || VAW_ENG_SYM.resistor;
    const hb = Math.max(this._engHw(e.sym, sm) + 8, sm ? 28 : 40);
    const top = n.y - (sm ? 26 : 34);
    let extra = '';
    if (key === 'grid' && this._gridMeter) extra += `<text id="mt_0" x="${n.x}" y="${n.y - 50}"></text><text id="mt_1" x="${n.x}" y="${n.y - 39}"></text>`;
    let yx = yS;
    if (e.ann && e.ann.length) {
      if (key === 'grid') extra += `<text id="ea_${key}" class="ea" x="${n.x}" y="${n.y - 39 - (this._gridMeter ? 23 : 0)}"></text>`;
      else {
        yx += 11;
        extra += `<text id="ea_${key}" class="ea" x="${n.x}" y="${yx}"></text>`;
      }
    }
    if (!kid && n.cfg.secondary) {
      yx += 11;
      extra += `<text id="sec_${key}" class="ea" x="${n.x}" y="${yx}"></text>`;
    }
    if (!kid && n.dev && n.cfg.switch && swBtn) swBtn(key, n.cfg, n.x, n.y, 22, E.load);
    const g = kid ? `g class="kid" id="kg_${key}"` : `g class="node" id="g_${key}"`;
    return `<${g}><rect class="hit" x="${n.x - hb}" y="${top}" width="${2 * hb}" height="${yS + 4 - top}" rx="6" fill="transparent"/>`
      + `<g class="sym" id="sy_${key}" style="color:${col}" transform="translate(${n.x} ${n.y})${s !== 1 ? ` scale(${s})` : ''}" fill="none" stroke="currentColor" stroke-width="${(1.8 / s).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round">${sym}</g>`
      + `<text id="en_${key}" class="en" x="${n.x}" y="${yN}"${sq}>${vawEsc(nm)}</text>`
      + `<text id="ev_${key}" class="ev" x="${n.x}" y="${yV}">–</text>`
      + `<text id="es_${key}" class="es" x="${n.x}" y="${yS}"></text>${extra}</g>`;
  }

  _engJunctionSvg() {
    const E = this._ecol;
    return (this._engJ || []).map((j, i) => `<circle class="ej" id="ej_${i}" cx="${Math.round(j.x * 10) / 10}" cy="${Math.round(j.y * 10) / 10}" r="2.7" fill="${j.c || E.wire}"${j.c ? '' : ' opacity="0.7"'}/>`).join('');
  }

  // Zeichenblatt: feines Raster, kraeftigeres alle 50, duenner Rahmen
  _engSheetSvg(VW, VH) {
    const g = !(this._c.engineer && this._c.engineer.grid === false);
    const w = VW - 8;
    const h = VH - 8;
    return `<defs><pattern id="vaweg1" x="4" y="4" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10,0 H0 V10" fill="none" stroke="var(--primary-text-color, #fff)" stroke-opacity="0.055" stroke-width="0.6"/></pattern><pattern id="vaweg5" x="4" y="4" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50,0 H0 V50" fill="none" stroke="var(--primary-text-color, #fff)" stroke-opacity="0.09" stroke-width="0.8"/></pattern></defs>`
      + `<g pointer-events="none">${g ? `<rect x="4" y="4" width="${w}" height="${h}" fill="url(#vaweg1)"/><rect x="4" y="4" width="${w}" height="${h}" fill="url(#vaweg5)"/>` : ''}<rect x="4" y="4" width="${w}" height="${h}" fill="none" stroke="var(--primary-text-color, #fff)" stroke-opacity="0.28" stroke-width="1"/></g>`;
  }

  // Wetter fuer das Schriftfeld: engineer.weather, sonst background_weather, sonst die erste weather-Entitaet
  _engWx() {
    const c = this._c || {};
    const w = c.engineer && c.engineer.weather;
    if (w === false) return null;
    if (typeof w === 'string' && w) return w;
    if (typeof c.background_weather === 'string' && c.background_weather) return c.background_weather;
    // Suche ueber alle Entitaeten nur einmal je Neuaufbau, nicht bei jedem Update
    if (this._engWxC !== undefined) return this._engWxC;
    const h = this._realHass || this._hass;
    if (!h || !h.states) return null;
    const ks = Object.keys(h.states).filter((k) => k.indexOf('weather.') === 0).sort();
    this._engWxC = ks.indexOf('weather.forecast_home') >= 0 ? 'weather.forecast_home' : ks.indexOf('weather.home') >= 0 ? 'weather.home' : ks[0] || null;
    return this._engWxC;
  }

  // Felder der zweiten Schriftfeld-Zeile: Wetter, dann die Werte der Infozeile
  _engCells(chips) {
    const esc = vawEsc;
    const cells = [];
    const wx = this._engWx();
    const ws = wx && this._hass ? this._hass.states[wx] : null;
    if (wx) {
      const ICO = { sunny: '☀️', 'clear-night': '\u{1F319}', partlycloudy: '⛅', cloudy: '☁️', rainy: '\u{1F327}️', pouring: '\u{1F327}️', snowy: '\u{1F328}️', 'snowy-rainy': '\u{1F328}️', hail: '\u{1F328}️', fog: '\u{1F32B}️', lightning: '\u{1F329}️', 'lightning-rainy': '⛈️', windy: '\u{1F4A8}', 'windy-variant': '\u{1F4A8}', exceptional: '⚠️' };
      let v = '–';
      const a = ws && ws.attributes ? ws.attributes : {};
      const t = parseFloat(a.temperature);
      if (!isNaN(t)) v = t.toFixed(1) + String(a.temperature_unit || '°C');
      cells.push({ l: vawT('Wetter'), w: ws ? ICO[ws.state] || '\u{1F321}️' : '', v, e: ws ? wx : null });
    }
    chips.forEach((q) => {
      // Status: der Name steht schon als Beschriftung, im Wert nur der Zustand
      let v = q.v !== undefined ? q.v : String(q.t);
      if (q.v === undefined && q.l && v.toLowerCase().indexOf(String(q.l).toLowerCase() + ' ') === 0) v = v.slice(String(q.l).length + 1);
      v = v.replace(/(\d) %/g, '$1%');
      cells.push({ l: q.l || '', v, e: q.e, st: q.st, dot: q.dot, sw: q.sw });
    });
    return cells
      .map((q) => `<div class="tbc"${q.e ? ` data-e="${esc(q.e)}"` : ''}${q.st ? ` data-st="${q.st}" data-e="x"` : ''}><div class="tbl">${esc(q.l)}</div><div class="tbv">${q.w ? `<span class="wx">${q.w}</span>` : ''}${q.dot ? `<span class="dot" style="background:${esc(q.dot)}"></span>` : ''}${esc(q.v)}${q.sw !== null && q.sw !== undefined ? `<span class="spw" data-stsw="${q.sw}" title="Schalten"><ha-icon icon="mdi:power"></ha-icon></span>` : ''}</div></div>`)
      .join('');
  }

  // Leistung im Schaltplan: unter 100 W eine Nachkommastelle, ab 1 kW in kW
  _fmtE(w) {
    if (w === null || w === undefined || isNaN(w)) return '–';
    const a = Math.abs(w);
    const sg = w < 0 && a >= 0.05 ? '-' : '';
    if (a >= 1000) return sg + (a / 1000).toFixed(2) + ' kW';
    if (a >= 100) return sg + Math.round(a) + ' W';
    return sg + a.toFixed(1) + ' W';
  }

  // Werte, Zustaende und Farben im Schaltplan setzen (nach den allgemeinen Berechnungen in _update)
  _engUpd(v) {
    const sr = this.shadowRoot;
    const E = this._ecol || this._engColors();
    const c = this._c || {};
    const thr = c.idle_below !== undefined && !isNaN(Number(c.idle_below)) ? Number(c.idle_below) : 1;
    const on = (p) => p !== null && p !== undefined && !isNaN(p) && Math.abs(p) >= thr;
    const muted = 'var(--secondary-text-color)';
    const F = (w) => this._fmtE(w);
    const set = (key, val, st, sc, col) => {
      const ev = sr.getElementById('ev_' + key);
      if (ev) this._setTxt(ev, val);
      const es = sr.getElementById('es_' + key);
      if (es) {
        if (es.textContent !== st) es.textContent = st;
        es.style.fill = sc || '';
      }
      const sy = sr.getElementById('sy_' + key);
      if (sy && col) sy.style.color = col;
    };
    const kv = {};
    (v.kidVals || []).forEach((x) => { kv[x.k.id] = x; });
    // Balken im Akku-Symbol: je 25 % einer; ohne Ladestand alle blass. Beim Laden blinkt der naechste.
    const lvl = (key, soc, chg) => {
      const bars = sr.querySelectorAll('#sy_' + key + ' .lv');
      if (!bars.length) return;
      const lit = soc === null || soc === undefined || isNaN(soc) ? -1 : soc <= 0 ? 0 : Math.min(4, Math.ceil(soc / 25));
      bars.forEach((b, i) => {
        b.setAttribute('opacity', lit < 0 ? '0.3' : i < lit ? '1' : '0.22');
        b.classList.toggle('chg', !!chg && i === lit && lit < 4);
      });
    };
    for (const n of this._nodes) {
      const k = n.key;
      if (k === 'solar') set(k, F(v.S), on(v.S) ? vawT('Erzeugung') : vawT('Keine Erzeugung'), on(v.S) ? E.ok : muted, E.solar);
      else if (k === 'battery') {
        let st = on(v.Bi) && v.Bi > v.Bo ? vawT('Laden') : on(v.Bo) ? vawT('Entladen') : vawT('Bereit');
        const sc = st === vawT('Laden') ? E.ok : st === vawT('Entladen') ? E.warn : muted;
        if (v.socAll !== null && v.socAll !== undefined) st += ' · ' + Math.round(v.socAll) + ' %';
        set(k, n._in === null && n._out === null ? '–' : F(Math.abs(v.Bo - v.Bi)), st, sc, E.battery);
        lvl(k, v.socAll, sc === E.ok && on(v.Bi));
      } else if (k === 'inverter') {
        // eigener Sensor (inverter.power), sonst Quellen minus Laden
        const p = n._p !== null && n._p !== undefined ? n._p : Math.max(0, v.S + v.Bo - v.Bi);
        set(k, F(p), '', '', E.inverter);
      } else if (k === 'grid') {
        if (on(v.Gi) && v.Gi >= v.Go) set(k, F(v.Gi), vawT('Bezug'), E.warn, E.grid);
        else if (on(v.Go)) set(k, F(v.Go), vawT('Einspeisung'), E.ok, E.grid);
        else set(k, n._in === null && n._out === null ? '–' : F(0), '', '', E.grid);
      } else if (k === 'home') set(k, F(v.H), vawT('Verbrauch'), muted, E.home);
      else if (/^z\d+$/.test(k)) set(k, F(n._p), on(n._p) ? vawT('Aktiv') : '', muted, n.eng && (n.eng.sym === 'board' || n.eng.sym === 'meter') ? E.meter : on(n._p) ? E.load : E.idle);
      else if (n.dev && n._isM) {
        // Z\u00e4hlerstand: kWh zeigen, aktiv solange die Zone davor Leistung zieht
        const a = !!n.parent && on(n.parent._p);
        set(k, this._fmtKwh(n._mtr, n.cfg.decimals), vawT('Z\u00e4hlerstand'), muted, a ? E.load : E.idle);
      } else if (n.dev) {
        const a = on(n._p);
        set(k, F(n._p), a ? (n.eng && n.eng.sym === 'car' ? vawT('Laden') : vawT('Verbrauch')) : '', muted, a ? E.load : E.idle);
      }
      if (n.eng && n.eng.ann && n.eng.ann.length) {
        const ea = sr.getElementById('ea_' + k);
        if (ea) {
          const t = n.eng.ann.map((a) => {
            const x = kv[a.id];
            const val = x && x.p !== null ? this._fmtK(x.p) : x && x.i !== null ? x.i.toFixed(1) + ' A' : x && x.v !== null ? Math.round(x.v) + ' V' : '–';
            return String(a.o.name) + ' ' + val;
          }).join('  ');
          if (ea.textContent !== t) ea.textContent = t;
        }
      }
      const sec = sr.getElementById('sec_' + k);
      if (sec) {
        const t = n.cfg.secondary ? this._secText(n.cfg.secondary) : '';
        if (sec.textContent !== t) sec.textContent = t;
      }
    }
    // kleine Symbole
    (this._kids || []).forEach((kd) => {
      const id = kd.id;
      if (kd.ann || id === 'peak_c0') return;
      const x = kv[id];
      if (!x) return;
      if (id.indexOf('solar_c') === 0) set(id, F(x.p), on(x.p) ? vawT('Erzeugung') : '', E.ok, E.solar);
      else if (id.indexOf('bat_c') === 0) {
        const soc = x.s === null ? '' : Math.round(x.s) + ' %';
        lvl(id, x.s, kd.o.power && x.p !== null && x.p <= -thr);
        if (kd.o.power) {
          const st = x.p !== null && x.p <= -thr ? vawT('Laden') : x.p !== null && x.p >= thr ? vawT('Entladen') : '';
          set(id, x.p === null ? '–' : F(Math.abs(x.p)), st + (st && soc ? ' · ' : '') + soc, st === vawT('Laden') ? E.ok : st ? E.warn : muted, E.battery);
        } else set(id, soc || '–', '', '', E.battery);
      } else {
        const a = on(x.p);
        set(id, F(x.p), a ? vawT('Verbrauch') : '', muted, a ? E.load : E.idle);
      }
    });
    // 15-Minuten-Spitze: Monatsmaximum als Wert, die laufende Viertelstunde als Zustand
    if (this._peakCfg && sr.getElementById('ev_peak_c0')) {
      const pc = this._peakCfg;
      const mx = this._num(pc.max, 'p');
      const lv = this._num(pc.live, 'p');
      const fr = mx === null || lv === null ? 0 : mx > 0 ? lv / mx : lv > 0 ? 1 : 0;
      const warnAt = (pc.warn_at !== undefined ? Number(pc.warn_at) : 90) / 100;
      const st = fr >= 1 ? 'alert' : fr >= warnAt ? 'warn' : 'ok';
      const col = st === 'ok' ? (vawSafeCss(pc.ok_color) ? pc.ok_color : E.meter) : st === 'warn' ? (vawSafeCss(pc.warn_color) ? pc.warn_color : E.warn) : vawSafeCss(pc.alert_color) ? pc.alert_color : E.alert;
      set('peak_c0', this._kw(mx, true), lv === null ? '' : vawT('jetzt {0}', this._kw(lv, true)), st === 'ok' ? muted : col, col);
      const sy = sr.getElementById('sy_peak_c0');
      if (sy) sy.classList.toggle('alert', st === 'alert');
    }
    // Schein unter aktiven Leitungen und Knotenpunkte in der Farbe ihrer Leitung
    (this._links || []).forEach((l) => {
      if (!l.sum) return;
      const p = sr.getElementById('l_' + l.id);
      const b = sr.getElementById('lb_' + l.id);
      if (!p || !b) return;
      if (p.classList.contains('on')) {
        b.setAttribute('stroke', p.getAttribute('stroke'));
        b.setAttribute('opacity', '0.2');
      } else b.setAttribute('opacity', '0');
    });
    (this._engJ || []).forEach((j, i) => {
      if (!j.l) return;
      const el = sr.getElementById('ej_' + i);
      const p = sr.getElementById('l_' + j.l);
      if (!el || !p) return;
      const act = p.classList.contains('on');
      el.setAttribute('fill', act ? p.getAttribute('stroke') : E.wire);
      el.setAttribute('opacity', act ? '1' : '0.7');
    });
    // Schriftfeld
    if (this._tbOn) {
      const back = this._ttOn && this._ttMin > 0 ? this._ttMin : 0;
      const d = new Date(Date.now() - back * 60000);
      const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
      const MO = ['Jän.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'];
      const p2 = (q) => String(q).padStart(2, '0');
      const txt = {
        tb_date: VAW_LG === 'en' ? d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : `${WD[d.getDay()]}. ${d.getDate()}. ${MO[d.getMonth()]}`,
        tb_time: p2(d.getHours()) + ':' + p2(d.getMinutes()) + (c.time_seconds === true ? ':' + p2(d.getSeconds()) : ''),
        tb_load: F(v.H),
        tb_aut: v.H > 0 ? Math.round(Math.max(0, Math.min(100, 100 * (1 - v.Gi / v.H)))) + '%' : '–',
      };
      Object.keys(txt).forEach((id) => {
        const el = sr.getElementById(id);
        if (el && el.textContent !== txt[id]) el.textContent = txt[id];
      });
    }
  }

  // ================= Haus-Ansicht (layout: house) =================
  // Raumkoordinaten: x nach rechts vorn, y nach links vorn, z nach oben (Ursprung = hintere Hausecke)
  _hseP(x, y, z) {
    const o = this._hsO || { x: 0, y: 0 };
    return [o.x + (x - y) * 0.866, o.y + (x + y) * 0.5 - z];
  }

  // Beschriftungen samt Ankerpunkt am Gegenstand. n.x/n.y = linker Rand und Grundlinie des Wertes.
  _hsePlace(x) {
    const { c, nodes, peakCfg } = x;
    // Geraete-Darstellung und Raumaufteilung zuerst: davon haengen die Masse ab
    this._hsM = this._hseMode();
    this._hsSea = this._hseSea();
    this._hsSk = this._hsSea.key;
    this._hsDev = this._hseDevs();
    this._hsRm = this._hsM.cut ? this._hseRooms(this._hsDev) : null;
    this._hsIcons = '';
    this._hsGr = this._hseGarage();
    // car.away: 'outline' = Umriss am Platz, 'road' = Strassenstueck oben links. Steht dort schon die Liste,
    // bleibt nur der Umriss
    const AW = c.car && typeof c.car === 'object' ? c.car.away : '';
    this._hsAw = AW === 'road' ? (this._hsM.list ? 'outline' : 'road') : AW === 'outline' ? 'outline' : '';
    const GAR = !!this._hsGr;
    const CUT = this._hsM.cut;
    // lange Liste: das Haus rutscht nach unten, damit nichts ueberdeckt wird
    const up = this._hsM.list ? Math.max(0, Math.min(11, this._hseRows().length) - 7) * 24 + (CUT ? 66 : 0) : 0;
    this._hsO = CUT ? { x: 224 + (GAR ? 10 : 0), y: 278 + 63 * (this._hsRm.ns - 2) + up } : { x: 256 + (GAR ? 14 : 0), y: 236 + up };
    const obj = (o) => (o && typeof o === 'object' ? o : {});
    const add = (key, lx, ly, at, cfg, def, base) => {
      if (!cfg) return;
      const q = { ...def, ...obj(cfg) };
      const m = Number(q.font_size);
      const fm = !isNaN(m) && m > 0 ? Math.max(0.5, Math.min(2.5, m)) : 1;
      const nl = base + (q.current || q.voltage || q.temperature ? 1 : 0) + (q.secondary ? 1 : 0);
      const nm = q.name === undefined || q.name === null ? '' : String(q.name);
      nodes.push({ key, x: lx, y: ly, r: 40, szf: 1, cfg: q, hs: { at, fm, nl, w: Math.max(key === 'grid' && peakCfg ? 124 : 96, 8.4 * nm.length) * fm } });
    };
    const HS = this._hsG;
    const low = (CUT ? this._hsO.y + 240 : 462 + up) + (GAR ? 86 : 0); // Grundlinie der unteren Reihe
    add('grid', CUT ? 440 : 424, low, [HS.mx, HS.my, 0], c.grid, { name: vawT('Netz'), color: '#4c8dbe' }, 1 + (peakCfg ? 1 : 0) + (peakCfg && !(c.house && c.house.peak_guard === false) ? 1 : 0));
    add('solar', CUT ? 316 : GAR ? 304 : 290, 36 + up, [HS.X * 0.78, 58, HS.H + HS.R * 0.44], c.solar, { name: vawT('Solar'), color: '#ff9800' }, 0);
    add('battery', CUT ? 420 : GAR ? 422 : 406, (CUT ? 172 : 160) + up, [HS.X + 22, 17, 52], c.battery, { name: vawT('Batterie'), color: '#e91e63' }, 1);
    const hm = { key: 'home', x: CUT ? 246 : 230, y: low, r: 40, szf: 1, cfg: { name: vawT('Haus'), color: '#1e88e5', ...obj(c.home) }, hs: { at: CUT ? [HS.X + 2, HS.Y - 12, 24] : [HS.hx, HS.Y + 5, 34], fm: 1, nl: 0, w: 96 } };
    {
      const m = Number(hm.cfg.font_size);
      if (!isNaN(m) && m > 0) hm.hs.fm = Math.max(0.5, Math.min(2.5, m));
      hm.hs.nl = (hm.cfg.current || hm.cfg.voltage || hm.cfg.temperature ? 1 : 0) + (hm.cfg.secondary ? 1 : 0);
      hm.hs.w = Math.max(96, 8.4 * String(hm.cfg.name || '').length) * hm.hs.fm;
    }
    this._home = hm;
    nodes.push(hm);
    add('car', 38, low, GAR ? [HS.gar.x0 + 38, HS.gar.y1 + 2, HS.gar.dz + 8] : [HS.cx + 46, HS.cy + 48, 8], c.car, { name: vawT('Auto'), color: '#26a69a' }, (GAR ? 2 : 1) + (c.car && (c.car.remaining || c.car.capacity) ? 1 : 0) + (c.car && c.car.updated ? 1 : 0));
    const bot = nodes.filter((n) => n.y === low);
    let VH = Math.ceil(Math.max(...bot.map((n) => n.y + 26 * n.hs.fm + 16 * n.hs.fm * Math.max(1, n.hs.nl))));
    this._hsTl = null;
    if (this._hsM.tiles) {
      const y = VH + 32;
      const T = this._hseTilePlan(y);
      this._hsTl = { ...T, y, cx: CUT ? 398 : 384, y1: VH };
      VH = y + T.h + 12;
    }
    return { VW: 560, VH };
  }

  // Zeichenflaeche: verschobene Beschriftungen nie abschneiden (die Szene wandert mit)
  _hseFit(nodes, VW, VH, dragKey) {
    const m = nodes.filter((n) => n._mv && n.key !== dragKey);
    if (!m.length) return { VW, VH };
    const dx = Math.max(0, -Math.min(...m.map((n) => n.x - 8)));
    const dy = Math.max(0, -Math.min(...m.map((n) => n.y - 32 * n.hs.fm)));
    if (dx || dy) {
      nodes.forEach((n) => { n.x += dx; n.y += dy; });
      this._hsO = { x: this._hsO.x + dx, y: this._hsO.y + dy };
    }
    return {
      VW: Math.max(VW + dx, ...m.map((n) => n.x + n.hs.w + 12)),
      VH: Math.max(VH + dy, ...m.map((n) => n.y + (26 + 16 * Math.max(1, n.hs.nl)) * n.hs.fm)),
    };
  }

  // Masse der Szene an einer Stelle: X/Y Grundflaeche, H Wandhoehe, R Dachhoehe, O Dachueberstand
  get _hsG() {
    // aufgeschnittenes Haus: breiterer Giebel, je Stockwerk 63 hoeher
    const cut = !!(this._hsM && this._hsM.cut);
    const G = cut ? { X: 226, Y: 140, H: 63 * (this._hsRm ? this._hsRm.ns : 2) + 14, R: 84, O: 11, hy: 84, hx: 212, wx: 142, cx: 8, cy: 206, mx: 338, my: 56, cut: true }
      : { X: 170, Y: 150, H: 95, R: 72, O: 11, hy: 98, hx: 153, wx: 63, cx: -4, cy: 212, mx: 305, my: 52 };
    // Tiefgarage: Raum ums Auto (dz = Boden unter der Einfahrt, rl = Laenge der Rampe, dh = Torhoehe)
    if (this._hsGr) {
      if (cut) G.cx += 24;
      G.gar = { x0: G.cx - 14, x1: G.cx + 126, y0: G.cy - 6, y1: G.cy + 56, dz: -72, rl: 100, dh: 54, back: G.Y + 26 };
    }
    return G;
  }

  // Streckenzug mit leicht gerundeten Ecken
  _hsePath(pts, r) {
    const f = (v) => v.toFixed(1);
    let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, e] = [pts[i - 1], pts[i], pts[i + 1]];
      const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const l2 = Math.hypot(e[0] - b[0], e[1] - b[1]);
      const q = Math.min(r, l1 / 2, l2 / 2);
      if (!(q > 0.5)) {
        d += ` L${f(b[0])},${f(b[1])}`;
        continue;
      }
      d += ` L${f(b[0] + ((a[0] - b[0]) / l1) * q)},${f(b[1] + ((a[1] - b[1]) / l1) * q)} Q${f(b[0])},${f(b[1])} ${f(b[0] + ((e[0] - b[0]) / l2) * q)},${f(b[1] + ((e[1] - b[1]) / l2) * q)}`;
    }
    const z = pts[pts.length - 1];
    return d + ` L${f(z[0])},${f(z[1])}`;
  }

  // Leitungen: alles laeuft ueber den Verteiler an der rechten Wand, das Auto haengt am Haus
  _hseWires(by, links, lc) {
    const G = this._hsG;
    const P = (x, y, z) => this._hseP(x, y, z);
    const w = G.X + 2;
    const g = G.Y + 2;
    const hub = { key: 'hub', x: P(w, G.hy, 56)[0], y: P(w, G.hy, 56)[1], cfg: { color: '#9e9e9e' } };
    const add = (id, a, b, sum, col, pts) => links.push({ id, a, b, d: this._hsePath(pts, 5), ca: col, cb: col, ci: 'var(--h-wire)', sum: [sum] });
    const ze = G.H - (G.R * G.O) / (G.X / 2);
    if (by.solar) {
      const u = 0.9;
      add('h_solar', by.solar, hub, 'solar', lc(by.solar), [P(G.X / 2 + u * (G.X / 2 + G.O), G.hy, G.H + G.R - u * (G.H + G.R - ze) + 2), P(G.X + G.O, G.hy, ze), P(w, G.hy, ze - 5), P(w, G.hy, 71)]);
    }
    if (by.battery) add('h_battery', by.battery, hub, 'battery', lc(by.battery), [P(w + 6, 50, 56), P(w + 6, G.hy - 12, 56)]);
    if (by.grid) add('h_grid', hub, by.grid, 'grid', lc(by.grid), [P(w + 4, G.hy - 5, 42), P(w + 4, G.hy - 5, 0), P(G.mx, G.hy - 5, 0), P(G.mx, G.my, 0)]);
    add('h_home', hub, by.home, 'home', lc(by.home), G.cut ? [P(w + 4, G.hy + 6, 42), P(w + 4, G.hy + 6, 24), P(w, G.Y - 12, 24)] : [P(w + 4, G.hy + 6, 42), P(w + 4, G.hy + 6, 28), P(w, g, 28), P(G.hx, g, 28), P(G.hx, g, 34)]);
    if (this._hsTl) {
      // Kabel vom Haus zu den Kacheln, zwischen den Beschriftungen von Haus und Netz hindurch
      const T = this._hsTl;
      const b = P(G.X, G.Y + 1, 4);
      const bus = T.y - 14;
      links.push({ id: 'h_tiles', a: by.home, b: { key: 'tiles', x: T.cx, y: bus, cfg: { color: by.home.cfg.color } }, ca: lc(by.home), cb: lc(by.home), ci: 'var(--h-wire)', sum: ['devs'], d: this._hsePath([b, [T.cx, b[1] + (T.cx - b[0]) * 0.577], [T.cx, bus]], 16) });
    }
    if (by.car && G.gar) {
      // unter der Einfahrt durch zur Wallbox in der Tiefgarage
      const R = G.gar;
      const wx = R.x1 - 15.5;
      const run = this._hsePath([...(G.cut ? [P(w, G.Y - 12, 24), P(w, G.Y - 12, 0), P(w, G.Y + 14, 0), P(wx, G.Y + 14, 0)] : [P(G.hx, g, 34), P(G.hx, g, 0), P(wx, g, 0)]), P(wx, R.y1, 0), P(wx, R.y1, -30)], 5);
      const q = (x, y, z) => P(x, y, z).map((v) => v.toFixed(1)).join(',');
      links.push({
        id: 'h_car', a: by.home, b: by.car, ca: lc(by.car), cb: lc(by.car), ci: 'var(--h-wire)', sum: ['car'],
        d: `${run} C${q(wx + 2, R.y1, -54)} ${q(G.cx + 102, R.y1, -54)} ${q(G.cx + 100, G.cy + 50, R.dz + 27)}`,
      });
    } else if (by.car) {
      // ohne Giebelwand steht die Wallbox als Saeule neben der Einfahrt
      const a = G.cut ? P(136, g + 28, 34) : P(G.wx, g + 3, 32);
      const b = P(G.cx + 90, G.cy + 2, 29);
      const run = this._hsePath(G.cut ? [P(w, G.Y - 12, 24), P(w, G.Y - 12, 0), P(w, g + 16, 0), P(142, g + 16, 0), P(142, g + 24, 0), P(142, g + 26, 30)] : [P(G.hx, g, 56), P(G.hx, g, 76), P(G.wx, g, 76), P(G.wx, g, 53)], 5);
      const f = (v) => v.toFixed(1);
      links.push({
        id: 'h_car', a: by.home, b: by.car, ca: lc(by.car), cb: lc(by.car), ci: 'var(--h-wire)', sum: ['car'],
        d: `${run} L${f(a[0])},${f(a[1])} C${f(a[0] - 1)},${f(a[1] + 34)} ${f(b[0] + 14)},${f(b[1] + 12)} ${f(b[0])},${f(b[1])}`,
      });
    }
  }

  // Einzelwerte (Panels, Batterien, Phasen) nur als Zahlen: fuer Summen, Ladestand und das Leuchten der Module
  _hseKids(solar, bat, phases) {
    const put = (list, pre, key) => list.forEach((raw, i) => this._kids.push({ o: typeof raw === 'string' ? { [key]: raw } : { ...raw }, id: pre + i, col: '#888', socRing: false, KC: 0 }));
    put(solar, 'solar_c', 'power');
    put(bat, 'bat_c', 'soc');
    put(phases, 'gph_', 'power');
  }

  // Die Szene selbst: Haus, Dach mit Modulen, Speicher, Verteiler, Mast und Auto
  _hseScene(by, kidsN) {
    const G = this._hsG;
    const { X, Y, H, R, O } = G;
    const c = this._c || {};
    const S = c.house && typeof c.house === 'object' ? c.house : {};
    const P = (x, y, z) => this._hseP(x, y, z);
    const s = (pts) => pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    const pg = (pts, cls, at) => `<polygon class="${cls}" points="${s(pts)}"${at ? ' ' + at : ''}/>`;
    // Quader: sichtbar sind Deckel, linke (y1) und rechte Seite (x1)
    const box = (x0, x1, y0, y1, z0, z1, k) => pg([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], k + 'l')
      + pg([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], k + 'r')
      + pg([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], k + 't');
    const gl = (x0, x1, z0, z1, cls, at) => pg([P(x0, Y, z0), P(x1, Y, z0), P(x1, Y, z1), P(x0, Y, z1)], cls, at); // auf der Giebelwand
    const wr = (y0, y1, z0, z1, cls, at) => pg([P(X, y0, z0), P(X, y1, z0), P(X, y1, z1), P(X, y0, z1)], cls, at); // auf der rechten Wand
    const ln = (a, b, cls) => `<line class="${cls}" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`;
    const top = H + R;
    const ze = H - (R * O) / (X / 2); // Traufe
    // Module: so viele wie Panels eingetragen sind (ab 2), sonst house.panels (Standard 8)
    let pv = null;
    if (by.solar) {
      const np = Number(S.panels);
      const N = kidsN >= 2 ? kidsN : S.panels !== undefined && S.panels !== '' && !isNaN(np) ? Math.max(1, Math.min(24, Math.round(np))) : 8;
      const rows = N <= 3 ? 1 : N <= 14 ? 2 : 3;
      pv = { N, rows, cols: Math.ceil(N / rows), u0: rows === 1 ? 0.26 : 0.1, u1: rows === 1 ? 0.74 : 0.88 };
    }
    const sea = this._hseSeaScene(by, pv);
    let o = '';
    // Boden
    const m = P(X / 2 + 30, Y / 2 + 40, 0);
    o += `<defs><radialGradient id="vhg"><stop offset="0" style="stop-color:var(--h-gnd);stop-opacity:0.9"/><stop offset="0.55" style="stop-color:var(--h-gnd);stop-opacity:0.45"/><stop offset="1" style="stop-color:var(--h-gnd);stop-opacity:0"/></radialGradient></defs><ellipse cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" rx="300" ry="168" fill="url(#vhg)"/>`;
    if (by.car && !G.gar) o += pg([P(-16, Y, 0), P(122, Y, 0), P(122, G.cy + 58, 0), P(-16, G.cy + 58, 0)], 'hdw');
    o += pg([P(X, 0, 0), P(X + 58, -6, 0), P(X + 58, Y - 16, 0), P(X, Y, 0)], 'hsh');
    // Garten
    if (sea.trees !== null) o += sea.trees;
    else if (S.garden !== false) {
      const tree = (x, y, k) => {
        const b = P(x, y, 0);
        const t = (px, py, r, cls) => `<circle class="${cls}" cx="${(b[0] + px * k).toFixed(1)}" cy="${(b[1] + py * k).toFixed(1)}" r="${(r * k).toFixed(1)}"/>`;
        return `<ellipse class="hsh" cx="${(b[0] + 5 * k).toFixed(1)}" cy="${b[1].toFixed(1)}" rx="${17 * k}" ry="${7 * k}"/><rect class="htk" x="${(b[0] - 2.2 * k).toFixed(1)}" y="${(b[1] - 26 * k).toFixed(1)}" width="${4.4 * k}" height="${26 * k}"/>`
          + t(4, -38, 19, 'htd') + t(-9, -34, 14, 'htd') + t(-3, -45, 17, 'htl');
      };
      o += tree(-52, 84, 1.05) + tree(-34, 126, 0.68);
    }
    // Waende
    if (G.cut) o += this._hseCutaway({ P, s, pg, gl, wr });
    else {
    o += '<g data-hk="home">';
    o += pg([P(X, 0, 0), P(X, Y, 0), P(X, Y, H), P(X, 0, H)], 'hwr');
    o += pg([P(0, Y, 0), P(X, Y, 0), P(X, Y, H), P(X / 2, Y, top), P(0, Y, H)], 'hwl');
    o += wr(0, Y, 0, 6, 'hsk') + gl(0, X, 0, 6, 'hsk');
    // Fenster und Tuer; die Scheiben (hwi) leuchten mit dem Hausverbrauch
    const win = (f, a0, a1, z0, z1) => f(a0 - 2.5, a1 + 2.5, z0 - 2.5, z1 + 2.5, 'hfr') + f(a0, a1, z0, z1, 'hwo') + f(a0, a1, z0, z1, 'hwi');
    o += win(gl, 86, 134, 36, 64) + ln(P(110, Y, 36), P(110, Y, 64), 'hbr');
    o += win(gl, 64, 92, 98, 120) + ln(P(78, Y, 98), P(78, Y, 120), 'hbr');
    o += win(wr, 118, 138, 42, 70);
    o += gl(14, 42, 0, 52, 'hfr') + gl(17, 39, 0, 49, 'hdo') + gl(22, 34, 28, 43, 'hwo') + gl(22, 34, 28, 43, 'hwi');
    o += '</g>';
    }
    // Dach: hintere Flaeche, Kamin, vordere Flaeche mit Kanten
    o += pg([P(X / 2, -O, top), P(X / 2, Y + O, top), P(-O, Y + O, ze), P(-O, -O, ze)], 'hrl');
    o += box(48, 66, 34, 52, H + 24, top + 20, 'hk') + pg([P(51, 37, top + 20), P(63, 37, top + 20), P(63, 49, top + 20), P(51, 49, top + 20)], 'hsk');
    o += pg([P(X / 2, -O, top), P(X / 2, Y + O, top), P(X + O, Y + O, ze), P(X + O, -O, ze)], 'hrr');
    o += pg([P(X + O, -O, ze), P(X + O, Y + O, ze), P(X + O, Y + O, ze - 5), P(X + O, -O, ze - 5)], 'hre');
    o += pg([P(-O, Y + O, ze), P(X / 2, Y + O, top), P(X + O, Y + O, ze), P(X + O, Y + O, ze - 5), P(X / 2, Y + O, top - 7), P(-O, Y + O, ze - 5)], 'hrg');
    o += sea.roof;
    if (pv) {
      const { N, rows, cols, u0, u1 } = pv;
      const y0 = 8;
      const y1 = Y - 8;
      const at = (u, y) => P(X / 2 + u * (X / 2 + O), y, top - u * (top - ze) + 2);
      const du = (u1 - u0) / rows;
      const dy = (y1 - y0) / cols;
      let q = '';
      for (let i = 0; i < N; i++) {
        const r = Math.floor(i / cols);
        const k = i % cols;
        // unvollstaendige letzte Reihe mittig setzen
        const off = r === rows - 1 ? ((rows * cols - N) * dy) / 2 : 0;
        const a = u0 + r * du + 0.012;
        const b = u0 + (r + 1) * du - 0.012;
        const e = y0 + k * dy + off + 1.3;
        const f = y0 + (k + 1) * dy + off - 1.3;
        const pts = [at(a, e), at(a, f), at(b, f), at(b, e)];
        q += pg(pts, 'hpv') + ln(at((a + b) / 2, e), at((a + b) / 2, f), 'hpl') + ln(at(a, (e + f) / 2), at(b, (e + f) / 2), 'hpl') + pg(pts, 'hpg', `id="hpg_${i}" opacity="0"`);
      }
      this._hsPv = N;
      o += `<g data-hk="solar" style="--c:${vawEsc(by.solar.cfg.color)}">${q}</g>`;
    } else this._hsPv = 0;
    // Speicher an der rechten Wand, mit Fuellstand
    if (by.battery) {
      const bx = X + 22;
      o += '<g data-hk="battery">' + pg([P(X, 10, 0), P(bx + 14, 10, 0), P(bx + 14, 52, 0), P(X, 52, 0)], 'hsh') + box(X + 2, bx, 14, 50, 2, 64, 'hy')
        + pg([P(bx, 20, 10), P(bx, 44, 10), P(bx, 44, 56), P(bx, 20, 56)], 'hbs')
        + pg([P(bx, 20, 10), P(bx, 44, 10), P(bx, 44, 10), P(bx, 20, 10)], 'hbf', 'id="hbf"') + '</g>';
    }
    // Verteiler (rechte Wand), Anschluss im Haus (Giebel), Wallbox
    const bolt = (p, mt, col) => `<path class="hib" transform="matrix(${mt} ${p[0].toFixed(1)} ${p[1].toFixed(1)})" d="M1.6,-7 L-4,1 H-0.4 L-1.6,7 L4,-1 H0.4 Z"${col ? ` style="fill:${vawEsc(col)}"` : ''}/>`;
    o += box(X, X + 7, G.hy - 12, G.hy + 12, 42, 71, 'hy') + bolt(P(X + 7, G.hy, 56.5), '0.866 -0.5 0 1');
    if (G.cut) o += '<g data-hk="home">' + wr(Y - 20, Y - 4, 13, 35, 'hyr') + `<path class="hib" transform="matrix(0.866 -0.5 0 1 ${P(X, Y - 12, 24).map((v) => v.toFixed(1)).join(' ')})" d="M0,-6 L6,-0.5 H4 V5 H-4 V-0.5 H-6 Z"/></g>`;
    else o += '<g data-hk="home">' + box(G.hx - 8, G.hx + 8, Y, Y + 4, 34, 56, 'hy') + `<path class="hib" transform="matrix(0.866 0.5 0 1 ${P(G.hx, Y + 4, 45).map((v) => v.toFixed(1)).join(' ')})" d="M0,-6 L6,-0.5 H4 V5 H-4 V-0.5 H-6 Z"/></g>`;
    if (G.gar) { /* Wallbox steht in der Garage */ } else if (by.car && G.cut) o += '<g data-hk="car">' + box(136, 148, Y + 22, Y + 32, 0, 44, 'hy') + `<circle id="hwb" class="hwb" cx="${P(142, Y + 32, 37)[0].toFixed(1)}" cy="${P(142, Y + 32, 37)[1].toFixed(1)}" r="2.4"/></g>`;
    else if (by.car) o += '<g data-hk="car">' + box(G.wx - 6, G.wx + 6, Y, Y + 5, 32, 53, 'hy') + `<circle id="hwb" class="hwb" cx="${P(G.wx, Y + 5, 46)[0].toFixed(1)}" cy="${P(G.wx, Y + 5, 46)[1].toFixed(1)}" r="2.2"/></g>`;
    o += sea.prop;
    // Mast
    if (by.grid) {
      const b = P(G.mx, G.my, 0);
      const T = (px, py) => `${(b[0] + px).toFixed(1)},${(b[1] - py).toFixed(1)}`;
      const lv = [0, 24, 46, 66, 84, 100];
      const hw = (h) => 12 - (h / 100) * 8.5;
      let z = `M${T(-12, 0)} L${T(-3.5, 100)} L${T(0, 142)} L${T(3.5, 100)} L${T(12, 0)}`;
      lv.slice(0, -1).forEach((h, i) => {
        const h2 = lv[i + 1];
        z += ` M${T(-hw(h), h)} L${T(hw(h2), h2)} M${T(hw(h), h)} L${T(-hw(h2), h2)} M${T(-hw(h2), h2)} L${T(hw(h2), h2)}`;
      });
      z += ` M${T(-24, 100)} H${(b[0] + 24).toFixed(1)} L${T(0, 109)} Z M${T(-17, 122)} H${(b[0] + 17).toFixed(1)} L${T(0, 130)} Z`;
      let ins = '';
      [[-24, 100], [24, 100], [-17, 122], [17, 122]].forEach(([px, py]) => { z += ` M${T(px, py)} v6`; ins += `<circle cx="${(b[0] + px).toFixed(1)}" cy="${(b[1] - py + 7.5).toFixed(1)}" r="1.9"/>`; });
      // Freileitung, die nach rechts aus dem Bild laeuft
      const wire = [[24, 92.5], [17, 114.5], [-24, 92.5], [-17, 114.5]].map(([px, py]) => `<path d="M${T(px, py)} q38,24 82,27"/>`).join('');
      o += `<g data-hk="grid"><defs><linearGradient id="vhw" gradientUnits="userSpaceOnUse" x1="${b[0].toFixed(0)}" x2="${(b[0] + 84).toFixed(0)}" y1="0" y2="0"><stop offset="0" style="stop-color:var(--h-wire);stop-opacity:0.7"/><stop offset="1" style="stop-color:var(--h-wire);stop-opacity:0"/></linearGradient></defs><ellipse class="hsh" cx="${(b[0] + 6).toFixed(1)}" cy="${b[1].toFixed(1)}" rx="24" ry="8"/><g fill="none" stroke="url(#vhw)" stroke-width="1.1">${wire}</g><path class="hma" d="${z}"/><g class="hmi">${ins}</g>${this._peakCfg && S.peak_guard !== false ? `<g class="hmo" id="hmo" transform="translate(${b[0].toFixed(1)} ${(b[1] - 173).toFixed(1)})"><circle class="hmb" r="11"/><path class="hmp" id="hmp" pathLength="100" stroke-dasharray="0 100" d="M0,-11 A11,11 0 0 1 0,11 A11,11 0 0 1 0,-11"/><path class="hmk" d="M-4.6,0.2 L-1.4,3.5 L4.8,-3.4"/><g transform="translate(0 26)"><circle class="hmg" r="8.4"/><circle class="hmg" r="5.8"/><circle class="hml" r="3.4"/></g></g><g class="hmw" id="hmw" transform="translate(${b[0].toFixed(1)} ${(b[1] - 160).toFixed(1)})"><path d="M0,-11 L12,10 H-12 Z"/><rect x="-1.3" y="-4" width="2.6" height="7.4" rx="1.2"/><circle cy="6.4" r="1.6"/></g>` : ''}<rect x="${(b[0] - 26).toFixed(1)}" y="${(b[1] - 144).toFixed(1)}" width="52" height="146" fill="transparent"/></g>`;
    }
    let carSvg = '';
    let spot = '';
    let body = '';
    // Auto: Seitenprofil (x/z), ueber die Breite gezogen; Front zeigt nach rechts vorn
    if (by.car) {
      const w0 = G.cy;
      const w1 = G.cy + 48;
      const Q = (x, y, z) => P(G.cx + x, y, z);
      const prof = [[1, 11], [0, 27], [5, 33], [19, 47], [30, 50], [54, 49], [62, 46], [80, 33], [103, 28], [111, 21], [112, 11]];
      const side = (pts, y) => pts.map(([x, z]) => Q(x, y, z));
      let q = pg([Q(-4, w0 - 2, 0), Q(118, w0 - 2, 0), Q(118, w1 + 5, 0), Q(-4, w1 + 5, 0)], 'hsh');
      // Deckflaechen: nur die der Kamera zugewandten Streifen
      for (let i = 0; i < prof.length - 1; i++) {
        const [xa, za] = prof[i];
        const [xb, zb] = prof[i + 1];
        const nx = -(zb - za);
        const nz = xb - xa;
        if (nx + nz <= 0) continue;
        const cls = i === 6 ? 'hcg' : nx > nz * 1.2 ? 'hcr' : 'hct';
        const inx = i === 6 ? 4 : 0;
        if (inx) q += pg([Q(xa, w0, za), Q(xa, w1, za), Q(xb, w1, zb), Q(xb, w0, zb)], 'hct');
        q += pg([Q(xa, w0 + inx, za), Q(xa, w1 - inx, za), Q(xb, w1 - inx, zb), Q(xb, w0 + inx, zb)], cls);
      }
      q += pg(side(prof, w1), 'hcl');
      // Seitenscheiben, Tuerfuge, Radkaesten, Raeder, Licht
      q += pg(side([[13, 34], [22, 45], [31, 47], [37, 47], [37, 34]], w1), 'hcg') + pg(side([[40, 34], [40, 47], [53, 46.4], [60, 44], [74, 33.5]], w1), 'hcg');
      q += ln(Q(38.5, w1, 33), Q(38.5, w1, 13), 'hcf') + ln(Q(71, w1, 32), Q(69, w1, 13), 'hcf') + ln(Q(4, w1, 25), Q(100, w1, 24), 'hcf');
      const disc = (x, z, r, cls) => {
        const pts = [];
        for (let k = 0; k < 24; k++) pts.push(Q(x + r * Math.cos((k * Math.PI) / 12), w1 + 0.5, z + r * Math.sin((k * Math.PI) / 12)));
        return pg(pts, cls);
      };
      [23, 89].forEach((x) => { q += disc(x, 10.5, 12, 'hcx') + disc(x, 10, 10, 'hcw') + disc(x, 10, 5.6, 'hci'); });
      q += pg([Q(109.6, w0 + 3, 23), Q(109.6, w0 + 13, 23), Q(111.6, w0 + 13, 19), Q(111.6, w0 + 3, 19)], 'hcb') + pg([Q(109.6, w1 - 13, 23), Q(109.6, w1 - 3, 23), Q(111.6, w1 - 3, 19), Q(111.6, w1 - 13, 19)], 'hcb');
      const bc = by.car.cfg.body_color;
      if (this._hsAw === 'road') spot = `<g id="hps" class="hps">${pg([Q(-3, w0 - 1, 0), Q(117, w0 - 1, 0), Q(117, w1 + 3, 0), Q(-3, w1 + 3, 0)], 'hpq')}</g>`;
      body = q;
      carSvg = spot + `<g id="hcar" data-hk="car"${bc ? ` style="--h-car:${vawEsc(bc)}"` : ''}>${q}</g>`;
    }
    o += G.gar ? this._hseGarScene(by, carSvg, sea.slab) : carSvg;
    if (by.car && this._hsAw) {
      const road = this._hsAw === 'road';
      const col = vawEsc(by.car.cfg.color);
      const k = road ? 0.62 : 1;
      const m = P(G.cx + 58, G.cy + 24, 0);
      const T = road ? (G.cut ? [this._hsO.x - 126, this._hsO.y - 144] : [this._hsO.x - 110, this._hsO.y - 113]) : [m[0], m[1] - (G.gar ? G.gar.dz : 0)];
      if (road) {
        const X0 = G.cx - 42;
        const X1 = G.cx + 158;
        const Y0 = G.cy - 34;
        const Y1 = G.cy + 82;
        const r0 = G.cy - 22;
        const r1 = G.cy + 70;
        let q = pg([P(X0, Y1, 0), P(X1, Y1, 0), P(X1, Y1, -20), P(X0, Y1, -20)], 'hr1') + pg([P(X1, Y0, 0), P(X1, Y1, 0), P(X1, Y1, -20), P(X1, Y0, -20)], 'hr2')
          + pg([P(X0, Y0, 0), P(X1, Y0, 0), P(X1, Y1, 0), P(X0, Y1, 0)], 'hgg') + pg([P(X0, r0, 0), P(X1, r0, 0), P(X1, r1, 0), P(X0, r1, 0)], 'hr3')
          + pg([P(X0, Y1, -3), P(X1, Y1, -3), P(X1, Y1, 0), P(X0, Y1, 0)], 'hgk') + ln(P(X0, r0 + 3, 0), P(X1, r0 + 3, 0), 'hr4') + ln(P(X0, r1 - 3, 0), P(X1, r1 - 3, 0), 'hr4');
        for (let x = X0 + 8; x < X1 - 14; x += 34) q += ln(P(x, G.cy - 9, 0), P(x + 18, G.cy - 9, 0), 'hr5');
        const bc = by.car.cfg.body_color;
        q += `<g${bc ? ` style="--h-car:${vawEsc(bc)}"` : ''}>${body}</g>`;
        [[10, 14, 18], [34, 22, 24], [47, 8, 14]].forEach(([y, z, l]) => { q += ln(P(G.cx - 10, G.cy + y, z), P(G.cx - 10 - l, G.cy + y, z), 'hr6'); });
        const L = (id, y, s, cls) => `<text id="${id}" class="${cls}" x="14" y="${(T[1] + y).toFixed(1)}" style="font-size:${s}px"></text>`;
        o += `<g id="hrd" class="hrd" data-hcp="1"><g transform="translate(${(T[0] - m[0] * k).toFixed(1)} ${(T[1] - m[1] * k).toFixed(1)}) scale(${k})">${q}</g>`
          + `<text class="hv" x="14" y="${(T[1] - 98).toFixed(1)}" style="font-size:30px"><tspan id="hrv">–</tspan><tspan id="hru" class="hu" dx="3" style="font-size:18px"></tspan></text>`
          + L('hrn', -78, 16, 'hn') + L('hr_0', -61, 13.5, 'hsl') + L('hr_1', -45, 13.5, 'hsl') + '</g>';
      }
      // Nadel ueber dem Dach, der Ring zeigt den Ladestand
      const c = [T[0] + (P(-14, 0, 0)[0] - P(0, 0, 0)[0]) * k, T[1] + (-7 - 54) * k];
      const z = road ? 0.8 : 1;
      o += `<g id="hcp" class="hcp" data-hcp="1" data-x="${c[0].toFixed(1)}" data-y="${c[1].toFixed(1)}"><g transform="translate(${c[0].toFixed(1)} ${(c[1] - 40 * z).toFixed(1)}) scale(${z})"><path class="hp0" d="M0,40 C-6,26 -21,17 -21,-1 A21,21 0 1 1 21,-1 C21,17 6,26 0,40 Z"/><circle class="hp1" r="17.5"/><circle id="hpr" class="hp2" r="17.5" transform="rotate(-90)" stroke="${col}" stroke-dasharray="110 110"/><path class="hp3" transform="translate(-11 -11.5) scale(0.92)" d="M18.92,6C18.72,5.42 18.16,5 17.5,5H6.5C5.84,5 5.28,5.42 5.08,6L3,12V20A1,1 0 0,0 4,21H5A1,1 0 0,0 6,20V19H18V20A1,1 0 0,0 19,21H20A1,1 0 0,0 21,20V12L18.92,6M6.5,16A1.5,1.5 0 0,1 5,14.5A1.5,1.5 0 0,1 6.5,13A1.5,1.5 0 0,1 8,14.5A1.5,1.5 0 0,1 6.5,16M17.5,16A1.5,1.5 0 0,1 16,14.5A1.5,1.5 0 0,1 17.5,13A1.5,1.5 0 0,1 19,14.5A1.5,1.5 0 0,1 17.5,16M5,11L6.5,6.5H17.5L19,11H5Z"/></g></g>`;
    }
    const st = [S.wall_color ? '--h-wall:' + S.wall_color : '', S.roof_color ? '--h-roof:' + S.roof_color : ''].filter(Boolean).join(';');
    return `<g id="hsc" class="hsc${sea.cls}"${st ? ` style="${vawEsc(st)}"` : ''}>${o}</g>`;
  }

  // Beschriftung mit Fuehrungslinie zum Gegenstand
  _hseLabel(n, swBtn) {
    const h = n.hs;
    const a = this._hseP(...h.at);
    const f = (v) => v.toFixed(1);
    const top = n.y - 27 * h.fm;
    const bot = n.y + (23 + 16 * h.nl) * h.fm;
    // naechster Punkt am Rand der Beschriftung
    const inX = a[0] >= n.x - 6 && a[0] <= n.x + h.w;
    const ex = inX ? Math.max(n.x + 2, a[0]) : a[0] < n.x ? n.x - 8 : n.x + h.w;
    const ey = inX ? (a[1] < n.y ? top - 3 : bot + 4) : Math.max(top + 8, Math.min(bot - 8, a[1]));
    const lead = inX || Math.abs(ey - a[1]) < 1
      ? `M${f(a[0])},${f(a[1])} L${f(ex)},${f(ey)}`
      : `M${f(a[0])},${f(a[1])} L${f(a[0] + (ex - a[0]) * 0.45)},${f(ey)} H${f(ex)}`;
    const col = vawEsc(n.cfg.color);
    if (n.key === 'car' && n.cfg.switch && swBtn) swBtn('car', n.cfg, n.x + h.w - 6, n.y + 2, 24, n.cfg.color);
    let ls = '';
    for (let i = 0; i < 6; i++) ls += `<text id="hl_${n.key}_${i}" class="hsl" x="${f(n.x)}" y="${f(n.y + (21 + 16 * (i + 1)) * h.fm)}" style="font-size:${(13.5 * h.fm).toFixed(1)}px"></text>`;
    const vc = n.cfg.text_color ? `;fill:${vawEsc(n.cfg.text_color)}` : '';
    return `<g class="node" id="g_${n.key}"><path class="hll" d="${lead}"/><circle class="hla" id="ha_${n.key}" cx="${f(a[0])}" cy="${f(a[1])}" r="3.6" fill="${col}"/>`
      + `<rect class="hit" x="${f(n.x - 6)}" y="${f(top)}" width="${f(h.w + 8)}" height="${f(bot - top + 4)}" rx="8" fill="transparent"/>`
      + `<text class="hv" x="${f(n.x)}" y="${f(n.y)}" style="font-size:${(30 * h.fm).toFixed(1)}px${vc}"><tspan id="hv_${n.key}">–</tspan><tspan id="hu_${n.key}" class="hu" dx="3" style="font-size:${(18 * h.fm).toFixed(1)}px"></tspan></text>`
      + `<text class="hn" x="${f(n.x)}" y="${f(n.y + 20 * h.fm)}" style="font-size:${(16 * h.fm).toFixed(1)}px">${vawEsc(n.cfg.name === undefined || n.cfg.name === null ? '' : n.cfg.name)}</text>${ls}</g>`;
  }

  // Das Haus ist eine grosse Zeichnung. Bewegt sich darin etwas, malt Safari sie in jedem Bild komplett neu und
  // laesst sie am iPhone dabei immer wieder fuer ein Bild aus (Flackern). Deshalb liegt alles Bewegte auf eigenen
  // kleinen Ebenen darueber: Punkte und Rauch verschiebt der Browser ohne Malen, Beschriftungen, Geraete, Tor,
  // Saugroboter und Warnzeichen malen nur ihr kleines Stueck neu. Das Haus selbst aendert sich nur mit den Werten
  _hseLift(VW, VH) {
    const sr = this.shadowRoot;
    const svg = sr.querySelector('.zi > svg');
    if (!svg) return;
    const box = document.createElement('div');
    box.className = 'hov';
    box.style.setProperty('--u', `calc(100cqw / ${VW})`);
    svg.after(box);
    const zi = svg.parentNode;
    zi.classList.add('lift');
    const L = this._hsLift = { box, VW, VH, dots: {} };
    // Kartenbreite geaendert: Wege neu umrechnen, die Punkte laufen dabei weiter
    const fit = () => {
      const k = zi.offsetWidth / VW;
      if (!k || Math.abs(k - (L.k || 0)) < 0.0005) return;
      L.k = k;
      Object.values(L.dots).forEach((D) => {
        if (D.kf) D.an.forEach((a) => { try { a.effect.setKeyframes(this._hseWay(D, D.fwd)); } catch (e) { D.key = ''; } });
      });
    };
    fit();
    if (this._hsRo) this._hsRo.disconnect();
    this._hsRo = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (this._hsLift === L) fit(); }) : null;
    if (this._hsRo) this._hsRo.observe(zi);
    const ns = 'http://www.w3.org/2000/svg';
    const pc = (v, g) => ((v / g) * 100).toFixed(4) + '%';
    const lay = (x0, y0, x1, y1) => {
      const s = document.createElementNS(ns, 'svg');
      s.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
      s.style.cssText = `left:${pc(x0, VW)};top:${pc(y0, VH)};width:${pc(x1 - x0, VW)};height:${pc(y1 - y0, VH)}`;
      box.appendChild(s);
      return s;
    };
    // Verschiebungen der uebergeordneten Gruppen mitnehmen
    const mat = (el) => {
      let m = svg.createSVGMatrix();
      for (let p = el.parentNode; p && p !== svg; p = p.parentNode) {
        const tl = p.transform && p.transform.baseVal;
        for (let i = tl ? tl.numberOfItems - 1 : -1; i >= 0; i--) m = tl.getItem(i).matrix.multiply(m);
      }
      return m;
    };
    const num = (e, k) => Number(e.getAttribute(k)) || 0;
    // Umriss in Einheiten der Zeichnung; ist die Karte gerade unsichtbar, gibt es keinen: dann die ganze Flaeche
    const area = (el, m) => {
      if (el.id === 'hcp') return [num(el, 'data-x') - 22, num(el, 'data-y') - 62, num(el, 'data-x') + 22, num(el, 'data-y')];
      if (el.classList.contains('node')) {
        const h = el.querySelector('.hit');
        const xs = [num(h, 'x'), num(h, 'x') + num(h, 'width') + 60];
        const ys = [num(h, 'y'), num(h, 'y') + num(h, 'height')];
        const a = el.querySelector('.hla');
        if (a) { xs.push(num(a, 'cx')); ys.push(num(a, 'cy')); }
        const l = el.querySelector('.hll');
        if (l) try { const b = l.getBBox(); if (b.width || b.height) { xs.push(b.x, b.x + b.width); ys.push(b.y, b.y + b.height); } } catch (e) { /* unsichtbar */ }
        return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      }
      let b = null;
      try { b = el.getBBox(); } catch (e) { /* unsichtbar */ }
      if (!b || (!b.width && !b.height)) return null;
      const go = el.hasAttribute('data-hv') ? [160, 92] : [0, 0];   // Weg des Saugroboters
      const q = [[b.x, b.y], [b.x + b.width + go[0], b.y], [b.x, b.y + b.height + go[1]], [b.x + b.width + go[0], b.y + b.height + go[1]]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
      return [Math.min(...q.map((v) => v[0])), Math.min(...q.map((v) => v[1])), Math.max(...q.map((v) => v[0])), Math.max(...q.map((v) => v[1]))];
    };
    // Rauch: vier Woelkchen, die der Browser ohne Neuzeichnen verschiebt
    svg.querySelectorAll('.hsk2').forEach((g) => {
      g.querySelectorAll('circle').forEach((c, i) => {
        const e = document.createElement('i');
        const r = num(c, 'r');
        e.className = 'hsm';
        e.style.cssText = `left:${pc(num(c, 'cx') - r, VW)};top:${pc(num(c, 'cy') - r, VH)};width:${pc(2 * r, VW)};opacity:${num(c, 'opacity')};animation-delay:${[0, -2, -4, 0][i % 4]}s`;
        box.appendChild(e);
      });
      g.remove();
    });
    // in der Reihenfolge der Zeichnung, damit die Ueberdeckung gleich bleibt
    svg.querySelectorAll('.hdm, g[data-hv], #hbf, .hmw, g[data-hg], #hcp, g.stc, g.stb, g.sw, g.node').forEach((el) => {
      const m = mat(el);
      const b = el.id === 'hbf' ? null : area(el, m);
      const pad = 8;
      let r = b ? [Math.floor(b[0] - pad), Math.floor(b[1] - pad), Math.ceil(b[2] + pad), Math.ceil(b[3] + pad)] : [0, 0, VW, VH];
      if (el.id === 'hbf') {
        // die Ladeanzeige aendert ihre Hoehe: Platz bis zum Dach des Speichers
        const pt = (el.getAttribute('points') || '').split(/[\s,]+/).map(Number).filter((v) => !isNaN(v));
        const X = pt.filter((v, i) => i % 2 === 0);
        const Y = pt.filter((v, i) => i % 2 === 1);
        if (X.length) r = [Math.floor(Math.min(...X) - 4), Math.floor(Math.min(...Y) - 110), Math.ceil(Math.max(...X) + 4), Math.ceil(Math.max(...Y) + 4)];
      }
      const s = lay(...r);
      const id = m.a === 1 && m.b === 0 && m.c === 0 && m.d === 1 && !m.e && !m.f;
      let to = s;
      if (!id) {
        to = document.createElementNS(ns, 'g');
        to.setAttribute('transform', `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`);
        s.appendChild(to);
      }
      to.appendChild(el);
    });
    // Gleiche Werte nicht nochmals schreiben: Safari malt sonst trotzdem neu
    const same = function (k, v) { if (this.getAttribute(k) !== String(v)) Element.prototype.setAttribute.call(this, k, v); };
    [svg, box].forEach((r) => r.querySelectorAll('[id]').forEach((e) => { e.setAttribute = same; }));
  }

  // Weg eines Punkts in Pixeln der aktuellen Kartenbreite (Prozent geht nicht: Safari rundet die Groesse der Ebene)
  _hseWay(D, fwd) {
    const k = this._hsLift.k || 0;
    return D.kf[!fwd && D.kf[1] ? 1 : 0].map((q) => ({ transform: `translate(${(q[0] * k).toFixed(2)}px, ${(q[1] * k).toFixed(2)}px)${q[2]}` }));
  }

  // Punkte auf den Leitungen der Haus-Ansicht: _update setzt Farbe, Tempo und Richtung wie sonst an den (hier
  // unsichtbaren) Punkten der Zeichnung, gezeigt werden sie als kleine Ebenen, die der Browser selbst bewegt
  _hseDots() {
    const L = this._hsLift;
    if (!L) return;
    const sr = this.shadowRoot;
    const R = 16;   // halbe Kantenlaenge einer Ebene
    const T = 3000;
    this._links.forEach((l) => {
      const src = [];
      for (let i = 0; i < 3; i++) {
        const e = sr.getElementById('dot_' + l.id + (i ? '_' + i : ''));
        if (e) src.push({ e, am: sr.getElementById('am_' + l.id + (i ? '_' + i : '')) });
      }
      if (!src.length) return;
      const D = L.dots[l.id] || (L.dots[l.id] = { el: [], an: [], key: '' });
      const on = src.filter((x) => x.e.getAttribute('visibility') === 'visible');
      const a0 = on.length ? on[0].am : null;
      const fwd = !a0 || a0.getAttribute('keyPoints') !== '1;0';
      const rate = a0 ? 3 / Math.max(0.1, parseFloat(a0.getAttribute('dur')) || 3) : 1;
      if (on.length && !D.kf) {
        // Weg abtasten, einmal je Zeichnung; in Pixel umgerechnet wird er mit der Kartenbreite (L.k)
        const p = sr.getElementById('p_' + l.id);
        let len = 0;
        try { len = p.getTotalLength(); } catch (e) { /* spaeter nochmals */ }
        if (!(len > 0)) return;
        const n = Math.max(2, Math.min(200, Math.ceil(len / 3)));
        const pts = [];
        for (let i = 0; i <= n; i++) pts.push(p.getPointAtLength((len * i) / n));
        let w = 0;
        const turn = l._mk !== 'dot';
        const kf = (back) => pts.map((q, i) => {
          let rot = '';
          if (turn) {
            const u = pts[Math.max(0, i - 1)];
            const v = pts[Math.min(n, i + 1)];
            let g = (Math.atan2(v.y - u.y, v.x - u.x) * 180) / Math.PI + (back ? 180 : 0);
            if (i) while (g - w > 180) g -= 360;
            if (i) while (g - w < -180) g += 360;
            w = g;
            rot = ` rotate(${g.toFixed(1)}deg)`;
          }
          return [q.x, q.y, rot];
        });
        D.kf = [kf(false), turn ? kf(true) : null];
      }
      const key = on.length + (fwd ? 'v' : 'r');
      D.fwd = fwd;
      if (D.key !== key) {
        // Anzahl oder Richtung neu: gleichmaessig verteilen und dort weiterlaufen, wo der erste Punkt gerade ist
        let at = 0;
        const a = D.an[0];
        if (a && a.currentTime !== null) at = (((Number(a.currentTime) / T) % 1) + 1) % 1;
        if (D.key && D.key.slice(-1) !== key.slice(-1)) at = 1 - at;
        D.an.forEach((x) => x.cancel());
        D.an = [];
        for (let i = 0; i < Math.max(on.length, D.el.length); i++) {
          let s = D.el[i];
          if (!s && i < on.length) {
            s = document.createElement('i');
            s.className = 'hdo';
            const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            v.setAttribute('viewBox', `${-R} ${-R} ${2 * R} ${2 * R}`);
            s.style.setProperty('--r', String(R));
            const c = on[i].e.cloneNode(true);
            c.removeAttribute('id');
            c.removeAttribute('visibility');
            const g = c.querySelector('[id^="am_"]');
            if (g) g.remove();
            v.appendChild(c);
            s.appendChild(v);
            L.box.insertBefore(s, L.box.firstChild);
            D.el[i] = s;
          }
          s.style.display = i < on.length ? '' : 'none';
          if (i < on.length) {
            const an = s.animate(this._hseWay(D, fwd), { duration: T, iterations: Infinity, direction: fwd ? 'normal' : 'reverse' });
            an.playbackRate = rate;
            an.currentTime = ((at + i / on.length) % 1) * T;
            D.an.push(an);
          }
        }
        D.key = key;
        D.rate = rate;
      } else if (D.rate !== rate) {
        D.an.forEach((x) => { if (x.updatePlaybackRate) x.updatePlaybackRate(rate); else x.playbackRate = rate; });
        D.rate = rate;
      }
      on.forEach((x, i) => {
        const s = D.el[i];
        const c = s.firstChild.firstChild;
        ['fill', 'r', 'd'].forEach((k) => { const v = x.e.getAttribute(k); if (v !== null && c.getAttribute(k) !== v) c.setAttribute(k, v); });
        const o = x.e.style.opacity;
        if (s.style.opacity !== o) s.style.opacity = o;
      });
    });
  }

  // Wetter fuer das Licht im Haus: house.weather, sonst der Wetter-Hintergrund der Karte
  _hseWx() {
    const c = this._c || {};
    return String((c.house && c.house.weather) || c.background_weather || '');
  }

  // Wann ist das Auto voll? Zuerst car.remaining (Restladezeit oder Zeitpunkt), sonst geschaetzt aus
  // car.capacity (kWh), Ladestand und Ladeleistung (10 % Ladeverlust). Gibt den fertigen Text zurueck
  _hseCarEnd(o, soc, p) {
    const h = this._hass;
    if (!h) return '';
    const now = this._hseNow();
    const val = (v) => (v === undefined || v === null || v === '' ? null : isNaN(Number(v)) ? this._num(v, 'x') : Number(v));
    const goal = val(o.target_soc);
    const to = goal !== null && goal > 0 && goal < 100 ? Math.round(goal) : 100;
    let t = NaN;
    let est = false;
    const st = o.remaining ? h.states[o.remaining] : null;
    const v = st ? String(st.state).trim() : '';
    if (st && !['', 'unknown', 'unavailable'].includes(v)) {
      const hm = v.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
      if (/^\d{4}-\d{2}-\d{2}[T ]/.test(v)) t = Date.parse(v);
      else {
        const u = String((st.attributes && st.attributes.unit_of_measurement) || 'min').toLowerCase();
        const m = hm ? Number(hm[1]) * 60 + Number(hm[2]) : Number(v) * (/^(h|hour|std)/.test(u) ? 60 : /^(s|sec|sek)/.test(u) ? 1 / 60 : /^(d|day|tag)/.test(u) ? 1440 : 1);
        // die Angabe gilt ab dem Moment, in dem sie gemeldet wurde
        const at = this._ttOn ? NaN : Date.parse(st.last_updated || st.last_changed || '');
        if (m > 0) t = (isNaN(at) ? now : Math.min(at, now)) + m * 60000;
      }
      if (!(t > now)) t = NaN;
    }
    const cap = val(o.capacity);
    if (isNaN(t) && cap > 0 && soc !== null && soc < to && p > 0) {
      est = true;
      // Der Ladestand kommt oft nur alle 10 bis 20 Minuten: ab seiner letzten Meldung rechnen, aber nicht
      // vor dem Anstecken bzw. Ladebeginn und hoechstens 30 Minuten zurueck
      let from = now;
      if (!this._ttOn && o.soc && h.states[o.soc]) {
        const ms = (s, k) => (s && Date.parse(s[k] || '')) || 0;
        const pl = o.plugged ? h.states[o.plugged] : null;
        const b = Math.max(ms(h.states[o.soc], 'last_updated'), ms(pl, 'last_changed'), this._carOff || 0);
        if (b && b <= now && now - b <= 1800000) from = b;
      }
      t = from + (((to - soc) / 100) * cap * 1000 * 3600000) / (p * 0.9);
      t = Math.round(t / 300000) * 300000;
      if (t <= now) t = Math.ceil((now + 1) / 300000) * 300000;
    }
    if (isNaN(t) || t - now > 7 * 864e5) return '';
    const d = new Date(t);
    const p2 = (x) => String(x).padStart(2, '0');
    const day = t - now > 20 * 3600000 ? d.toLocaleDateString(VAW_LG === 'en' ? 'en-GB' : 'de-AT', { weekday: 'short' }).replace('.', '') + ' ' : '';
    const at = day + p2(d.getHours()) + ':' + p2(d.getMinutes());
    return to < 100 ? vawT(est ? '{0} % ca. {1}' : '{0} % um {1}', to, at) : vawT(est ? 'voll ca. {0}' : 'voll um {0}', at);
  }

  // Von wann sind die Fahrzeugdaten? car.updated ist ein Zeitpunkt, "Minuten seit ..." oder irgendein Wert des
  // Autos: dann gilt der Messzeitpunkt aus seinen Attributen, sonst die letzte Aenderung in Home Assistant
  _hseCarAge(id, short) {
    const st = id && this._hass && !this._ttOn ? this._hass.states[id] : null;
    if (!st || ['', 'unknown', 'unavailable'].includes(String(st.state).trim())) return '';
    const now = this._hseNow();
    const iso = (x) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}[T ]\d/.test(x) ? Date.parse(x) : typeof x === 'number' && x > 1e9 ? (x > 1e12 ? x : x * 1000) : NaN);
    const a = st.attributes || {};
    const lu = Date.parse(st.last_updated || st.last_changed || '');
    const u = String(a.unit_of_measurement || '').toLowerCase();
    const f = /^(min|m$)/.test(u) ? 60000 : /^(h$|hour|std)/.test(u) ? 3600000 : /^(s$|sec|sek)/.test(u) ? 1000 : /^(d$|day|tag)/.test(u) ? 864e5 : 0;
    let t = iso(isNaN(Number(st.state)) ? st.state : Number(st.state));
    if (isNaN(t) && f && Number(st.state) >= 0) t = lu - Number(st.state) * f;
    if (isNaN(t)) t = ['data_captured_at', 'captured_at', 'last_updated', 'last_update', 'updated_at', 'last_seen', 'timestamp'].map((k) => iso(a[k])).find((x) => !isNaN(x));
    if (t === undefined) t = lu;
    if (isNaN(t) || t > now + 3600000) return '';
    const d = new Date(t);
    const n = new Date(now);
    const p2 = (x) => String(x).padStart(2, '0');
    const at = p2(d.getHours()) + ':' + p2(d.getMinutes());
    const wd = d.toDateString() === n.toDateString() ? '' : now - t < 6 * 864e5
      ? d.toLocaleDateString(VAW_LG === 'en' ? 'en-GB' : 'de-AT', { weekday: 'short' }).replace('.', '') + ' '
      : d.toLocaleDateString(VAW_LG === 'en' ? 'en-GB' : 'de-AT', { day: 'numeric', month: 'numeric' }) + ' ';
    return vawT(short ? 'akt. {0}' : 'aktualisiert {0}', wd + at);
  }

  // Wie weit ist das Auto weg? car.distance ist ein Sensor in km/mi/m oder etwas mit Standort (Tracker, Person)
  _hseDist(id, short) {
    const tx = short ? '{0} weg' : '{0} entfernt';
    const h = this._hass;
    const st = id && h && !this._ttOn ? h.states[id] : null;
    if (!st || ['', 'unknown', 'unavailable'].includes(String(st.state).trim())) return '';
    const a = st.attributes || {};
    const u = String(a.unit_of_measurement || '').toLowerCase();
    let km = NaN;
    if (a.latitude !== undefined && a.latitude !== null && a.longitude !== undefined && a.longitude !== null) {
      const z = h.states['zone.home'] ? h.states['zone.home'].attributes : h.config || {};
      const r = Math.PI / 180;
      const [la, lo, lb, lp] = [a.latitude, a.longitude, z.latitude, z.longitude].map((v) => Number(v) * r);
      const q = Math.sin((lb - la) / 2) ** 2 + Math.cos(la) * Math.cos(lb) * Math.sin((lp - lo) / 2) ** 2;
      km = 12742 * Math.asin(Math.min(1, Math.sqrt(q)));
    } else if (u && st.state !== '' && !isNaN(Number(st.state))) {
      km = Number(st.state) * (u === 'km' ? 1 : u === 'm' ? 0.001 : /^mi/.test(u) ? 1.609344 : NaN);
    }
    if (isNaN(km) || km < 0.1) return '';
    const mi = /^mi/.test(u) || (!!h.config && !!h.config.unit_system && h.config.unit_system.length === 'mi');
    const v = mi ? km / 1.609344 : km;
    if (!mi && km < 0.95) return vawT(tx, Math.round(km * 10) * 100 + ' m');
    return vawT(tx, (v < 9.95 ? v.toFixed(1) : String(Math.round(v))) + (mi ? ' mi' : ' km'));
  }

  // Ist jemand da? Eine Angabe oder eine Liste (einer genuegt); ohne Angabe gilt immer jemand als da
  _hseHome(spec) {
    const h = this._hass;
    const ps = (Array.isArray(spec) ? spec : [spec]).filter((x) => typeof x === 'string' && x);
    if (!ps.length) return true;
    return ps.some((e) => {
      const v = h && h.states[e] ? String(h.states[e].state).trim().toLowerCase() : '';
      return e.indexOf('zone.') === 0 ? Number(v) > 0 : ['home', 'on', 'true', 'zuhause', 'zu hause'].includes(v);
    });
  }

  // Brennt Licht? Jemand zuhause (house.person: Person, Tracker, Zone, binary_sensor oder Liste; ohne
  // Angabe gilt immer jemand als da) UND dunkel: Sonne unten, oder tagsueber truebes Wetter.
  // Schweres Wetter und Nebel machen immer dunkel, Wolken, Regen und Schnee nur bei tiefer Sonne:
  // im Winter also den ganzen Tag, im Sommer nur morgens und abends.
  _hseLight() {
    const c = this._c || {};
    const S = c.house && typeof c.house === 'object' ? c.house : {};
    return S.windows !== false && !!this._hass && this._hseHome(S.person) && this._hseDark();
  }

  // Ist es draussen dunkel?
  _hseDark() {
    const h = this._hass;
    if (!h) return false;
    const val = (e) => (h.states[e] ? String(h.states[e].state).trim().toLowerCase() : '');
    // Sonnenhoehe selbst rechnen: stimmt so auch in der Zeitreise
    const g = h.config || {};
    const back = this._ttOn && this._ttMin > 0 ? this._ttMin : 0;
    const el = typeof g.latitude === 'number' && typeof g.longitude === 'number' ? vawSunEl(Date.now() - back * 60000, g.latitude, g.longitude) : null;
    if (el !== null ? el < 2 : val('sun.sun') === 'below_horizon') return true;
    const wx = val(this._hseWx());
    if (['pouring', 'lightning', 'lightning-rainy', 'hail', 'fog'].includes(wx)) return true;
    return ['cloudy', 'rainy', 'snowy', 'snowy-rainy', 'exceptional'].includes(wx) && (el === null || el < 25);
  }

  // Spitzenwaechter: Wo endet die laufende Viertelstunde, wenn der Bezug so bleibt? Grenze ist das Monatsmaximum
  // (grid.peak.max), mindestens aber grid.peak.min. grid.peak.live ist der Mittelwert seit Beginn der Viertelstunde.
  _hsePeak(Gi) {
    const c = this._c || {};
    const pc = this._peakCfg;
    if (!pc || (c.house && c.house.peak_guard === false)) return null;
    const mn = pc.min === undefined || pc.min === '' ? 0 : isNaN(Number(pc.min)) ? this._num(pc.min, 'p') || 0 : Number(pc.min) * 1000;
    const thr = Math.max(this._num(pc.max, 'p') || 0, mn);
    if (!(thr > 0)) return null;
    const back = this._ttOn && this._ttMin > 0 ? this._ttMin : 0;
    const now = new Date(Date.now() - back * 60000);
    const lv = this._num(pc.live, 'p');
    // ohne Live-Wert (kurz nach dem Viertelstundenwechsel) zaehlt nur der jetzige Bezug
    const el = lv === null ? 0 : (now.getMinutes() % 15) + now.getSeconds() / 60;
    const rem = Math.max(0.02, 15 - el);
    const P = Math.max(0, Gi || 0);
    const used = Math.max(0, lv || 0) * el; // bisher bezogen, in Watt-Minuten
    const left = thr * 15 - used; // so viel passt noch in diese Viertelstunde
    const F = (used + P * rem) / 15; // voraussichtliches Ergebnis
    const over = left <= 0;
    const hit = over || F >= thr;
    const t = P > 0 ? left / P : Infinity; // Minuten, bis die Spitze nicht mehr zu verhindern ist
    const wa = (pc.warn_at !== undefined && !isNaN(Number(pc.warn_at)) ? Number(pc.warn_at) : 90) / 100;
    let st = over || (hit && t <= 5) ? 2 : hit || F >= thr * wa ? 1 : 0;
    // Entwarnung erst nach 10 s, damit die Farbe an der Grenze nicht flackert
    if (!back) {
      const ms = Date.now();
      const o = this._hsPk;
      if (o && st < o.st && ms - o.at < 10000) st = o.st;
      else this._hsPk = { st, at: ms };
    }
    const kw = (w) => (w / 1000).toFixed(1) + ' kW';
    const col = st === 2 ? pc.alert_color || '#e53935' : st === 1 ? pc.warn_color || '#fbc02d' : '';
    let txt;
    let state = '';
    if (over) {
      state = vawT('Neue Monatsspitze');
      txt = vawT('mindestens {0}', kw(used / 15));
    } else if (hit) {
      state = vawT('Spitze in {0} min', Math.max(1, Math.floor(t)));
      txt = vawT('{0} zu viel', kw(Math.max(100, Math.ceil((P - left / rem) / 100) * 100)));
    } else if (P > thr) {
      // mehr als das Maximum, die Viertelstunde geht sich trotzdem aus
      const e = new Date(now.getTime() + (15 - (now.getMinutes() % 15)) * 60000);
      txt = vawT('geht bis {0}', `${String(e.getHours()).padStart(2, '0')}:${String(e.getMinutes()).padStart(2, '0')}`);
    } else txt = vawT('noch {0} frei', kw(Math.floor((thr - P) / 100) * 100));
    return { st, col, txt, state, fill: Math.max(0, Math.min(1, F / thr)), F, thr };
  }

  // Ueber dem (immer grauen) Mast: alles in Ordnung = gruenes Licht auf der Spitze, darueber ein Ring mit Haken; der Ring fuellt sich mit dem
  // voraussichtlichen Viertelstundenwert fuellt; sonst das Warndreieck. Das Netzkabel nimmt die Warnfarbe an
  _hsePylon(pg) {
    const sr = this.shadowRoot;
    const r = sr.getElementById('hmo');
    const w = sr.getElementById('hmw');
    const pc = this._peakCfg || {};
    if (r) {
      r.style.opacity = pg && !pg.st ? '1' : '0';
      r.style.color = pc.ok_color || '#43a047';
      const q = sr.getElementById('hmp');
      const n = pg ? Math.round(100 * pg.fill) : 0;
      q.style.strokeDasharray = `${n} 100`;
      q.style.opacity = n > 0 ? '1' : '0';
    }
    if (w) {
      w.style.opacity = pg && pg.st ? '1' : '0';
      w.style.fill = pg ? pg.col : '';
      w.classList.toggle('chg', !!pg && pg.st === 2);
    }
    const col = pg && pg.st ? pg.col : '';
    const l = sr.getElementById('l_h_grid');
    if (l) l.style.stroke = col;
    sr.querySelectorAll('[id^="dot_h_grid"]').forEach((e) => { e.style.fill = col; });
    const a = sr.getElementById('ha_grid');
    if (a) a.style.fill = col;
  }

  // Werte, Leuchten und Fuellstaende der Haus-Ansicht (nach den allgemeinen Berechnungen in _update)
  _hseUpd(v) {
    const sr = this.shadowRoot;
    const c = this._c || {};
    const S = c.house && typeof c.house === 'object' ? c.house : {};
    const OPT = this._o || {};
    const card = sr.querySelector('ha-card');
    const thr = c.idle_below !== undefined && !isNaN(Number(c.idle_below)) ? Number(c.idle_below) : 1;
    const on = (p) => p !== null && p !== undefined && !isNaN(p) && Math.abs(p) >= thr;
    // Helles oder dunkles Design: an der tatsaechlichen Schriftfarbe erkennen
    const t0 = sr.querySelector('text.hv');
    if (t0 && card) {
      const rgb = vawParseColor(getComputedStyle(t0).fill);
      if (rgb) card.classList.toggle('hlt', 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] < 128);
    }
    const set = (n, val, unit, lines) => {
      this._setTxt(sr.getElementById('hv_' + n.key), val);
      const u = sr.getElementById('hu_' + n.key);
      if (u && u.textContent !== unit) u.textContent = unit;
      const L = lines.filter((x) => x && x.t);
      for (let i = 0; i < 6; i++) {
        const e = sr.getElementById(`hl_${n.key}_${i}`);
        if (!e) continue;
        const q = L[i] || { t: '' };
        if (e.textContent !== q.t) e.textContent = q.t;
        e.style.fill = q.c || '';
      }
      const a = sr.getElementById('ha_' + n.key);
      if (a) a.setAttribute('fill', n._dc || n.cfg.color);
    };
    const pw = (p) => {
      const m = /^(.*) (k?W)$/.exec(this._fmtP(p === undefined ? null : p));
      return m ? [m[1], m[2]] : ['–', ''];
    };
    // Strom, Spannung und Temperatur in einer Zeile, rot bei Grenzwertverletzung
    const av = (n) => {
      const a = n.cfg.current ? (n._i === null ? '– A' : Math.abs(n._i) < 10 ? n._i.toFixed(2) + ' A' : n._i.toFixed(1) + ' A') : '';
      const b = n.cfg.voltage ? (n._v === null ? '– V' : n._v.toFixed(1) + ' V') : '';
      const hit = OPT.lim ? this._limits(n._v, n._i, null, n.cfg.current_max) : {};
      const tp = n.cfg.temperature ? this._temp(n.cfg.temperature) : '';
      return { t: [a, b, tp].filter(Boolean).join(' · '), c: hit.v || hit.i ? this._lim.color : '' };
    };
    const sec = (n) => ({ t: n.cfg.secondary ? this._secText(n.cfg.secondary) : '' });
    const kv = {};
    (v.kidVals || []).forEach((x) => { kv[x.k.id] = x; });
    const gar = this._hseGarUpd();
    this._hseVacUpd();
    for (const n of this._nodes) {
      const k = n.key;
      if (k === 'solar') set(n, ...pw(n._p === null ? null : v.S), [av(n), sec(n)]);
      else if (k === 'home') set(n, ...pw(n._p === null ? null : v.H), [av(n), sec(n)]);
      else if (k === 'grid') {
        const none = n._in === null && n._out === null;
        const ex = v.Go > v.Gi;
        const st = on(ex ? v.Go : v.Gi) ? (ex ? vawT('Einspeisung') : vawT('Bezug')) : '';
        let pk = null;
        let pg = null;
        if (this._peakCfg) {
          const pc = this._peakCfg;
          const mx = this._num(pc.max, 'p');
          const lv = this._num(pc.live, 'p');
          const fr = mx === null || lv === null ? 0 : mx > 0 ? lv / mx : lv > 0 ? 1 : 0;
          const wa = (pc.warn_at !== undefined ? Number(pc.warn_at) : 90) / 100;
          pg = this._hsePeak(v.Gi);
          pk = { t: `¼ h ${this._kw(lv)} / ${this._kw(mx, true)}`, c: pg ? pg.col : fr >= 1 ? pc.alert_color || '#e53935' : fr >= wa ? pc.warn_color || '#fbc02d' : '' };
        }
        set(n, ...pw(none ? null : ex ? v.Go : v.Gi), [pg && pg.state ? { t: pg.state, c: pg.col } : { t: st }, pg ? { t: pg.txt, c: pg.col } : null, pk, av(n), sec(n)]);
        this._hsePylon(pg);
      } else if (k === 'battery') {
        const st = on(v.Bi) && v.Bi > v.Bo ? vawT('Laden') : on(v.Bo) ? vawT('Entladen') : vawT('Bereit');
        const soc = v.socAll === null || v.socAll === undefined ? '' : Math.round(v.socAll) + ' %';
        set(n, ...pw(n._in === null && n._out === null ? null : Math.abs(v.Bo - v.Bi)), [{ t: [soc, st].filter(Boolean).join(' · ') }, av(n), sec(n)]);
        const bf = sr.getElementById('hbf');
        if (bf) {
          const G = this._hsG;
          const z = 10 + 46 * Math.max(0, Math.min(1, (v.socAll || 0) / 100));
          const P = (y, zz) => this._hseP(G.X + 22, y, zz).map((q) => q.toFixed(1)).join(',');
          bf.setAttribute('points', [P(20, 10), P(44, 10), P(44, z), P(20, z)].join(' '));
          bf.style.fill = v.socAll === null || v.socAll === undefined ? 'transparent' : this._socCol(v.socAll);
          bf.classList.toggle('chg', st === vawT('Laden'));
        }
      } else if (k === 'car') {
        const gn = String((this._hsGr && this._hsGr.name) || vawT('Garage'));
        const soc = this._num(n.cfg.soc, 'x');
        // Unter 50 W wird nicht geladen: so viel zieht ein angestecktes, volles Auto im Leerlauf
        const chg = on(n._p) && Math.abs(n._p) >= 50;
        if (!chg && !this._ttOn) this._carOff = this._hseNow();   // fuer _hseCarEnd: Ladebeginn
        const ps = n.cfg.plugged && this._hass ? this._hass.states[n.cfg.plugged] : null;
        const pl = on(n._p) || !!ps && ['on', 'connected', 'true', 'plugged', 'plugged_in', 'angesteckt', 'ein'].includes(String(ps.state).toLowerCase());
        const st = chg ? vawT('Laden') + (soc !== null ? ' ' + this._fmtP(Math.abs(n._p)) : '') : pl ? vawT('Angesteckt') : '';
        const rg = n.cfg.range ? this._secText(n.cfg.range) : '';
        const head = soc !== null ? [String(Math.round(soc)), '%'] : n.cfg.soc ? ['–', '%'] : pw(n._p === null ? null : Math.abs(n._p));
        // Ladekabel nur zeigen, wenn angesteckt (ohne plugged-Sensor: wenn Leistung fliesst)
        ['l_h_car', 'lb_h_car'].forEach((id) => { const e = sr.getElementById(id); if (e) e.style.display = chg || pl ? '' : 'none'; });
        // car.person: Auto samt Beschriftung ausblenden, wenn niemand da ist und die Ladeleistung null ist
        // (im Layout-Assistenten bleibt es sichtbar, damit sich die Beschriftung verschieben laesst)
        const here = !!this._la || on(n._p) || this._hseHome(n.cfg.person);
        // Tiefgarage: Tor in einer eigenen Zeile; ist das Auto weg, gehoert die Beschriftung der Garage
        // car.away: outline zeigt es stattdessen als Umriss mit Nadel, die Beschriftung behaelt die Werte
        const gho = !here && this._hsAw === 'outline';
        const road = !here && this._hsAw === 'road';
        this._hsGo = !!gar && !here && !gho;
        if (this._hsGo) set(n, gar.word, '', [{ t: vawT('Auto unterwegs') }]);
        else if (gho) set(n, ...head, [{ t: [vawT('unterwegs'), this._hseDist(n.cfg.distance)].filter(Boolean).join(' \u00b7 ') }, gar ? { t: `${gn} ${gar.word}`, c: gar.line } : null, av(n), sec(n), { t: this._hseCarAge(n.cfg.updated) }]);
        else set(n, ...head, [{ t: [st, rg].filter(Boolean).join(' · ') }, chg ? { t: this._hseCarEnd(n.cfg, soc, Math.abs(n._p)) } : null, gar ? { t: `${gn} ${gar.word}`, c: gar.line } : null, av(n), sec(n), { t: this._hseCarAge(n.cfg.updated) }]);
        if (gar) this._setTxt(sr.querySelector('#g_car .hn'), this._hsGo ? gn : n.cfg.name === undefined || n.cfg.name === null ? '' : String(n.cfg.name));
        ['hcar', gar ? '' : 'g_car', 'sw_car', 'l_h_car', 'lb_h_car', 'dot_h_car', 'dot_h_car_1', 'dot_h_car_2'].forEach((id) => {
          const e = id ? sr.getElementById(id) : null;
          if (!e) return;
          const vis = here || (gho && (id === 'hcar' || id === 'g_car'));
          e.style.opacity = vis ? '' : '0';
          e.style.pointerEvents = vis ? '' : 'none';
        });
        const hc = sr.getElementById('hcar');
        if (hc && hc.classList.contains('hgho') !== gho) hc.classList.toggle('hgho', gho);
        // Strassenstueck mit eigener Beschriftung, in der Garage bleibt der markierte Stellplatz
        const rd = sr.getElementById('hrd');
        if (rd) {
          rd.classList.toggle('on', road);
          sr.getElementById('hps').classList.toggle('on', road);
          if (road) {
            const di = this._hseDist(n.cfg.distance, true);
            const ag = this._hseCarAge(n.cfg.updated, true);
            this._setTxt(sr.getElementById('hrv'), head[0]);
            this._setTxt(sr.getElementById('hru'), head[1]);
            this._setTxt(sr.getElementById('hrn'), n.cfg.name === undefined || n.cfg.name === null ? '' : String(n.cfg.name));
            this._setTxt(sr.getElementById('hr_0'), di || vawT('unterwegs'));
            this._setTxt(sr.getElementById('hr_1'), ag);
          }
        }
        const pin = sr.getElementById('hcp');
        if (pin) {
          pin.classList.toggle('on', gho || road);
          const L = 2 * Math.PI * 17.5;
          const k = soc === null ? 1 : Math.max(0, Math.min(100, soc)) / 100;
          sr.getElementById('hpr').setAttribute('stroke-dasharray', `${(L * k).toFixed(1)} ${(L + 4).toFixed(1)}`);
          sr.getElementById('hpr').setAttribute('visibility', k > 0 ? 'visible' : 'hidden');
        }
        const wb = sr.getElementById('hwb');
        if (wb) wb.style.fill = !here ? '' : chg ? n.cfg.color : pl ? '#43a047' : '';
      }
    }
    // Module leuchten mit der Erzeugung: einzeln, wenn Panels eingetragen sind
    let mx = this._solMax;
    if (mx !== null && mx !== undefined && isNaN(Number(mx))) mx = this._num(mx, 'p');
    mx = Number(mx);
    const N = this._hsPv || 0;
    // liefert kein einziges Panel einen Wert, leuchten alle nach der Gesamtleistung
    const pk = Object.keys(kv).filter((k) => k.indexOf('solar_c') === 0);
    const nk = pk.some((k) => kv[k].p !== null) ? pk.length : 0;
    for (let i = 0; i < N; i++) {
      const e = sr.getElementById('hpg_' + i);
      if (!e) continue;
      const own = nk >= 2 ? kv['solar_c' + i] : null;
      const p = own ? Math.abs(own.p || 0) : v.S;
      const full = mx > 0 ? (own ? mx / nk : mx) : 0;
      const q = p < 1 ? 0 : 0.2 + 0.6 * Math.min(1, full ? p / full : this._lx(p));
      e.setAttribute('opacity', q.toFixed(2));
    }
    // Licht im Haus: wie im echten Leben nur, wenn jemand da ist und es draussen dunkel ist
    const wl = this._hseLight() ? '0.95' : '0';
    // Weihnachtsbeleuchtung: sobald es dunkel ist, auch wenn niemand da ist
    const xs = this._hsSea && this._hsSea.xmas ? sr.getElementById('hsc') : null;
    if (xs) xs.classList.toggle('xon', this._hseDark());
    sr.querySelectorAll('.hwi').forEach((e) => { e.style.opacity = wl; });
    this._hseDevUpd(v);
  }

  // ----- Geraete in der Haus-Ansicht -----
  // house.devices: cutaway (aufgeschnittenes Haus), list (Liste im Eck), tiles (Kacheln darunter),
  // auch verbunden (cutaway+tiles), oder none. house.picker: Auswahl direkt auf der Karte (je Browser gemerkt).
  _hseMode() {
    const c = this._c || {};
    const S = c.house && typeof c.house === 'object' ? c.house : {};
    const parse = (x) => {
      const t = (Array.isArray(x) ? x.join('+') : String(x || '')).toLowerCase();
      return { cut: /cut|schnitt/.test(t), list: /list/.test(t), tiles: /tile|kachel/.test(t) };
    };
    let m = parse(S.devices);
    if (S.picker === true) {
      // je Ansicht gemerkt
      const k = this._posKeyBase();
      if (!this._hsPick) this._hsPick = {};
      if (this._hsPick[k] === undefined) {
        try { this._hsPick[k] = localStorage.getItem('flow-card-vaw-house:' + k); } catch (e) { this._hsPick[k] = null; }
      }
      const p = this._hsPick[k];
      if (p) m = parse(p);
      else if (!m.cut && !m.list && !m.tiles) m.cut = true;
    }
    return this._hseDevs().length ? m : { cut: false, list: false, tiles: false };
  }

  // Alle Verbraucher aus zones und devices. Ausgelassen: no_link, Zaehlerstaende und das Auto (steht schon da)
  _hseDevs() {
    const c = this._c || {};
    const out = [];
    const carP = c.car && typeof c.car === 'object' ? c.car.power : null;
    const use = (raw) => {
      const o = typeof raw === 'string' ? { power: raw } : raw;
      if (!o || typeof o !== 'object' || o.no_link === true) return;
      const ch = (Array.isArray(o.children) ? o.children : []).map((x) => (typeof x === 'string' ? { power: x } : x)).filter((x) => x && x.power && !this._isEnergy(x.power, x.meter));
      if (!o.power && !ch.length) return;
      if (o.power && (o.power === carP || this._isEnergy(o.power, o.meter))) return;
      const st = o.power && this._hass ? this._hass.states[o.power] : null;
      const i = out.length;
      out.push({
        o, ch, i,
        name: String(o.name || (st && st.attributes && st.attributes.friendly_name) || vawT('Ger\u00e4t {0}', i + 1)),
        icon: o.icon || 'mdi:power-plug',
        color: o.color || PALETTE[i % PALETTE.length],
      });
    };
    (Array.isArray(c.zones) ? c.zones : []).forEach((z) => {
      if (!z || typeof z !== 'object' || z.no_link === true) return;
      if (Array.isArray(z.devices) && z.devices.length) z.devices.forEach(use);
      else use(z);
    });
    (Array.isArray(c.devices) ? c.devices : []).forEach(use);
    return out;
  }

  // Leistung je Geraet (ohne eigenen Sensor: Summe der Untergeraete)
  _hseDevVals() {
    const p = (this._hsDev || []).map((d) => {
      const own = d.o.power ? this._num(d.o.power, 'p') : null;
      if (own !== null) return own;
      const k = d.ch.map((x) => this._num(x.power, 'p')).filter((x) => x !== null);
      return k.length ? k.reduce((a, b) => a + b, 0) : null;
    });
    return { p, sum: p.reduce((a, b) => a + Math.max(0, b || 0), 0) };
  }

  // Welcher Gegenstand steht im Zimmer? Zuerst entscheidet der Name, dann das Symbol (symbol: legt es fest)
  _hseType(name, icon, sym) {
    const T = [
      ['washer', /waschm|washing|washer/], ['dryer', /trockner|tumble|dryer/], ['dish', /geschirr|sp(\u00fc|ue)lm|dishw/],
      ['fridge', /k(\u00fc|ue)hl|gefrier|fridge|freez|refriger/], ['stove', /herd|backofen|\bofen|kochfeld|stove|oven|cooktop|mikrow|microwave/],
      ['coffee', /kaffee|coffee|wasserkocher|kettle|toaster|espresso/], ['monitor', /monitor(?!ing)/], ['desk', /schreibtisch|desk\b/],
      ['server', /server|\bnas\b|\brack/], ['net', /netzw|router|wlan|wifi|access-point|internet|fritz|switch-network|\blan\b/],
      ['ac', /klima|air-cond|\bhvac|ventilator|\bfan\b/], ['pc', /computer|\bpc\b|desktop|laptop/],
      ['tv', /fernseh|\btv\b|television|playstation|xbox|konsole|hifi|soundbar/],
      ['heat', /heiz|boiler|w(\u00e4|ae)rmep|heat|radiator|warmwasser/], ['printer', /drucker|printer/], ['lamp', /licht|lampe|\blamp|light|bulb/],
      // Raumnamen zuletzt: "Klima B\u00fcro" ist ein Klimager\u00e4t
      ['desk', /\bb(\u00fc|ue)ro|office|arbeitszimmer/], ['tv', /wohnzimmer|wohnwand/],
    ];
    const s = String(sym || '').toLowerCase();
    if (T.some((t) => t[0] === s) || s === 'box') return s;
    for (const x of [name, String(icon || '').replace(/^mdi:/, '')]) {
      const t = String(x || '').toLowerCase();
      const hit = T.find((q) => q[1].test(t));
      if (hit) return hit[0];
    }
    return 'box';
  }

  // Raeume einteilen: jedes Geraet bekommt einen Platz, das Haus waechst bei Bedarf um Stockwerke (2 bis 4)
  _hseRooms(devs) {
    const W = { tv: 76, desk: 116, monitor: 48, ac: 46 };
    const slots = [];
    devs.forEach((d) => {
      let type = this._hseType(d.name, d.icon, d.o.symbol);
      const kt = d.ch.map((k) => this._hseType(k.name, k.icon, k.symbol));
      // PC mit eigenen Monitoren ist ein Schreibtisch
      if (type === 'pc' && (kt.includes('monitor') || /tower-monitor/.test(d.icon))) type = 'desk';
      const s = { d, type, w: W[type] || 42, floor: d.o.floor };
      slots.push(s);
      if (type !== 'desk') return;
      s.mon = kt.indexOf('monitor');
      s.pc = kt.indexOf('pc');
      // weitere Untergeraete des Schreibtischs (z. B. Server) stehen daneben
      d.ch.forEach((k, j) => {
        if (j !== s.mon && j !== s.pc) slots.push({ d, kid: j, type: kt[j] === 'desk' ? 'pc' : kt[j], w: W[kt[j]] || 42, floor: k.floor !== undefined ? k.floor : d.o.floor });
      });
    });
    const CAP = 206;
    const vc = this._hseVac();
    const G0 = ['washer', 'dryer', 'dish', 'fridge', 'stove', 'coffee', 'tv', 'heat'];
    const fill = (ns) => {
      const free = [];
      for (let f = 0; f < ns; f++) free.push(CAP - (vc && Math.min(ns - 1, vc.floor) === f ? 22 : 0)); // Platz fuer die Ladestation
      let top = 2; // Dachboden: hoechstens zwei kleine Dinge
      const more = [];
      slots.forEach((s) => {
        const fl = s.floor;
        const want = fl === 'attic' || fl === 'dach' ? 'a' : fl !== undefined && !isNaN(Number(fl)) ? Math.max(0, Math.min(ns - 1, Number(fl))) : s.type === 'net' ? 'a' : G0.includes(s.type) ? 0 : 1;
        if (want === 'a' && top > 0 && s.w <= 46) {
          top--;
          s.f = 'a';
          return;
        }
        const w0 = want === 'a' ? ns - 1 : want;
        const order = [];
        for (let k = 0; k < ns; k++) order.push(k);
        order.sort((a, b) => Math.abs(a - w0) - Math.abs(b - w0) || b - a);
        const f = order.find((k) => free[k] >= s.w);
        if (f === undefined) more.push(s);
        else {
          free[f] -= s.w;
          s.f = f;
        }
      });
      return { free, more };
    };
    let ns = 2;
    let r = fill(ns);
    while (r.more.length && ns < 4) r = fill(++ns);
    return { ns, slots: slots.filter((s) => !r.more.includes(s)), more: new Set(r.more.map((s) => s.d.i)).size, vac: vc ? Math.min(ns - 1, vc.floor) : null };
  }

  // Saugroboter (house.vacuum, Stockwerk mit house.vacuum_floor: 0 = Erdgeschoss)
  _hseVac() {
    const c = this._c || {};
    const S = c.house && typeof c.house === 'object' ? c.house : {};
    const e = typeof S.vacuum === 'string' ? S.vacuum.trim() : '';
    if (e.indexOf('.') < 1) return null;
    const f = Math.round(Number(S.vacuum_floor));
    return { entity: e, floor: f > 0 ? Math.min(3, f) : 0 };
  }

  // Ab wie viel Watt sich ein Geraet bewegt: der Leerlauf (Standby) zaehlt nicht (run_above am Geraet)
  _hseRun(type, o, thr) {
    const x = o ? Number(o.run_above) : NaN;
    if (o && o.run_above !== undefined && o.run_above !== '' && !isNaN(x)) return x;
    return { washer: 10, dryer: 10, dish: 10, stove: 50, coffee: 100, tv: 40, ac: 30, heat: 30, printer: 25 }[type] || thr;
  }

  // Bewegte Teile eines Geraets, sichtbar nur waehrend es laeuft (house.motion: false schaltet sie ab).
  // F(x, z, d) = Ebene parallel zur Schnittflaeche: darin zaehlt u nach rechts und v nach unten
  _hseMotion(type, x, z, h) {
    const { P, Y, col } = h;
    const F = (a, b, d, t) => {
      const q = P(a, Y - d, b);
      return `<g transform="matrix(0.866 0.5 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)})">${t}</g>`;
    };
    const steam = (a, b, d) => {
      const q = P(a, Y - d, b);
      return `<g transform="translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})">${[[0, 0], [3, -1.1], [-2.6, -2.2]].map((k) => `<circle class="hstm" cx="${k[0]}" cy="0" r="2.6" style="animation-delay:${k[1]}s"/>`).join('')}</g>`;
    };
    const wash = '<circle cx="3.4" cy="-2.6" r="2.7" fill="#ffffff"/><circle cx="-3.4" cy="-2.4" r="2.4" fill="#ffca28"/><circle cx="-0.6" cy="3.9" r="2.7" fill="#42a5f5"/><circle cx="3.6" cy="2.4" r="1.8" fill="#ef5350"/><path d="M0,-7.2 V-4.6 M6.2,3.6 L4,2.3 M-6.2,3.6 L-4,2.3" stroke="#27303b" stroke-width="1.5" fill="none"/>';
    const lines = (w) => [[0, 0.75, 0], [4.6, 1, -1.2], [9.2, 0.55, -2.4]].map((k) => `<g transform="translate(0 ${k[0]})"><rect class="hty" width="${(w * k[1]).toFixed(1)}" height="1.7" fill="#0f2a44" style="animation-delay:${k[2]}s"/></g>`).join('');
    switch (type) {
      case 'washer':
        return F(x + 14.5, z + 13, 2.4, `<circle r="7.6" fill="#1f2a36"/><g class="htum">${wash}</g><path class="hbob" d="M-7.3,2 Q-3.6,0.2 0,2 T7.3,2 A7.6,7.6 0 0 1 -7.3,2Z" fill="#8fd8ff" opacity="0.55"/>`);
      case 'dryer':
        return F(x + 14.5, z + 13, 2.4, `<circle r="7.6" fill="#3a2f2a"/><g class="hspin">${wash}</g>`);
      case 'dish':
        return F(x + 3, z + 27, 2.4, `<g class="hswp"><rect y="-1" width="6" height="2" fill="#ffffff" opacity="0.9"/></g>`);
      case 'stove': {
        const q = P(x + 13, Y - 11, z + 28);
        return `<g transform="translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})"><path d="M-7.5,-7 V-0.6 A7.5,4 0 0 0 7.5,-0.6 V-7Z" fill="#8f9aa8"/><ellipse cy="-7" rx="7.5" ry="4" fill="#c8d0d9"/><path d="M7.5,-5.5 L12.5,-3.4" stroke="#5a6675" stroke-width="1.8" stroke-linecap="round"/></g>${steam(x + 13, z + 39, 11)}${F(x + 14.5, z + 11, 2.4, '<rect class="hglo" x="-8" y="-4.5" width="16" height="9" fill="#ffd08a"/>')}`;
      }
      case 'coffee':
        return F(x + 16, z + 28, 5.4, '<rect class="hdrp" x="-0.7" y="-3" width="1.4" height="3" rx="0.7" fill="#6b4226"/>') + steam(x + 26, z + 25, 8);
      case 'tv':
        return F(x + 7, z + 36, 7.4, '<g class="htvs"><rect width="56" height="23" fill="#2b7fc4"/><circle cx="12" cy="7" r="3.6" fill="#fff4c2"/><path d="M0,23 V15 L10,9 L19,16 L30,7 L43,17 L56,11 V23Z" fill="#2f6b46"/></g><g class="htvs htv2"><rect width="56" height="23" fill="#27203f"/><path d="M0,23 V13 H6 V9 H12 V14 H17 V5 H24 V12 H30 V8 H36 V15 H42 V6 H49 V12 H56 V23Z" fill="#120d22"/><path d="M8,12 h2 M19,9 h2 M32,12 h2 M44,10 h2 M19,14 h2 M45,16 h2" stroke="#ffd27a" stroke-width="1.6"/></g>');
      case 'server':
        return [3.5, 11, 18.5, 26].map((k, i) => F(x + 13, z + k + 4, 2.4, `<circle class="hbl" cx="1.4" cy="1.2" r="1.2" fill="#ffd54f" style="animation-delay:${-0.5 * i}s"/><circle class="hbl" cx="5.4" cy="1.2" r="1.2" fill="${col}" style="animation-delay:${-0.9 * i - 0.3}s"/>`)).join('');
      case 'net':
        return [5, 11, 17, 23].map((k, i) => F(x + k, z + 7, 3.6, `<rect class="hbl" width="3.4" height="3.5" fill="#eafff0" style="animation-delay:${-0.45 * i}s"/>`)).join('');
      case 'pc':
        return F(x + 7, z + 9, 2.4, `<g class="hspin"><path d="M0,0 Q3.8,-0.6 3.6,-2.6 M0,0 Q0.6,3.8 2.6,3.6 M0,0 Q-3.8,0.6 -3.6,2.6 M0,0 Q-0.6,-3.8 -2.6,-3.6" stroke="${col}" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>`);
      case 'monitor':
        return F(x + 7, z + 28.4, 8.4, lines(26));
      case 'screens':
        return [[8, 42], [47, 81]].map((m) => F(x + m[0] + 4, z + 28.6, 8.4, lines(24))).join('');
      case 'ac':
        return [-16, -7, 2].map((k, i) => {
          const q = P(x + k, Y - 21, z + 4);
          return `<path class="hair" d="M${q[0].toFixed(1)},${q[1].toFixed(1)} l-2.6,6.4" stroke="#d8f3ff" stroke-width="1.8" stroke-linecap="round" fill="none" style="animation-delay:${-0.5 * i}s"/>`;
        }).join('');
      case 'heat':
        return F(x + 12, z + 8.4, 3.4, '<path class="hflk" d="M-3.4,0 C-4.2,-3 -1,-3.6 -0.6,-7 C2.4,-5 3.9,-2.6 3.2,0Z" fill="#ffe082"/>');
      case 'printer': {
        const q = P(x + 7, Y - 6, z + 29);
        return `<g transform="translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})"><g class="hprt"><rect x="-3" y="-3" width="6" height="5.4" rx="1" fill="#e4e8ec"/><path d="M-1.4,2.4 h2.8 l-1.4,2.2z" fill="#ffb300"/></g></g>`;
      }
      default:
        return '';
    }
  }

  // Zustand des Saugroboters: faehrt, steht oder laedt
  _hseVacUpd() {
    const o = this._hseVac();
    const el = o ? this.shadowRoot.getElementById('hvc') : null;
    if (!el || !this._hass) return;
    const st = this._hass.states[o.entity];
    const v = st ? String(st.state).toLowerCase() : '';
    const go = ['cleaning', 'returning', 'on', 'mopping', 'sweeping'].includes(v);
    const halt = ['paused', 'error', 'idle', 'stuck'].includes(v);
    el.classList.toggle('go', go || halt);
    el.classList.toggle('halt', halt);
    const l = this.shadowRoot.getElementById('hvl');
    if (l) l.style.fill = v === 'error' || v === 'stuck' ? '#ff5252' : go ? '#4fc3f7' : v === 'docked' || v === 'charging' ? '#66bb6a' : '#ffb300';
  }

  // Das offene Haus: Stockwerke mit Moebeln und Geraeten hinter der weggenommenen Giebelwand
  _hseCutaway(h) {
    const { P, s, pg, gl, wr } = h;
    const { X, Y, H, R } = this._hsG;
    const RM = this._hsRm;
    const top = H + R;
    const D = 30; // Tiefe der Zimmer
    const hs0 = (this._c || {}).house;
    const MOV = !(hs0 && hs0.motion === false);
    const Yb = Y - D;
    const pz = (pts, fill, op, at) => `<polygon points="${s(pts)}" fill="${fill}"${op !== undefined ? ` fill-opacity="${op}"` : ''}${at || ''}/>`;
    // Quader hinter der Schnittebene: d1 = Rueckseite, d0 = Vorderseite
    const bx = (x0, x1, d1, d0, z0, z1, l, r, t) => {
      const y0 = Y - d1;
      const y1 = Y - d0;
      return pz([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], l) + pz([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], r) + pz([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], t);
    };
    const fy = (d, x0, x1, z0, z1, f, op) => pz([P(x0, Y - d, z0), P(x1, Y - d, z0), P(x1, Y - d, z1), P(x0, Y - d, z1)], f, op);
    const ring = (x, d, z, r, f, st, sw) => {
      const q = [];
      for (let k = 0; k < 24; k++) q.push(P(x + r * Math.cos((k * Math.PI) / 12), Y - d, z + r * Math.sin((k * Math.PI) / 12)));
      return `<polygon points="${s(q)}" fill="${f}"${st ? ` stroke="${st}" stroke-width="${sw}"` : ''}/>`;
    };
    const line = (a, b, col, w) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
    const WH = ['#dfe4ea', '#b7c0cb', '#f5f7f9'];
    const DK = ['#2f3742', '#222831', '#4a5563'];
    const WD = ['#9a7855', '#6d543c', '#c29b72'];
    let ico = '';
    // Moebelstueck: [Koerper, Leuchten, zusaetzliche Leuchtgruppen]; x = linker Rand, z = Boden
    const OBJ = {
      washer: (x, z, col) => [bx(x, x + 29, 20, 3, z, z + 30, ...WH) + ring(x + 14.5, 2.8, z + 13, 9.4, '#39424f', '#9aa4b1', 2.6) + fy(2.8, x + 3, x + 11, z + 25, z + 28, '#9aa4b1'), ring(x + 14.5, 2.6, z + 13, 7.6, col) + fy(2.6, x + 22, x + 26, z + 25, z + 28, '#7cff9b'), 29],
      dryer: (x, z, col) => [bx(x, x + 29, 20, 3, z, z + 30, ...WH) + ring(x + 14.5, 2.8, z + 13, 9.4, '#cfd6de', '#8a94a2', 2.6) + fy(2.8, x + 3, x + 26, z + 25, z + 28, '#aab3bf'), ring(x + 14.5, 2.6, z + 13, 6, col) + fy(2.6, x + 22, x + 26, z + 25, z + 28, '#7cff9b'), 29],
      dish: (x, z, col) => [bx(x, x + 29, 20, 3, z, z + 30, ...WH) + fy(2.8, x, x + 29, z + 24, z + 25, '#8a94a2') + fy(2.8, x + 7, x + 22, z + 20, z + 21.6, '#707b8a'), fy(2.6, x + 3, x + 26, z + 26, z + 28, col), 29],
      fridge: (x, z, col) => [bx(x, x + 27, 19, 3, z, z + 42, ...WH) + fy(2.8, x, x + 27, z + 26, z + 27, '#8a94a2') + fy(2.6, x + 3, x + 5, z + 29.5, z + 38, '#707b8a') + fy(2.6, x + 3, x + 5, z + 11, z + 23, '#707b8a'), fy(2.5, x + 17, x + 23, z + 33, z + 37, col), 27],
      stove: (x, z, col) => [bx(x, x + 29, 20, 3, z, z + 27, WH[0], WH[1], '#20262f') + fy(2.8, x + 4, x + 25, z + 5, z + 17, '#20262f') + fy(2.8, x + 3, x + 26, z + 21, z + 24, '#707b8a'), fy(2.6, x + 6, x + 23, z + 6.5, z + 15.5, '#ff9a3d') + fy(2.6, x + 21, x + 24, z + 21.6, z + 23.4, col), 29],
      coffee: (x, z, col) => [bx(x, x + 34, 19, 4, z, z + 21, '#7b8796', '#606b79', '#d9d3c7') + bx(x + 9, x + 23, 15, 6, z + 21, z + 38, ...DK), fy(5.8, x + 11, x + 21, z + 32, z + 35, col) + fy(5.8, x + 14, x + 18, z + 22, z + 26, '#ffe7b0'), 34],
      tv: (x, z, col) => [bx(x, x + 70, 17, 3, z, z + 8, ...WD) + bx(x + 5, x + 65, 11, 8, z + 11, z + 38, '#171c23', '#0f1319', '#39424f') + fy(7.8, x + 7, x + 63, z + 13, z + 36, '#232a34'), fy(7.7, x + 7, x + 63, z + 13, z + 36, col) + fy(7.6, x + 7, x + 63, z + 24, z + 36, '#ffffff', 0.18) + fy(7.6, x + 7, x + 63, z + 13, z + 20, '#141821', 0.45) + ring(x + 47, 7.5, z + 28, 4.2, '#fff1c9'), 70],
      server: (x, z, col) => [bx(x, x + 23, 17, 3, z, z + 34, '#3a4452', '#29313c', '#566273') + [3.5, 11, 18.5, 26].map((k) => fy(2.8, x + 2.5, x + 20.5, z + k, z + k + 5.4, '#1b212b')).join(''), [3.5, 11, 18.5, 26].map((k) => fy(2.6, x + 4, x + 6.6, z + k + 1.6, z + k + 3.8, col) + fy(2.6, x + 8.5, x + 11, z + k + 1.6, z + k + 3.8, '#7cff9b')).join(''), 23],
      pc: (x, z, col) => [bx(x, x + 14, 17, 3, z, z + 25, ...DK) + ring(x + 7, 2.8, z + 9, 4.8, '#1b212b', '#5a6675', 1.3), fy(2.7, x + 3, x + 11, z + 19, z + 21, col) + ring(x + 7, 2.6, z + 9, 4.8, '#1b212b', col, 1.6), 14],
      monitor: (x, z) => [bx(x, x + 40, 18, 3, z, z + 15, ...WD) + bx(x + 17, x + 23, 13, 9, z + 15, z + 19, ...DK) + bx(x + 3, x + 37, 12, 9, z + 18, z + 37, '#20262f', '#171c23', '#39424f'), fy(8.8, x + 4.6, x + 35.4, z + 19.6, z + 35.4, '#7ecbff') + fy(8.6, x + 7, x + 20, z + 30, z + 32, '#ffffff', 0.9), 40],
      ac: (x, z, col) => [bx(x - 24, x + 14, D, D - 7, z + 7, z + 18, ...WH) + fy(D - 7.2, x - 20, x + 10, z + 9, z + 10.6, '#8a94a2'), fy(D - 7.3, x + 4, x + 9, z + 13, z + 15, col) + [-16, -7, 2].map((k) => line(P(x + k, Y - D + 9, z + 4), P(x + k - 5, Y - D + 13, z - 7), '#8fd8ff', 1.6)).join(''), 38],
      net: (x, z, col) => [bx(x, x + 34, 18, 4, z, z + 10, ...DK) + [4, 30].map((k) => line(P(x + k, Y - 15, z + 10), P(x + k, Y - 15, z + 29), '#5a6675', 2.6)).join(''), [5, 11, 17, 23].map((k, j) => fy(3.8, x + k, x + k + 3.4, z + 3.5, z + 7, j === 2 ? '#7cff9b' : col)).join(''), 34],
      heat: (x, z, col) => [bx(x, x + 24, 18, 4, z, z + 41, ...WH) + ring(x + 12, 3.8, z + 30, 5, '#f5f7f9', '#8a94a2', 1.4) + fy(3.8, x + 6, x + 18, z + 7, z + 17, '#20262f'), fy(3.6, x + 7.5, x + 16.5, z + 8, z + 16, '#ff9a3d') + ring(x + 12, 3.6, z + 30, 3, col), 24],
      printer: (x, z, col) => [bx(x, x + 32, 18, 3, z, z + 13, ...WD) + bx(x + 3, x + 29, 15, 5, z + 13, z + 17, ...DK) + [4, 28].map((k) => line(P(x + k, Y - 6, z + 17), P(x + k, Y - 6, z + 39), '#4a5563', 2.4)).join('') + line(P(x + 4, Y - 6, z + 39), P(x + 28, Y - 6, z + 39), '#4a5563', 2.4) + line(P(x + 4, Y - 6, z + 29), P(x + 28, Y - 6, z + 29), '#8a94a2', 1.8), bx(x + 12, x + 20, 12, 8, z + 17, z + 24, col, col, '#ffffff') + fy(4.8, x + 6, x + 12, z + 14, z + 16, '#7cff9b'), 32],
      lamp: (x, z, col) => [line(P(x + 9, Y - 10, z), P(x + 9, Y - 10, z + 30), '#8a94a2', 2) + pz([P(x, Y - 10, z + 26), P(x + 18, Y - 10, z + 26), P(x + 14, Y - 10, z + 39), P(x + 4, Y - 10, z + 39)], '#707b8a'), pz([P(x, Y - 10, z + 26), P(x + 18, Y - 10, z + 26), P(x + 14, Y - 10, z + 39), P(x + 4, Y - 10, z + 39)], '#ffe7b0') + ring(x + 9, 9.8, z + 25, 2.4, col), 18],
      box: (x, z, col, d) => {
        const m = P(x + 14, Y - 3, z + 13);
        ico += this._hseIcon(d.icon, m[0], m[1], 15, '#333c49', '', ';transform:translate(-50%,-50%) matrix(0.866,0.5,0,1,0,0)');
        return [bx(x, x + 28, 19, 3, z, z + 25, ...WH), fy(2.6, x + 3, x + 25, z + 21, z + 23, col), 28];
      },
    };
    // Schreibtisch: Monitore und Computer leuchten nach ihren eigenen Untergeraeten, sonst mit dem Tisch
    const desk = (x, z, col, sl, key) => {
      const body = bx(x + 4, x + 8, 18, 3, z, z + 13, ...WD) + bx(x + 84, x + 88, 18, 3, z, z + 13, ...WD) + bx(x, x + 92, 19, 2, z + 13, z + 16, ...WD)
        + [[8, 42], [47, 81]].map((m) => bx(x + (m[0] + m[1]) / 2 - 3, x + (m[0] + m[1]) / 2 + 3, 13, 9, z + 16, z + 20, ...DK) + bx(x + m[0], x + m[1], 12, 9, z + 19, z + 38, '#20262f', '#171c23', '#39424f')).join('');
      const scr = [[8, 42], [47, 81]].map((m) => fy(8.8, x + m[0] + 1.6, x + m[1] - 1.6, z + 20.6, z + 36.4, '#7ecbff') + fy(8.6, x + m[0] + 4, x + m[0] + 15, z + 31, z + 33, '#ffffff', 0.9) + fy(8.6, x + m[0] + 4, x + m[0] + 23, z + 26, z + 28, '#ffffff', 0.6)).join('');
      const mv = (k, t, a) => (MOV ? `<g class="hdm" id="hdm_${k}">${this._hseMotion(t, a, z, { P, Y, col: '#26c6da' })}</g>` : '');
      const pc = OBJ.pc(x + 97, z, sl.pc >= 0 ? sl.d.ch[sl.pc].color || '#26c6da' : '#26c6da');
      const wrap = (k, t) => (k >= 0 ? `<g data-hd="${sl.d.i}.${k}">${t}</g>` : t);
      return [
        body + wrap(sl.pc, pc[0]),
        wrap(sl.mon, `<g class="hdl" id="hdl_${sl.mon >= 0 ? sl.d.i + '_' + sl.mon : key + '_m'}">${scr}</g>` + mv(sl.mon >= 0 ? sl.d.i + '_' + sl.mon : key + '_m', 'screens', x)) + wrap(sl.pc, `<g class="hdl" id="hdl_${sl.pc >= 0 ? sl.d.i + '_' + sl.pc : key + '_p'}">${pc[1]}</g>` + mv(sl.pc >= 0 ? sl.d.i + '_' + sl.pc : key + '_p', 'pc', x + 97)),
        111,
      ];
    };
    let defs = '';
    let out = '';
    let lbl = '';
    const plant = (x, z) => bx(x, x + 9, 13, 5, z, z + 9, '#b5704a', '#8a5236', '#c98660') + [[-4, 21], [1, 27], [6, 28], [12, 22]].map((q) => line(P(x + 4.5, Y - 9, z + 9), P(x + q[0], Y - 9, z + q[1]), '#4f8560', 3)).join('');
    const counter = (x, z) => bx(x, x + 41, 19, 5, z, z + 22, '#7b8796', '#606b79', '#d9d3c7') + fy(4.8, x + 20, x + 21, z + 2, z + 20, '#4a5563') + fy(4.8, x + 14, x + 17, z + 16, z + 17.4, '#4a5563') + fy(4.8, x + 24, x + 27, z + 16, z + 17.4, '#4a5563');
    // Saugroboter vor seiner Station; faehrt er, laeuft er vor den Moebeln hin und her
    const robot = (z) => {
      const q = P(23, Y - 5, z);
      return `<g data-hv="1" transform="translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})"><g id="hvc" class="hvc"><ellipse cy="0.6" rx="8" ry="4.6" fill="#000000" opacity="0.28"/><path d="M-7.2,-4.4 V-0.6 A7.2,4.1 0 0 0 7.2,-0.6 V-4.4Z" fill="#2a323d"/><ellipse cy="-4.4" rx="7.2" ry="4.1" fill="#eef1f4"/><ellipse cy="-5.4" rx="2.7" ry="1.6" fill="#59626f"/><circle id="hvl" cx="4.4" cy="-3" r="1.2"/><circle cy="-3" r="13" fill="transparent"/></g></g>`;
    };
    const rooms = [];
    for (let f = 0; f < RM.ns; f++) rooms.push({ f, z: 13 + 63 * f, x0: 10, x1: 216, pal: f === 0 ? ['#6c6057', '#8a7d71', '#86745d'] : f % 2 ? ['#46607e', '#5f7c9d', '#77634e'] : ['#4f6b5c', '#6b8a78', '#7d6a55'] });
    rooms.push({ f: 'a', z: H - 1, x0: 52, x1: 160, pal: ['#7d705c', '#94866f', '#665b4c'] });
    rooms.forEach((rm) => {
      const id = 'hrm' + rm.f;
      const z = rm.z;
      const open = rm.f === 'a' ? [P(5, Y, z), P(X, Y, z), P(X / 2, Y, top), P(5, Y, z + 2)] : [P(5, Y, z), P(X, Y, z), P(X, Y, z + 50), P(5, Y, z + 50)];
      defs += `<clipPath id="${id}"><polygon points="${s(open)}"/></clipPath>`;
      const its = RM.slots.filter((q) => q.f === rm.f);
      const used = its.reduce((a, q) => a + q.w, 0);
      const vac = RM.vac !== null && RM.vac !== undefined && RM.vac === rm.f;
      let rem = rm.x1 - rm.x0 - used - (vac ? 22 : 0);
      // Zierrat, wo Platz bleibt
      let deco = null;
      if (rm.f === 0 && rem >= 46) deco = 'counter';
      else if (rm.f !== 'a' && rem >= 34) deco = 'plant';
      const dw = deco === 'counter' ? 41 : deco === 'plant' ? 16 : 0;
      rem -= dw;
      const gap = rem / (its.length + (dw ? 2 : 1));
      let x = rm.x0 + (vac ? 22 : 0) + gap;
      const dAt = deco === 'counter' ? its.filter((q) => q.type !== 'tv').length : its.length;
      let body = '';
      let halo = '';
      let lit = '';
      const decoSvg = () => {
        body += deco === 'counter' ? counter(x, z) : plant(x + 4, z);
        x += dw + gap;
      };
      // Wohnzimmer steht im Erdgeschoss immer rechts
      const sorted = rm.f === 0 ? its.filter((q) => q.type !== 'tv').concat(its.filter((q) => q.type === 'tv')) : its;
      sorted.forEach((q, n) => {
        if (deco && n === dAt) decoSvg();
        const kid = q.kid !== undefined ? q.d.ch[q.kid] : null;
        const key = kid ? q.d.i + '_' + q.kid : String(q.d.i);
        const col = vawEsc(kid ? kid.color || q.d.color : q.d.color);
        const ow = { washer: 29, dryer: 29, dish: 29, fridge: 27, stove: 29, coffee: 34, tv: 70, server: 23, pc: 14, monitor: 40, ac: 38, net: 34, heat: 24, printer: 32, lamp: 18, box: 28, desk: 111 }[q.type];
        const ox = q.type === 'ac' ? x + q.w / 2 + 2 : x + (q.w - ow) / 2;
        const r = q.type === 'desk' ? desk(ox, z, col, q, key) : OBJ[q.type](ox, z, col, kid ? { icon: kid.icon || 'mdi:power-plug' } : q.d);
        const tap = `data-hd="${q.d.i}${kid ? '.' + q.kid : ''}"`;
        const mid = P(x + q.w / 2, Y - 12, z + 20);
        defs += `<radialGradient id="hgl_${key}"><stop offset="0" style="stop-color:${col};stop-opacity:0.62"/><stop offset="1" style="stop-color:${col};stop-opacity:0"/></radialGradient>`;
        halo += `<ellipse class="hdl" id="hdh_${key}" cx="${mid[0].toFixed(1)}" cy="${mid[1].toFixed(1)}" rx="${(q.w * 0.62 + 10).toFixed(1)}" ry="${Math.min(46, q.w * 0.42 + 14).toFixed(1)}" fill="url(#hgl_${key})"/>`;
        body += `<g ${tap}>${r[0]}</g>`;
        lit += `<g ${tap}>${q.type === 'desk' ? r[1] : `<g class="hdl" id="hdl_${key}">${r[1]}</g>${MOV ? `<g class="hdm" id="hdm_${key}">${this._hseMotion(q.type, ox, z, { P, Y, col })}</g>` : ''}`}</g>`;
        // Wert auf der Deckenkante unter dem Geraet, darueber ein farbiger Streifen, wenn es laeuft
        const m = P(x + q.w / 2, Y, z - 10.4);
        lbl += gl(x + 5, x + q.w - 5, z - 1.8, z + 0.4, 'hdl', `id="hdb_${key}" style="fill:${col}" ${tap}`)
          + `<text class="hsv" id="hdv_${key}" ${tap} transform="matrix(0.866 0.5 0 1 ${m[0].toFixed(1)} ${m[1].toFixed(1)})"></text>`;
        x += q.w + gap;
      });
      if (deco && sorted.length <= dAt) decoSvg();
      if (rm.f === 'a') {
        const bxs = (a) => bx(a, a + 20, 20, 6, z, z + 12, '#a87f52', '#8a6640', '#c49a6b');
        if (its.length < 2) body = bxs(48) + body + bxs(160);
      }
      const shell = pz([P(0, Yb, z), P(0, Y, z), P(0, Y, z + 90), P(0, Yb, z + 90)], rm.pal[0]) + fy(D, 0, X + 80, z, z + 90, rm.pal[1]) + pz([P(0, Yb, z), P(X, Yb, z), P(X, Y, z), P(0, Y, z)], rm.pal[2]);
      const dark = (k) => `<polygon class="hrk hrk${k}" points="${s(open)}"/>`;
      out += `<g clip-path="url(#${id})">${shell}${dark(1)}${halo}${body}${vac ? bx(8, 17, 15, 4, z, z + 17, ...WH) + fy(3.8, 9.5, 15.5, z + 1, z + 8, '#39424f') : ''}${dark(2)}${lit}${vac ? robot(z) : ''}</g>`;
    });
    // Schnittkanten: Aussenwand und Decken
    out += gl(0, 5, 0, H, 'hsb') + gl(X - 4, X, 0, H, 'hsb');
    for (let f = 0; f <= RM.ns; f++) out += gl(0, X, 63 * f, 63 * f + 13, 'hsb');
    if (RM.more) {
      const m = P(26, Y, H - 11.4);
      lbl += `<text class="hsv off" transform="matrix(0.866 0.5 0 1 ${m[0].toFixed(1)} ${m[1].toFixed(1)})">+${RM.more}</text>`;
    }
    out += pg([P(X, 0, 0), P(X, Y, 0), P(X, Y, H), P(X, 0, H)], 'hwr') + wr(0, Y, 0, 6, 'hsk');
    this._hsIcons += ico;
    return `<defs>${defs}</defs>${out}${lbl}`;
  }

  // Symbol als HTML ueber der Zeichnung (wie bei den Kreisen), Lage in Prozent der Zeichenflaeche
  _hseIcon(icon, x, y, size, col, id, css) {
    return `<ha-icon${id ? ` id="${id}"` : ''} icon="${vawEsc(icon)}" class="hdi" style="left:${((x / this._hsVW) * 100).toFixed(3)}%;top:${((y / this._hsVH) * 100).toFixed(3)}%;color:${vawEsc(col)};--mdc-icon-size:${((size / this._hsVW) * 100).toFixed(3)}cqw${css || ''}"></ha-icon>`;
  }

  // Liste im freien Eck: nach Verbrauch sortiert, die Reihenfolge setzt _hseDevUpd
  _hseList() {
    const x0 = 14;
    const x1 = 190;
    const rows = this._hseRows();
    this._hsLs = { x0, x1, y: 26, st: 23.6, max: Math.min(rows.length, 10) };
    const more = rows.length - this._hsLs.max;
    return (more > 0 ? `<text class="hln" x="${x0 + 23}" y="${(26 + 23.6 * 10).toFixed(1)}" opacity="0.6">${vawT('+{0} weitere', more)}</text>` : '') + rows.map((d) => {
      this._hsIcons += this._hseIcon(d.icon, x0 + 8, 21, 17, d.color, 'hli_' + d.key);
      return `<g class="hli" id="hlg_${d.key}"${d.rest ? '' : ` data-hd="${d.i}"`}><rect x="${x0 - 4}" y="-15" width="${x1 - x0 + 8}" height="23" fill="transparent"/><text class="hln" x="${x0 + 23}" y="0">${vawEsc(this._hseCut(d.name, 15))}</text><text class="hlv" id="hlv_${d.key}" x="${x1}" y="0"></text><rect class="hlt" x="${x0 + 23}" y="5" width="${x1 - x0 - 23}" height="3" rx="1.5"/><rect class="hlb" id="hlb_${d.key}" x="${x0 + 23}" y="5" width="0" height="3" rx="1.5" fill="${vawEsc(d.color)}"/></g>`;
    }).join('');
  }

  _hseCut(t, n) {
    const q = String(t);
    return q.length > n ? q.slice(0, n - 1).trimEnd() + '\u2026' : q;
  }

  // Zeilen fuer Liste und Kacheln: alle Geraete, dazu der Rest, wenn rest eingeschaltet ist
  _hseRows() {
    const c = this._c || {};
    const r = (this._hsDev || []).map((d) => ({ ...d, key: String(d.i) }));
    if (c.rest === true || (c.rest && typeof c.rest === 'object')) {
      const q = typeof c.rest === 'object' ? c.rest : {};
      r.push({ rest: true, key: 'r', ch: [], o: {}, name: q.name || vawT('Rest'), icon: q.icon || 'mdi:dots-horizontal', color: q.color || '#90a4ae' });
    }
    return r;
  }

  // Kacheln: drei je Reihe, Geraete mit Untergeraeten doppelt breit
  _hseTilePlan(y0) {
    const COL = 3;
    const gap = 9;
    const w1 = (538 - gap * (COL - 1)) / COL;
    const h = 64;
    const rows = [];
    this._hseRows().forEach((d) => {
      const span = d.ch.length > 3 ? 3 : d.ch.length ? 2 : 1;
      let r = rows.find((q) => q.free >= span);
      if (!r) rows.push((r = { free: COL, it: [] }));
      r.free -= span;
      r.it.push({ d, span });
    });
    const tiles = [];
    rows.forEach((r, n) => {
      // unvollstaendige Reihe auf die ganze Breite strecken
      const sum = r.it.reduce((a, q) => a + q.span, 0);
      const u = (538 - gap * (sum - 1)) / sum;
      let x = 11;
      r.it.forEach((q) => {
        const w = u * q.span + gap * (q.span - 1);
        tiles.push({ d: q.d, span: q.span, x, y: y0 + n * (h + gap), w, h, w1, row: n });
        x += w + gap;
      });
    });
    return { tiles, h: rows.length * (h + gap) - gap };
  }

  _hseTiles(swBtn) {
    const T = this._hsTl;
    if (!T || !T.tiles.length) return '';
    const bus = T.y - 14;
    const firsts = T.tiles.filter((t) => t.row === 0).map((t) => t.x + t.w / 2);
    let o = `<path class="hbu" d="M${Math.min(...firsts, T.cx).toFixed(1)},${bus} H${Math.max(...firsts, T.cx).toFixed(1)}${firsts.map((x) => ` M${x.toFixed(1)},${bus} V${T.y - 2}`).join('')}"/>`;
    T.tiles.forEach((t) => {
      const { d, x, y, w, h } = t;
      const col = vawEsc(d.color);
      const w0 = t.span > 1 ? Math.min(w, t.w1) : w;
      const sw = d.o.switch;
      const n = Math.max(6, Math.floor((w0 - 46 - (sw ? 32 : 8)) / 6.9));
      o += `<g class="htg" id="htg_${d.key}"${d.rest ? '' : ` data-hd="${d.i}"`} style="--c:${col}"><rect class="htr" x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h}" rx="13"/><circle class="htc" cx="${(x + 24).toFixed(1)}" cy="${y + 25}" r="15"/>`
        + `<text class="htn" x="${(x + 46).toFixed(1)}" y="${y + 21}">${vawEsc(this._hseCut(d.name, n))}</text><text class="htv" id="htv_${d.key}" x="${(x + 46).toFixed(1)}" y="${y + 41}"></text>`
        + `<rect class="hlt" x="${(x + 13).toFixed(1)}" y="${y + h - 11}" width="${(w - 26).toFixed(1)}" height="3.6" rx="1.8"/><rect class="hlb" id="htb_${d.key}" data-w="${(w - 26).toFixed(1)}" x="${(x + 13).toFixed(1)}" y="${y + h - 11}" width="0" height="3.6" rx="1.8" fill="${col}"/></g>`;
      this._hsIcons += this._hseIcon(d.icon, x + 24, y + 25, 19, d.color, 'hti_' + d.key);
      // Untergeraete rechts im breiten Feld
      const kids = d.ch.slice(0, t.span > 2 ? 6 : 3);
      const kw = (w - w0 - 6) / Math.max(1, kids.length);
      kids.forEach((k, j) => {
        const cx = x + w0 + kw * (j + 0.5);
        const kc = k.color || d.color;
        o += `<g data-hd="${d.i}.${j}"><rect x="${(cx - kw / 2).toFixed(1)}" y="${y + 4}" width="${kw.toFixed(1)}" height="${h - 18}" fill="transparent"/><text class="htw" id="htk_${d.i}_${j}" x="${cx.toFixed(1)}" y="${y + 42}"></text></g>`;
        this._hsIcons += this._hseIcon(k.icon || 'mdi:power-plug', cx, y + 18, 16, kc, `htki_${d.i}_${j}`);
      });
      if (sw && swBtn) swBtn('hd_' + d.i, d.o, x + w0 - 20 - 29.6, y + 22 + 27.2, 40, d.color);
    });
    return o;
  }

  // Auswahl auf der Karte (house.picker)
  _hsePicker() {
    const c = this._c || {};
    if (!(c.house && c.house.picker === true) || !(this._hsDev || []).length) return '';
    const m = this._hsM;
    const opt = [['cutaway', 'mdi:home-search-outline', vawT('Aufgeschnittenes Haus'), m.cut], ['list', 'mdi:format-list-bulleted', vawT('Liste'), m.list && !m.cut], ['tiles', 'mdi:view-grid-outline', vawT('Kacheln'), m.tiles && !m.cut && !m.list]];
    const now = opt.find((x) => x[3]) || opt[0];
    return `<div class="hpk"><button class="hpb" title="${vawT('Ger\u00e4te-Darstellung w\u00e4hlen')}"><ha-icon icon="${now[1]}"></ha-icon></button><div class="hpm">${opt.map((x) => `<button data-hp="${x[0]}" class="${x === now ? 'on' : ''}"><ha-icon icon="${x[1]}"></ha-icon><span>${x[2]}</span></button>`).join('')}</div></div>`;
  }

  // Werte, Leuchten und Reihenfolge der Geraete
  _hseDevUpd(v) {
    const sr = this.shadowRoot;
    const M = this._hsM || {};
    const devs = this._hsDev || [];
    if (!devs.length) return;
    const c = this._c || {};
    const thr = c.idle_below !== undefined && !isNaN(Number(c.idle_below)) ? Number(c.idle_below) : 1;
    const on = (p) => p !== null && p !== undefined && !isNaN(p) && Math.abs(p) >= thr;
    const txt = (p) => (p === null || p === undefined ? '\u2013' : on(p) ? this._fmtP(p) : vawT('aus'));
    const { p, sum } = this._hseDevVals();
    const car = this._nodes.find((n) => n.key === 'car');
    // Rest = alles, was das Haus braucht und hier nicht einzeln steht
    const val = (d) => (d.rest ? Math.max(0, v.H - sum - (car && car._p ? Math.abs(car._p) : 0)) : p[d.i]);
    const kid = (d, j) => this._num(d.ch[j].power, 'p');
    const lit = (id, q) => { const e = sr.getElementById(id); if (e) e.style.opacity = q ? '1' : '0'; };
    const run = (id, w, type, o) => { const e = sr.getElementById('hdm_' + id); if (e) e.classList.toggle('run', on(w) && Math.abs(w) >= this._hseRun(type, o, thr)); };
    if (M.cut) {
      this._hsRm.slots.forEach((q) => {
        const isK = q.kid !== undefined;
        const key = isK ? q.d.i + '_' + q.kid : String(q.d.i);
        const w = isK ? kid(q.d, q.kid) : p[q.d.i];
        lit('hdl_' + key, on(w));
        lit('hdh_' + key, on(w));
        lit('hdb_' + key, on(w));
        run(key, w, q.type, isK ? q.d.ch[q.kid] : q.d.o);
        if (q.type === 'desk') {
          if (q.mon >= 0) {
            lit('hdl_' + q.d.i + '_' + q.mon, on(kid(q.d, q.mon)));
            run(q.d.i + '_' + q.mon, kid(q.d, q.mon), 'monitor', q.d.ch[q.mon]);
          }
          else {
            lit('hdl_' + key + '_m', on(w));
            run(key + '_m', w, 'monitor', q.d.o);
          }
          if (q.pc >= 0) {
            lit('hdl_' + q.d.i + '_' + q.pc, on(kid(q.d, q.pc)));
            run(q.d.i + '_' + q.pc, kid(q.d, q.pc), 'pc', q.d.ch[q.pc]);
          }
          else {
            lit('hdl_' + key + '_p', on(w));
            run(key + '_p', w, 'pc', q.d.o);
          }
        }
        const t = sr.getElementById('hdv_' + key);
        if (t) {
          this._setTxt(t, txt(w));
          t.classList.toggle('off', !on(w));
        }
      });
      // Zimmer: hell, wenn Licht brennt; nachts ohne Licht dunkel, am Tag dazwischen
      const S = c.house && typeof c.house === 'object' ? c.house : {};
      const k = S.windows === false || this._hseLight() ? 0 : this._hseDark() ? 1 : 0.25;
      sr.querySelectorAll('.hrk').forEach((e) => { e.style.opacity = String(k); });
    }
    const rows = this._hseRows().map((d) => ({ d, w: val(d) }));
    const mx = Math.max(1, ...rows.map((q) => Math.abs(q.w || 0)));
    if (M.list && this._hsLs) {
      const L = this._hsLs;
      rows.slice().sort((a, b) => Math.abs(b.w || 0) - Math.abs(a.w || 0)).forEach((q, n) => {
        const g = sr.getElementById('hlg_' + q.d.key);
        const t = sr.getElementById('hlv_' + q.d.key);
        const b = sr.getElementById('hlb_' + q.d.key);
        const i = sr.getElementById('hli_' + q.d.key);
        if (!g || !t || !b) return;
        const y = L.y + n * L.st;
        const op = n >= L.max ? '0' : on(q.w) ? '1' : '0.5';
        g.style.transform = `translate(0px, ${y.toFixed(1)}px)`;
        g.style.opacity = op;
        g.style.pointerEvents = n >= L.max ? 'none' : '';
        this._setTxt(t, q.d.rest ? this._fmtP(q.w) : txt(q.w));
        b.setAttribute('width', on(q.w) ? Math.max(4, ((L.x1 - L.x0 - 23) * Math.abs(q.w)) / mx).toFixed(1) : '0');
        if (i) {
          i.style.top = (((y - 5) / this._hsVH) * 100).toFixed(3) + '%';
          i.style.opacity = op;
        }
      });
    }
    if (M.tiles) {
      const bu = sr.querySelector('.hbu');
      const hl = this._links.find((l) => l.id === 'h_home');
      if (bu) bu.style.stroke = on(sum) && hl ? hl.ca : '';
      const tl = this._links.find((l) => l.id === 'h_tiles');
      if (tl && hl) tl.ca = tl.cb = hl.ca;
      rows.forEach((q) => {
        const g = sr.getElementById('htg_' + q.d.key);
        const t = sr.getElementById('htv_' + q.d.key);
        const b = sr.getElementById('htb_' + q.d.key);
        const i = sr.getElementById('hti_' + q.d.key);
        if (!g || !t || !b) return;
        g.classList.toggle('on', on(q.w));
        this._setTxt(t, q.d.rest ? this._fmtP(q.w) : txt(q.w));
        b.setAttribute('width', on(q.w) ? Math.max(5, (Number(b.getAttribute('data-w')) * Math.abs(q.w)) / mx).toFixed(1) : '0');
        if (i) i.style.opacity = on(q.w) ? '1' : '0.45';
        q.d.ch.forEach((k, j) => {
          const e = sr.getElementById(`htk_${q.d.i}_${j}`);
          const w = kid(q.d, j);
          if (!e) return;
          this._setTxt(e, txt(w));
          const ki = sr.getElementById(`htki_${q.d.i}_${j}`);
          if (ki) ki.style.opacity = on(w) ? '1' : '0.45';
        });
      });
    }
  }

  // ----- Tiefgarage (house.garage) -----
  // Angaben zum Tor: nur die Entitaet oder { entity, switch, confirm, travel_time, name, *_color, open_states, closed_states, invert }
  _hseGarage() {
    const c = this._c || {};
    const g = c.house && typeof c.house === 'object' ? c.house.garage : null;
    const o = typeof g === 'string' ? { entity: g } : g;
    if (!o || typeof o !== 'object' || typeof o.entity !== 'string' || o.entity.indexOf('.') < 1) return null;
    return { ...o, entity: o.entity.trim(), kind: 'garage', open_text: undefined, closed_text: undefined, warn_after: Infinity };
  }

  // Garage unter der Einfahrt: vorne aufgeschnitten, Tor rechts, davor die Rampe. car = Zeichnung des Autos
  _hseGarScene(by, car, slab) {
    const G = this._hsG;
    const { x0, x1, y0, y1, dz, rl, dh, back } = G.gar;
    const P = (x, y, z) => this._hseP(x, y, z);
    const Q = (x, y, z) => P(x, y, z + dz); // Hoehe ab Garagenboden
    const s = (pts) => pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    const pg = (pts, cls, at) => `<polygon class="${cls}" points="${s(pts)}"${at ? ' ' + at : ''}/>`;
    const d = (pts) => 'M' + pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
    const ring = (a, b, cls, at) => `<path class="${cls}" fill-rule="evenodd" d="${d(a)} ${d(b)}"${at ? ' ' + at : ''}/>`;
    const ln = (a, b, cls) => `<line class="${cls}" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`;
    const rx = x1 + rl; // oberes Ende der Rampe
    const ex = rx + 14;
    const e0 = x0 - 18;
    const H = -dz;
    const a = y0 + 6;
    const b = y1 - 6;
    const m = P((x0 + x1) / 2 + 18, y1, -44);
    const gr = (id, v) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${(m[1] - 40).toFixed(0)}" x2="0" y2="${(m[1] + 82).toFixed(0)}"><stop offset="0" style="stop-color:var(${v})"/><stop offset="0.62" style="stop-color:color-mix(in srgb, var(${v}), #000 14%)"/><stop offset="1" style="stop-color:color-mix(in srgb, var(${v}), #000 14%);stop-opacity:0"/></linearGradient>`;
    const cut = [P(x0, y1, dz), P(x1, y1, dz), P(x1, y1, -6), P(x0, y1, -6)];
    let o = `<defs>${gr('vge', '--h-earth')}${gr('vgf', '--h-earth2')}<clipPath id="hgv"><polygon points="${s(cut)}"/><polygon points="${s([Q(x1, a, 0), Q(x1, b, 0), Q(x1, b, dh), Q(x1, a, dh)])}"/></clipPath></defs>`;
    // Wiese, Einfahrt, Rampe mit Stuetzmauer
    o += pg([P(e0, back, 0), P(ex, back, 0), P(ex, y1, 0), P(e0, y1, 0)], 'hgg');
    o += pg([P(x0, G.Y, 0), P(x1, G.Y, 0), P(x1, y1, 0), P(x0, y1, 0)], 'hgs') + (slab || '');
    o += pg([P(x1, y0, dz), P(rx, y0, 0), P(x1, y0, 0)], 'hgm') + pg([P(x1, y0, dz), P(x1, y1, dz), P(rx, y1, 0), P(rx, y0, 0)], 'hgr');
    for (let i = 1; i < 7; i++) o += ln(P(x1 + (rl * i) / 7, y0 + 4, dz + (H * i) / 7), P(x1 + (rl * i) / 7, y1 - 4, dz + (H * i) / 7), 'hgl');
    // Blick hinein: Boden, Rueckwand, Seitenwand; darueber dieselben Flaechen im Lampenlicht
    const room = (k) => pg([Q(x0, y0, 0), Q(x1, y0, 0), Q(x1, y1, 0), Q(x0, y1, 0)], k + 'f') + pg([Q(x0, y0, 0), Q(x1, y0, 0), Q(x1, y0, H), Q(x0, y0, H)], k + 'b') + pg([Q(x0, y0, 0), Q(x0, y1, 0), Q(x0, y1, H), Q(x0, y0, H)], k + 'w');
    o += `<g clip-path="url(#hgv)">${room('hq')}<g class="hgi">${room('hn')}</g>${car ? `<g transform="translate(0 ${H})">${car}</g>` : ''}</g>`;
    // Schnittflaeche: Erde, Beton, Grasnarbe
    o += ring([P(e0, y1, 0), P(x1, y1, 0), P(x1, y1, dz), P(rx, y1, 0), P(ex, y1, 0), P(ex, y1, dz - 20), P(e0, y1, dz - 20)], cut, 'hge', 'fill="url(#vge)"');
    o += pg([P(ex, back, 0), P(ex, y1, 0), P(ex, y1, dz - 20), P(ex, back, dz - 20)], 'hge', 'fill="url(#vgf)"');
    o += pg([P(x0 - 4, y1, -6), P(x1, y1, -6), P(x1, y1, 0), P(x0 - 4, y1, 0)], 'hgc') + pg([P(x0 - 4, y1, dz - 5), P(x1, y1, dz - 5), P(x1, y1, dz), P(x0 - 4, y1, dz)], 'hgc') + pg([P(x0 - 4, y1, dz), P(x0, y1, dz), P(x0, y1, -6), P(x0 - 4, y1, -6)], 'hgc') + pg([P(x1, y1, dz - 5), P(rx, y1, -5), P(rx, y1, 0), P(x1, y1, dz)], 'hgc');
    o += pg([P(e0, y1, -3), P(x0 - 4, y1, -3), P(x0 - 4, y1, 0), P(e0, y1, 0)], 'hgk') + pg([P(rx, y1, -3), P(ex, y1, -3), P(ex, y1, 0), P(rx, y1, 0)], 'hgk');
    // Tor: in der Torebene gezeichnet (x = Breite, y = Hoehe), das Blatt faehrt hinter dem Sturz hoch
    const g0 = Q(x1, 0, 0);
    const w = b - a;
    const r = (x, y, ww, h, cls) => `<rect class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${ww.toFixed(1)}" height="${h.toFixed(1)}"/>`;
    let q = r(a, 0, w, dh, 'hgp');
    for (let i = 1; i < 5; i++) q += r(a, (dh * i) / 5 - 0.5, w, 1, 'hgq');
    for (let i = 0; i < 4; i++) q += r(a + (i * w) / 4 + 3, dh * 0.65, w / 4 - 6, 6, 'hgw');
    q += r(a, 0, w, 1.8, 'hgq');
    o += pg([Q(x1, a, 0), Q(x1, b, 0), Q(x1 + 26, b, (26 * H) / rl), Q(x1 + 26, a, (26 * H) / rl)], 'hgi hgx');
    o += '<g data-hg="1">' + `<g transform="matrix(-0.866 0.5 0 -1 ${g0[0].toFixed(1)} ${g0[1].toFixed(1)})"><clipPath id="hgo"><rect x="${a}" y="0" width="${w}" height="${dh}"/></clipPath><g clip-path="url(#hgo)"><g id="hgd">${q}</g></g></g>`;
    o += ring([Q(x1, y0, 0), Q(x1, y1, 0), P(x1, y1, 0), P(x1, y0, 0)], [Q(x1, a, 0), Q(x1, b, 0), Q(x1, b, dh), Q(x1, a, dh)], 'hgf');
    o += `<path class="hgz" d="M${s([Q(x1, a, 0)])} L${s([Q(x1, a, dh)])} L${s([Q(x1, b, dh)])} L${s([Q(x1, b, 0)])}"/>`;
    o += pg([Q(x1, a, 0), Q(x1, b, 0), Q(x1, b, dh), Q(x1, a, dh)], 'hgh');
    // Leuchte ueber dem Tor: rot = zu, gruen = offen, orange = faehrt
    const l = P(x1, (y0 + y1) / 2, 5);
    o += `<g id="hga" class="hga" transform="translate(${l[0].toFixed(1)} ${l[1].toFixed(1)})"><g class="hgy"><circle r="13" opacity="0.2"/><circle r="7.6" opacity="0.38"/></g><circle class="hgu" r="3.8"/></g></g>`;
    // Deckenleuchte und Wallbox
    o += ln(P(x0 + 38, y1, -9), P(x0 + 108, y1, -9), 'hgn') + '<g class="hgi">' + ln(P(x0 + 38, y1, -9), P(x0 + 108, y1, -9), 'hgn hgj') + '</g>';
    if (by.car) {
      const c = P(x1 - 12, y1, -16);
      o += '<g data-hk="car">' + pg([P(x1 - 22, y1, -30), P(x1 - 9, y1, -30), P(x1 - 9, y1, -11), P(x1 - 22, y1, -11)], 'hgb') + `<circle id="hwb" class="hwb" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="2.2"/></g>`;
    }
    return `<g id="hgar">${o}</g>`;
  }

  // Tor bewegen, Leuchte und Licht. Gibt Zustand, Wort und Farbe fuer die Beschriftung zurueck
  _hseGarUpd() {
    const o = this._hsGr;
    const sr = this.shadowRoot;
    const el = o ? sr.getElementById('hgd') : null;
    if (!el || !this._hass) return null;
    const st = this._hass.states[o.entity];
    const e = this._stEnt(o, { entity: o.entity });
    const mv = e.known && (e.label === '\u00f6ffnet' || e.label === 'schlie\u00dft') ? e.label : '';
    const tt = !!this._ttOn;
    const at = st && st.attributes ? st.attributes.current_position : undefined;
    const pos = at === undefined || at === null || at === '' || isNaN(Number(at)) ? null : Math.max(0, Math.min(1, Number(at) / 100));
    const T = Number(o.travel_time) > 0 ? Math.min(120, Number(o.travel_time)) : 10;
    const goal = !e.known ? el._p || 0 : mv && tt ? 0.5 : pos !== null ? pos : mv ? (mv === '\u00f6ffnet' ? 1 : 0) : e.open ? 1 : 0;
    const key = [e.known ? st.state : '', goal].join('|');
    if (el._k !== key) {
      const first = el._k === undefined;
      const tr = (p) => `translateY(${(p * this._hsG.gar.dh).toFixed(2)}px)`;
      if (mv && pos === null && !tt) {
        // beim ersten Zeichnen mitten in der Fahrt: dort einsteigen, wo das Tor gerade ist
        const ago = first && st.last_changed ? Math.max(0, Math.min(T, (Date.now() - new Date(st.last_changed).getTime()) / 1000)) : 0;
        if (first) {
          el.style.transition = 'none';
          el.style.transform = tr(goal ? ago / T : 1 - ago / T);
          el.getBoundingClientRect();
        }
        el.style.transition = `transform ${Math.max(0.3, T - ago).toFixed(1)}s linear`;
      } else if (first) el.style.transition = 'none';
      else if (goal !== el._p) el.style.transition = 'transform 1.2s ease-in-out';
      el.style.transform = tr(goal);
      el._p = goal;
      el._k = key;
    }
    const own = (k, def) => (vawSafeCss(o[k]) && String(o[k]).trim() ? String(o[k]).trim() : def);
    const col = !e.known ? '#8a93a0' : mv ? own('moving_color', '#ff9100') : e.open ? own('open_color', '#43d05a') : own('closed_color', '#f44336');
    const l = sr.getElementById('hga');
    if (l) {
      l.style.fill = col;
      l.classList.toggle('off', !e.known);
      l.classList.toggle('chg', !!mv);
    }
    sr.getElementById('hgar').classList.toggle('on', e.known && (e.open || !!mv));
    return { known: e.known, open: e.open, word: !e.known ? '\u2013' : vawT(mv || (e.open ? 'offen' : 'zu')), col, line: e.known && (e.open || mv) ? col : '' };
  }

  // Antippen des Tors: schalten (mit Rueckfrage, ausser confirm: false), ohne Schalter der Verlauf
  _hseGarTap() {
    const o = this._hsGr;
    if (!o) return;
    const sw = o.switch === true ? o.entity : typeof o.switch === 'string' && o.switch.trim() ? o.switch.trim() : null;
    if (!sw) {
      if (this._o && this._o.tap) this._moreInfo(o.entity);
      return;
    }
    // immer nach dem echten Zustand fragen, auch waehrend der Zeitreise
    const H = this._realHass || this._hass;
    const st = H && H.states[o.entity];
    const back = this._hass;
    let q = '{0} bet\u00e4tigen?';
    if (st) {
      this._hass = H;
      try {
        const e = this._stEnt(o, { entity: o.entity });
        if (e.known && !['\u00f6ffnet', 'schlie\u00dft'].includes(e.label)) q = e.open ? '{0} schlie\u00dfen?' : '{0} \u00f6ffnen?';
      } finally {
        this._hass = back;
      }
    }
    if (o.confirm !== false && !window.confirm(vawT(q, o.name || vawT('Garagentor')))) return;
    this._swCall(sw, false);
  }

  // ----- Jahreszeiten, Schnee und Weihnachten (house.seasons, house.snow, house.christmas) -----
  // Zeitpunkt der Anzeige (Zeitreise beruecksichtigt)
  _hseNow() {
    return Date.now() - (this._ttOn && this._ttMin > 0 ? this._ttMin : 0) * 60000;
  }

  // Was gilt gerade? k = Jahreszeit oder null (abgeschaltet), key = Kennung zum Vergleichen
  _hseSea() {
    const c = this._c || {};
    const S = c.house && typeof c.house === 'object' ? c.house : {};
    const d = new Date(this._hseNow());
    const N = { spring: 'spring', 'fr\u00fchling': 'spring', fruehling: 'spring', summer: 'summer', sommer: 'summer', autumn: 'autumn', fall: 'autumn', herbst: 'autumn', winter: 'winter' };
    let k = null;
    if (S.seasons !== false) {
      const lat = this._hass && this._hass.config ? Number(this._hass.config.latitude) : NaN;
      const m = (d.getMonth() + (lat < 0 ? 6 : 0)) % 12; // Suedhalbkugel: halbes Jahr versetzt
      k = N[String(S.seasons).toLowerCase()] || ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][m];
    }
    const snow = this._hseSnow(S);
    const md = (d.getMonth() + 1) * 100 + d.getDate();
    const al = S.christmas === 'always';
    const xmas = S.christmas !== false && (al || md >= 1201 || md <= 106);
    const gifts = xmas && (al || md >= 1224 || md <= 106);
    return { k, snow, xmas, gifts, key: [k, snow, xmas, gifts].join('|') };
  }

  // Liegt Schnee? house.snow: false, 'always', eine Entitaet (Kontakt oder Schneehoehe) oder von selbst nach dem Wetter
  _hseSnow(S) {
    if (S.snow === false) return false;
    if (S.snow === 'always') return true;
    const h = this._hass;
    if (!h) return false;
    if (typeof S.snow === 'string' && S.snow.indexOf('.') > 0) {
      const v = h.states[S.snow] ? String(h.states[S.snow].state).trim().toLowerCase() : '';
      return Number(v) > 0 || ['on', 'true', 'snowy', 'ja', 'yes'].includes(v);
    }
    const e = this._hseWx();
    const st = h.states[e];
    if (!st) return false;
    const T = this._hseWxT(st.attributes);
    if (st.state === 'snowy' && (T === null || T <= 2.5)) return true;
    const L = this._hsSn && this._hsSn.e === e ? this._hsSn.pts : [];
    const t = this._hseNow();
    let v = 0;
    for (const p of L) {
      if (p[0] > t) break;
      v = p[1];
    }
    return v >= 0.5;
  }

  _hseWxT(a) {
    const v = a && a.temperature !== undefined && a.temperature !== null ? Number(a.temperature) : NaN;
    return isNaN(v) ? null : /F/.test(a.temperature_unit || '') ? ((v - 32) * 5) / 9 : v;
  }

  // Schneedecke aus dem Wetter der letzten 5 Tage: waechst, solange es schneit, und taut mit der Temperatur.
  // Das Mass sind Schneestunden: 5 h Schneefall halten bei 3 Grad etwa 7 h, bei Frost bis zum Tauwetter.
  _hseSnowLoad() {
    const h = this._realHass || this._hass;
    const c = this._c || {};
    const S = c.house && typeof c.house === 'object' ? c.house : {};
    const e = this._hseWx();
    if (!h || typeof h.callWS !== 'function' || S.snow === false || typeof S.snow === 'string' || !h.states[e] || this._hsSnB) return;
    const now = Date.now();
    if (this._hsSn && this._hsSn.e === e && now - this._hsSn.t < 1800000) return;
    const T0 = this._hseWxT(h.states[e].attributes);
    if (T0 !== null && T0 > 14) {
      this._hsSn = { e, t: now, pts: [] };
      return;
    }
    this._hsSnB = true;
    const done = (pts) => {
      this._hsSnB = false;
      this._hsSn = { e, t: Date.now(), pts };
      if (this._hse && this._hass && this.shadowRoot) this._update();
    };
    h.callWS({ type: 'history/history_during_period', start_time: new Date(now - 432e6).toISOString(), end_time: new Date(now).toISOString(), entity_ids: [e], include_start_time_state: true, significant_changes_only: false, minimal_response: false, no_attributes: false })
      .then((res) => {
        const pts = [];
        let p = null;
        let d = 0;
        const step = (t) => {
          const dt = Math.max(0, (t - p.t) / 3600000);
          const T = p.T === null ? 0 : p.T;
          if (p.s === 'snowy' && T <= 2.5) d += dt;
          else if (p.s === 'snowy-rainy' && T <= 1.5) d += 0.4 * dt;
          else if (T > 0.5) d -= dt * ((T - 0.5) * 0.3 + (/^(rainy|pouring|lightning-rainy)$/.test(p.s) ? 0.5 : 0));
          d = Math.max(0, Math.min(24, d));
          pts.push([t, d]);
        };
        ((res && res[e]) || []).forEach((it) => {
          const t = it.lu !== undefined ? it.lu * 1000 : it.lc !== undefined ? it.lc * 1000 : Date.parse(it.last_updated || it.last_changed || '');
          const s = String(it.s !== undefined ? it.s : it.state);
          if (isNaN(t) || s === 'unavailable' || s === 'unknown') return;
          if (p) step(t);
          p = { t, s, T: this._hseWxT(it.a || it.attributes) };
        });
        if (p) step(now);
        done(pts);
      })
      .catch(() => done([]));
  }

  // Zeichnung zur Jahreszeit: trees (hinter dem Haus), roof (vor den Modulen), prop (vor dem Mast), slab (auf der Garage)
  _hseSeaScene(by, pv) {
    const Z = this._hsSea;
    const c = this._c || {};
    const S = c.house && typeof c.house === 'object' ? c.house : {};
    const out = { trees: null, roof: '', prop: '', slab: '', cls: '' };
    const k = Z.snow ? 'winter' : Z.k;
    if (!k && !Z.xmas) return out;
    const G = this._hsG;
    const { X, Y, H, R, O } = G;
    const top = H + R;
    const ze = H - (R * O) / (X / 2);
    const gar = G.gar;
    const garden = S.garden !== false;
    out.cls = (k ? ' se' + k.slice(0, 2) : '') + (Z.snow ? ' sesn' : '');
    const P = (x, y, z) => this._hseP(x, y, z);
    const f = (v) => v.toFixed(1);
    const s = (a) => a.map((q) => f(q[0]) + ',' + f(q[1])).join(' ');
    // Farbe: '.name' ist eine Klasse, sonst ein Farbcode
    const paint = (v) => (v[0] === '.' ? `class="${v.slice(1)}"` : `fill="${v}"`);
    const pg = (a, v) => `<polygon ${paint(v)} points="${s(a)}"/>`;
    const pl = (a, col, w) => `<polyline points="${s(a)}" fill="none" ${col[0] === '.' ? `class="${col.slice(1)}"` : `stroke="${col}"`} stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const ci = (x, y, r, v) => `<circle ${paint(v)} cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;
    const el = (x, y, rx, ry, v, a) => `<ellipse ${paint(v)} cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}"${a ? ` transform="rotate(${a} ${f(x)} ${f(y)})"` : ''}/>`;
    const box = (x0, x1, y0, y1, z0, z1, a, b, t) => pg([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], a) + pg([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], b) + pg([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], t);
    const at = (u, y) => P(X / 2 + u * (X / 2 + O), y, top - u * (top - ze) + 2);
    // immer dieselbe Verteilung, damit beim Neuzeichnen nichts springt
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const mix = (a) => a[Math.floor(rnd() * a.length)];
    const strew = (n, x0, x1, y0, y1, r, cols) => {
      let q = '';
      for (let i = 0; i < n; i++) {
        const p = P(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), 0);
        q += el(p[0], p[1], r, r * 0.55, mix(cols), Math.round(rnd() * 180));
      }
      return q;
    };
    const lawn = (n, r, cols) => (gar ? strew(Math.round(n * 0.5), gar.x0 - 17, gar.x0 - 3, gar.back + 3, gar.y1 - 3, r, cols) + strew(n, gar.x1 + 4, gar.x1 + gar.rl + 10, gar.back + 3, gar.y0 - 4, r, cols) : '');
    // ---- Baeume
    const [t1, t2] = [[-82, 90], [-66, 134]];
    const crown = ([x, y], m, a, b, n, r, dots) => {
      const [bx, bz] = P(x, y, 0);
      let q = el(bx + 5 * m, bz, 17 * m, 7 * m, '.hsh') + `<rect class="htk" x="${f(bx - 2.2 * m)}" y="${f(bz - 26 * m)}" width="${f(4.4 * m)}" height="${f(26 * m)}"/>`;
      q += ci(bx + 4 * m, bz - 38 * m, 19 * m, a) + ci(bx - 9 * m, bz - 34 * m, 14 * m, a) + ci(bx - 3 * m, bz - 45 * m, 17 * m, b) + ci(bx + 6 * m, bz - 48 * m, 11 * m, b);
      for (let i = 0; i < n; i++) {
        const w = rnd() * 6.283;
        const l = Math.sqrt(rnd()) * 19;
        q += ci(bx + (l * Math.cos(w) - 1) * m, bz + (0.9 * l * Math.sin(w) - 41) * m, r * m, mix(dots));
      }
      return q;
    };
    const bare = ([x, y], m) => {
      const [bx, bz] = P(x, y, 0);
      const T = (v) => [bx + v[0] * m, bz + v[1] * m];
      const br = [[[0, 0], [0, -30], [-2, -58]], [[0, -22], [12, -38], [16, -54]], [[0, -26], [-12, -40], [-19, -50]], [[7, -32], [20, -38]], [[-7, -34], [-10, -52]], [[-1, -42], [7, -56], [7, -63]], [[12, -40], [9, -52]], [[-14, -43], [-24, -42]]];
      let q = el(bx + 5 * m, bz, 15 * m, 6 * m, '.hsh');
      br.forEach((l, i) => { q += pl(l.map(T), '#77604f', (i ? 1.9 : 4) * m); });
      if (Z.snow) br.slice(1).forEach((l) => { q += pl(l.map((v) => T([v[0] - 0.6, v[1] - 1.5])), '.hs4', 1.3 * m); });
      return q;
    };
    const bulb = (x, y, r, col) => `<g class="hxb"><circle class="hxg" cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.5)}" fill="${col}"/><circle class="hxc" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${col}"/></g>`;
    const fir = ([x, y], m) => {
      const [bx, bz] = P(x, y, 0);
      let q = el(bx + 5 * m, bz, 17 * m, 7 * m, '.hsh') + `<rect class="htk" x="${f(bx - 2.4 * m)}" y="${f(bz - 9 * m)}" width="${f(4.8 * m)}" height="${f(9 * m)}"/>`;
      [[-7, 20, 22], [-22, 16.5, 20], [-36, 12.5, 18], [-48, 8.5, 15]].forEach(([h0, w, h]) => {
        const T = (a, b) => [bx + a * m, bz + b * m];
        q += pg([T(-w, h0), T(0, h0 - h - 4), T(w, h0)], '#2f5d44') + pg([T(0, h0 - h - 4), T(w, h0), T(w * 0.2, h0)], '#264d38');
        if (Z.snow) q += pl([T(-w, h0 - 0.5), T(-w * 0.45, h0 + 1.4), T(0, h0 - 0.4), T(w * 0.5, h0 + 1.4), T(w, h0 - 0.5)], '.hs4', 2.4 * m);
      });
      if (Z.xmas) {
        const C = ['#ffd54f', '#ff5252', '#64b5f6', '#ffb300', '#81c784'];
        [[-13, -10], [-3, -13], [9, -11], [-9, -24], [4, -27], [12, -23], [-6, -39], [6, -41], [-1, -52], [1, -33]].forEach(([a, b], i) => { q += bulb(bx + a * m, bz + b * m, 1.8 * m, C[i % 5]); });
        let d = '';
        for (let i = 0; i < 10; i++) {
          const w = -Math.PI / 2 + (i * Math.PI) / 5;
          const r = (i % 2 ? 2.6 : 6) * m;
          d += (i ? 'L' : 'M') + f(bx + r * Math.cos(w)) + ',' + f(bz - 69 * m + r * Math.sin(w));
        }
        q += `<g class="hxb"><circle class="hxg" cx="${f(bx)}" cy="${f(bz - 69 * m)}" r="${f(10 * m)}" fill="#ffd54f"/><path class="hxc" d="${d}Z" fill="#ffd54f"/></g>`;
      }
      return q;
    };
    const LC = ['#e07b2a', '#c9502a', '#f0b13a', '#a8452a'];
    const FL = ['#ffd54f', '#ffffff', '#f48fb1'];
    if (garden && (k || Z.xmas)) {
      const old = !k; // Jahreszeiten aus, aber Weihnachten: gewoehnlicher Laubbaum
      let q = k === 'spring' ? crown(t1, 1.12, '#e79ab8', '#f3b8ce', 34, 1.9, ['#ffffff', '#ffd9e6', '#d77a9d'])
        : k === 'autumn' ? crown(t1, 1.12, '#b9541f', '#e08a2c', 26, 2, LC)
          : k === 'winter' ? bare(t1, 1.12)
            : crown(t1, 1.2, '.htd', '.htl', old ? 0 : 11, 2.4, ['#e53935', '#ef5350']);
      q += Z.xmas ? fir(t2, 1.02) : k === 'spring' ? crown(t2, 0.76, '#6fa45c', '#8cc074', 16, 1.9, ['#ffffff', '#ffe9f1']) : k === 'autumn' ? crown(t2, 0.76, '#a8452a', '#d9672b', 14, 2, LC) : k === 'winter' ? fir(t2, 0.92) : crown(t2, 0.84, '.htd', '.htl', 0, 0, FL);
      if (k === 'spring') q += strew(16, -112, -46, 62, 160, 1.3, ['#f6a6c1', '#ffd9e6']);
      if (k === 'autumn') q += strew(46, -122, -44, 60, 164, 1.9, LC);
      if (Z.gifts) {
        const gift = (x, y, w, h, col, rb) => {
          const m = (a) => `color-mix(in srgb, ${col}, ${a})`;
          return box(x, x + w, y, y + w, 0, h, col, m('#000 24%'), m('#fff 22%')) + pg([P(x + w * 0.4, y + w, 0), P(x + w * 0.6, y + w, 0), P(x + w * 0.6, y + w, h), P(x + w * 0.4, y + w, h)], rb) + pg([P(x + w * 0.4, y, h), P(x + w * 0.6, y, h), P(x + w * 0.6, y + w, h), P(x + w * 0.4, y + w, h)], rb);
        };
        q += gift(-50, 152, 9, 8, '#c62828', '#ffd54f') + gift(-68, 157, 8, 10, '#1565c0', '#ffffff') + gift(-34, 146, 8, 6, '#2e7d32', '#ff8a80');
      }
      out.trees = q;
    }
    // ---- Schnee am Haus
    if (Z.snow) {
      const d = (a) => 'M' + a.map((q) => f(q[0]) + ',' + f(q[1])).join('L') + 'Z';
      const full = [at(0, -O), at(0, Y + O), at(1, Y + O), at(1, -O)];
      const hole = pv ? [at(pv.u0 - 0.01, 6), at(pv.u0 - 0.01, Y - 6), at(pv.u1 + 0.01, Y - 6), at(pv.u1 + 0.01, 6)] : null;
      let q = pg([P(X / 2, -O, top + 2), P(X / 2, Y + O, top + 2), P(-O, Y + O, ze + 2), P(-O, -O, ze + 2)], '.hs2');
      q += `<path class="hs1" fill-rule="evenodd" d="${d(full)}${hole ? ' ' + d(hole) : ''}"/>`;
      // Kamin steht wieder vor der hinteren Dachflaeche, mit Haube
      const cz = (x) => ze + 2 + ((x + O) / (X / 2 + O)) * (top - ze);
      q += pg([P(48, 52, cz(48)), P(66, 52, cz(66)), P(66, 52, top + 20), P(48, 52, top + 20)], '.hkl') + pg([P(66, 34, cz(66)), P(66, 52, cz(66)), P(66, 52, top + 20), P(66, 34, top + 20)], '.hkr') + box(46, 68, 32, 54, top + 20, top + 25, '.hs2', '.hs3', '.hs1');
      const a = P(X + O, Y + O, ze - 1);
      const b = P(X + O, -O, ze - 1);
      const w = [];
      for (let i = 0; i <= 22; i++) w.push([a[0] + ((b[0] - a[0]) * i) / 22, a[1] + ((b[1] - a[1]) * i) / 22 + (i % 2 ? 2.4 : 0)]);
      for (let i = 0; i < 15; i++) {
        const p = P(X + O, 4 + (i * (Y + 6)) / 15, ze - 4);
        q += `<path class="hs5" d="M${f(p[0] - 1.3)},${f(p[1])} h2.6 l-1.3,${f(4 + rnd() * 7)} z"/>`;
      }
      q += pl(w, '.hs6', 5) + pl([P(-O, Y + O, ze), P(X / 2, Y + O, top + 1), P(X + O, Y + O, ze)], '.hs4', 5.5);
      out.roof += q;
      if (by.battery) out.prop += pg([P(X + 1, 13, 64), P(X + 23, 13, 64), P(X + 23, 51, 64), P(X + 1, 51, 64)], '.hs1') + pl([P(X + 1, 51, 63.5), P(X + 23, 51, 63.5), P(X + 23, 13, 63.5)], '.hs4', 4);
      if (gar) {
        out.slab += pg([P(gar.x0, Y, 0), P(gar.x1, Y, 0), P(gar.x1, gar.y1, 0), P(gar.x0, gar.y1, 0)], '.hs2');
        // geraeumter Weg zur Haustuer
        if (!G.cut) out.slab += pg([P(14, Y, 0), P(42, Y, 0), P(43, gar.y1, 0), P(13, gar.y1, 0)], '.hs7') + pl([P(14, Y, 0), P(13, gar.y1, 0)], '.hs4', 2) + pl([P(42, Y, 0), P(43, gar.y1, 0)], '.hs4', 2);
      }
    }
    if (k === 'winter') {
      const p = P(57, 43, top + (Z.snow ? 25 : 20));
      out.roof += '<g class="hsk2">' + [[-2, -9, 5, 0.5], [-8, -20, 7.5, 0.36], [-18, -33, 10, 0.24], [-31, -47, 13, 0.14]].map(([dx, dy, r, o]) => `<circle class="hs8" cx="${f(p[0] + dx)}" cy="${f(p[1] + dy)}" r="${r}" opacity="${o}"/>`).join('') + '</g>';
    }
    // ---- ein Detail im Garten, zwischen Speicher und Mast
    // (beim aufgeschnittenen Haus ist dort weniger Platz: etwas kleiner und weiter vorn)
    const gx = G.cut ? 283 : (X + 22 + G.mx) / 2 - 1;
    const gy = G.cut ? 53 : G.hy - 36;
    const g = P(gx, gy, 0);
    const put = (q) => { out.prop += G.cut ? `<g transform="translate(${f(g[0] * 0.2)} ${f(g[1] * 0.2)}) scale(0.8)">${q}</g>` : q; };
    if (garden && k === 'spring') {
      out.slab += lawn(30, 1.4, FL);
      let q = pg([P(gx - 28, gy - 18, 0), P(gx + 28, gy - 18, 0), P(gx + 28, gy + 12, 0), P(gx - 28, gy + 12, 0)], '#5d4433') + pg([P(gx - 28, gy + 12, -3), P(gx + 28, gy + 12, -3), P(gx + 28, gy + 12, 0), P(gx - 28, gy + 12, 0)], '#8b7a66') + pg([P(gx + 28, gy - 18, -3), P(gx + 28, gy + 12, -3), P(gx + 28, gy + 12, 0), P(gx + 28, gy - 18, 0)], '#6f6050');
      for (let j = 0; j < 4; j++) {
        for (let i = 0; i < 7; i++) {
          const [x, y] = P(gx - 23.5 + i * 7.8, gy - 14 + j * 7.4, 0);
          q += pl([[x, y], [x, y - 9]], '#7cb342', 1.3) + pl([[x, y - 2], [x + 3, y - 6]], '#7cb342', 1.2) + `<path d="M${f(x - 2.6)},${f(y - 13.6)} l1.3,1.7 l1.3,-2.2 l1.3,2.2 l1.3,-1.7 q0.6,5 -2.6,5.2 q-3.2,-0.2 -2.6,-5.2z" fill="${['#ef5350', '#ffca28', '#ec407a', '#ab47bc'][(i + j) % 4]}"/>`;
        }
      }
      put(q);
    }
    if (garden && k === 'summer') {
      out.slab += lawn(16, 1.2, ['#ffffff', '#ffe082']);
      let q = pg([P(gx - 32, gy - 22, 0), P(gx + 32, gy - 22, 0), P(gx + 32, gy + 18, 0), P(gx - 32, gy + 18, 0)], '#8a7560');
      for (let i = 1; i < 6; i++) q += pl([P(gx - 32, gy - 22 + i * 6.7, 0), P(gx + 32, gy - 22 + i * 6.7, 0)], '#6f5d4c', 0.8);
      q += box(gx - 21, gx + 18, gy + 1, gy + 14, 3, 7, '#d9dfe6', '#b9c2cc', '#4fc3f7') + pg([P(gx - 21, gy + 1, 7), P(gx - 21, gy + 14, 7), P(gx - 29, gy + 14, 19), P(gx - 29, gy + 1, 19)], '#81d4fa');
      const u = P(gx + 9, gy - 10, 0);
      const ring = [...Array(10)].map((_, i) => P(gx + 9 + 21 * Math.cos((i * Math.PI) / 5), gy - 10 + 21 * Math.sin((i * Math.PI) / 5), 38));
      const t = [u[0], u[1] - 50];
      const low = (i) => ring[i][1] + ring[(i + 1) % 10][1];
      q += pl([u, [u[0], u[1] - 46]], '#cfd8dc', 2.2) + [...Array(10).keys()].sort((a, b) => low(a) - low(b)).map((i) => pg([t, ring[i], ring[(i + 1) % 10]], i % 2 ? '#fff7e6' : '#ff7043')).join('') + ci(t[0], t[1], 1.8, '#ffffff');
      put(q);
    }
    if (garden && k === 'autumn') {
      if (gar) out.slab += strew(36, gar.x0 + 4, gar.x1 - 12, gar.back, gar.y1 - 4, 1.9, LC);
      out.slab += lawn(40, 1.8, LC);
      for (let i = 0; i < 16; i++) {
        const p = at((pv ? pv.u1 : 0.1) + 0.02 + rnd() * (pv ? 0.96 - pv.u1 : 0.85), 4 + rnd() * (Y - 8));
        out.roof += el(p[0], p[1], 2, 1.1, LC[i % 4]);
      }
      const h = P(gx - 16, gy - 4, 0);
      let q = el(h[0] + 5, h[1], 26, 10, '.hsh');
      for (let i = 0; i < 110; i++) {
        const w = rnd() * 6.283;
        const r = Math.sqrt(rnd());
        q += el(h[0] + 23 * r * Math.cos(w), h[1] - 15 * (1 - r * r) + 8 * r * Math.sin(w), 3, 1.7, LC[i % 4], Math.round(rnd() * 180));
      }
      const pumpkin = (x, y, r) => {
        const b = P(x, y, 0);
        return el(b[0] + 5, b[1] + 1, r * 1.3, r * 0.5, '.hsh') + el(b[0] - r * 0.55, b[1] - r * 0.75, r * 0.62, r * 0.8, '#d9691e') + el(b[0] + r * 0.55, b[1] - r * 0.75, r * 0.62, r * 0.8, '#d9691e') + el(b[0], b[1] - r * 0.75, r * 0.6, r * 0.86, '#f08a2e') + pl([[b[0], b[1] - r * 1.5], [b[0] + 1.5, b[1] - r * 1.95]], '#6b8e3a', 2.2);
      };
      put(q + pumpkin(gx + 18, gy - 8, 10) + pumpkin(gx + 11, gy + 11, 7));
    }
    if (garden && Z.snow) {
      const [x, y] = g;
      let q = el(x, y + 2, 19, 7, '.hsh') + ci(x, y - 9, 12, '.hs1') + ci(x + 0.5, y - 26, 8.6, '.hs1') + ci(x + 0.5, y - 38.5, 6.4, '.hs1');
      q += pl([[x - 7, y - 27], [x - 18, y - 35], [x - 21, y - 34]], '#77604f', 1.5) + pl([[x - 18, y - 35], [x - 19, y - 39]], '#77604f', 1.3) + pl([[x + 8, y - 27], [x + 18, y - 33], [x + 21, y - 38]], '#77604f', 1.5);
      q += ci(x - 1.6, y - 40, 0.95, '#1b212b') + ci(x + 3, y - 40, 0.95, '#1b212b') + pg([[x + 0.6, y - 38.6], [x + 7.6, y - 37], [x + 0.6, y - 36.6]], '#ff8f00') + [-29, -25, -21].map((v) => ci(x + 1.4, y + v, 1, '#1b212b')).join('');
      q += pl([[x - 5.6, y - 32.6], [x + 0.5, y - 31], [x + 6.4, y - 32.6]], '#e53935', 3) + pl([[x + 4, y - 32], [x + 6, y - 24]], '#e53935', 2.8) + `<rect x="${f(x - 5)}" y="${f(y - 52)}" width="11" height="8" fill="#2a323d"/>` + pl([[x - 7.6, y - 44.2], [x + 8.6, y - 44.2]], '#2a323d', 2);
      put(q);
    }
    // ---- Weihnachten: Lichterkette am Dach, Kranz an der Tuer
    if (Z.xmas) {
      const chain = (a, b, n) => {
        const L = [];
        for (let i = 0; i <= n; i++) L.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n + (i % 2 ? 2.6 : 0)]);
        return pl(L, '#2a323d', 0.8) + L.map((p, i) => bulb(p[0], p[1], 2, i % 2 ? '#ffe9b8' : '#ffd27a')).join('');
      };
      const n1 = Math.round(X / 11.3);
      out.prop += chain(P(-O, Y + O, ze - 9), P(X / 2, Y + O, top - 11), n1) + chain(P(X / 2, Y + O, top - 11), P(X + O, Y + O, ze - 9), n1) + chain(P(X + O, Y + O, ze - 10), P(X + O, -O, ze - 10), 20);
      if (!G.cut) {
        const d = P(28, Y, 35.5);
        out.prop += `<g transform="matrix(0.866 0.5 0 1 ${f(d[0])} ${f(d[1])})"><circle r="7.6" fill="none" stroke="#2f5d44" stroke-width="4"/>` + [0, 60, 120, 180, 240, 300].map((w) => ci(7.6 * Math.cos((w * Math.PI) / 180), 7.6 * Math.sin((w * Math.PI) / 180), 1.3, '#ff5252')).join('') + '<path d="M0,7.6 l-4.5,-2.5 v5z M0,7.6 l4.5,-2.5 v5z" fill="#e53935"/></g>';
      }
    }
    return out;
  }

  // Zoomen und Verschieben (Mausrad mit Strg, Pinch, Ziehen, Kn\u00f6pfe)
  _setupZoom(OPT) {
    const sr = this.shadowRoot;
    const wrap = sr.querySelector('.wrap');
    const zi = sr.querySelector('.zi');
    const zb = sr.querySelector('.zbtns');
    if (!OPT.zoom || !wrap || !zi) return;
    const Z = this._z || (this._z = { s: 1, x: 0, y: 0 });
    const apply = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      Z.s = Math.max(1, Math.min(OPT.zmax, Z.s));
      Z.x = Math.max(w * (1 - Z.s), Math.min(0, Z.x));
      Z.y = Math.max(h * (1 - Z.s), Math.min(0, Z.y));
      if (Z.s <= 1.001) { Z.s = 1; Z.x = 0; Z.y = 0; }
      zi.style.transform = Z.s === 1 ? '' : `translate(${Z.x}px, ${Z.y}px) scale(${Z.s})`;
      wrap.classList.toggle('zoomed', Z.s > 1);
      if (zb) zb.classList.toggle('zoomed', Z.s > 1);
    };
    this._zApply = apply;
    // um einen Punkt (px, py relativ zum Rahmen) auf Faktor ns zoomen
    const zoomAt = (px, py, ns) => {
      ns = Math.max(1, Math.min(OPT.zmax, ns));
      const cx = (px - Z.x) / Z.s;
      const cy = (py - Z.y) / Z.s;
      Z.s = ns;
      Z.x = px - cx * ns;
      Z.y = py - cy * ns;
      apply();
    };
    const rel = (e) => {
      const r = wrap.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    wrap.addEventListener('wheel', (e) => {
      if (!(e.ctrlKey || e.metaKey || this._fs || Z.s > 1)) return;
      e.preventDefault();
      const [px, py] = rel(e);
      zoomAt(px, py, Z.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)));
    }, { passive: false });
    // Zeiger: 1 Finger/Maus = verschieben (nur wenn gezoomt), 2 Finger = Pinch
    const P = new Map();
    let moved = false;
    let g = null;
    const mid = () => {
      const a = [...P.values()];
      return a.length > 1 ? [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2, Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1])] : [a[0][0], a[0][1], 0];
    };
    wrap.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button > 0) return;
      const r = wrap.getBoundingClientRect();
      P.set(e.pointerId, [e.clientX - r.left, e.clientY - r.top]);
      const m = mid();
      g = { x0: m[0], y0: m[1], d0: m[2], s0: Z.s, ox: Z.x, oy: Z.y, n: P.size, start: [m[0], m[1]] };
      moved = false;
    });
    wrap.addEventListener('pointermove', (e) => {
      if (!P.has(e.pointerId) || !g) return;
      const r = wrap.getBoundingClientRect();
      P.set(e.pointerId, [e.clientX - r.left, e.clientY - r.top]);
      if (P.size !== g.n) {
        const m0 = mid();
        g = { x0: m0[0], y0: m0[1], d0: m0[2], s0: Z.s, ox: Z.x, oy: Z.y, n: P.size, start: g.start };
        return;
      }
      const m = mid();
      if (P.size >= 2 && g.d0 > 0) {
        moved = true;
        const ns = Math.max(1, Math.min(OPT.zmax, g.s0 * (m[2] / g.d0)));
        const cx = (g.x0 - g.ox) / g.s0;
        const cy = (g.y0 - g.oy) / g.s0;
        Z.s = ns;
        Z.x = m[0] - cx * ns;
        Z.y = m[1] - cy * ns;
        apply();
      } else if (Z.s > 1) {
        if (!moved && Math.hypot(m[0] - g.start[0], m[1] - g.start[1]) < 6) return;
        if (!moved) { moved = true; wrap.classList.add('drag'); try { wrap.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } }
        Z.x = g.ox + (m[0] - g.x0);
        Z.y = g.oy + (m[1] - g.y0);
        apply();
      }
    });
    const end = (e) => {
      P.delete(e.pointerId);
      if (!P.size) {
        wrap.classList.remove('drag');
        if (moved) { this._zSup = performance.now(); }
        g = null;
      } else if (g) {
        const m = mid();
        g = { x0: m[0], y0: m[1], d0: m[2], s0: Z.s, ox: Z.x, oy: Z.y, n: P.size, start: g.start };
      }
    };
    wrap.addEventListener('pointerup', end);
    wrap.addEventListener('pointercancel', end);
    // nach einem Ziehen/Pinch den Klick (Verlauf \u00f6ffnen, Schalten) unterdr\u00fccken
    wrap.addEventListener('click', (e) => {
      if (this._zSup && performance.now() - this._zSup < 400) {
        e.stopPropagation();
        e.preventDefault();
        this._zSup = 0;
      }
    }, true);
    if (zb) {
      zb.addEventListener('click', (e) => {
        const b = e.target.closest ? e.target.closest('[data-z]') : null;
        if (!b) return;
        const k = b.getAttribute('data-z');
        const cx = wrap.clientWidth / 2;
        const cy = wrap.clientHeight / 2;
        if (k === 'r') { Z.s = 1; apply(); } else zoomAt(cx, cy, Z.s * (k === '+' ? 1.5 : 1 / 1.5));
      });
    }
    apply();
  }

  _num(entity, kind) {
    if (!entity || !this._hass) return null;
    const st = this._hass.states[entity];
    if (!st) return null;
    let v = parseFloat(st.state);
    if (isNaN(v)) return null;
    const u = st.attributes.unit_of_measurement;
    if (kind === 'p' && u === 'kW') v *= 1000;
    if (kind === 'i' && u === 'mA') v /= 1000;
    return v;
  }

  // Z\u00e4hlerstand statt Leistung? (meter: true erzwingt, sonst nach Einheit Wh/kWh/MWh bzw. device_class energy)
  _isEnergy(entity, force) {
    if (force === true) return true;
    if (!entity || !this._hass) return false;
    const st = this._hass.states[entity];
    if (!st || !st.attributes) return false;
    const u = st.attributes.unit_of_measurement;
    return ['Wh', 'kWh', 'MWh', 'GWh'].includes(u) || st.attributes.device_class === 'energy';
  }

  // Energie in kWh (Wh, MWh und GWh werden umgerechnet)
  _kwh(entity) {
    const st = entity && this._hass ? this._hass.states[entity] : null;
    const v = st ? parseFloat(st.state) : NaN;
    if (isNaN(v)) return null;
    const u = st.attributes && st.attributes.unit_of_measurement;
    return u === 'Wh' ? v / 1000 : u === 'MWh' ? v * 1000 : u === 'GWh' ? v * 1e6 : v;
  }

  _fmtKwh(kwh, decimals) {
    if (kwh === null || kwh === undefined) return '\u2013 kWh';
    const d = decimals !== undefined && !isNaN(Number(decimals)) ? Number(decimals) : Math.abs(kwh) >= 100 ? 0 : 1;
    return kwh.toFixed(d) + ' kWh';
  }

  _fmtP(w) {
    if (w === null) return '\u2013';
    return Math.abs(w) >= 1000 ? (w / 1000).toFixed(2) + ' kW' : Math.round(w) + ' W';
  }

  // Geschwindigkeit der Punkte (Dauer einer Runde in Sekunden): logarithmisch, damit auch kleine
  // Unterschiede bei kleinen Leistungen sichtbar sind. 5 W = langsam (7 s), speed_max_w = schnell (1.2 s)
  _lx(w) {
    const hi = Math.max(50, Number(this._c.speed_max_w) || 3000);
    const lo = 5;
    return Math.min(1, Math.log(Math.max(w, lo) / lo) / Math.log(hi / lo));
  }

  _dur(w) {
    return 7 - this._lx(w) * (7 - 1.2);
  }

  // Z\u00e4hlerstand in kWh (Wh/MWh werden umgerechnet), mit Tausenderpunkt wie in \u00d6sterreich
  _meter(entity, name, decimals) {
    const st = entity && this._hass ? this._hass.states[entity] : null;
    const v0 = st ? parseFloat(st.state) : NaN;
    if (isNaN(v0)) return `${name} \u2013 kWh`;
    const u = st.attributes.unit_of_measurement;
    const v = u === 'Wh' ? v0 / 1000 : u === 'MWh' ? v0 * 1000 : v0;
    const d = decimals !== undefined ? Number(decimals) : 1;
    return `${name} ${v.toLocaleString(VAW_LG === 'en' ? 'en' : 'de-AT', { minimumFractionDigits: d, maximumFractionDigits: d })} kWh`;
  }

  _kw(w, unit) {
    if (w === null || w === undefined) return unit ? '\u2013 kW' : '\u2013';
    return (w / 1000).toFixed(2) + (unit ? ' kW' : '');
  }

  _extra(spec) {
    const o = typeof spec === 'string' ? { entity: spec } : spec || {};
    const st = o.entity && this._hass ? this._hass.states[o.entity] : null;
    const pre = o.name ? o.name + ' ' : '';
    if (!st) return pre + '\u2013';
    const num = Number(st.state);
    let val = st.state;
    if (st.state !== '' && !isNaN(num)) val = o.decimals !== undefined ? num.toFixed(o.decimals) : String(Math.round(num * 10) / 10);
    const unit = o.unit !== undefined ? o.unit : st.attributes.unit_of_measurement || '';
    return pre + val + (unit ? ' ' + unit : '');
  }

  _clock(entity, kind) {
    const st = entity && this._hass ? this._hass.states[entity] : null;
    if (!st) return '\u2013';
    const v = String(st.state);
    if (v === 'unavailable' || v === 'unknown' || v === '') return '\u2013';
    const lang = (this._hass.locale && this._hass.locale.language) || this._hass.language || 'de';
    try {
      if (kind === 'date') {
        const m = v.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : /^\d{4}-\d{2}-\d{2}[T ]/.test(v) ? new Date(v) : null;
        if (d && !isNaN(d)) return d.toLocaleDateString(lang, { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
      } else {
        const sec = this._c.time_seconds === true;
        const m = v.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
        if (m) return m[1].padStart(2, '0') + ':' + m[2] + (sec && m[3] ? ':' + m[3] : '');
        if (/^\d{4}-\d{2}-\d{2}[T ]/.test(v)) {
          const d = new Date(v);
          if (!isNaN(d)) return d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit', ...(sec ? { second: '2-digit' } : {}) });
        }
      }
    } catch (e) { /* Rohwert anzeigen */ }
    return v;
  }

  // Ruhemodus aktiv? (immer / Sensor an / Zeitfenster / Systemeinstellung "Animationen reduzieren")
  _calm() {
    const k = this._c.calm;
    if (!k || typeof k !== 'object') return false;
    if (k.always === true) return true;
    if (k.follow_system === true && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    if (k.entity && this._hass) {
      const st = this._hass.states[k.entity];
      if (st && ['on', 'below_horizon', 'night', 'true'].includes(String(st.state))) return true;
    }
    if (k.from && k.to) {
      const mins = (t) => {
        const m = String(t).match(/^(\d{1,2}):(\d{2})/);
        return m ? +m[1] * 60 + +m[2] : null;
      };
      const a = mins(k.from);
      const b = mins(k.to);
      if (a !== null && b !== null && a !== b) {
        const d = new Date();
        const now = d.getHours() * 60 + d.getMinutes();
        return a < b ? now >= a && now < b : now >= a || now < b;
      }
    }
    return false;
  }

  // Schalter am Kreis: schaltet den Verbraucher (switch, light, input_boolean, ...)
  _toggleSw(key) {
    const it = (this._sw || []).find((x) => x.key === key);
    if (it) this._swCall(it.entity, it.confirm, it.name);
  }

  // Entit\u00e4t schalten: Schalter/Licht/... umschalten, Tor \u00f6ffnen/schlie\u00dfen, Schloss auf-/zusperren, Taste dr\u00fccken
  _swCall(entity, confirm, name) {
    // immer mit dem echten Zustand schalten, auch während der Zeitreise (sonst fragt die
    // Rückfrage nach dem historischen Zustand und Schlösser bekommen den falschen Befehl)
    const H = this._realHass || this._hass;
    if (!entity || !H) return;
    const st = H.states[entity];
    if (!st || st.state === 'unavailable') return;
    const dom = entity.split('.')[0];
    const v = String(st.state);
    const q = dom === 'lock' ? (v === 'locked' ? '{0} aufsperren?' : '{0} zusperren?') : dom === 'cover' ? (v === 'closed' ? '{0} \u00f6ffnen?' : '{0} schlie\u00dfen?') : v === 'on' ? '{0} ausschalten?' : '{0} einschalten?';
    if (confirm && !window.confirm(vawT(q, name || entity))) return;
    let svc = ['homeassistant', 'toggle'];
    if (dom === 'button' || dom === 'input_button') svc = [dom, 'press'];
    else if (dom === 'scene' || dom === 'script') svc = [dom, 'turn_on'];
    else if (dom === 'cover') svc = ['cover', 'toggle'];
    else if (dom === 'lock') svc = ['lock', v === 'locked' ? 'unlock' : 'lock'];
    H.callService(svc[0], svc[1], { entity_id: entity });
  }

  // Schalter-Entit\u00e4t eines Status-Eintrags (switch: true = der Sensor selbst, oder eine andere Entit\u00e4t)
  _stSwEnt(o, j) {
    if (j >= 0 && o.ents[j] && typeof o.ents[j].switch === 'string') return o.ents[j].switch;
    if (typeof o.switch === 'string') return o.switch;
    if (o.switch === true) {
      if (j >= 0) return o.ents[j] ? o.ents[j].entity : null;
      return o.ents.length === 1 ? o.ents[0].entity : null;
    }
    return null;
  }

  _esc(t) {
    return vawEsc(t);
  }

  // ---- Status (Garagentor, Fenster, T\u00fcren) ----
  _stKind(o) {
    if (o.kind && ST_ICONS[o.kind]) return o.kind;
    const e = o.ents[0].entity;
    const st = this._hass && this._hass.states[e];
    const dc = st && st.attributes ? st.attributes.device_class : '';
    if (e.startsWith('lock.')) return 'lock';
    if (dc === 'garage_door' || dc === 'garage') return 'garage';
    if (dc === 'window') return 'window';
    if (dc === 'smoke') return 'smoke';
    if (dc === 'gas') return 'gas';
    if (dc === 'carbon_monoxide') return 'co';
    if (dc === 'moisture') return 'water';
    if (dc === 'problem' || dc === 'safety' || dc === 'tamper') return 'problem';
    if (dc === 'motion') return 'motion';
    if (dc === 'occupancy' || dc === 'presence') return 'presence';
    if (dc === 'temperature') return 'temperature';
    if (dc === 'humidity') return 'humidity';
    // ohne kind und ohne passende device_class: Domain bzw. Zahlenwert entscheiden. Vorher zeigte
    // z. B. switch.* "offen/zu" mit Tür-Symbol und ein Leistungssensor dauerhaft "offen".
    if (e.startsWith('light.')) return 'light';
    if (/^(switch|input_boolean|fan)\./.test(e)) return 'switch';
    if (/^(sensor|number|input_number)\./.test(e) && st && st.attributes && (st.attributes.unit_of_measurement !== undefined || (String(st.state).trim() !== '' && !isNaN(Number(st.state))))) return 'sensor';
    return 'door';
  }

  // Farben einer Status-Gruppe: [ok/normal, aktiv/offen/Warnung, Alarm]
  // Eigene Farben je Gruppe (status[]) oder je Sensor (entities[]): closed_color, open_color/warn_color, moving_color, alert_color, unknown_color
  _stCols(o, ent) {
    const M = ST_META[this._stKind(o)] || {};
    const pick = (...ks) => {
      for (const src of [ent, o]) {
        if (!src) continue;
        for (const k of ks) if (vawSafeCss(src[k]) && String(src[k]).trim()) return String(src[k]).trim();
      }
      return null;
    };
    const closed = pick('closed_color');
    const open = pick('open_color', 'warn_color') || (M.act ? '#fbc02d' : '#fb8c00');
    return {
      alert: pick('alert_color') || '#e53935',
      open,
      moving: pick('moving_color') || open,
      closed: closed || (M.num ? '#29b6f6' : M.act ? '#9e9e9e' : '#43a047'),
      closedCustom: !!closed,
      unknown: pick('unknown_color') || '#888',
    };
  }

  _stEnt(o, ent) {
    const st = this._hass && this._hass.states[ent.entity];
    const dom = ent.entity.split('.')[0];
    const nm0 = ent.name || (st && st.attributes.friendly_name) || ent.entity;
    const C = this._stCols(o, ent);
    if (!st || st.state === 'unavailable' || st.state === 'unknown') return { known: false, open: false, alert: false, label: '\u2013', cls: 'unknown', col: C.unknown, name: nm0 };
    const v = String(st.state);
    const kind = this._stKind(o);
    const M = ST_META[kind] || null;
    const ic = ST_ICONS[kind] || ST_ICONS.door;
    // Zustandstexte erkennen (englisch und deutsch, z. B. Template-/ESPHome-Sensoren: "Ge\u00f6ffnet", "\u00d6ffnet", "Schlie\u00dft", "Geschlossen")
    const vl = v.trim().toLowerCase();
    const lst = (a) => (Array.isArray(a) ? a : a ? [a] : []).map((x) => String(x).trim().toLowerCase());
    // Messwerte (Temperatur, Luftfeuchtigkeit, beliebiger Sensor): Wert anzeigen, Schwellen warn_*/alert_* je Sensor oder je Gruppe
    if (M && M.num) {
      const T = (k) => (ent[k] !== undefined ? ent[k] : o[k]);
      const has = (x) => x !== undefined && x !== null && x !== '' && !isNaN(Number(x));
      const n = Number(v.replace(',', '.'));
      const isNum = v.trim() !== '' && !isNaN(n);
      const at = st.attributes || {};
      const unit = at.unit_of_measurement !== undefined ? at.unit_of_measurement : M.u || '';
      let level = 0;
      let txt = v;
      if (isNum) {
        let dec = has(T('decimals')) ? Number(T('decimals')) : M.dec !== undefined ? M.dec : Number.isInteger(n) ? 0 : 1;
        dec = Math.max(0, Math.min(6, dec));
        txt = n.toFixed(dec);
        if ((has(T('alert_above')) && n > Number(T('alert_above'))) || (has(T('alert_below')) && n < Number(T('alert_below')))) level = 2;
        else if ((has(T('warn_above')) && n > Number(T('warn_above'))) || (has(T('warn_below')) && n < Number(T('warn_below')))) level = 1;
      } else if (lst(T('alert_states')).includes(vl0(v))) level = 2;
      else if (lst(T('warn_states')).includes(vl0(v))) level = 1;
      const short = txt + (isNum && unit ? unit : '');
      const label = isNum && unit ? txt + ' ' + unit : txt;
      const cls = level === 2 ? 'alert' : level === 1 ? 'open' : 'closed';
      const col = level === 2 ? C.alert : level === 1 ? C.open : C.closed;
      const icon = ent.icon || o.icon || (kind === 'sensor' && at.icon) || ic[0];
      return { known: true, open: level > 0, alert: level === 2, num: true, label, short, cls, col, dim: level === 0 && !C.closedCustom, name: nm0, icon };
    }
    const W_OPEN = ['on', 'open', 'opened', 'true', 'unlocked', 'tilted', 'offen', 'ge\u00f6ffnet', 'geoeffnet', 'aufgesperrt', 'entriegelt', 'gekippt', 'auf', 'detected', 'alarm', 'wet', 'nass', 'rauch', 'problem', 'triggered', 'ausgel\u00f6st', 'motion', 'bewegung', 'occupied', 'belegt', 'anwesend', 'home', 'an', 'ein'];
    const W_CLOSED = ['off', 'closed', 'false', 'locked', 'zu', 'geschlossen', 'zugesperrt', 'zugesperrt', 'abgesperrt', 'verriegelt', 'clear', 'ok', 'dry', 'trocken', 'normal', 'idle', 'not_home', 'away', 'abwesend', 'frei', 'ruhig', 'aus', 'kein alarm'];
    const W_OPENING = ['opening', '\u00f6ffnet', 'oeffnet', '\u00f6ffnen', 'wird ge\u00f6ffnet', '\u00f6ffnend', 'aufgehend'];
    const W_CLOSING = ['closing', 'schlie\u00dft', 'schliesst', 'schlie\u00dfen', 'wird geschlossen', 'schlie\u00dfend'];
    const oS = lst(o.open_states);
    const cS = lst(o.closed_states);
    let moving = '';
    let open;
    if (oS.includes(vl)) open = true;
    else if (cS.includes(vl)) open = false;
    else if (W_OPENING.includes(vl) || (dom === 'cover' && vl === 'opening')) { open = true; moving = '\u00f6ffnet'; }
    else if (W_CLOSING.includes(vl) || (dom === 'cover' && vl === 'closing')) { open = true; moving = 'schlie\u00dft'; }
    else if (W_OPEN.includes(vl)) open = true;
    else if (W_CLOSED.includes(vl)) open = false;
    else open = dom === 'cover' ? vl !== 'closed' : dom === 'lock' ? vl !== 'locked' : true; // unbekannter Text: lieber als "nicht zu" melden
    if (o.invert) open = !open;
    let label = M && M.w ? M.w[open ? 1 : 0] : open ? 'offen' : 'zu';
    if (moving) label = moving;
    if (dom === 'lock' && v === 'jammed') label = 'klemmt';
    if (open && o.open_text) label = o.open_text;
    if (!open && o.closed_text) label = o.closed_text;
    const secs = open && st.last_changed ? (Date.now() - new Date(st.last_changed).getTime()) / 1000 : 0;
    const mins = secs / 60;
    const alert = open && (o.warn_after !== undefined ? secs >= Number(o.warn_after) : !!(M && M.alarm));
    const cls = alert ? 'alert' : open ? 'open' : 'closed';
    const col = alert ? C.alert : moving ? C.moving : open ? C.open : C.closed;
    const icon = ent.icon || (open ? o.icon_open || o.icon || ic[1] : o.icon || ic[0]);
    return { known: true, open, alert, label, mins, secs, cls, col, dim: !open && !C.closedCustom, name: nm0, icon };
  }

  _stEval(o) {
    const ents = o.ents.map((e) => this._stEnt(o, e));
    const n = ents.length;
    const open = ents.filter((x) => x.open).length;
    const alert = ents.some((x) => x.alert);
    const known = ents.some((x) => x.known);
    const kind = this._stKind(o);
    const M = ST_META[kind] || null;
    const ic = ST_ICONS[kind] || ST_ICONS.door;
    const C = this._stCols(o);
    const cls = !known ? 'unknown' : alert ? 'alert' : open ? 'open' : 'closed';
    // Gruppe mit einem Sensor: dessen eigene Farbe; sonst die Gruppenfarben (bewegt = alle offenen Sensoren fahren gerade)
    const one = n === 1 ? ents[0] : null;
    const moving = open > 0 && ents.filter((x) => x.open).every((x) => x.label === '\u00f6ffnet' || x.label === 'schlie\u00dft');
    const col = one && one.col ? one.col : cls === 'unknown' ? C.unknown : alert ? C.alert : moving ? C.moving : open ? C.open : C.closed;
    const icon = n === 1 && ents[0].icon ? ents[0].icon : M && M.num ? o.icon || ic[0] : open ? o.icon_open || o.icon || ic[1] : o.icon || ic[0];
    const nm = o.name || (n === 1 ? ents[0].name : '');
    let text;
    if (!known) text = nm + ' \u2013';
    else if (M && M.num) text = n === 1 ? nm + ' ' + vawT(ents[0].label) : nm + ': ' + ents.map((x) => vawT(x.label)).join(' / ');
    else if (n === 1) text = nm + ' ' + vawT(ents[0].label) + (ents[0].open && ents[0].secs >= 1 && !(ents[0].label === '\u00f6ffnet' || ents[0].label === 'schlie\u00dft') ? ' \u00b7 ' + (ents[0].secs < 60 ? Math.floor(ents[0].secs) + ' s' : this._fmtDur(ents[0].secs / 3600)) : '');
    else if (M && M.w) text = open ? vawT('{0}: {1} von {2} {3}', nm, open, n, vawT(M.w[1])) : `${nm} ${vawT(M.w[0])}`;
    else text = open ? vawT('{0}: {1} von {2} {3}', nm, open, n, vawT('offen')) : `${nm} ${vawT('zu')}`;
    return { ents, n, open, alert, known, cls, col, icon, text };
  }

  _stSwClick(i) {
    const o = (this._st || [])[Number(i)];
    if (!o) return;
    this._swCall(this._stSwEnt(o, -1), o.switch_confirm === true, o.name);
  }

  _stClick(ref) {
    const [i, j] = String(ref).split(':').map(Number);
    const o = (this._st || [])[i];
    if (!o) return;
    const ev = this._stEval(o);
    let ent = j >= 0 ? o.ents[j] : o.ents[Math.max(0, ev.ents.findIndex((x) => x.open))];
    if (!ent) ent = o.ents[0];
    if (o.toggle === true) {
      const H = this._realHass || this._hass; // echter Zustand, auch während der Zeitreise
      const st = H && H.states[ent.entity];
      if (!st || st.state === 'unavailable') return;
      const dom = ent.entity.split('.')[0];
      const nm = o.name || ent.name || ent.entity;
      const q = dom === 'lock' ? (st.state === 'locked' ? '{0} aufsperren?' : '{0} zusperren?') : dom === 'cover' ? (st.state === 'closed' ? '{0} \u00f6ffnen?' : '{0} schlie\u00dfen?') : '{0} umschalten?';
      if (o.confirm === true && !window.confirm(vawT(q, nm))) return;
      const svc = dom === 'cover' ? ['cover', 'toggle'] : dom === 'lock' ? ['lock', st.state === 'locked' ? 'unlock' : 'lock'] : ['homeassistant', 'toggle'];
      H.callService(svc[0], svc[1], { entity_id: ent.entity });
    } else if (this._o && this._o.tap) {
      this._moreInfo(ent.entity);
    }
  }

  _moreInfo(entityId) {
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
  }

  // Sensor, dessen Verlauf beim Antippen eines Kreises ge\u00f6ffnet wird
  _tapEntity(cfg) {
    const f = (x) => (x && typeof x === 'object' ? x.entity : x);
    return cfg.tap_entity || cfg.power || cfg.import_power || cfg.discharge_power || cfg.export_power || cfg.charge_power || cfg.soc || cfg.live || cfg.max || cfg.current || cfg.voltage || f(cfg.temperature) || f(cfg.frequency) || null;
  }

  _freqNum(spec) {
    const o = typeof spec === 'string' ? { entity: spec } : spec || {};
    const st = o.entity && this._hass ? this._hass.states[o.entity] : null;
    if (!st) return null;
    let v = parseFloat(st.state);
    if (isNaN(v)) return null;
    if (st.attributes.unit_of_measurement === 'mHz') v /= 1000;
    return v;
  }

  // Grenzwerte: gibt zur\u00fcck, welche Werte au\u00dferhalb liegen
  _limits(v, i, f, imax) {
    const L = this._lim;
    const lim = imax !== undefined && imax !== null && !isNaN(Number(imax)) ? Number(imax) : L.imax;
    return {
      v: v !== null && v !== undefined && (v < L.vmin || v > L.vmax),
      i: i !== null && i !== undefined && lim !== null && Math.abs(i) > lim,
      f: f !== null && f !== undefined && (f < L.fmin || f > L.fmax),
    };
  }

  _socCol(s) {
    return s < 20 ? '#e53935' : s < 40 ? '#fbc02d' : '#43a047';
  }

  _fmtDur(h) {
    if (!isFinite(h) || h < 0) return '\u2013';
    if (h >= 100) return '> 99 h';
    const m = Math.round(h * 60);
    if (m < 60) return m + ' min';
    return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min';
  }

  _freq(spec) {
    const o = typeof spec === 'string' ? { entity: spec } : spec || {};
    const st = o.entity && this._hass ? this._hass.states[o.entity] : null;
    if (!st) return '\u2013 Hz';
    let v = parseFloat(st.state);
    if (isNaN(v)) return '\u2013 Hz';
    if (st.attributes.unit_of_measurement === 'mHz') v /= 1000;
    return v.toFixed(o.decimals !== undefined ? o.decimals : 2) + ' Hz';
  }

  _temp(spec) {
    const o = typeof spec === 'string' ? { entity: spec } : spec || {};
    const st = o.entity && this._hass ? this._hass.states[o.entity] : null;
    if (!st) return '\u2013 \u00b0C';
    let v = parseFloat(st.state);
    if (isNaN(v)) return '\u2013 \u00b0C';
    const u = st.attributes.unit_of_measurement;
    if (u === '\u00b0F') v = ((v - 32) * 5) / 9;
    else if (u === 'K') v -= 273.15;
    return v.toFixed(o.decimals !== undefined ? o.decimals : 1) + ' \u00b0C';
  }

  _fmtK(w) {
    if (w === null) return '\u2013';
    return Math.abs(w) >= 1000 ? (w / 1000).toFixed(1) + ' kW' : Math.round(w) + ' W';
  }

  _secText(list) {
    const arr = Array.isArray(list) ? list : [list];
    return arr
      .map((s) => {
        if (!s) return null;
        const o = typeof s === 'string' ? { entity: s } : s;
        const st = this._hass.states[o.entity];
        let val = '\u2013';
        let unit = '';
        if (st) {
          const num = Number(st.state);
          if (st.state !== '' && !isNaN(num)) {
            val = o.decimals !== undefined ? num.toFixed(o.decimals) : String(Math.round(num * 10) / 10);
          } else {
            val = st.state;
          }
          unit = o.unit !== undefined ? o.unit : st.attributes.unit_of_measurement || '';
        } else if (o.unit !== undefined) {
          unit = o.unit;
        }
        return `${o.name ? o.name + ' ' : ''}${val}${unit ? ' ' + unit : ''}`;
      })
      .filter(Boolean)
      .join(' \u00b7 ');
  }

  // Verlauf der letzten Stunden (Sparkline) aus der Home-Assistant-Historie holen, h\u00f6chstens alle 10 Minuten
  _sparkMaybe() {
    const h = this._hass;
    if (!h || typeof h.callWS !== 'function' || !this._nodes || this._spBusy) return;
    const ids = [...new Set(this._nodes.flatMap((n) => (n.spE || []).map((x) => x.e)))];
    if (!ids.length) return;
    const now = Date.now();
    const missing = ids.some((id) => !this._spark || !this._spark[id]);
    if (!missing && this._spT && now - this._spT < 600000) return;
    if (this._spT && now - this._spT < 60000) return;
    const hrs = this._sparkHours();
    this._spBusy = true;
    this._spT = now;
    const t0 = now - hrs * 3600000;
    h.callWS({ type: 'history/history_during_period', start_time: new Date(t0).toISOString(), end_time: new Date(now).toISOString(), entity_ids: ids, include_start_time_state: true, significant_changes_only: false, minimal_response: true, no_attributes: true })
      .then((res) => {
        const out = {};
        ids.forEach((id) => {
          const pts = [];
          ((res && res[id]) || []).forEach((it) => {
            const v = parseFloat(it.s !== undefined ? it.s : it.state);
            const ts = it.lu !== undefined ? it.lu * 1000 : it.lc !== undefined ? it.lc * 1000 : Date.parse(it.last_updated || it.last_changed || '');
            if (!isNaN(v)) pts.push([isNaN(ts) ? t0 : ts, v]);
          });
          out[id] = pts;
        });
        this._spark = out;
        this._spBusy = false;
        this._spT = Date.now();
        this._spDirty = true;
        this._drawSpark();
      })
      .catch(() => {
        this._spBusy = false;
      });
  }

  // Text setzen; bei gleicher Struktur (z. B. "3.20 kW" -> "3.45 kW") laufen die Zahlen sanft zum neuen Wert
  _setTxt(e, txt) {
    if (!e) return;
    const old = e.textContent;
    txt = String(txt);
    if (txt === old) return;
    const OPT = this._o || {};
    // Haus-Ansicht: hochzaehlen nur auf den kleinen Ebenen, sonst wuerde das ganze Haus in jedem Bild neu gemalt
    if (!OPT.numAnim || (this._hsLift && !e.closest('.hov')) || typeof requestAnimationFrame === 'undefined' || (this._c && this._c.calm && this.shadowRoot.querySelector('ha-card.calm')) || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      e.textContent = txt;
      return;
    }
    const re = /-?\d+(?:[.,]\d+)?/g;
    const a = old.match(re);
    const b = txt.match(re);
    if (!a || !b || a.length !== b.length || old.replace(re, '#') !== txt.replace(re, '#')) {
      e.textContent = txt;
      return;
    }
    if (e._vt) cancelAnimationFrame(e._vt);
    const num = (x) => parseFloat(x.replace(',', '.'));
    const A = a.map(num);
    const B = b.map(num);
    const dec = b.map((x) => (x.split(/[.,]/)[1] || '').length);
    const comma = b.map((x) => x.indexOf(',') >= 0);
    const parts = txt.split(re);
    const t0 = performance.now();
    const dur = 600;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const k = 1 - Math.pow(1 - p, 3);
      let out = parts[0];
      for (let i = 0; i < B.length; i++) {
        let v = (A[i] + (B[i] - A[i]) * k).toFixed(dec[i]);
        if (comma[i]) v = v.replace('.', ',');
        out += v + parts[i + 1];
      }
      e.textContent = p >= 1 ? txt : out;
      e._vt = p >= 1 ? 0 : requestAnimationFrame(step);
    };
    e._vt = requestAnimationFrame(step);
    // falls der Tab im Hintergrund l\u00e4uft (keine Frames): Endwert sicher setzen
    setTimeout(() => {
      if (e.textContent !== txt && e.isConnected && e._vt) {
        cancelAnimationFrame(e._vt);
        e._vt = 0;
        e.textContent = txt;
      }
    }, dur + 900);
  }

  _sparkHours() {
    const v = Number(this._c && this._c.sparkline_hours);
    return !isNaN(v) && v >= 1 ? Math.min(48, v) : 6;
  }

  _drawSpark() {
    const sr = this.shadowRoot;
    if (!sr || !this._nodes || !this._spark) return;
    const N = 48;
    const t1 = Date.now();
    const t0 = t1 - this._sparkHours() * 3600000;
    for (const n of this._nodes) {
      if (!n.spE || !n.spG) continue;
      const a = sr.querySelector('#spk_' + n.key + ' .spa');
      const l = sr.querySelector('#spk_' + n.key + ' .spl');
      if (!a || !l) continue;
      const ser = new Array(N).fill(0);
      let any = false;
      n.spE.forEach((x) => {
        const pts = this._spark[x.e];
        if (!pts || !pts.length) return;
        any = true;
        const stt = this._hass && this._hass.states[x.e];
        const u = stt && stt.attributes ? String(stt.attributes.unit_of_measurement || '') : '';
        const k = (u === 'kW' ? 1000 : u === 'MW' ? 1000000 : 1) * x.s;
        let j = 0;
        for (let i = 0; i < N; i++) {
          const ti = t0 + ((t1 - t0) * i) / (N - 1);
          while (j + 1 < pts.length && pts[j + 1][0] <= ti) j++;
          ser[i] += k * pts[j][1];
        }
      });
      if (!any) {
        a.setAttribute('d', '');
        l.setAttribute('d', '');
        continue;
      }
      const G = n.spG;
      const mn = Math.min(...ser);
      const mx = Math.max(...ser);
      const rg = mx - mn;
      const pt = ser.map((v, i) => [G.x + (G.w * i) / (N - 1), rg < 1e-9 ? G.y + G.h / 2 : G.y + G.h - ((v - mn) / rg) * G.h]);
      const d = pt.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
      l.setAttribute('d', d);
      a.setAttribute('d', d + ' L' + (G.x + G.w).toFixed(1) + ',' + (G.y + G.h).toFixed(1) + ' L' + G.x.toFixed(1) + ',' + (G.y + G.h).toFixed(1) + ' Z');
    }
  }

  _update() {
    if (!this._nodes || !this.shadowRoot.querySelector('svg')) return;
    const sr = this.shadowRoot;
    const ENG = !!this._eng;
    const HSE = !!this._hse;
    if (this._isNight() !== this._bgNight || this._wxKey() !== this._wxShown || (this._rbOn && Date.now() > this._rbUntil)) this._applyBg();
    this._sparkMaybe();
    if (this._spDirty) {
      this._spDirty = false;
      this._drawSpark();
    }
    const hd = sr.querySelector('.hd');
    if (hd) hd.textContent = this._clock(this._c.date, 'date');
    const ht = sr.querySelector('.ht');
    if (ht) ht.textContent = this._clock(this._c.time, 'time');
    // Kreise einmal je Update suchen (vorher einmal pro Kreis: quadratischer Aufwand)
    const gNodes = sr.querySelectorAll('g.node');
    const texts = (n) => {
      const g = gNodes[this._nodes.indexOf(n)];
      return g ? g.querySelectorAll('text') : [];
    };
    const by = {};
    const OPT = this._o || {};
    // Ruhemodus
    const calm = this._calm();
    const calmDots = calm ? (this._c.calm.dots === 'off' || this._c.calm.dots === 'normal' ? this._c.calm.dots : 'slow') : 'normal';
    const cardEl = sr.querySelector('ha-card');
    if (cardEl) cardEl.classList.toggle('calm', calm);
    // Status (Garagentor, Fenster, T\u00fcren): Kopfzeile, Kreise unten, Abzeichen
    const stEv = (this._st || []).map((o) => this._stEval(o));
    // N\u00e4chste n\u00f6tige Auffrischung: sek\u00fcndlich unter 1 min (Sekundenanzeige), sonst alle 30 s
    // (Minutenanzeige "offen seit"), und genau dann, wenn warn_after erreicht wird. Fr\u00fcher lief
    // w\u00e4hrend warn_after jede Sekunde ein komplettes Update (bei 10 min Wartezeit 600-mal).
    {
      const now = Date.now();
      let nx = 0;
      stEv.forEach((e, i) => e.ents.forEach((x) => {
        if (!x.open || x.secs === undefined) return;
        let t = now + (x.secs < 60 ? 1000 : 30000);
        const wa = Number(this._st[i].warn_after);
        if (this._st[i].warn_after !== undefined && !isNaN(wa) && !x.alert) t = Math.min(t, now + Math.max(250, (wa - x.secs) * 1000));
        nx = nx ? Math.min(nx, t) : t;
      }));
      this._stNext = nx;
    }
    const hs = sr.querySelector('.hs');
    if (hs) {
      const html = (this._st || [])
        .map((o, i) => (o.show.includes('header') ? `<span class="sp ${stEv[i].cls}" data-st="${i}:-1" style="--sc:${vawEsc(stEv[i].col)}"><ha-icon icon="${vawEsc(stEv[i].icon)}"></ha-icon>${this._esc(stEv[i].text)}${this._stSwEnt(o, -1) ? `<span class="spw" data-stsw="${i}" title="Schalten"><ha-icon icon="mdi:power"></ha-icon></span>` : ''}</span>` : ''))
        .join('');
      if (html !== this._hsHtml) {
        this._hsHtml = html;
        hs.innerHTML = html;
        this._iconFix(hs);
      }
    }
    (this._stCirc || []).forEach((q) => {
      const o = this._st[q.i];
      const ev = stEv[q.i];
      const x = ev.ents[q.j];
      const id = q.i + '_' + q.j;
      const ic = ST_ICONS[this._stKind(o)] || ST_ICONS.door;
      const g = sr.getElementById('stc_' + id);
      const k = sr.getElementById('stk_' + id);
      const t = sr.getElementById('stt_' + id);
      const nmE = sr.getElementById('stn_' + id);
      const iE = sr.getElementById('sti_' + id);
      if (!g || !x) return;
      g.classList.toggle('alert', x.cls === 'alert');
      k.setAttribute('stroke', x.col);
      k.setAttribute('stroke-opacity', x.cls === 'closed' && x.dim !== false ? '0.6' : '1');
      const txt = String(x.short || vawT(x.label));
      if (t.textContent !== txt) t.textContent = txt;
      const tl = txt.length;
      // font_size / Durchmesser des Status-Kreises mitnehmen (wurde hier vorher überschrieben)
      const fw = (tl > 8 ? 7.5 : tl > 6 ? 8.5 : x.short ? 10 : 9) * (q.fm || 1);
      // Breite des Textes bei Schriftgröße 1: gemessen (je Text gemerkt), sonst geschätzt
      this._stW = this._stW || {};
      let w1 = this._stW[txt] || 0;
      if (!w1) {
        t.style.fontSize = '10px';
        let len = 0;
        try { len = t.getComputedTextLength(); } catch (e) { len = 0; }
        if (len > 0) {
          if (Object.keys(this._stW).length > 300) this._stW = {};
          w1 = len / 10;
          this._stW[txt] = w1;
        } else w1 = 0.58 * Math.max(1, tl);
      }
      // Symbol oben, Text darunter: beides bleibt in der Form und überschneidet sich nie.
      // Wird es eng, schrumpft erst das Symbol, dann die Schrift.
      if (q.rs && this._stVW && this._stVH) {
        const L = vawStLay(this._stSH, q.rs, fw, w1);
        t.setAttribute('y', (q.cy + L.ty).toFixed(1));
        t.style.fontSize = L.fs.toFixed(2) + 'px';
        if (iE) {
          iE.style.top = (((q.cy + L.iy) / this._stVH) * 100).toFixed(3) + '%';
          iE.style.setProperty('--mdc-icon-size', ((L.is / this._stVW) * 100).toFixed(3) + 'cqw');
        }
      } else t.style.fontSize = fw.toFixed(2) + 'px';
      t.style.fill = x.col;
      let nm = String(x.name);
      if (o.ents.length === 1 && o.name) nm = String(o.name);
      else if (o.name && nm.toLowerCase().startsWith(String(o.name).toLowerCase() + ' ')) nm = nm.slice(o.name.length + 1);
      // Namen k\u00fcrzen: 14 Zeichen bei normaler Gr\u00f6\u00dfe, bei gr\u00f6\u00dferen Kreisen entsprechend mehr
      const nmMax = Math.max(14, Math.floor((14 * (q.rs || 24)) / 24 / (q.nf || 1)));
      nmE.textContent = nm.length > nmMax ? nm.slice(0, nmMax - 1) + '\u2026' : nm;
      const icon = x.icon || (x.open ? o.icon_open || o.icon || ic[1] : o.icon || ic[0]);
      if (iE) {
        if (iE.getAttribute('icon') !== icon) iE.setAttribute('icon', icon);
        iE.style.color = x.col;
      }
    });
    (this._stb || []).forEach((b) => {
      const o = this._st[b.i];
      const ev = stEv[b.i];
      const g = sr.getElementById('stb_' + b.i);
      const k = sr.getElementById('stbk_' + b.i);
      const iE = sr.getElementById('stbi_' + b.i);
      const cE = sr.getElementById('stbc_' + b.i);
      const nE = sr.getElementById('stbn_' + b.i);
      if (!g) return;
      const hide = o.hide_closed === true && !ev.open;
      g.setAttribute('visibility', hide ? 'hidden' : 'visible');
      g.classList.toggle('alert', ev.cls === 'alert');
      k.setAttribute('stroke', ev.col);
      if (iE) {
        iE.style.display = hide ? 'none' : '';
        if (iE.getAttribute('icon') !== ev.icon) iE.setAttribute('icon', ev.icon);
        iE.style.color = ev.col;
      }
      if (cE) cE.setAttribute('visibility', ev.n > 1 && ev.open > 0 ? 'visible' : 'hidden');
      if (nE) nE.textContent = String(ev.open);
    });
    // Schalter am Kreis: Zustand anzeigen
    (this._sw || []).forEach((it) => {
      const el = sr.getElementById('sw_' + it.key);
      const st = this._hass && this._hass.states[it.entity];
      if (!el) return;
      const un = !st || st.state === 'unavailable' || st.state === 'unknown';
      el.classList.toggle('un', un);
      el.classList.toggle('on', !un && ['on', 'open', 'unlocked', 'playing', 'heat', 'cool'].includes(String(st.state)));
    });
    const kidVals = (this._kids || []).map((k) => ({
      k,
      p: this._num(k.o.power, 'p'),
      s: this._num(k.o.soc, 'x'),
      i: this._num(k.o.current, 'i'),
      v: this._num(k.o.voltage, 'v'),
      t: k.o.temperature ? this._temp(k.o.temperature) : null,
    }));
    // Strompreis -> Farbe (gr\u00fcn = g\u00fcnstig, gelb = mittel, rot = teuer)
    const gcfg = this._c.grid || {};
    let price = null;
    let priceCol = null;
    if (gcfg.price) {
      price = this._num(gcfg.price, 'x');
      const lo = gcfg.price_low !== undefined ? Number(gcfg.price_low) : null;
      const hi = gcfg.price_high !== undefined ? Number(gcfg.price_high) : null;
      if (price !== null && (lo !== null || hi !== null)) {
        priceCol = lo !== null && price <= lo ? '#43a047' : hi !== null && price >= hi ? '#e53935' : '#fbc02d';
      }
    }
    // Ladestand der Batterie gesamt: eigener Sensor, sonst Mittelwert der einzelnen Batterien
    const bnode0 = this._nodes.find((n) => n.key === 'battery');
    let socAll = bnode0 ? this._num(bnode0.cfg.soc, 'x') : null;
    if (socAll === null) {
      const sv = kidVals.filter((x) => x.k.id.startsWith('bat_c') && x.s !== null).map((x) => x.s);
      if (sv.length) socAll = sv.reduce((a, b) => a + b, 0) / sv.length;
    }

    for (const n of this._nodes) {
      by[n.key] = n;
      const cfg = n.cfg;
      let p = this._num(cfg.power, 'p');

      if (n.key === 'grid' || n.key === 'battery') {
        const inKey = n.key === 'grid' ? 'import_power' : 'discharge_power'; // Richtung Haus
        const outKey = n.key === 'grid' ? 'export_power' : 'charge_power'; // weg vom Haus
        const a = this._num(cfg[inKey], 'p');
        const bb = this._num(cfg[outKey], 'p');
        if (a !== null || bb !== null) {
          p = (a || 0) - (bb || 0);
          n._in = a || 0;
          n._out = bb || 0;
        } else if (p !== null) {
          const q = n.key === 'battery' && cfg.invert ? -p : p;
          n._in = Math.max(q, 0);
          n._out = Math.max(-q, 0);
        } else if (n.key === 'grid' && kidVals.some((x) => x.k.id.startsWith('gph_') && x.p !== null)) {
          // kein Gesamtsensor: Summe der Phasen (positiv = Bezug)
          p = kidVals.filter((x) => x.k.id.startsWith('gph_') && x.p !== null).reduce((acc, x) => acc + x.p, 0);
          n._in = Math.max(p, 0);
          n._out = Math.max(-p, 0);
        } else {
          n._in = null;
          n._out = null;
        }
      }
      if (n.key === 'solar' && p === null) {
        const vals = kidVals.filter((x) => x.k.id.startsWith('solar_c') && x.p !== null);
        if (vals.length) p = vals.reduce((acc, x) => acc + x.p, 0); // Summe der Panels
      }
      n._p = p;
      // Z\u00e4hlerstand (kWh): Wert anzeigen, aber nicht als Verbrauch rechnen (keine Summen, kein Rest, kein Haus-Ring)
      n._isM = !!(n.dev && cfg.power && this._isEnergy(cfg.power, cfg.meter));
      if (n._isM) {
        n._mtr = this._kwh(cfg.power);
        n._p = null;
      }
      n._i = this._num(cfg.current, 'i');
      n._v = this._num(cfg.voltage, 'v');
    }

    // Zonen ohne eigenen Sensor zeigen die Summe ihrer Ger\u00e4te
    for (const n of this._nodes) {
      if (n.phKids && n._p === null) {
        const pv = kidVals.filter((x) => n.phKids.includes(x.k.id) && x.p !== null);
        if (pv.length) n._p = pv.reduce((acc, x) => acc + x.p, 0);
      }
      if (n.devNodes && n._p === null) {
        const vals = n.devNodes.filter((d) => d._p !== null);
        if (vals.length) n._p = vals.reduce((acc, d) => acc + d._p, 0);
      }
    }

    // ---- Fl\u00fcsse berechnen ----
    const S = by.solar && by.solar._p !== null ? Math.abs(by.solar._p) : 0;
    const Gi = by.grid ? by.grid._in || 0 : 0;
    const Go = by.grid ? by.grid._out || 0 : 0;
    const Bo = by.battery ? by.battery._in || 0 : 0; // Entladen
    const Bi = by.battery ? by.battery._out || 0 : 0; // Laden
    const h = this._home;
    const balance = Math.max(0, S + Gi + Bo - Go - Bi);
    const H = h._p !== null && h._p !== undefined ? Math.max(0, h._p) : balance;
    if (h._p === null || h._p === undefined) {
      h._p = by.grid || by.solar || by.battery ? balance : null;
    }

    // Sammelkreis "Rest" = Hausverbrauch minus alles, was Zonen und Ger\u00e4te bereits zeigen
    {
      const rn = this._nodes.find((n) => n.cfg && n.cfg.rest === true && n.dev);
      if (rn) {
        const lnk = (n) => !(n.cfg && (n.cfg.no_link === true || n.cfg.connected === false));
        let sum = 0;
        this._nodes.forEach((n) => {
          if (n === rn || !n.dev || !lnk(n)) return;
          if (/^z\d+$/.test(n.key)) {
            const own = this._num(n.cfg.power, 'p');
            if (own !== null) sum += Math.max(0, own);
            else (n.devNodes || []).forEach((d) => { if (d !== rn && lnk(d) && d._p !== null && d._p !== undefined) sum += Math.max(0, d._p); });
          } else if (/^d\d+$/.test(n.key) && n._p !== null && n._p !== undefined) sum += Math.max(0, n._p);
        });
        rn._p = Math.max(0, H - sum);
        this._nodes.forEach((n) => {
          if (n.devNodes && n.devNodes.includes(rn) && this._num(n.cfg.power, 'p') === null) {
            const vals = n.devNodes.filter((d) => d._p !== null && d._p !== undefined);
            if (vals.length) n._p = vals.reduce((a, d) => a + d._p, 0);
          }
        });
      }
    }

    // Netzbezug geht immer zuerst (und nur) ins Haus
    let Hrem = H;
    const g2h = Math.min(Gi, Hrem); Hrem -= g2h;
    const GiRem = Gi - g2h;
    // Solar: Haus -> Batterie -> Netz
    let sRem = S;
    const s2h = Math.min(sRem, Hrem); sRem -= s2h; Hrem -= s2h;
    const s2b = Math.min(sRem, Bi); sRem -= s2b; const BiRem = Bi - s2b;
    const s2g = Math.min(sRem, Go); const GoRem = Go - s2g;
    // Batterie: Haus -> Netz
    const b2h = Math.min(Bo, Hrem); const BoRem = Bo - b2h; Hrem -= b2h;
    const b2g = Math.min(BoRem, GoRem);
    // Netz -> Batterie nur auf Wunsch (grid_to_battery: true)
    const g2b = this._c.grid_to_battery ? Math.min(GiRem, BiRem) : 0;

    const flow = {
      grid_home: g2h,
      solar_home: s2h,
      solar_grid: s2g,
      solar_battery: s2b,
      battery_home: b2h,
      battery_grid: b2g - g2b,
    };
    for (const n of this._nodes) if (n.dev) flow[n.key] = n._p === null ? null : n._p;
    // Z\u00e4hlerstand an einer Zone: Punkte auf seiner Linie nur, solange die Zone davor Leistung zieht
    const mFlow = (n) => (n.parent && n.parent._p !== null && n.parent._p !== undefined ? n.parent._p : null);
    for (const n of this._nodes) if (n.dev && n._isM) flow[n.key] = mFlow(n);

    // ---- Texte ----
    for (const n of this._nodes) {
      const t = texts(n);
      // Ger\u00e4te und Zonen ausgrauen, wenn sie (fast) nichts ziehen (im Schaltplan werden sie stattdessen hell)
      if (n.dev && this._c.dim_idle !== false && !ENG && !HSE) {
        const thr = this._c.idle_below !== undefined ? Number(this._c.idle_below) : 1;
        const idle = n._p !== null && n._p !== undefined && Math.abs(n._p) < thr;
        const op = idle ? String(this._c.idle_opacity !== undefined ? this._c.idle_opacity : 0.4) : '1';
        const ge = sr.getElementById('g_' + n.key);
        const ie = sr.getElementById('i_' + n.key);
        if (ge) ge.setAttribute('opacity', op);
        if (ie) ie.style.opacity = op;
      }
      if (n.key === 'grid' || n.key === 'battery') {
        const toHome = n.key === 'grid' ? n.cfg.import_color : n.cfg.discharge_color; // Bezug / Entladen
        const fromHome = n.key === 'grid' ? n.cfg.export_color : n.cfg.charge_color; // Einspeisen / Laden
        const o = n._out || 0;
        const i = n._in || 0;
        n._dc = o > i ? fromHome || null : i > 0 ? toHome || null : null;
        if (n.four && toHome && t[0]) t[0].style.fill = toHome;
      }
      // Rand: Netzfarbe / Preisfarbe / Grenzwert-Warnfarbe
      const fNum = n.cfg.frequency ? this._freqNum(n.cfg.frequency) : null;
      const hit = OPT.lim ? this._limits(n._v, n._i, fNum, n.cfg.current_max) : { v: false, i: false, f: false };
      let stroke = n._dc || n.cfg.color;
      if (n.key === 'grid' && priceCol && gcfg.price_circle !== false && !((n._out || 0) > (n._in || 0))) stroke = priceCol;
      if (hit.v || hit.i || hit.f) stroke = this._lim.color;
      const circ = sr.getElementById('c_' + n.key);
      if (circ) {
        circ.setAttribute('stroke', stroke);
        circ.style.setProperty('--gc', stroke);
      }
      const gEl = sr.getElementById('g_' + n.key);
      if (gEl) {
        const pA = n._isM ? mFlow(n) : n._p; // Z\u00e4hlerstand leuchtet mit seiner Zone
        const act = n.four ? (n._in || 0) >= 1 || (n._out || 0) >= 1 : pA !== null && pA !== undefined && Math.abs(pA) >= 1;
        gEl.classList.toggle('on', !!act);
        gEl.classList.toggle('pulse', !!(n.dev && OPT.pulse && OPT.pulseW > 0 && n._p !== null && n._p !== undefined && Math.abs(n._p) >= OPT.pulseW));
      }
      const aTxt = n._i === null ? '\u2013 A' : Math.abs(n._i) < 10 ? n._i.toFixed(2) + ' A' : n._i.toFixed(1) + ' A';
      const vTxt = n._v === null ? '\u2013 V' : n._v.toFixed(1) + ' V';
      (n.lines || []).forEach((k, i) => {
        const e = t[i];
        if (!e) return;
        this._setTxt(e,
          k === 'in' ? '\u2192 ' + this._fmtP(n._in)
          : k === 'out' ? '\u2190 ' + this._fmtP(n._out)
          : k === 'p' ? (n._isM ? this._fmtKwh(n._mtr, n.cfg.decimals) : this._fmtP(n._p))
          : k === 'a' ? aTxt
          : k === 'v' ? vTxt
          : k === 't' ? this._temp(n.cfg.temperature)
          : k === 'f' ? this._freq(n.cfg.frequency)
          : this._extra(n.cfg.extra[Number(k.slice(1))]));
        if (k === 'a' || k === 'v' || k === 'f') e.classList.toggle('lim', !!(k === 'a' ? hit.i : k === 'v' ? hit.v : hit.f));
      });
      if (n.key === 'battery') {
        const soc = this._num(n.cfg.soc, 'x');
        const el = sr.getElementById('soc_battery');
        if (el) this._setTxt(el, soc === null ? '\u2013 %' : `${Math.round(soc)} %`);
        // Icon passend zum Ladestand
        const bi = sr.getElementById('i_battery');
        if (bi && n.cfg.soc_icon !== false && !(this._c.battery && this._c.battery.icon) && socAll !== null) {
          const q = Math.max(0, Math.min(100, Math.round(socAll / 10) * 10));
          const chg = (n._out || 0) > (n._in || 0);
          const base = chg ? 'mdi:battery-charging' : 'mdi:battery';
          const ic = q >= 100 ? (chg ? 'mdi:battery-charging-100' : 'mdi:battery') : q <= 0 ? base + '-outline' : base + '-' + q;
          if (bi.getAttribute('icon') !== ic) bi.setAttribute('icon', ic);
        }
      }
      // Ring: Ladestand (Batterie) bzw. Auslastung (Solar)
      const cg = sr.getElementById('cg_' + n.key);
      if (cg && n.ringC) {
        let frac = null;
        let rc = null;
        if (n.capRing === 'soc') {
          if (socAll !== null) frac = socAll / 100;
          rc = socAll !== null ? this._socCol(socAll) : null;
        } else {
          let mx = this._solMax;
          if (mx !== null && mx !== undefined && isNaN(Number(mx))) mx = this._num(mx, 'p');
          mx = Number(mx);
          if (n._p !== null && n._p !== undefined && mx > 0) frac = Math.abs(n._p) / mx;
        }
        if (frac === null) {
          cg.setAttribute('opacity', '0');
        } else {
          const f = Math.max(0, Math.min(frac, 1));
          cg.setAttribute('stroke-dasharray', `${(f * n.ringC).toFixed(1)} ${n.ringC.toFixed(1)}`);
          if (rc) cg.setAttribute('stroke', rc);
          cg.setAttribute('opacity', f < 0.005 ? '0' : '1');
        }
      }
      const fv = sr.getElementById('fv_' + n.key);
      if (fv) {
        let fr = null;
        if (n.key === 'battery') {
          if (socAll !== null) fr = socAll / 100;
        } else {
          let mx = this._solMax;
          if (mx !== null && mx !== undefined && isNaN(Number(mx))) mx = this._num(mx, 'p');
          mx = Number(mx);
          if (n._p !== null && n._p !== undefined && mx > 0) fr = Math.abs(n._p) / mx;
        }
        fv.style.transform = 'scaleY(' + (fr === null ? 0 : Math.max(0, Math.min(1, fr)).toFixed(3)) + ')';
        if (n.key === 'battery' && socAll !== null) fv.setAttribute('fill', this._socCol(socAll));
      }
      const sec = sr.getElementById('sec_' + n.key);
      if (sec) sec.textContent = n.cfg.secondary ? this._secText(n.cfg.secondary) : '';
    }

    kidVals.forEach((x) => {
      // Unterger\u00e4te ausgrauen, wenn sie (fast) nichts ziehen
      if (/^(z\d+)?d\d+c\d+$/.test(x.k.id) && this._c.dim_idle !== false && !ENG && !HSE) {
        const thr = this._c.idle_below !== undefined ? Number(this._c.idle_below) : 1;
        const idle = x.p !== null && Math.abs(x.p) < thr;
        const kg = sr.getElementById('kg_' + x.k.id);
        if (kg) kg.setAttribute('opacity', idle ? String(this._c.idle_opacity !== undefined ? this._c.idle_opacity : 0.4) : '1');
      }
      const put = (q, txt) => {
        const e = sr.getElementById('k' + q + '_' + x.k.id);
        if (e) this._setTxt(e, txt);
      };
      put('p', this._fmtK(x.p));
      put('s', x.s === null ? '\u2013 %' : Math.round(x.s) + ' %');
      put('a', x.i === null ? '\u2013 A' : x.i.toFixed(2) + ' A');
      put('v', x.v === null ? '\u2013 V' : x.v.toFixed(1) + ' V');
      put('t', x.t);
      // Grenzwerte (Strom/Spannung) und Ladestand-Ring der kleinen Kreise
      const kh = OPT.lim ? this._limits(x.v, x.i, null, x.k.o.current_max) : { v: false, i: false };
      const kc = sr.getElementById('kc_' + x.k.id);
      if (kc && x.k.id !== 'peak_c0') {
        if (kh.v || kh.i) {
          kc.setAttribute('stroke', this._lim.color);
          kc.setAttribute('stroke-opacity', '1');
        } else {
          kc.setAttribute('stroke', x.k.col);
          kc.setAttribute('stroke-opacity', x.k.socRing ? '0.3' : '1');
        }
      }
      const ea = sr.getElementById('ka_' + x.k.id);
      if (ea) ea.classList.toggle('lim', !!kh.i);
      const ev = sr.getElementById('kv_' + x.k.id);
      if (ev) ev.classList.toggle('lim', !!kh.v);
      const ks = sr.getElementById('kr_' + x.k.id);
      if (ks) {
        if (x.s === null) {
          ks.setAttribute('opacity', '0');
        } else {
          const f = Math.max(0, Math.min(x.s / 100, 1));
          ks.setAttribute('stroke-dasharray', `${(f * x.k.KC).toFixed(1)} ${x.k.KC.toFixed(1)}`);
          ks.setAttribute('stroke', this._socCol(x.s));
          ks.setAttribute('opacity', f < 0.005 ? '0' : '1');
        }
      }
      // Punkte: positiv = vom kleinen Kreis zum Haupt-Kreis (Panel liefert / Batterie entl\u00e4dt); invert: true dreht um
      flow[x.k.id] = x.p === null ? null : x.k.o.invert ? -x.p : x.p;
    });

    // ---- Haus-Ring: Anteil der Untergruppen am Hausverbrauch ----
    const hnode = by.home;
    if (hnode && hnode.groups) {
      const CC = hnode.ringC;
      const vals = hnode.groups.map((g) => Math.max(0, g._p || 0));
      const sum = vals.reduce((a, b) => a + b, 0);
      const denom = Math.max(hnode._p || 0, sum);
      let acc = 0;
      hnode.groups.forEach((g, i) => {
        const el = sr.getElementById('hs_' + g.key);
        const len = denom > 0 ? (vals[i] / denom) * CC : 0;
        const gap = len > 6 ? 2 : 0;
        if (el) {
          el.setAttribute('stroke-dasharray', `${Math.max(0, len - gap).toFixed(1)} ${CC.toFixed(1)}`);
          el.setAttribute('stroke-dashoffset', (-(acc + gap / 2)).toFixed(1));
          el.setAttribute('opacity', len < 0.5 ? '0' : '1');
        }
        acc += len;
      });
    }

    // ---- Z\u00e4hlerst\u00e4nde unter dem Netz-Kreis ----
    if (this._gridMeter) {
      const gm = this._gridMeter;
      const m0 = sr.getElementById('mt_0');
      const m1 = sr.getElementById('mt_1');
      if (m0) m0.textContent = this._meter(gm.import, gm.import_name || vawT('Bezug'), gm.decimals);
      if (m1) m1.textContent = gm.export ? this._meter(gm.export, gm.export_name || vawT('Einspeisung'), gm.decimals) : '';
    }

    // ---- 15-Minuten-Spitze: Ring, Warnfarbe, kleiner Kreis ----
    if (this._peakCfg) {
      const pc = this._peakCfg;
      const mx = this._num(pc.max, 'p');
      const lv = this._num(pc.live, 'p');
      const ls = this._num(pc.last, 'p');
      const fr = mx === null || lv === null ? 0 : mx > 0 ? lv / mx : lv > 0 ? 1 : 0;
      const warnAt = (pc.warn_at !== undefined ? Number(pc.warn_at) : 90) / 100;
      const st = fr >= 1 ? 'alert' : fr >= warnAt ? 'warn' : 'ok';
      const col = pc[st + '_color'] || { ok: '#43a047', warn: '#fbc02d', alert: '#e53935' }[st];
      const cls = st === 'alert' ? 'alert' : '';
      const gn = by.grid;
      const ring = sr.getElementById('rg_grid');
      if (ring && gn) {
        const f = Math.max(0, Math.min(fr, 1));
        ring.setAttribute('stroke-dasharray', `${(f * gn.ringC).toFixed(1)} ${gn.ringC.toFixed(1)}`);
        ring.setAttribute('stroke', col);
        ring.setAttribute('opacity', f < 0.005 ? '0' : '1');
        ring.setAttribute('class', cls);
      }
      const kc = sr.getElementById('kc_peak_c0');
      if (kc) {
        kc.setAttribute('stroke', col);
        kc.setAttribute('class', cls);
      }
      const put = (q, txt) => {
        const e = sr.getElementById('k' + q + '_peak_c0');
        if (e) this._setTxt(e, txt);
      };
      put('m', this._kw(mx, true));
      put('l', vawT('jetzt {0}', this._kw(lv)));
      put('z', vawT('zuletzt {0}', this._kw(ls)));
    }

    // Schaltplan: jede Leitung f\u00fchrt die Summe der Ziele hinter ihr (positiv = in Pfeilrichtung der Leitung)
    // (die Haus-Ansicht nutzt dieselbe Rechnung: jede Leitung gehoert zu genau einem Gegenstand)
    if (ENG || HSE) {
      const FE = { solar: S, battery: Bo - Bi, grid: Go - Gi, home: H, car: by.car && by.car._p !== null ? Math.abs(by.car._p) : null, devs: HSE && this._hsTl ? this._hseDevVals().sum : null };
      if (HSE) {
        // Leitung zum Haus in der Farbe der Quelle, die gerade am meisten liefert
        const hl = this._links.find((l) => l.id === 'h_home');
        const q = [[g2h, by.grid], [s2h, by.solar], [b2h, by.battery]].filter((x) => x[1] && x[0] > 0).sort((a, b) => b[0] - a[0])[0];
        // Batterie-Leitung in der Lade- bzw. Entladefarbe
        const bl = this._links.find((l) => l.id === 'h_battery');
        if (bl && by.battery._dc) bl.ca = bl.cb = by.battery._dc;
        else if (bl) bl.ca = bl.cb = by.battery.cfg.line_color || by.battery.cfg.color;
        if (hl) hl.ca = hl.cb = q ? q[1]._dc || q[1].cfg.line_color || q[1].cfg.color : by.home.cfg.line_color || by.home.cfg.color;
      }
      this._nodes.forEach((n) => { if (n.dev) FE[n.key] = n._p === null || n._p === undefined ? null : n._p; });
      kidVals.forEach((x) => { FE[x.k.id] = x.p; });
      this._links.forEach((l) => {
        if (!l.sum) return;
        let sm = null;
        l.sum.forEach((k) => {
          const q = FE[k];
          if (q !== null && q !== undefined && !isNaN(q)) sm = (sm || 0) + q;
        });
        // Leitung nur zu Zählerständen: führt die Leistung der Zone davor
        const mN = l.sum.map((k) => by[k]);
        if (mN.length && mN.every((n) => n && n._isM)) sm = mFlow(mN[0]);
        flow[l.id] = sm;
      });
    }

    // ---- Punkte auf den Linien ----
    for (const l of this._links) {
      const f = flow[l.id];
      const path = sr.getElementById('l_' + l.id);
      if (l._ll) {
        const lt = sr.getElementById('ll_' + l.id);
        if (lt) {
          if (f === null || f === undefined || Math.abs(f) < 1) lt.setAttribute('visibility', 'hidden');
          else {
            lt.setAttribute('visibility', 'visible');
            const tx = this._fmtP(Math.abs(f)); // unter 1 kW in W (vorher "0.05 kW")
            if (lt.textContent !== tx) lt.textContent = tx;
          }
        }
      }
      const D = [];
      for (let i = 0; i < OPT.ndot; i++) {
        const sf = i ? '_' + i : '';
        const d = sr.getElementById('dot_' + l.id + sf);
        if (d) D.push({ d, am: sr.getElementById('am_' + l.id + sf) });
      }
      if (!D.length || f === null || f === undefined || Math.abs(f) < 1) {
        D.forEach((x) => x.d.setAttribute('visibility', 'hidden'));
        if (path) {
          path.classList.remove('on', 'rev');
          path.setAttribute('stroke', l.ci || l.ca);
          path.setAttribute('opacity', l.ci ? '0.55' : '0.3');
          path.setAttribute('stroke-width', l.ci ? '1.5' : '2');
        }
        continue;
      }
      const af = Math.abs(f);
      const cnt = OPT.dotsAuto ? (af < 300 ? 1 : af < 1500 ? 2 : 3) : OPT.ndot;
      const lw = OPT.lineW ? 2 + (OPT.lineMax - 2) * this._lx(af) : 0;
      if (OPT.lineW && path) path.setAttribute('stroke-width', lw.toFixed(1));
      const src = f >= 0 ? l.a : l.b;
      const dst = f >= 0 ? l.b : l.a;
      const cs = src._dc || (f >= 0 ? l.ca : l.cb);
      const cd = dst._dc || (f >= 0 ? l.cb : l.ca);
      // Netz-Leitungen zeigen die aktuelle Netzfarbe (Bezug/Einspeisung); die Leitungen am Wechselrichter bleiben weiß.
      // Die Batterie-Leitung rechts vom Akku nimmt die Entladefarbe, solange entladen wird, sonst bleibt sie rot.
      const trunk = String(l.id).startsWith('t_');
      const bat = this._nodes.find((n) => n.key === 'battery') || null;
      const batDis = bat && (bat._in || 0) > 0 && bat._dc ? bat._dc : null;
      const dkG = (l.sum || []).filter((k) => k === 'grid');
      const soleG = dkG.length === 1 ? this._nodes.find((n) => n.key === 'grid' && n._dc) || null : null;
      const gridN = trunk ? null : soleG || [src, dst].find((n) => n.key === 'grid' && n._dc) || null;
      const battB = !trunk && !gridN && (src.key === 'battery' || dst.key === 'battery' || ((l.sum || []).length === 1 && l.sum[0] === 'battery'));
      const flat = trunk || battB;
      const col = gridN ? gridN._dc : battB ? batDis || (f >= 0 ? l.ca : l.cb) : trunk ? (f >= 0 ? l.ca : l.cb) : cs;
      const gs = gridN || flat ? col : src._dc || src.cfg.line_color || src.cfg.color || cs;
      const gd = gridN || flat ? col : dst._dc || dst.cfg.line_color || dst.cfg.color || cd;
      const dur = (this._dur(af) * (calmDots === 'slow' ? 3 : 1)).toFixed(1) + 's';
      D.forEach((x, i) => {
        const show = i < cnt && calmDots !== 'off';
        x.d.setAttribute('visibility', show ? 'visible' : 'hidden');
        if (!show) return;
        if (OPT.lineW && l._mk !== 'spark' && l._mk !== 'drop') {
          if (l._mk === 'dot') x.d.setAttribute('r', (3 + lw * 0.75).toFixed(1));
          else x.d.setAttribute('d', vawMk(l._mk, 3.2 + lw * 0.8));
        }
        x.d.setAttribute('fill', col);
        x.am.setAttribute('dur', dur);
        const ph = i / cnt;
        const q = (1 - ph).toFixed(3);
        const kp = ph === 0 ? (f >= 0 ? '0;1' : '1;0') : f >= 0 ? `${ph.toFixed(3)};1;0;${ph.toFixed(3)}` : `${q};0;1;${q}`;
        const kt = ph === 0 ? '0;1' : `0;${q};${q};1`;
        if (x.am.getAttribute('keyPoints') !== kp) x.am.setAttribute('keyPoints', kp);
        if (x.am.getAttribute('keyTimes') !== kt) x.am.setAttribute('keyTimes', kt);
        if (l._mk !== 'dot') x.am.setAttribute('rotate', f >= 0 ? 'auto' : 'auto-reverse');
      });
      if (path) {
        if (OPT.lgrad) {
          const g0 = sr.getElementById('lgs0_' + l.id);
          const g1 = sr.getElementById('lgs1_' + l.id);
          if (g0 && g1) {
            g0.style.stopColor = f >= 0 ? gs : gd;
            g1.style.stopColor = f >= 0 ? gd : gs;
          }
          path.setAttribute('stroke', 'url(#lg_' + l.id + ')');
        } else path.setAttribute('stroke', col);
        path.setAttribute('opacity', '0.9');
        path.style.color = col;
        path.classList.add('on');
        path.classList.toggle('rev', f < 0);
      }
    }
    this._hseDots();

    if (ENG) this._engUpd({ S, Gi, Go, Bo, Bi, H, socAll, kidVals });
    if (HSE) {
      // Anzahl der Geraete steht erst mit den Zustaenden fest (Zaehlerstaende fallen weg)
      this._hseSnowLoad();
      // ebenso Jahreszeit, Schnee und Weihnachten
      if (!this._hsRe && (this._hseDevs().length !== (this._hsDev || []).length || this._hseSea().key !== this._hsSk)) {
        this._hsRe = true;
        try { this._applyCfg(); } finally { this._hsRe = false; }
        return;
      }
      this._hseUpd({ S, Gi, Go, Bo, Bi, H, socAll, kidVals });
    }

    // ---- Infozeile unter der Karte (im Schaltplan: Felder im Schriftfeld) ----
    const infoEl = sr.querySelector('.info');
    if (infoEl) {
      const I = this._c.info && typeof this._c.info === 'object' ? this._c.info : {};
      const esc = vawEsc;
      const pct = (x) => Math.round(Math.max(0, Math.min(100, x))) + ' %';
      const chips = [];
      if (I.autarky && !this._tbOn) chips.push({ ic: 'mdi:home-lightning-bolt', t: vawT('Autarkie') + ' ' + (H > 0 ? pct(100 * (1 - Gi / H)) : '\u2013') });
      if (I.self_consumption) {
        // nur der Solar-Anteil der Einspeisung z\u00e4hlt (speist die Batterie ins Netz, sank der Wert sonst f\u00e4lschlich)
        const v0 = S > 1 ? pct(100 * (1 - s2g / S)) : '\u2013';
        chips.push({ ic: 'mdi:solar-power', l: vawT('Eigenverbrauch'), v: v0, t: vawT('Eigenverbrauch') + ' ' + v0 });
      }
      if (I.battery_time) {
        const bcfg = this._c.battery || {};
        let cap = bcfg.capacity;
        if (cap !== undefined && isNaN(Number(cap))) {
          const cst = this._hass && this._hass.states[cap];
          cap = cst ? parseFloat(cst.state) / (cst.attributes.unit_of_measurement === 'Wh' ? 1000 : 1) : NaN;
        }
        cap = Number(cap);
        // Entlade- und Ladegrenze (Zahl in % oder Entit\u00e4t, z. B. number.hub_2000_min_soc / number.hub_2000_soc_set):
        // der Speicher h\u00e4lt dort an, die Restzeit bis 0 % bzw. 100 % w\u00e4re zu lang
        const lim = (v, d) => {
          if (v === undefined || v === null || v === '') return d;
          const x = isNaN(Number(v)) ? this._num(v, 'x') : Number(v);
          return x === null || isNaN(x) ? d : Math.max(0, Math.min(100, x));
        };
        const sMin = lim(bcfg.min_soc, 0);
        const sMax = Math.max(sMin, lim(bcfg.max_soc, 100));
        let t = '';
        if (socAll !== null && cap > 0) {
          if (Bo > 20) t = socAll <= sMin ? vawT('an der Entladegrenze') : vawT('reicht noch {0}', this._fmtDur((((socAll - sMin) / 100) * cap * 1000) / Bo));
          else if (Bi > 20) t = socAll >= sMax ? vawT('an der Ladegrenze') : vawT('voll in {0}', this._fmtDur((((sMax - socAll) / 100) * cap * 1000) / Bi));
          else t = Math.round(socAll) + ' % (Standby)';
        } else if (!(cap > 0)) t = vawT('Kapazit\u00e4t fehlt');
        chips.push({ ic: 'mdi:battery-clock', l: vawT('Akku'), v: t || '\u2013', t: vawT('Akku') + (cap > 0 ? ' ' : ': ') + (t || '\u2013') });
      }
      const co2e = I.co2_entity || (typeof I.co2 === 'string' ? I.co2 : I.co2 && I.co2.entity);
      if (co2e) {
        const cst = this._hass && this._hass.states[co2e];
        const fac = Number(I.co2_factor !== undefined ? I.co2_factor : I.co2 && I.co2.factor !== undefined ? I.co2.factor : 0.2);
        let tx = '\u2013';
        if (cst && cst.state !== 'unknown' && cst.state !== 'unavailable' && !isNaN(parseFloat(cst.state))) {
          const u = String((cst.attributes && cst.attributes.unit_of_measurement) || 'kWh');
          const kwh = parseFloat(cst.state) * (u === 'Wh' ? 0.001 : u === 'MWh' ? 1000 : 1);
          const kg = kwh * (isNaN(fac) ? 0.2 : fac);
          const lang = (this._hass.locale && this._hass.locale.language) || undefined;
          tx = kg >= 1000 ? (kg / 1000).toLocaleString(lang, { maximumFractionDigits: 2 }) + ' t' : kg.toLocaleString(lang, { maximumFractionDigits: kg < 10 ? 1 : 0 }) + ' kg';
        }
        chips.push({ ic: 'mdi:leaf', e: co2e, l: I.co2_name || vawT('CO\u2082 gespart'), v: tx, t: (I.co2_name || vawT('CO\u2082 gespart')) + ' ' + tx });
      }
      (this._st || []).forEach((o, i) => {
        if (o.show.includes('info')) chips.push({ dot: stEv[i].col, st: i + ':-1', l: o.name || vawT('Status'), t: stEv[i].text, sw: this._stSwEnt(o, -1) ? i : null });
      });
      if (gcfg.price) {
        const pst = this._hass && this._hass.states[gcfg.price];
        const u = pst && pst.attributes.unit_of_measurement ? ' ' + pst.attributes.unit_of_measurement : '';
        const pv = (price === null ? '\u2013' : price.toFixed(Math.abs(price) < 1 ? 3 : 2)) + u;
        chips.push({ dot: priceCol, e: gcfg.price, l: vawT('Preis'), v: pv, t: vawT('Preis') + ' ' + pv });
      }
      (Array.isArray(I.items) ? I.items : []).slice(0, 8).forEach((it) => {
        const o = typeof it === 'string' ? { entity: it } : it;
        const ist = o.entity && this._hass && this._hass.states[o.entity];
        chips.push({ ic: o.icon, e: o.entity, l: o.name || (ist && ist.attributes && ist.attributes.friendly_name) || o.entity || '', v: this._extra({ ...o, name: undefined }), t: this._extra(o) });
      });
      // Schaltplan: dieselben Werte als Felder im Schriftfeld, davor das Wetter
      const html = this._tbOn
        ? this._engCells(chips)
        : chips
        .map((q) => `<span class="chip"${q.e ? ` data-e="${esc(q.e)}"` : ''}${q.st ? ` data-st="${q.st}" data-e="x"` : ''}>${q.dot ? `<span class="dot" style="background:${vawEsc(q.dot)}"></span>` : q.ic ? `<ha-icon icon="${esc(q.ic)}"></ha-icon>` : ''}${esc(q.t)}${q.sw !== null && q.sw !== undefined ? `<span class="spw" data-stsw="${q.sw}" title="Schalten"><ha-icon icon="mdi:power"></ha-icon></span>` : ''}</span>`)
        .join('');
      if (html !== this._infoHtml) {
        this._infoHtml = html;
        infoEl.innerHTML = html;
        this._iconFix(infoEl);
      }
    }
  }
}

/* ================= Visueller Editor ================= */
// Hilfsfunktionen f\u00fcr das ha-form-Schema
const vE = (name, label, helper) => ({ name, label, helper, selector: { entity: {} } });
const vT = (name, label, helper) => ({ name, label, helper, selector: { text: {} } });
const vI = (name, label) => ({ name, label, selector: { icon: {} } });
const vB = (name, label, helper) => ({ name, label, helper, selector: { boolean: {} } });
const vN = (name, label, helper, o) => ({ name, label, helper, selector: { number: { mode: 'box', ...(o || {}) } } });
const vG = (...schema) => ({ type: 'grid', name: '', schema });
const vX = (name, title, schema) => ({ type: 'expandable', name, title, schema });
const vF = (label, selector) => ({ label, selector });
const vText = { text: {} };
const vEnt = { entity: {} };
const vMeasure = () => [vG(vE('current', 'Strom (A)'), vE('voltage', 'Spannung (V)')), vG(vE('temperature', 'Temperatur (\u00b0C)'), vN('current_max', 'Strom-Grenze (A)', 'Rot ab hier')) ];
const vLook = () => [
  vG(vT('name', 'Name'), vI('icon', 'Icon')),
  { name: 'size', label: 'Durchmesser dieses Kreises (Schieber, Standard 1)', selector: { number: { mode: 'slider', min: 0.5, max: 1.6, step: 0.05 } } },
  { name: 'font_size', label: 'Schriftgr\u00f6\u00dfe dieses Kreises (Schieber, Standard 1 = automatisch)', selector: { number: { mode: 'slider', min: 0.5, max: 2.5, step: 0.05 } } },
  vB('line_label', 'Wert an der Linie zu diesem Kreis anzeigen'),
  vG(vT('color', 'Farbe', 'Farbcode, z. B. #ff9800'), vT('line_color', 'Linienfarbe'), vT('icon_color', 'Icon-Farbe'), vT('text_color', 'Zahlenfarbe')),
];
const VAW_LOAD_OPTS = [['resistor', 'Widerstand (Zickzack)'], ['resistor_iec', 'Widerstand nach IEC (Rechteck)'], ['socket', 'Steckdose'], ['plug', 'Netzstecker'], ['box', 'Ger\u00e4te-Kasten mit Blitz']];
const VAW_SYM_OPTS = { select: { mode: 'dropdown', options: VAW_LOAD_OPTS.map(([value, label]) => ({ value, label })).concat([{ value: 'board', label: 'Unterverteiler' }, { value: 'car', label: 'Auto / Wallbox' }, { value: 'lamp', label: 'Lampe' }, { value: 'motor', label: 'Motor (Pumpe, L\u00fcfter)' }, { value: 'heat', label: 'Heizung' }, { value: 'meter', label: 'Z\u00e4hler' }]) } };
// Felder f\u00fcr Listeneintr\u00e4ge (Ger\u00e4te, Zonen, Phasen, Panels, Batterien)
const vChildFields = {
  symbol: vF('Symbol im Schaltplan (leer = nach Icon/Name)', VAW_SYM_OPTS),
  size: vF('Durchmesser (Schieber, 0.5 bis 1.6, Standard 1)', { number: { mode: 'slider', min: 0.5, max: 1.6, step: 0.05 } }),
  font_size: vF('Schriftgr\u00f6\u00dfe (Schieber, 0.5 bis 2.5, Standard 1 = automatisch)', { number: { mode: 'slider', min: 0.5, max: 2.5, step: 0.05 } }),
  switch: vF('Schalter (Entit\u00e4t zum Ein-/Ausschalten, z. B. switch.herd)', vEnt),
  switch_confirm: vF('Vor dem Schalten nachfragen', { boolean: {} }),
  current_max: vF('Strom-Grenze (A)', { number: { mode: 'box', min: 0 } }),
  run_above: vF('Bewegt sich ab (W), nur aufgeschnittenes Haus (leer = passend zum Ger\u00e4t)', { number: { mode: 'box', min: 0 } }),
  name: vF('Name', vText),
  power: vF('Leistung (W)', vEnt),
  current: vF('Strom (A)', vEnt),
  voltage: vF('Spannung (V)', vEnt),
  temperature: vF('Temperatur (\u00b0C)', vEnt),
  color: vF('Farbe (z. B. #ff9800, Standard: Farbe des Ger\u00e4ts)', vText),
};
const vDevFields = {
  symbol: vF('Symbol im Schaltplan (leer = nach Icon/Name)', VAW_SYM_OPTS),
  switch: vF('Schalter (Entit\u00e4t zum Ein-/Ausschalten, z. B. switch.herd)', vEnt),
  switch_confirm: vF('Vor dem Schalten nachfragen', { boolean: {} }),
  current_max: vF('Strom-Grenze (A)', { number: { mode: 'box', min: 0 } }),
  run_above: vF('Bewegt sich ab (W), nur aufgeschnittenes Haus (leer = passend zum Ger\u00e4t)', { number: { mode: 'box', min: 0 } }),
  name: vF('Name', vText),
  icon: vF('Icon (mdi:..., my:name oder Bild-URL)', { icon: {} }),
  size: vF('Durchmesser (Schieber, 0.5 bis 1.6, Standard 1)', { number: { mode: 'slider', min: 0.5, max: 1.6, step: 0.05 } }),
  font_size: vF('Schriftgr\u00f6\u00dfe (Schieber, 0.5 bis 2.5, Standard 1 = automatisch)', { number: { mode: 'slider', min: 0.5, max: 2.5, step: 0.05 } }),
  line_label: vF('Wert an der Linie anzeigen', { boolean: {} }),
  no_link: vF('Ohne Verbindungslinie (steht allein, keine Linie zum Haus bzw. zur Zone)', { boolean: {} }),
  power: vF('Leistung (W) \u2013 oder Z\u00e4hlerstand (kWh): wird dann in kWh gezeigt, Punkte nur wenn die Zone aktiv ist', vEnt),
  meter: vF('Als Z\u00e4hlerstand behandeln (sonst automatisch an der Einheit kWh/Wh erkannt)', { boolean: {} }),
  current: vF('Strom (A)', vEnt),
  voltage: vF('Spannung (V)', vEnt),
  temperature: vF('Temperatur (\u00b0C)', vEnt),
  color: vF('Farbe (z. B. #ff9800)', vText),
  children: vF('Unterger\u00e4te (kleine Kreise unter dem Ger\u00e4t, bis 6)', { object: { multiple: true, label_field: 'name', fields: vChildFields } }),
};
const vPhaseFields = {
  size: vF('Durchmesser (Schieber, 0.5 bis 1.6, Standard 1)', { number: { mode: 'slider', min: 0.5, max: 1.6, step: 0.05 } }),
  font_size: vF('Schriftgr\u00f6\u00dfe (Schieber, 0.5 bis 2.5, Standard 1 = automatisch)', { number: { mode: 'slider', min: 0.5, max: 2.5, step: 0.05 } }),
  current_max: vF('Strom-Grenze (A)', { number: { mode: 'box', min: 0 } }),
  name: vF('Name (leer = L1, L2, \u2026)', vText),
  power: vF('Leistung (W)', vEnt),
  current: vF('Strom (A)', vEnt),
  voltage: vF('Spannung (V)', vEnt),
  color: vF('Farbe (z. B. #ff9800)', vText),
};
const vGridPhFields = {
  size: vF('Durchmesser (Schieber, 0.5 bis 1.6, Standard 1)', { number: { mode: 'slider', min: 0.5, max: 1.6, step: 0.05 } }),
  font_size: vF('Schriftgr\u00f6\u00dfe (Schieber, 0.5 bis 2.5, Standard 1 = automatisch)', { number: { mode: 'slider', min: 0.5, max: 2.5, step: 0.05 } }),
  current_max: vF('Strom-Grenze (A)', { number: { mode: 'box', min: 0 } }),
  name: vF('Name (leer = L1, L2, \u2026)', vText),
  power: vF('Leistung (W, positiv = Bezug)', vEnt),
  current: vF('Strom (A)', vEnt),
  voltage: vF('Spannung (V)', vEnt),
  color: vF('Farbe (z. B. #ff9800)', vText),
};
const vPanelFields = {
  name: vF('Name', vText),
  power: vF('Leistung (W)', vEnt),
  current: vF('Strom (A)', vEnt),
  voltage: vF('Spannung (V)', vEnt),
  color: vF('Farbe (z. B. #ff9800)', vText),
};
const vBatFields = {
  name: vF('Name', vText),
  soc: vF('Ladestand (%)', vEnt),
  power: vF('Leistung (W, positiv = Entladen)', vEnt),
  current: vF('Strom (A)', vEnt),
  voltage: vF('Spannung (V)', vEnt),
  temperature: vF('Temperatur (\u00b0C)', vEnt),
  color: vF('Farbe (z. B. #ff9800)', vText),
};
const vStatusFields = {
  size: vF('Durchmesser des Status-Kreises (Schieber 0.5 bis 6, Standard 1; in YAML auch mehr, bis zur Kartenbreite)', { number: { mode: 'slider', min: 0.5, max: 6, step: 0.1 } }),
  font_size: vF('Schriftgr\u00f6\u00dfe (Schieber 0.5 bis 6, Standard 1 = automatisch; der Text passt sich immer dem Kreis an)', { number: { mode: 'slider', min: 0.5, max: 6, step: 0.1 } }),
  name: vF('Name (z. B. Garagentor, Fenster)', vText),
  entity: vF('Sensor / Entit\u00e4t (Tor, Fenster, Rauchmelder, Temperatur ...)', vEnt),
  entities: vF('Mehrere Sensoren (z. B. alle Fenster oder alle Rauchmelder)', { entity: { multiple: true } }),
  show: vF('Wo anzeigen (leer = Kopfzeile)', { select: { multiple: true, mode: 'list', options: [{ value: 'header', label: 'Kopfzeile' }, { value: 'info', label: 'Infozeile' }, { value: 'circles', label: 'Kreise unten (einer pro Sensor)' }] } }),
  at: vF('Abzeichen am Kreis mit diesem Namen (z. B. Garage / Keller)', vText),
  kind: vF('Art (leer = automatisch)', { select: { mode: 'dropdown', options: [{ value: 'garage', label: 'Garagentor' }, { value: 'window', label: 'Fenster' }, { value: 'door', label: 'T\u00fcr' }, { value: 'lock', label: 'Schloss' }, { value: 'smoke', label: 'Rauchmelder' }, { value: 'gas', label: 'Gasmelder' }, { value: 'co', label: 'CO-Melder' }, { value: 'water', label: 'Wassermelder' }, { value: 'problem', label: 'St\u00f6rung / Problem' }, { value: 'motion', label: 'Bewegung' }, { value: 'presence', label: 'Anwesenheit' }, { value: 'light', label: 'Licht' }, { value: 'switch', label: 'Schalter / Steckdose' }, { value: 'temperature', label: 'Temperatur' }, { value: 'humidity', label: 'Luftfeuchtigkeit' }, { value: 'sensor', label: 'Beliebiger Messwert oder Text' }] } }),
  icon: vF('Symbol (leer = passend zur Art)', { icon: {} }),
  icon_open: vF('Symbol im Zustand \u201eoffen/aktiv\u201c (optional)', { icon: {} }),
  open_text: vF('Text bei offen/aktiv (statt \u201eoffen\u201c, \u201eAlarm\u201c ...)', vText),
  closed_text: vF('Text bei zu/normal (statt \u201ezu\u201c, \u201eOK\u201c ...)', vText),
  decimals: vF('Nachkommastellen (Messwerte)', { number: { mode: 'box', min: 0, max: 6 } }),
  warn_above: vF('Messwert: Warnung (orange) \u00fcber', { number: { mode: 'box' } }),
  warn_below: vF('Messwert: Warnung (orange) unter', { number: { mode: 'box' } }),
  alert_above: vF('Messwert: Alarm (rot, blinkend) \u00fcber', { number: { mode: 'box' } }),
  alert_below: vF('Messwert: Alarm (rot, blinkend) unter', { number: { mode: 'box' } }),
  warn_states: vF('Text-Zust\u00e4nde mit Warnung (orange), mehrere m\u00f6glich', { text: { multiple: true } }),
  alert_states: vF('Text-Zust\u00e4nde mit Alarm (rot), mehrere m\u00f6glich', { text: { multiple: true } }),
  warn_after: vF('Rot und blinkend nach (Sekunden offen; bei Rauchmelder usw. sofort)', { number: { mode: 'box', min: 1 } }),
  closed_color: vF('Farbe zu / normal (z. B. #43a047, leer = Standard)', vText),
  open_color: vF('Farbe offen / aktiv / Warnung (z. B. #fb8c00)', vText),
  moving_color: vF('Farbe w\u00e4hrend \u00f6ffnet / schlie\u00dft (leer = wie offen)', vText),
  alert_color: vF('Farbe Alarm (z. B. #e53935)', vText),
  unknown_color: vF('Farbe nicht verf\u00fcgbar (z. B. #888888)', vText),
  hide_closed: vF('Abzeichen nur zeigen, wenn offen', { boolean: {} }),
  invert: vF('Sensor \u201ean\u201c bedeutet zu', { boolean: {} }),
  switch: vF('Schalter-Knopf (Entit\u00e4t, z. B. cover.garagentor; bei einem Sensor derselbe)', vEnt),
  switch_confirm: vF('Vor dem Schalten mit dem Knopf nachfragen', { boolean: {} }),
  toggle: vF('Antippen schaltet (Tor \u00f6ffnen/schlie\u00dfen, Schloss)', { boolean: {} }),
  confirm: vF('Vor dem Schalten nachfragen', { boolean: {} }),
};
const vList = (name, label, fields, labelField) => ({
  name,
  label,
  selector: { object: { multiple: true, label_field: labelField, fields } },
});
const vZoneFields = {
  ...vDevFields,
  frame: vF('Rahmen um Zone und Ger\u00e4te', { boolean: {} }),
  phases: vF('Phasen (kleine Kreise \u00fcber der Zone)', { object: { multiple: true, label_field: 'name', fields: vPhaseFields } }),
  devices: vF('Ger\u00e4te der Zone', { object: { multiple: true, label_field: 'name', fields: vDevFields } }),
};

const VAW_BG_OPTS = [
  ['default', 'Standard (Design von Home Assistant)'],
  ['transparent', 'Transparent'],
  ['dark', 'Dunkel'],
  ['black', 'Schwarz (OLED)'],
  ['light', 'Hell'],
  ['midnight', 'Mitternacht (Verlauf)'],
  ['aurora', 'Polarlicht (Verlauf)'],
  ['sunset', 'Abendrot (Verlauf)'],
  ['ocean', 'Ozean (Verlauf)'],
  ['forest', 'Wald (Verlauf)'],
  ['grid', 'Raster'],
  ['dots', 'Punkte'],
  ['navy', 'Marineblau (Bauplan, Standard beim Schaltplan)'],
  ['color', 'Eigene Farbe'],
  ['gradient', 'Eigener Verlauf'],
  ['image', 'Eigenes Bild'],
];
const VAW_THEMES = {
  neon_night: { background: 'black', circle_style: 'neon', background_animation: 'stars' },
  glass_aurora: { background: 'aurora', circle_style: 'glass', background_animation: 'drift' },
  minimal_light: { background: 'light', circle_style: 'flat' },
  hex_tech: { background: 'midnight', circle_style: 'neon', background_animation: 'drift', node_shape: 'hexagon' },
  cozy_sunset: { background: 'sunset', circle_style: 'glass', node_shape: 'square' },
  ocean_calm: { background: 'ocean', circle_style: 'flat', background_animation: 'drift' },
  blueprint: { background: 'grid', circle_style: 'flat', node_shape: 'square' },
};
const VAW_THEME_OPTS = [['none', 'Keines'], ['neon_night', 'Neon-Nacht'], ['glass_aurora', 'Glas-Polarlicht'], ['minimal_light', 'Minimal hell'], ['hex_tech', 'Hex-Tech'], ['cozy_sunset', 'Gem\u00fctlich (Abendrot)'], ['ocean_calm', 'Ozean ruhig'], ['blueprint', 'Bauplan']];
// Eintrag aus positions: x/y bei jedem Kreis, w/h zusaetzlich beim Zonenrahmen (zf_*)
function vawPosEntry(q) {
  // Linie mit zwei gesetzten Ecken
  if (Array.isArray(q.c1) && Array.isArray(q.c2)) {
    return {
      c1: [Math.round(Number(q.c1[0]) || 0), Math.round(Number(q.c1[1]) || 0)],
      c2: [Math.round(Number(q.c2[0]) || 0), Math.round(Number(q.c2[1]) || 0)],
    };
  }
  const o = { x: Number(q.x) || 0, y: Number(q.y) || 0 };
  if (q.w !== undefined || q.h !== undefined) {
    o.w = Number(q.w) || 0;
    o.h = Number(q.h) || 0;
  }
  return o;
}
function vawPosUsed(q) {
  return !!(q && (q.x || q.y || q.w || q.h || (Array.isArray(q.c1) && Array.isArray(q.c2))));
}

// Sicherheit: Werte aus der Konfiguration landen in HTML, daher immer maskieren (auch Anf\u00fchrungszeichen f\u00fcr Attribute)
// Sonnenhoehe in Grad (Naeherung, auf etwa ein halbes Grad genau)
function vawSunEl(ms, lat, lon) {
  const R = Math.PI / 180;
  const d = ms / 86400000 + 2440587.5 - 2451545;
  const g = (357.529 + 0.98560028 * d) * R;
  const L = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R;
  const e = 23.439 * R;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const H = (280.46061837 + 360.98564736629 * d + lon) * R - ra;
  return Math.asin(Math.sin(lat * R) * Math.sin(dec) + Math.cos(lat * R) * Math.cos(dec) * Math.cos(H)) / R;
}

// Sprache der Karte: Deutsch, wenn Home Assistant auf Deutsch steht, sonst Englisch.
// Die deutschen Texte sind zugleich die Schluessel fuer VAW_EN (am Dateiende).
let VAW_LG = 'de';
function vawLang(h) {
  let l = h && (h.language || (h.locale && h.locale.language));
  if (!l) {
    try {
      const ha = document.querySelector('home-assistant');
      l = (ha && ha.hass && ha.hass.language) || document.documentElement.lang || navigator.language;
    } catch (e) { /* ignorieren */ }
  }
  VAW_LG = /^(de|gsw|bar|lb|nds)\b/i.test(String(l || 'de')) ? 'de' : 'en';
  return VAW_LG;
}
// Text in der Sprache der Karte; {0}, {1} ... sind Platzhalter fuer die weiteren Angaben
function vawT(t, ...a) {
  const q = VAW_LG === 'en' && Object.prototype.hasOwnProperty.call(VAW_EN, t) ? VAW_EN[t] : t;
  return a.length ? q.replace(/\{(\d)\}/g, (m, i) => (a[i] === undefined ? m : a[i])) : q;
}
// Editor-Schema samt verschachtelten Feldern und Auswahllisten uebersetzen (je Sprache einmal)
function vawTr(o) {
  if (Array.isArray(o)) return o.map(vawTr);
  if (!o || typeof o !== 'object') return o;
  const r = {};
  Object.keys(o).forEach((k) => { r[k] = ['label', 'title', 'helper'].includes(k) && typeof o[k] === 'string' ? vawT(o[k]) : vawTr(o[k]); });
  return r;
}

function vawEsc(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Farbwerte: nur harmlose Zeichen (Namen, #hex, rgb()/hsl()/var()/Verl\u00e4ufe); alles andere wird verworfen
function vawSafeCss(v) {
  return typeof v === 'string' && v.length <= 300 && /^[#\w(),.%\s/+-]+$/.test(v);
}

// Konfiguration vor der Verwendung s\u00e4ubern: unsichere Farben und Icon-Angaben entfernen
function vawClean(o, pk) {
  if (Array.isArray(o)) return o.map((x) => vawClean(x, pk));
  if (o && typeof o === 'object') {
    const r = {};
    Object.keys(o).forEach((k) => {
      const v = o[k];
      if (typeof v === 'string') {
        if (/colou?r|gradient|^(fill|stroke)$/i.test(k) || (k === 'background' && v.indexOf('(') >= 0)) {
          if (!vawSafeCss(v)) return;
        } else if (/icon/i.test(k) || pk === 'custom_icons' || k === 'url') {
          if (/["'<>`\\\s]/.test(v) || v.length > 500) return;
        }
      }
      r[k] = vawClean(v, k);
    });
    return r;
  }
  return o;
}

// Funken: leuchtender Kopf mit flimmerndem Schweif; Tropfen: Wassertropfen mit Glanzpunkt (Farbe kommt vom umgebenden Element)
function vawSpark(i) {
  const d = (0.7 + 0.35 * (i % 3)).toFixed(2);
  return '<circle r="8" opacity="0.2"><animate attributeName="r" values="6;9;6" dur="' + d + 's" repeatCount="indefinite"/></circle>'
    + '<circle r="3.6"/><circle cx="-6" cy="1.6" r="2.4" opacity="0.65"/><circle cx="-11" cy="-1.6" r="1.8" opacity="0.4"/>'
    + '<circle cx="-16" cy="1" r="1.2" opacity="0.22"><animate attributeName="opacity" values="0.1;0.35;0.1" dur="' + d + 's" repeatCount="indefinite"/></circle>'
    + '<circle cx="-3" cy="-4.6" r="1" opacity="0.5"><animate attributeName="opacity" values="0;0.8;0" dur="' + d + 's" repeatCount="indefinite"/></circle>';
}

function vawDrop() {
  return '<path d="M-9,0 C-4,-1.2 -1,-4.6 3,-4.6 C6.4,-4.6 8.4,-2.4 8.4,0 C8.4,2.4 6.4,4.6 3,4.6 C-1,4.6 -4,1.2 -9,0Z"/><circle cx="4.2" cy="-1.8" r="1.3" fill="#fff" opacity="0.55"/>';
}

function vawMk(kind, s) {
  if (kind === 'arrow') return `M${(-s * 1.2).toFixed(1)},${(-s * 0.95).toFixed(1)} L${(s * 1.4).toFixed(1)},0 L${(-s * 1.2).toFixed(1)},${(s * 0.95).toFixed(1)} L${(-s * 0.5).toFixed(1)},0 Z`;
  return `M0,${(-s * 1.15).toFixed(1)} L${(s * 1.15).toFixed(1)},0 L0,${(s * 1.15).toFixed(1)} L${(-s * 1.15).toFixed(1)},0 Z`;
}
function vawRnd(seed) {
  let x = seed;
  return () => {
    x = (x * 16807) % 2147483647;
    return x / 2147483647;
  };
}
function vawSparkEnts(n) {
  const cfg = n.cfg || {};
  const f = (x) => (x && typeof x === 'object' ? x.entity : x);
  const ik = n.key === 'grid' ? 'import_power' : n.key === 'battery' ? 'discharge_power' : null;
  const ok = n.key === 'grid' ? 'export_power' : n.key === 'battery' ? 'charge_power' : null;
  const a = ik && f(cfg[ik]);
  const b = ok && f(cfg[ok]);
  const out = [];
  if (a || b) {
    if (typeof a === 'string') out.push({ e: a, s: 1 });
    if (typeof b === 'string') out.push({ e: b, s: -1 });
  } else {
    const p = f(cfg.power);
    if (typeof p === 'string') out.push({ e: p, s: n.key === 'battery' && cfg.invert ? -1 : 1 });
  }
  return out;
}
// Formen: Kreis, abgerundetes Viereck, Sechseck. Ringe (Fortschritt) folgen derselben Form.
function vawShapeEl(shape, cx, cy, r, attrs) {
  if (shape === 'square') {
    const h = r * 0.92;
    return `<rect x="${(cx - h).toFixed(1)}" y="${(cy - h).toFixed(1)}" width="${(2 * h).toFixed(1)}" height="${(2 * h).toFixed(1)}" rx="${(r * 0.3).toFixed(1)}" ${attrs}/>`;
  }
  if (shape === 'hexagon') {
    const R = r * 1.04;
    const pts = [0, 60, 120, 180, 240, 300].map((a) => `${(cx + R * Math.cos((a * Math.PI) / 180)).toFixed(1)},${(cy + R * Math.sin((a * Math.PI) / 180)).toFixed(1)}`).join(' ');
    return `<polygon points="${pts}" stroke-linejoin="round" ${attrs}/>`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r}" ${attrs}/>`;
}
// Inhalt eines Status-Kreises aufteilen: Symbol oben, Text darunter. Beides bleibt innerhalb
// der Form (Kreis, Viereck, Sechseck) und ueberschneidet sich nie. r = Radius, f = gewuenschte
// Schriftgroesse, w1 = Textbreite bei Schriftgroesse 1. Wird es eng, schrumpft zuerst das Symbol
// (bis auf ein Drittel der Hoehe), danach die Schrift. Werte relativ zur Kreismitte.
function vawStLay(shape, r, f, w1) {
  const sq = shape === 'square';
  const hx = shape === 'hexagon';
  const E = sq ? 0.92 * r : hx ? 0.9 * r : r; // halbe Hoehe der Form
  // halbe Breite der Form auf Hoehe dy
  const halfW = (dy) => {
    const a = Math.abs(dy);
    if (sq) {
      const h = 0.92 * r;
      const rx = 0.3 * r;
      if (a <= h - rx) return h;
      const u = a - (h - rx);
      return h - rx + Math.sqrt(Math.max(0, rx * rx - u * u));
    }
    if (hx) return Math.max(0, 1.04 * r - a / Math.sqrt(3));
    return Math.sqrt(Math.max(0, r * r - a * a));
  };
  const pad = Math.max(2.5, 0.12 * r); // Abstand zum Rand (Strich eingerechnet)
  const gap = Math.max(2, 0.12 * r); // Abstand Symbol - Text
  const H = 2 * (E - pad); // nutzbare Hoehe
  const ASC = 0.76; // Oberkante bis Grundlinie (Ziffern, Grossbuchstaben, Umlaute)
  const TH = 1.0; // Hoehe der Textzeile inkl. Unterlaenge (g, p, y)
  const isMin = H / 3;
  const isMax = Math.max(isMin, 0.75 * r);
  const w = Number(w1) || 0;
  // Symbol (Groesse is) und Text (Schrift fs) als Block mittig uebereinander
  const place = (is, fs) => {
    const B = is + gap + TH * fs;
    const top = -B / 2;
    const tTop = top + is + gap;
    const tBot = tTop + TH * fs;
    const avail = 2 * (Math.min(halfW(tTop), halfW(tBot)) - pad);
    return { ok: B <= H + 1e-6 && w * fs <= avail + 0.05, L: { iy: top + is / 2, is, ty: tTop + ASC * fs, fs } };
  };
  // 1. Schrift so gross wie gewuenscht, solange sie neben dem kleinsten Symbol Platz hat
  let fs = Math.max(1, Number(f) || 9);
  if (!place(isMin, fs).ok) {
    let lo = 1;
    let hi = fs;
    for (let k = 0; k < 24; k++) {
      const m = (lo + hi) / 2;
      if (place(isMin, m).ok) lo = m;
      else hi = m;
    }
    fs = lo;
  }
  // 2. Symbol so gross wie moeglich bei dieser Schrift (hoechstens 3/4 des Radius)
  let is = isMin;
  if (place(isMax, fs).ok) is = isMax;
  else {
    let hi = isMax;
    for (let k = 0; k < 24; k++) {
      const m = (is + hi) / 2;
      if (place(m, fs).ok) is = m;
      else hi = m;
    }
  }
  return place(is, fs).L;
}
function vawRingLen(shape, r, off) {
  if (shape === 'square') {
    const h = r * 0.92 + off;
    const rx = r * 0.3 + off;
    return 8 * (h - rx) + 2 * Math.PI * rx;
  }
  if (shape === 'hexagon') return 6 * (r * 1.04 + off / 0.866);
  return 2 * Math.PI * (r + off);
}
// SVG-Pfad (absolute Befehle M, L, H, V, Q, C, Z) als dichte Punktfolge, etwa alle 3 px ein Punkt
function vawPathPts(d) {
  const pts = [];
  const t = String(d || '').match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const num = () => Number(t[i++]);
  const seg = (fx, n) => {
    for (let k = 1; k <= n; k++) pts.push(fx(k / n));
  };
  const lineTo = (x, y) => {
    const x0 = cx;
    const y0 = cy;
    seg((u) => [x0 + (x - x0) * u, y0 + (y - y0) * u], Math.max(1, Math.ceil(Math.hypot(x - x0, y - y0) / 3)));
    cx = x;
    cy = y;
  };
  let guard = 0;
  while (i < t.length && guard++ < 100000) {
    if (/[A-Za-z]/.test(t[i])) cmd = t[i++];
    if (cmd === 'M') {
      cx = num();
      cy = num();
      sx = cx;
      sy = cy;
      pts.push([cx, cy]);
      cmd = 'L';
    } else if (cmd === 'L') lineTo(num(), num());
    else if (cmd === 'H') lineTo(num(), cy);
    else if (cmd === 'V') lineTo(cx, num());
    else if (cmd === 'Q') {
      const x0 = cx;
      const y0 = cy;
      const qx = num();
      const qy = num();
      const x = num();
      const y = num();
      const n = Math.max(6, Math.ceil((Math.hypot(qx - x0, qy - y0) + Math.hypot(x - qx, y - qy)) / 3));
      seg((u) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * qx + u * u * x, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * qy + u * u * y], n);
      cx = x;
      cy = y;
    } else if (cmd === 'C') {
      const x0 = cx;
      const y0 = cy;
      const ax = num();
      const ay = num();
      const bx = num();
      const by = num();
      const x = num();
      const y = num();
      const n = Math.max(6, Math.ceil((Math.hypot(ax - x0, ay - y0) + Math.hypot(bx - ax, by - ay) + Math.hypot(x - bx, y - by)) / 3));
      const b3 = (p0, p1, p2, p3, u) => (1 - u) ** 3 * p0 + 3 * (1 - u) ** 2 * u * p1 + 3 * (1 - u) * u * u * p2 + u ** 3 * p3;
      seg((u) => [b3(x0, ax, bx, x, u), b3(y0, ay, by, y, u)], n);
      cx = x;
      cy = y;
    } else if (cmd === 'Z' || cmd === 'z') {
      lineTo(sx, sy);
      cmd = '';
    } else i++; // unbekannter Befehl: \u00fcberspringen
  }
  return pts.filter((q) => isFinite(q[0]) && isFinite(q[1]));
}

function vawRingEl(shape, cx, cy, r, off, attrs) {
  if (shape === 'square') {
    const h = r * 0.92 + off;
    const rx = r * 0.3 + off;
    const x0 = cx - h, x1 = cx + h, y0 = cy - h, y1 = cy + h;
    const d = `M${cx.toFixed(1)},${y0.toFixed(1)} H${(x1 - rx).toFixed(1)} A${rx.toFixed(1)},${rx.toFixed(1)} 0 0 1 ${x1.toFixed(1)},${(y0 + rx).toFixed(1)} V${(y1 - rx).toFixed(1)} A${rx.toFixed(1)},${rx.toFixed(1)} 0 0 1 ${(x1 - rx).toFixed(1)},${y1.toFixed(1)} H${(x0 + rx).toFixed(1)} A${rx.toFixed(1)},${rx.toFixed(1)} 0 0 1 ${x0.toFixed(1)},${(y1 - rx).toFixed(1)} V${(y0 + rx).toFixed(1)} A${rx.toFixed(1)},${rx.toFixed(1)} 0 0 1 ${(x0 + rx).toFixed(1)},${y0.toFixed(1)} Z`;
    return `<path d="${d}" ${attrs}/>`;
  }
  if (shape === 'hexagon') {
    const R = r * 1.04 + off / 0.866;
    const a = R * 0.866;
    const P = (dx, dy) => `${(cx + dx).toFixed(1)},${(cy + dy).toFixed(1)}`;
    const d = `M${P(0, -a)} L${P(R / 2, -a)} L${P(R, 0)} L${P(R / 2, a)} L${P(-R / 2, a)} L${P(-R, 0)} L${P(-R / 2, -a)} Z`;
    return `<path d="${d}" stroke-linejoin="round" ${attrs}/>`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r + off}" ${attrs}${/stroke-dasharray/.test(attrs) ? ` transform="rotate(-90 ${cx} ${cy})"` : ''}/>`;
}
// Schaltplan-Symbole (Mitte 0,0; Strich in currentColor). Angelehnt an die Schaltzeichen nach IEC 60617.
const VAW_ENG_SYM = {
  // PV-Modul schraeg in Draufsicht, daneben die Sonne
  pv: '<path d="M-26,0 H-21 M21,0 H26"/><path d="M-21,12 L-13,-10 H21 L13,12 Z"/><path d="M-17,1 H17 M-1.7,-10 L-9.7,12 M9.7,-10 L1.7,12"/><circle cx="-24" cy="-24" r="4.5"/><path d="M-24,-33 V-31 M-24,-17 V-15 M-33,-24 H-31 M-17,-24 H-15 M-30.4,-30.4 L-29,-29 M-19,-19 L-17.6,-17.6 M-30.4,-17.6 L-29,-19 M-19,-29 L-17.6,-30.4"/>',
  // Akku-Block: die vier Balken zeigen den Ladestand (class lv, beim Laden blinkt der naechste)
  battery: '<path d="M-30,0 H-22 M23,0 H30"/><rect x="-22" y="-12" width="41" height="24" rx="3"/><rect x="19" y="-5" width="4" height="10" rx="1"/><g stroke="none" fill="currentColor"><rect class="lv" x="-18.5" y="-8.5" width="7" height="17" rx="1" opacity="0.3"/><rect class="lv" x="-9.5" y="-8.5" width="7" height="17" rx="1" opacity="0.3"/><rect class="lv" x="-0.5" y="-8.5" width="7" height="17" rx="1" opacity="0.3"/><rect class="lv" x="8.5" y="-8.5" width="7" height="17" rx="1" opacity="0.3"/></g>',
  inverter: '<rect x="-24" y="-24" width="48" height="48"/><path d="M-24,24 L24,-24 M-17,-15 H-6 M-17,-10 H-6 M5,13 Q8,8 11,13 T17,13"/>',
  pylon: '<path d="M0,-27 L-10,24 M0,-27 L10,24 M-15,-17 H15 M-11,-8 H11 M-15,-17 V-13 M15,-17 V-13 M-11,-8 V-4 M11,-8 V-4 M-4.1,-6 L7.3,10 M4.1,-6 L-7.3,10 M-7.3,10 L10,24 M7.3,10 L-10,24"/>',
  house: '<path d="M-22,-1 L0,-21 L22,-1 M-17,-5 V21 H17 V-5 M-5,21 V9 H5 V21"/>',
  // Stromzaehler: Anzeige, Zaehlerscheibe, Klemmen
  meter: '<path d="M-28,0 H-18 M18,0 H28"/><rect x="-18" y="-21" width="36" height="42" rx="3"/><rect x="-12" y="-15" width="24" height="10" rx="1"/><path d="M-9,-10 H-6 M-3,-10 H0 M3,-10 H6"/><circle cx="0" cy="6" r="5"/><path d="M0,6 L3.5,2.5 M-10,16 V18 M-4,16 V18 M4,16 V18 M10,16 V18"/>',
  // Unterverteiler (Sicherungskasten) fuer Zonen
  board: '<path d="M-28,0 H-20 M20,0 H28"/><rect x="-20" y="-20" width="40" height="40" rx="2"/><rect x="-14" y="-14" width="5" height="11" rx="0.8"/><rect x="-6.5" y="-14" width="5" height="11" rx="0.8"/><rect x="1" y="-14" width="5" height="11" rx="0.8"/><rect x="8.5" y="-14" width="5" height="11" rx="0.8"/><rect x="-14" y="3" width="5" height="11" rx="0.8"/><rect x="-6.5" y="3" width="5" height="11" rx="0.8"/><rect x="1" y="3" width="5" height="11" rx="0.8"/><path d="M-11.5,-10 V-7 M-4,-10 V-7 M3.5,-10 V-7 M11,-10 V-7 M-11.5,7 V10 M-4,7 V10 M3.5,7 V10"/>',
  car: '<path d="M-22,8 V1 L-15,-1 L-9,-8 H8 L14,-1 L21,1 V8 M16,8 H21 M7,8 H-7 M-17,8 H-22"/><circle cx="-12" cy="8" r="4.5"/><circle cx="11.5" cy="8" r="4.5"/><path d="M3,-27 L-2,-19 H3 L-1,-12"/>',
  resistor: '<path d="M-26,0 H-15 L-12.5,-6 L-7.5,6 L-2.5,-6 L2.5,6 L7.5,-6 L12.5,6 L15,0 H26"/>',
  resistor_iec: '<path d="M-26,0 H-14 M14,0 H26"/><rect x="-14" y="-6" width="28" height="12" rx="0.5"/>',
  socket: '<path d="M-26,0 H-11"/><path d="M1,-11 A11,11 0 0 0 1,11"/><path d="M5,-13 V13 M5,0 H26"/>',
  plug: '<path d="M-26,0 H-15"/><path d="M-15,-6 Q-15,-11 -10,-11 H2 V11 H-10 Q-15,11 -15,6 Z"/><path d="M2,-5 H10 M2,5 H10"/>',
  box: '<path d="M-26,0 H-15 M15,0 H26"/><rect x="-15" y="-11" width="30" height="22" rx="2"/><path d="M2,-8 L-4,1 H1 L-2,8 L5,-2 H0 Z"/>',
  lamp: '<circle r="10"/><path d="M-7,-7 L7,7 M7,-7 L-7,7 M-24,0 H-10 M10,0 H24"/>',
  motor: '<circle r="11"/><path d="M-24,0 H-11 M11,0 H24 M-5,4 V-4 L0,1.5 L5,-4 V4"/>',
  heat: '<rect x="-15" y="-7" width="30" height="14"/><path d="M-26,0 H-15 M15,0 H26 M-9,-7 V7 M-3,-7 V7 M3,-7 V7 M9,-7 V7"/>',
};
// Grundsymbole fuer Verbraucher (engineer.load_symbol)
const VAW_ENG_LOADS = ['resistor', 'resistor_iec', 'socket', 'plug', 'box'];
const VAW_LAY_OPTS = [{ value: 'horizontal', label: 'Waagrecht' }, { value: 'vertical', label: 'Senkrecht' }, { value: 'engineer', label: 'Engineer (Schaltplan)' }, { value: 'house', label: 'Haus (3D-Zeichnung)' }];
const VAW_LAY_VIEW_OPTS = VAW_LAY_OPTS.concat([{ value: 'orientation', label: 'Je nach Ausrichtung des Fensters' }]);
const VAW_SCHEMA = [
  vX('', 'Karte: Titel, Layout, Bedienung', [
    vT('title', 'Titel', 'Erscheint links oben in der Karte'),
    vG(vE('date', 'Datum-Sensor', 'z. B. sensor.date'), vE('time', 'Uhrzeit-Sensor', 'z. B. sensor.time')),
    vB('time_seconds', 'Uhrzeit mit Sekunden anzeigen'),
    vN('datetime_size', 'Gr\u00f6\u00dfe von Datum und Uhrzeit', '1 = normal, 0.5 bis 4 (in YAML bis 6)', { mode: 'slider', min: 0.5, max: 4, step: 0.1 }),
  vSel('layout', 'Layout', [['horizontal', 'Waagrecht'], ['vertical', 'Senkrecht (baut sich nach unten auf)'], ['engineer', 'Engineer (Schaltplan mit Symbolen und Schriftfeld)'], ['house', 'Haus (3D-Zeichnung mit Dach, Speicher, Netz und Auto)'], ['orientation', 'Je nach Ausrichtung des Fensters']]),
    vG(vSel('layout_v', 'Fenster hochkant', [['horizontal', 'Waagrecht'], ['vertical', 'Senkrecht'], ['engineer', 'Engineer (Schaltplan)'], ['house', 'Haus (3D-Zeichnung)']]), vSel('layout_h', 'Fenster quer', [['horizontal', 'Waagrecht'], ['vertical', 'Senkrecht'], ['engineer', 'Engineer (Schaltplan)'], ['house', 'Haus (3D-Zeichnung)']])),
    vSel('compact', 'Kompakter Modus', [['off', 'Aus'], ['auto', 'Automatisch bei schmaler Karte'], ['on', 'Immer']]),
    vB('fullscreen_button', 'Vollbild-Knopf anzeigen'),
    vB('zoom', 'Zoomen und Verschieben (Strg + Mausrad, Pinch, Kn\u00f6pfe + / \u2212)'),
  ]),
  vX('', 'Ansichten (Tabs)', [
    vList('views', 'Ansichten (Tabs, ab 2 Eintr\u00e4gen sichtbar)', {
      name: vF('Name', vText),
      icon: vF('Icon', { icon: {} }),
      layout: vF('Layout dieser Ansicht (leer = wie die Karte)', { select: { mode: 'dropdown', options: VAW_LAY_VIEW_OPTS } }),
      layout_v: vF('… dabei Fenster hochkant', { select: { mode: 'dropdown', options: VAW_LAY_OPTS } }),
      layout_h: vF('… dabei Fenster quer', { select: { mode: 'dropdown', options: VAW_LAY_OPTS } }),
      show: vF('Nur zeigen (leer = alles): grid, solar, battery, devices, rest, status, status_circles, status_chips, zones, home oder ein Zonen-Name. Nur Status gew\u00e4hlt = ohne Haus und Energiefluss', { select: { multiple: true, custom_value: true, options: [{ value: 'grid', label: 'Netz' }, { value: 'solar', label: 'Solar' }, { value: 'battery', label: 'Batterie' }, { value: 'zones', label: 'Alle Zonen' }, { value: 'devices', label: 'Ger\u00e4te' }, { value: 'rest', label: 'Sammelkreis Rest' }, { value: 'status', label: 'Status: Kreise und Chips' }, { value: 'status_circles', label: 'Status: nur die Kreise unten' }, { value: 'status_chips', label: 'Status: nur die Chips oben' }, { value: 'car', label: 'Auto (Haus-Ansicht)' }, { value: 'home', label: 'Haus (bei nur Status: Haus trotzdem zeigen)' }] } }),
    }, 'name'),
    vT('default_view', 'Startansicht (Name; leer = erste)'),
  ]),
  vX('', 'Layout-Assistent und Zeitreise', [
    vB('layout_assistant', 'Layout-Assistent (Kreise per Ziehen verschieben, Knopf oben rechts)'),
    vT('layout_id', 'Layout-ID (Speicherplatz der Positionen)', 'Nur nötig bei mehreren Karten ohne Titel: jede bekommt einen eigenen Namen. Bisherige Positionen werden beim ersten Setzen übernommen.'),
    vB('time_travel', 'Zeitreise-Regler (Uhr-Knopf oben rechts)'),
    vN('time_travel_hours', 'Zeitreise: wie viele Stunden zur\u00fcck (1 \u2013 168, Standard 24)', undefined, { min: 1, max: 168, step: 1 }),
  ]),
  vX('grid', 'Netz', [
    vE('power', 'Leistung (ein Sensor)', 'Positiv = Bezug, negativ = Einspeisung. Alternativ unten getrennt eintragen.'),
    vG(vE('import_power', 'Bezug (W)'), vE('export_power', 'Einspeisung (W)')),
    ...vMeasure(),
    vE('frequency', 'Netzfrequenz (Hz)'),
    vE('price', 'Strompreis-Sensor', 'Erscheint als Chip in der Infozeile'),
    vG(vN('price_low', 'G\u00fcnstig bis (gr\u00fcn)'), vN('price_high', 'Teuer ab (rot)')),
    vB('price_circle', 'Rand des Netz-Kreises nach Preis f\u00e4rben'),
    ...vLook(),
    vG(vT('import_color', 'Farbe bei Bezug'), vT('export_color', 'Farbe bei Einspeisung')),
    vList('phases', 'Phasen L1/L2/L3 (kleine Kreise, bis 6)', vGridPhFields, 'name'),
    vX('peak', '15-Minuten-Spitze (Netzentgelte)', [
      vE('max', 'Monatsmaximum'),
      vE('live', 'Aktuelle Viertelstunde (live)'),
      vE('last', 'Letzte Viertelstunde'),
      vE('min', 'Untergrenze (Mindestleistung)', 'Nur Haus-Ansicht: darunter warnt der Spitzenw\u00e4chter nie'),
      vG(vN('warn_at', 'Warnung ab (%)', 'Standard 90', { min: 1, max: 100 }), vT('name', 'Beschriftung', 'Standard: Spitze 15 min')),
      vG(vT('ok_color', 'Farbe OK'), vT('warn_color', 'Farbe Warnung'), vT('alert_color', 'Farbe Alarm')),
    ]),
    vX('meter', 'Z\u00e4hlerst\u00e4nde (kWh)', [
      vE('import', 'Z\u00e4hlerstand Bezug'),
      vE('export', 'Z\u00e4hlerstand Einspeisung'),
      vG(vT('import_name', 'Beschriftung Bezug'), vT('export_name', 'Beschriftung Einspeisung')),
      vN('decimals', 'Nachkommastellen', 'Standard 1', { min: 0, max: 3 }),
    ]),
  ]),
  vX('solar', 'Solar', [
    vE('power', 'Leistung', 'Leer lassen: Summe der Panels'),
    vN('max_power', 'Installierte Leistung (W) f\u00fcr den Auslastungs-Ring', 'Leer = kein Ring', { min: 0, step: 100 }),
    ...vMeasure(),
    ...vLook(),
    vList('children', 'Einzelne Panels (bis 10, kleine Kreise)', vPanelFields, 'power'),
  ]),
  vX('battery', 'Batterie', [
    vE('power', 'Leistung (ein Sensor)', 'Positiv = Entladen'),
    vG(vE('discharge_power', 'Ausgangsleistung (Entladen)'), vE('charge_power', 'Eingangsleistung (Laden)')),
    vB('invert', 'Richtung des einzelnen Leistungssensors umkehren'),
    vE('soc', 'Ladestand (SOC)'),
    vB('soc_in_circle', 'Ladestand im Kreis statt als kleiner Kreis'),
    vB('soc_icon', 'Icon passt sich dem Ladestand an'),
    vB('soc_ring', 'Ring mit dem Ladestand um die Batterie'),
    vE('capacity', 'Kapazit\u00e4t (kWh)', 'Sensor, oder Zahl direkt in der YAML (z. B. 10)'),
    vG(vE('min_soc', 'Entladegrenze (%) f\u00fcr die Restlaufzeit', 'Entit\u00e4t (z. B. number.hub_2000_min_soc) oder Zahl in der YAML, Standard 0'), vE('max_soc', 'Ladegrenze (%) f\u00fcr \u201evoll in\u201c', 'Entit\u00e4t (z. B. number.hub_2000_soc_set) oder Zahl in der YAML, Standard 100')),
    ...vMeasure(),
    ...vLook(),
    vG(vT('charge_color', 'Farbe beim Laden'), vT('discharge_color', 'Farbe beim Entladen')),
    vB('grid_to_battery', 'Netzbezug darf auch die Batterie laden (Punkte)'),
    vList('children', 'Einzelne Batterien (bis 10, kleine Kreise)', vBatFields, 'soc'),
  ]),
  vX('home', 'Haus', [
    vE('power', 'Leistung', 'Leer lassen: Summe aus Netz, Solar und Batterie'),
    ...vMeasure(),
    ...vLook(),
    vB('ring', 'Au\u00dfenring mit den Anteilen der Zonen/Ger\u00e4te'),
  ]),
  vX('inverter', 'Wechselrichter (nur Schaltplan)', [
    vE('power', 'AC-Leistung (W)', 'Leer lassen: Solar + Entladen \u2212 Laden'),
    vT('name', 'Name', 'Standard: Wechselrichter'),
    vB('hide', 'Kein Wechselrichter-Symbol (Quellen direkt an der Schiene)'),
  ]),
  vX('car', 'Auto (nur Haus-Ansicht)', [
    vG(vE('soc', 'Ladestand (%)'), vE('power', 'Ladeleistung (W)', 'Z\u00e4hlt zum Hausverbrauch, wie ein Ger\u00e4t')),
    vG(vE('plugged', 'Angesteckt', 'Zeigt das Ladekabel auch ohne Leistung'), vE('range', 'Reichweite')),
    vG(vE('remaining', 'Restladezeit', 'Minuten, Stunden oder Zeitpunkt; zeigt beim Laden \u201evoll um \u2026\u201c'), vN('capacity', 'Akkugr\u00f6\u00dfe (kWh)', 'Sch\u00e4tzt das Ladeende, wenn keine Restladezeit da ist', { min: 1, max: 250, step: 0.1 })),
    vG(vN('target_soc', 'Ladeziel (%)', 'Standard 100', { min: 1, max: 100, step: 1 }), vE('updated', 'Letzte Aktualisierung', 'Zeitpunkt-Sensor oder ein Wert des Autos, z. B. der Ladestand; zeigt \u201eaktualisiert \u2026\u201c')),
    vG(vT('name', 'Name', 'Standard: Auto'), vT('color', 'Farbe der Leitung', 'Farbcode, z. B. #26a69a')),
    vG(vE('person', 'Nur zeigen, wenn zuhause', 'Person, Tracker oder zone.home; bei Ladeleistung immer sichtbar. Leer = immer'), vT('body_color', 'Lackfarbe', 'Farbcode, z. B. #8d97a5')),
    vG(vSel('away', 'Wenn das Auto weg ist (Haus-Ansicht)', [['hide', 'Ausblenden'], ['road', 'Auf der Stra\u00dfe, mit Nadel und Ladestand'], ['outline', 'Umriss am Platz, mit Nadel und Ladestand']]), vE('distance', 'Entfernung', 'Tracker oder Person mit Standort, oder ein Sensor in km')),
    vG(vE('current', 'Strom (A)'), vE('voltage', 'Spannung (V)')),
    vG(vE('switch', 'Schalter (Knopf an der Beschriftung)'), vB('switch_confirm', 'Vor dem Schalten nachfragen')),
  ]),
  vX('house', 'Haus-Ansicht (Layout Haus)', [
    vSel('devices', 'Ger\u00e4te zeigen', [['none', 'Nicht zeigen'], ['cutaway', 'Aufgeschnittenes Haus (Ger\u00e4te in den Zimmern)'], ['list', 'Liste oben links, nach Verbrauch sortiert'], ['tiles', 'Kacheln unter dem Haus, mit Schaltern'], ['cutaway+tiles', 'Aufgeschnittenes Haus und Kacheln']]),
    vB('picker', 'Auswahlknopf auf der Karte (jeder Browser merkt sich die Wahl)'),
    vB('motion', 'Ger\u00e4te bewegen sich, solange sie laufen (nur aufgeschnittenes Haus)'),
    vG(vE('vacuum', 'Saugroboter', 'F\u00e4hrt im aufgeschnittenen Haus, solange er reinigt'), vN('vacuum_floor', 'Stockwerk des Saugroboters', 'Standard 0 = Erdgeschoss', { min: 0, max: 3, step: 1 })),
    vN('panels', 'Anzahl Module am Dach', 'Standard 8. Ab 2 eingetragenen Panels (Solar) gilt deren Anzahl, dann leuchtet jedes einzeln', { min: 1, max: 24, step: 1 }),
    vB('windows', 'Licht im Haus (Fenster leuchten, wenn es draussen dunkel ist)'),
    vG(vE('person', 'Licht nur, wenn zuhause', 'Person, Tracker oder zone.home; leer = immer'), vE('weather', 'Wetter f\u00fcr das Licht', 'Leer = Wetter-Hintergrund der Karte')),
    vB('garden', 'Garten zeigen (B\u00e4ume und Details)'),
    vSel('seasons', 'Jahreszeiten', [['auto', 'Automatisch nach Datum'], ['off', 'Aus'], ['spring', 'Immer Fr\u00fchling'], ['summer', 'Immer Sommer'], ['autumn', 'Immer Herbst'], ['winter', 'Immer Winter']]),
    vG(vSel('snow', 'Schnee', [['auto', 'Automatisch nach dem Wetter'], ['off', 'Aus'], ['always', 'Immer']]), vSel('christmas', 'Weihnachten', [['auto', '1. Dezember bis 6. J\u00e4nner'], ['off', 'Aus'], ['always', 'Immer']])),
    vB('peak_guard', 'Spitzenw\u00e4chter am Mast (braucht die 15-Minuten-Spitze beim Netz)'),
    vX('garage', 'Tiefgarage mit Tor', [
      vG(vE('entity', 'Zustand des Tors', 'Sensor, Kontakt oder cover (offen, zu, \u00f6ffnet, schlie\u00dft)'), vE('switch', 'Tor bewegen beim Antippen', 'Schalter, Taste, Skript oder cover; leer = nur Verlauf \u00f6ffnen')),
      vB('confirm', 'Vor dem Bewegen nachfragen'),
      vG(vT('name', 'Name', 'Standard: Garage'), vN('travel_time', 'Laufzeit des Tors (s)', 'Standard 10', { min: 1, max: 120, step: 1 })),
      vG(vT('closed_color', 'Leuchte bei zu', 'Standard rot'), vT('open_color', 'Leuchte bei offen', 'Standard gr\u00fcn'), vT('moving_color', 'Leuchte beim Fahren', 'Standard orange')),
    ]),
    vG(vT('wall_color', 'Farbe der W\u00e4nde', 'Leer = passend zum Design'), vT('roof_color', 'Farbe des Dachs', 'Leer = passend zum Design')),
  ]),
  vX('engineer', 'Schaltplan (Layout Engineer)', [
    vB('title_block', 'Schriftfeld unter dem Plan (Titel, Datum, Uhrzeit, in Betrieb, autark, Wetter, Infozeile)'),
    vSel('load_symbol', 'Symbol der Verbraucher (einzeln \u00e4nderbar beim Ger\u00e4t)', VAW_LOAD_OPTS),
    vE('weather', 'Wetter im Schriftfeld', 'Leer = Wetter-Hintergrund bzw. erste weather-Entit\u00e4t'),
    vB('grid', 'Raster auf dem Zeichenblatt'),
  ]),
  vX('', 'Zonen, Ger\u00e4te und Rest', [
  vList('zones', 'Zonen (z. B. Stockwerke, bis 6)', vZoneFields, 'name'),
    vB('zone_frames', 'Rahmen um jede Zone samt Ger\u00e4ten (einzeln pro Zone abschaltbar)'),
  vList('devices', 'Ger\u00e4te direkt am Haus', vDevFields, 'name'),
    vT('devices_name', 'Name der Zone f\u00fcr \u201eGer\u00e4te direkt am Haus\u201c', 'Nur wenn zus\u00e4tzlich Zonen existieren, Standard: Sonstige'),
    vB('rest', 'Sammelkreis "Rest" (Hausverbrauch minus alle Zonen und Ger\u00e4te)'),
  ]),
  vList('status', 'Status (Tore, Fenster, Rauchmelder, Sensoren, beliebige Entit\u00e4ten)', vStatusFields, 'name'),
  vX('info', 'Infozeile unter der Karte', [
    vB('autarky', 'Autarkie (live)'),
    vB('self_consumption', 'Eigenverbrauch (live)'),
    vB('battery_time', 'Akku: Restlaufzeit bzw. Zeit bis voll (braucht die Kapazit\u00e4t bei Batterie)'),
    vE('co2_entity', 'CO\u2082-Einsparung: Energiesensor (kWh, z. B. Solarertrag heute)'),
    vN('co2_factor', 'CO\u2082-Faktor in kg pro kWh', 'Standard 0.2', { min: 0, max: 2, step: 0.01 }),
    vList('items', 'Weitere Werte (z. B. Tageswerte in kWh)', {
      name: vF('Name', vText),
      entity: vF('Sensor', vEnt),
      icon: vF('Icon', { icon: {} }),
      decimals: vF('Nachkommastellen', { number: { mode: 'box', min: 0, max: 4 } }),
      unit: vF('Einheit (leer = vom Sensor)', vText),
    }, 'name'),
  ]),
  vX('', 'Aussehen: Design-Vorlage und Hintergrund', [
    vSel('theme', 'Design-Vorlage (setzt Hintergrund, Kreisstil, Animation, Form)', VAW_THEME_OPTS),
    vSel('background', 'Hintergrund (bei Tag)', VAW_BG_OPTS),
    vT('background_color', 'Eigene Farbe', 'Nur bei \u201eEigene Farbe\u201c, z. B. #1e293b oder rgb(30, 41, 59)'),
    vT('background_gradient', 'Eigener Verlauf (CSS)', 'Nur bei \u201eEigener Verlauf\u201c, z. B. linear-gradient(160deg, #0f172a, #334155)'),
    vT('background_image', 'Bildadresse', 'Nur bei \u201eEigenes Bild\u201c, z. B. /local/haus.jpg'),
    vG(vN('background_dim', 'Bild abdunkeln', '0 bis 0.9, Standard 0.35', { min: 0, max: 0.9, step: 0.05 }), vN('background_blur', 'Bild weichzeichnen (px)', '0 bis 30, Standard 0', { min: 0, max: 30 })),
    vSel('background_text', 'Schriftfarbe', [['auto', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']]),
    vSel('background_animation', 'Animation', [['none', 'Keine'], ['drift', 'Wandernde Farbfl\u00e4chen'], ['stars', 'Funkelnde Sterne']]),
    vE('background_weather', 'Wetter-Entit\u00e4t (Regen, Schnee, Wolken \u2026 im Hintergrund)', 'z. B. weather.home; leer = kein Wetter-Effekt'),
    vSel('background_night', 'Nachts (Tag/Nacht-Automatik)', [['none', 'Aus (kein Wechsel)'], ...VAW_BG_OPTS.filter((o) => o[0] !== 'color' && o[0] !== 'gradient' && o[0] !== 'image')]),
    vE('background_night_entity', 'Sensor f\u00fcr Tag/Nacht', 'Standard sun.sun (Nacht = unter dem Horizont); bei anderen Entit\u00e4ten bedeutet \u201ean\u201c Nacht'),
  ]),
  vX('', 'Aussehen: Kreise (Form, Gr\u00f6\u00dfe, Stil, Icons)', [
    vSel('node_shape', 'Form der Kreise', [['circle', 'Kreis'], ['square', 'Viereck (abgerundet)'], ['hexagon', 'Sechseck']]),
    vN('node_size', 'Gr\u00f6\u00dfe aller Kreise (0.6 \u2013 1.4, Standard 1)', undefined, { min: 0.6, max: 1.4, step: 0.05 }),
    vB('font_follow_size', 'Schrift w\u00e4chst mit der Kreisgr\u00f6\u00dfe (pro Kreis \u00fcberschreibbar mit dem Schrift-Schieber)'),
    vSel('circle_style', 'Kreisstil', [['default', 'Standard'], ['flat', 'Flach (ohne Verlauf und Schatten)'], ['glass', 'Glas (halbtransparent)'], ['neon', 'Neon (d\u00fcnner Ring, starkes Leuchten)']]),
    vB('fill_level', 'F\u00fcllstand im Kreis (Batterie: Ladestand, Solar: Auslastung)'),
    vB('sparkline', 'Mini-Verlauf (Sparkline) in den Kreisen', 'Zeigt die letzten Stunden hinter dem Messwert'),
    vN('sparkline_hours', 'Zeitraum des Verlaufs in Stunden (1 \u2013 48)', undefined, { min: 1, max: 48, step: 1 }),
    vList('custom_icons', 'Eigene Icons und Bilder (verwenden als my:name im Icon-Feld)', {
      name: vF('Name', vText),
      url: vF('Bild-URL (z. B. /local/icons/wallbox.svg)', vText),
      tint: vF('Mit Icon-Farbe einf\u00e4rben (nur einfarbige Bilder)', { boolean: {} }),
    }, 'name'),
  ]),
  vX('', 'Aussehen: Linien und Punkte', [
    vSel('line_style', 'Linienstil', [['solid', 'Durchgezogen'], ['dashed', 'Gestrichelt'], ['dotted', 'Gepunktet'], ['flow', 'Fliegende Striche (animiert)'], ['neon', 'Neon (leuchtende Linien)']]),
    vSel('flow_marker', 'Marker auf den Linien', [['dot', 'Punkt'], ['arrow', 'Pfeil'], ['diamond', 'Raute'], ['spark', 'Funken (Partikel mit Schweif)'], ['drop', 'Tropfen'], ['particles', 'Partikel nach Quelle (Funken bei Solar/Batterie, Tropfen sonst)']]),
    vSel('flow_dots', 'Anzahl der Punkte pro Linie', [['1', 'Einer'], ['2', 'Zwei'], ['3', 'Drei'], ['auto', 'Automatisch (mehr bei mehr Leistung)']]),
    vSel('line_corners', 'Ecken der Linien', [['round', 'Abgerundet'], ['square', 'Eckig (rechte Winkel)']]),
    vB('line_gradient', 'Linien mit Farbverlauf (von Quelle zu Ziel)'),
    vB('line_labels', 'Schwebende Wert-Labels an allen Linien (einzeln pro Kreis per Schalter dort)'),
    vB('line_width', 'Linien werden mit der Leistung dicker'),
    vN('line_width_max', 'Maximale Linienst\u00e4rke', 'Standard 6', { min: 3, max: 12 }),
    vN('speed_max_w', 'Punkte am schnellsten bei (W)', 'Standard 3000', { min: 100, step: 100 }),
  ]),
  vX('', 'Aussehen: Leuchten, Zahlen, Antippen', [
    vB('glow', 'Aktive Kreise leuchten'),
    vB('pulse', 'Starke Verbraucher pulsieren'),
    vN('pulse_above_w', 'Pulsieren ab (W)', 'Standard 1000', { min: 0, step: 100 }),
    vB('gradient', 'Farbverlauf und Schatten in den Kreisen'),
    vN('number_scale', 'Gr\u00f6\u00dfe der Zahlen in den Kreisen', '1 = normal, 0.5 bis 1.6', { min: 0.5, max: 1.6, step: 0.1 }),
    vB('number_animation', 'Zahlen z\u00e4hlen sanft zum neuen Wert'),
    vB('tap_action', 'Antippen \u00f6ffnet den Verlauf des Sensors'),
    vB('dim_idle', 'Ger\u00e4te mit 0 W ausgrauen'),
    vG(vN('idle_below', 'Als \u201eaus\u201c gilt unter (W)', 'Standard 1', { min: 0 }), vN('idle_opacity', 'Deckkraft ausgegraut', '0 bis 1, Standard 0.4', { min: 0, max: 1, step: 0.1 })),
  ]),
  vX('calm', 'Ruhemodus (z. B. nachts)', [
    vB('always', 'Immer ruhig'),
    vE('entity', 'Sensor/Schalter: ruhig, solange \u201ean\u201c', 'z. B. input_boolean oder sun.sun (ruhig unter dem Horizont)'),
    vG({ name: 'from', label: 'Ruhig von', selector: { time: {} } }, { name: 'to', label: 'bis', selector: { time: {} } }),
    vSel('dots', 'Punkte im Ruhemodus', [['slow', 'Langsam (Standard)'], ['off', 'Aus'], ['normal', 'Normal']]),
    vN('dim', 'Helligkeit der Karte', '0.2 bis 1, Standard 0.75', { min: 0.2, max: 1, step: 0.05 }),
    vB('follow_system', 'Auch ruhig, wenn das Ger\u00e4t \u201eAnimationen reduzieren\u201c eingestellt hat'),
  ]),
  vX('', 'Grenzwerte (Warnfarbe)', [
    vB('limit_colors', 'Kreise und Werte rot f\u00e4rben, wenn ein Grenzwert verletzt wird'),
    vX('limits', 'Grenzwerte', [
      vG(vN('voltage_min', 'Spannung min. (V)', 'Standard 207'), vN('voltage_max', 'Spannung max. (V)', 'Standard 253')),
      vN('current_max', 'Strom max. (A)', 'Standard: keine Grenze'),
      vG(vN('frequency_min', 'Frequenz min. (Hz)', 'Standard 49.8', { step: 0.1 }), vN('frequency_max', 'Frequenz max. (Hz)', 'Standard 50.2', { step: 0.1 })),
      vT('color', 'Warnfarbe', 'Standard #e53935'),
    ]),
  ]),
];
function vSel(name, label, opts) {
  return { name, label, selector: { select: { mode: 'dropdown', options: opts.map(([value, l]) => ({ value, label: l })) } } };
}
// expandable ohne Namen = flach (gleiche Datenebene)
VAW_SCHEMA.forEach((s) => { if (s.type === 'expandable' && s.name === '') { s.flatten = true; delete s.name; } });

const VAW_MAIN = ['grid', 'solar', 'battery', 'home'];
const VAW_ON = ['line_width', 'glow', 'pulse', 'gradient', 'tap_action', 'limit_colors', 'zoom']; // Optionen, die standardm\u00e4\u00dfig an sind

// Layout je Fenster-Ausrichtung: layout: {v, h} <-> die drei Formularfelder
// layout, layout_v und layout_h. Gilt für die Karte und je Ansicht (Tab).
function vawLayPick(a) {
  for (let i = 0; i < a.length; i++) {
    const t = String(a[i] === undefined || a[i] === null ? '' : a[i]).trim().toLowerCase();
    if (t === 'vertical' || t === 'senkrecht' || t === 'v') return 'vertical';
    if (t === 'horizontal' || t === 'waagrecht' || t === 'h') return 'horizontal';
    if (t === 'engineer' || t === 'engineering' || t === 'schaltplan') return 'engineer';
    if (t === 'house' || t === 'haus') return 'house';
  }
  return null;
}
function vawLayToForm(o) {
  if (!o || typeof o !== 'object') return;
  const L = o.layout;
  if (L && typeof L === 'object') {
    o.layout_v = vawLayPick([L.v, L.portrait, L.hochkant]) || 'vertical';
    o.layout_h = vawLayPick([L.h, L.landscape, L.quer]) || 'horizontal';
    o.layout = 'orientation';
  }
  if (o.layout === 'orientation') {
    if (o.layout_v === undefined) o.layout_v = 'vertical';
    if (o.layout_h === undefined) o.layout_h = 'horizontal';
  }
}
function vawLayFromForm(o) {
  if (!o || typeof o !== 'object') return;
  if (o.layout === 'orientation') {
    o.layout = {
      v: ['horizontal', 'engineer', 'house'].includes(o.layout_v) ? o.layout_v : 'vertical',
      h: ['vertical', 'engineer', 'house'].includes(o.layout_h) ? o.layout_h : 'horizontal',
    };
  }
  delete o.layout_v;
  delete o.layout_h;
}

// Konfiguration -> Formulardaten (Kurzformen in Listen werden zu Objekten, Standardwerte sichtbar gemacht)
function vawToForm(cfg) {
  const d = JSON.parse(JSON.stringify(cfg || {}));
  if (d.custom_icons && !Array.isArray(d.custom_icons) && typeof d.custom_icons === 'object') {
    d.custom_icons = Object.keys(d.custom_icons).map((k) => {
      const v = d.custom_icons[k];
      return typeof v === 'string' ? { name: k, url: v } : { name: k, url: v.url, tint: !!v.tint };
    });
  }
  const obj = (x, key) => (typeof x === 'string' ? { [key]: x } : x);
  const list = (arr, key) => (Array.isArray(arr) ? arr.map((x) => obj(x, key)) : arr);
  if (d.solar && d.solar.children) d.solar.children = list(d.solar.children, 'power');
  if (d.grid && d.grid.phases) d.grid.phases = list(d.grid.phases, 'power');
  if (d.battery && d.battery.children) d.battery.children = list(d.battery.children, 'soc');
  const dev = (x) => {
    const o = obj(x, 'power');
    if (o && o.children) o.children = list(o.children, 'power');
    return o;
  };
  if (d.devices) d.devices = d.devices.map(dev);
  if (d.status) d.status = list(d.status, 'entity').map((x) => (x.switch === true && x.entity && !(x.entities && x.entities.length) ? { ...x, switch: x.entity } : x));
  if (Array.isArray(d.zones)) {
    d.zones = d.zones.map((z) => {
      const zz = { ...z };
      if (zz.phases) zz.phases = list(zz.phases, 'power');
      if (zz.devices) zz.devices = zz.devices.map(dev);
      return zz;
    });
  }
  // temperature: {entity, decimals} -> Entit\u00e4t anzeigen, decimals merken
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== 'object') return;
    if (o.temperature && typeof o.temperature === 'object') {
      const t = o.temperature;
      o.temperature = t.entity || '';
      if (t.decimals !== undefined) o._temp_decimals = t.decimals;
    }
    Object.values(o).forEach(walk);
  };
  walk(d);
  vawLayToForm(d);
  if (Array.isArray(d.views)) d.views.forEach(vawLayToForm);
  if (d.fullscreen_button === undefined) d.fullscreen_button = true;
  if (d.dim_idle === undefined) d.dim_idle = true;
  if (d.theme === undefined) d.theme = 'none';
  if (VAW_THEMES[d.theme]) Object.keys(VAW_THEMES[d.theme]).forEach((k) => { if (d[k] === undefined) d[k] = VAW_THEMES[d.theme][k]; });
  if (d.background === undefined) d.background = 'default';
  if (d.background_text === undefined) d.background_text = 'auto';
  if (d.background_animation === undefined) d.background_animation = 'none';
  if (d.background_night === undefined) d.background_night = 'none';
  if (d.circle_style === undefined) d.circle_style = 'default';
  if (d.node_shape === undefined) d.node_shape = 'circle';
  if (d.line_style === undefined) d.line_style = 'solid';
  d.flow_dots = d.flow_dots === undefined ? '1' : String(d.flow_dots);
  if (d.line_corners === undefined) d.line_corners = 'round';
  if (d.line_gradient === undefined) d.line_gradient = false;
  if (d.fill_level === undefined) d.fill_level = false;
  if (d.flow_marker === undefined) d.flow_marker = 'dot';
  if (d.number_animation === undefined) d.number_animation = false;
  if (d.sparkline === undefined) d.sparkline = false;
  if (d.sparkline_hours === undefined) d.sparkline_hours = 6;
  if (d.layout_assistant === undefined) d.layout_assistant = false;
  if (d.compact === undefined || d.compact === false) d.compact = 'off';
  else if (d.compact === true) d.compact = 'on';
  VAW_ON.forEach((k) => { if (d[k] === undefined) d[k] = true; });
  d.battery = { ...(d.battery || {}) };
  if (d.battery.soc_icon === undefined) d.battery.soc_icon = true;
  if (d.battery.soc_ring === undefined) d.battery.soc_ring = true;
  d.grid = { ...(d.grid || {}) };
  if (d.grid.price_circle === undefined) d.grid.price_circle = true;
  d.home = { ...(d.home || {}) };
  if (d.home.ring === undefined) d.home.ring = true;
  d.inverter = d.inverter === false ? { hide: true } : { ...(d.inverter && typeof d.inverter === 'object' ? d.inverter : {}) };
  d.engineer = { ...(d.engineer && typeof d.engineer === 'object' ? d.engineer : {}) };
  if (d.engineer.title_block === undefined) d.engineer.title_block = false;
  if (d.engineer.grid === undefined) d.engineer.grid = true;
  if (d.engineer.load_symbol === undefined) d.engineer.load_symbol = 'resistor';
  if (d.engineer.weather === false) delete d.engineer.weather;
  if (d.layout === 'haus') d.layout = 'house';
  d.house = { ...(d.house && typeof d.house === 'object' ? d.house : {}) };
  ['windows', 'garden', 'peak_guard', 'motion'].forEach((k) => { if (d.house[k] === undefined) d.house[k] = true; });
  if (d.house.devices === undefined) d.house.devices = 'none';
  if (d.house.picker === undefined) d.house.picker = false;
  ['seasons', 'snow', 'christmas'].forEach((k) => { const v = d.house[k]; d.house[k] = v === undefined || v === true || v === null || v === '' ? 'auto' : v === false ? 'off' : v; });
  if (typeof d.house.garage === 'string') d.house.garage = { entity: d.house.garage };
  if (d.house.garage && typeof d.house.garage === 'object') d.house.garage = { ...d.house.garage, confirm: d.house.garage.confirm !== false };
  // Durchmesser-Schieber zeigen den Standardwert 1 (wird beim Speichern wieder entfernt)
  ['grid', 'solar', 'battery', 'home'].forEach((k) => { if (d[k] && typeof d[k] === 'object') { if (d[k].size === undefined) d[k].size = 1; if (d[k].font_size === undefined) d[k].font_size = 1; } });
  const sz1 = (a) => {
    if (!Array.isArray(a)) return;
    a.forEach((o) => {
      if (o && typeof o === 'object') {
        if (o.size === undefined) o.size = 1;
        if (o.font_size === undefined) o.font_size = 1;
        sz1(o.children);
        sz1(o.devices);
      }
    });
  };
  sz1(d.zones);
  sz1(d.devices);
  sz1(d.status);
  sz1(d.grid && d.grid.phases);
  sz1(d.solar && d.solar.children);
  sz1(d.battery && d.battery.children);
  return d;
}

// Formulardaten -> Konfiguration (leere Werte und Standardwerte entfernen)
function vawFromForm(data, prev) {
  const d = JSON.parse(JSON.stringify(data || {}));
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== 'object') return;
    if (o._temp_decimals !== undefined) {
      if (o.temperature) o.temperature = { entity: o.temperature, decimals: o._temp_decimals };
      delete o._temp_decimals;
    }
    Object.values(o).forEach(walk);
  };
  walk(d);
  const keepT = {};
  if (VAW_THEMES[d.theme]) {
    Object.keys(VAW_THEMES[d.theme]).forEach((k) => {
      if (d[k] !== undefined && d[k] !== VAW_THEMES[d.theme][k]) keepT[k] = d[k];
      else delete d[k];
    });
  }
  if (d.theme === 'none') delete d.theme;
  vawLayFromForm(d);
  if (Array.isArray(d.views)) d.views.forEach(vawLayFromForm);
  if (d.fullscreen_button === true) delete d.fullscreen_button;
  if (d.dim_idle === true) delete d.dim_idle;
  if (d.background === 'default') delete d.background;
  if (d.background_text === 'auto') delete d.background_text;
  if (d.background_animation === 'none') delete d.background_animation;
  if (d.background_night === 'none') delete d.background_night;
  if (d.circle_style === 'default') delete d.circle_style;
  if (d.node_shape === 'circle') delete d.node_shape;
  if (d.node_size === '' || d.node_size === 1) delete d.node_size;
  if (d.datetime_size === '' || d.datetime_size === null || d.datetime_size === 1) delete d.datetime_size;
  if (d.compact === 'off') delete d.compact;
  if (d.layout_assistant === false) delete d.layout_assistant;
  if (d.rest === false) delete d.rest;
  ['zone_frames', 'time_travel', 'line_labels', 'font_follow_size'].forEach((k) => { if (d[k] === false) delete d[k]; });
  if (Array.isArray(d.custom_icons)) {
    const m = {};
    d.custom_icons.forEach((i) => { if (i && i.name && i.url) m[i.name] = i.tint ? { url: i.url, tint: true } : i.url; });
    if (Object.keys(m).length) d.custom_icons = m;
    else delete d.custom_icons;
  }
  {
    const strip1 = (o) => {
      if (Array.isArray(o)) o.forEach(strip1);
      else if (o && typeof o === 'object') {
        if (o.size === 1 || o.size === '') delete o.size;
        if (o.font_size === 1 || o.font_size === '') delete o.font_size;
        Object.keys(o).forEach((k) => strip1(o[k]));
      }
    };
    ['grid', 'solar', 'battery', 'home', 'zones', 'devices', 'status'].forEach((k) => strip1(d[k]));
  }
  if (d.sparkline === false) delete d.sparkline;
  if (d.line_style === 'solid') delete d.line_style;
  if (d.flow_dots === '1') delete d.flow_dots;
  else if (d.flow_dots !== undefined && d.flow_dots !== 'auto') d.flow_dots = Number(d.flow_dots);
  if (d.line_corners === 'round') delete d.line_corners;
  if (d.line_gradient === false) delete d.line_gradient;
  if (d.fill_level === false) delete d.fill_level;
  if (d.flow_marker === 'dot') delete d.flow_marker;
  if (d.number_animation === false) delete d.number_animation;
  if (d.sparkline_hours === 6) delete d.sparkline_hours;
  Object.keys(keepT).forEach((k) => { d[k] = keepT[k]; });
  VAW_ON.forEach((k) => { if (d[k] === true) delete d[k]; });
  if (d.battery) {
    if (d.battery.soc_icon === true) delete d.battery.soc_icon;
    if (d.battery.soc_ring === true) delete d.battery.soc_ring;
  }
  if (d.grid && d.grid.price_circle === true) delete d.grid.price_circle;
  ['autarky', 'self_consumption', 'battery_time'].forEach((k) => { if (d.info && d.info[k] === false) delete d.info[k]; });
  if (d.time_seconds === false) delete d.time_seconds;
  if (d.home && d.home.ring === true) delete d.home.ring;
  if (d.inverter && d.inverter.hide === true) d.inverter = false;
  else if (d.inverter) delete d.inverter.hide;
  if (d.engineer) {
    if (d.engineer.title_block === false) delete d.engineer.title_block;
    if (d.engineer.grid === true) delete d.engineer.grid;
    if (d.engineer.load_symbol === 'resistor') delete d.engineer.load_symbol;
  }
  if (d.house) ['windows', 'garden', 'peak_guard', 'motion'].forEach((k) => { if (d.house[k] === true) delete d.house[k]; });
  if (d.house && d.house.devices === 'none') delete d.house.devices;
  if (d.house && d.house.picker === false) delete d.house.picker;
  if (d.house) ['seasons', 'snow', 'christmas'].forEach((k) => { if (d.house[k] === 'auto') delete d.house[k]; else if (d.house[k] === 'off') d.house[k] = false; });
  if (d.house && d.house.garage && typeof d.house.garage === 'object') {
    if (d.house.garage.confirm === true) delete d.house.garage.confirm;
    if (!d.house.garage.entity && !Object.values(d.house.garage).some((x) => x !== undefined && x !== '')) delete d.house.garage;
  }
  if (d.car && d.car.switch_confirm === false) delete d.car.switch_confirm;
  const clean = (o) => {
    if (Array.isArray(o)) {
      const a = o.map(clean).filter((x) => x !== undefined);
      return a.length ? a : undefined;
    }
    if (o && typeof o === 'object') {
      const r = {};
      Object.keys(o).forEach((k) => {
        const v = clean(o[k]);
        if (v !== undefined) r[k] = v;
      });
      return Object.keys(r).length ? r : undefined;
    }
    if (o === undefined || o === null || o === '' || (typeof o === 'number' && isNaN(o))) return undefined;
    return o;
  };
  const out = clean(d) || {};
  // Hauptkreise, die schon in der Konfiguration standen, bleiben auch ohne Inhalt erhalten (leer = Kreis ohne Sensor)
  VAW_MAIN.forEach((k) => {
    if (out[k] === undefined && prev && prev[k] !== undefined && k !== 'home') out[k] = {};
  });
  if (d.type) out.type = d.type;
  return out;
}






// ----- Englische Texte -----
// Schluessel ist der deutsche Text; was hier fehlt, ist in beiden Sprachen gleich
const VAW_EN = {
  'Keine Konfiguration': 'No configuration',
  'Jetzt': 'Now',
  'vor {0}': '{0} ago',
  'Schalter': 'Switch',
  '{0} schalten': 'Toggle {0}',
  'Sonstige': 'Other',
  'Gerät': 'Device',
  'Gerät {0}': 'Device {0}',
  'Netz': 'Grid',
  'Batterie': 'Battery',
  'Haus': 'Home',
  'Spitze 15 min': '15 min peak',
  'Ecke am Startkreis': 'Corner at the start circle',
  'Ecke am Zielkreis': 'Corner at the target circle',
  'Energiefluss': 'Energy flow',
  'Titel': 'Title',
  'Datum': 'Date',
  'Uhrzeit': 'Time',
  'In Betrieb': 'Load',
  'Autark': 'Self-sufficient',
  'Ansicht {0}': 'View {0}',
  '# in Ansicht "{0}" (unter views) einfuegen': '# insert in view "{0}" (under views)',
  'quer': 'landscape',
  'hochkant': 'portrait',
  'Layout bearbeiten': 'Edit layout',
  'Symbole ziehen': 'Drag the symbols',
  'Beschriftungen ziehen': 'Drag the labels',
  'Kreise ziehen': 'Drag the circles',
  'Eine andere Karte nutzt denselben Speicherplatz: layout_id setzen': 'Another card uses the same storage slot: set layout_id',
  'Raster aus': 'Grid off',
  'Raster an': 'Grid on',
  'Diese Anordnung auch für {0} übernehmen': 'Use this arrangement for {0} too',
  'Übernommen': 'Copied',
  'für {0} übernehmen': 'copy to {0}',
  'Letzten Schritt zurücknehmen': 'Undo the last step',
  'Rückgängig': 'Undo',
  'Alle Positionen dieser Ansicht und Ausrichtung verwerfen': 'Discard all positions of this view and orientation',
  'Zurücksetzen': 'Reset',
  'Fertig': 'Done',
  'Schließen': 'Close',
  'Zeitreise': 'Time travel',
  'Zoom zurücksetzen': 'Reset zoom',
  'Verkleinern': 'Zoom out',
  'Vergrößern': 'Zoom in',
  'Vollbild': 'Full screen',
  'Wechselrichter': 'Inverter',
  'Wetter': 'Weather',
  'Erzeugung': 'Producing',
  'Keine Erzeugung': 'Not producing',
  'Laden': 'Charging',
  'Entladen': 'Discharging',
  'Bereit': 'Idle',
  'Bezug': 'Import',
  'Einspeisung': 'Export',
  'Verbrauch': 'Consumption',
  'Aktiv': 'Active',
  'Zählerstand': 'Meter reading',
  'jetzt {0}': 'now {0}',
  'zuletzt {0}': 'last {0}',
  'Auto': 'Car',
  'Neue Monatsspitze': 'New monthly peak',
  'mindestens {0}': 'at least {0}',
  'Spitze in {0} min': 'Peak in {0} min',
  '{0} zu viel': '{0} too much',
  'geht bis {0}': 'fine until {0}',
  'noch {0} frei': '{0} left',
  'Angesteckt': 'Plugged in',
  'Auto unterwegs': 'Car is away',
  'voll um {0}': 'full at {0}',
  'voll ca. {0}': 'full at about {0}',
  '{0} % um {1}': '{0} % at {1}',
  '{0} % ca. {1}': '{0} % at about {1}',
  '+{0} weitere': '+{0} more',
  'Aufgeschnittenes Haus': 'Open house',
  'Liste': 'List',
  'Kacheln': 'Tiles',
  'Geräte-Darstellung wählen': 'Choose how devices are shown',
  'aus': 'off',
  'an': 'on',
  'offen': 'open',
  'zu': 'closed',
  'öffnet': 'opening',
  'schließt': 'closing',
  'klemmt': 'jammed',
  'trocken': 'dry',
  'Wasser': 'Water',
  'Störung': 'Problem',
  'ruhig': 'clear',
  'Bewegung': 'Motion',
  'abwesend': 'away',
  'anwesend': 'present',
  'CO-Alarm': 'CO alarm',
  'Garagentor': 'Garage door',
  '{0} öffnen?': 'Open {0}?',
  '{0} schließen?': 'Close {0}?',
  '{0} betätigen?': 'Operate {0}?',
  '{0} aufsperren?': 'Unlock {0}?',
  '{0} zusperren?': 'Lock {0}?',
  '{0} einschalten?': 'Turn on {0}?',
  '{0} ausschalten?': 'Turn off {0}?',
  '{0} umschalten?': 'Toggle {0}?',
  '{0}: {1} von {2} {3}': '{0}: {1} of {2} {3}',
  'Autarkie': 'Self-sufficiency',
  'Eigenverbrauch': 'Self-consumption',
  'an der Entladegrenze': 'at the discharge limit',
  'reicht noch {0}': 'lasts {0}',
  'an der Ladegrenze': 'at the charge limit',
  'voll in {0}': 'full in {0}',
  'Kapazität fehlt': 'capacity missing',
  'Akku': 'Battery',
  'CO₂ gespart': 'CO₂ saved',
  'Preis': 'Price',
  'Ansichten (views) und Positionen (positions) sowie Sonderfälle (secondary, extra, Namen der Ringe usw.) bleiben erhalten und lassen sich im Code-Editor („YAML“) ergänzen.': 'Views, positions and special cases (secondary, extra, ring names etc.) are kept and can be added in the code editor (“YAML”).',
  'Energiefluss mit Leistung, Strom und Spannung': 'Energy flow with power, current and voltage',
  'Strom (A)': 'Current (A)',
  'Spannung (V)': 'Voltage (V)',
  'Temperatur (°C)': 'Temperature (°C)',
  'Strom-Grenze (A)': 'Current limit (A)',
  'Rot ab hier': 'Red from here',
  'Durchmesser dieses Kreises (Schieber, Standard 1)': 'Diameter of this circle (slider, default 1)',
  'Schriftgröße dieses Kreises (Schieber, Standard 1 = automatisch)': 'Font size of this circle (slider, default 1 = automatic)',
  'Wert an der Linie zu diesem Kreis anzeigen': 'Show the value on the line to this circle',
  'Farbe': 'Colour',
  'Farbcode, z. B. #ff9800': 'Colour code, e.g. #ff9800',
  'Linienfarbe': 'Line colour',
  'Icon-Farbe': 'Icon colour',
  'Zahlenfarbe': 'Number colour',
  'Widerstand (Zickzack)': 'Resistor (zigzag)',
  'Widerstand nach IEC (Rechteck)': 'Resistor, IEC (rectangle)',
  'Steckdose': 'Socket',
  'Netzstecker': 'Mains plug',
  'Geräte-Kasten mit Blitz': 'Appliance box with bolt',
  'Unterverteiler': 'Sub-distribution board',
  'Auto / Wallbox': 'Car / wallbox',
  'Lampe': 'Lamp',
  'Motor (Pumpe, Lüfter)': 'Motor (pump, fan)',
  'Heizung': 'Heating',
  'Zähler': 'Meter',
  'Symbol im Schaltplan (leer = nach Icon/Name)': 'Symbol in the wiring diagram (empty = by icon/name)',
  'Durchmesser (Schieber, 0.5 bis 1.6, Standard 1)': 'Diameter (slider, 0.5 to 1.6, default 1)',
  'Schriftgröße (Schieber, 0.5 bis 2.5, Standard 1 = automatisch)': 'Font size (slider, 0.5 to 2.5, default 1 = automatic)',
  'Schalter (Entität zum Ein-/Ausschalten, z. B. switch.herd)': 'Switch (entity to turn on/off, e.g. switch.stove)',
  'Vor dem Schalten nachfragen': 'Ask before switching',
  'Bewegt sich ab (W), nur aufgeschnittenes Haus (leer = passend zum Gerät)': 'Moves from (W), open house only (empty = depends on the device)',
  'Leistung (W)': 'Power (W)',
  'Farbe (z. B. #ff9800, Standard: Farbe des Geräts)': 'Colour (e.g. #ff9800, default: colour of the device)',
  'Icon (mdi:..., my:name oder Bild-URL)': 'Icon (mdi:..., my:name or image URL)',
  'Wert an der Linie anzeigen': 'Show the value on the line',
  'Ohne Verbindungslinie (steht allein, keine Linie zum Haus bzw. zur Zone)': 'Without a connecting line (stands alone, no line to the home or zone)',
  'Leistung (W) – oder Zählerstand (kWh): wird dann in kWh gezeigt, Punkte nur wenn die Zone aktiv ist': 'Power (W) – or meter reading (kWh): then shown in kWh, dots only while the zone is active',
  'Als Zählerstand behandeln (sonst automatisch an der Einheit kWh/Wh erkannt)': 'Treat as a meter reading (otherwise detected by the unit kWh/Wh)',
  'Farbe (z. B. #ff9800)': 'Colour (e.g. #ff9800)',
  'Untergeräte (kleine Kreise unter dem Gerät, bis 6)': 'Sub-devices (small circles below the device, up to 6)',
  'Name (leer = L1, L2, …)': 'Name (empty = L1, L2, …)',
  'Leistung (W, positiv = Bezug)': 'Power (W, positive = import)',
  'Ladestand (%)': 'State of charge (%)',
  'Leistung (W, positiv = Entladen)': 'Power (W, positive = discharging)',
  'Durchmesser des Status-Kreises (Schieber 0.5 bis 6, Standard 1; in YAML auch mehr, bis zur Kartenbreite)': 'Diameter of the status circle (slider 0.5 to 6, default 1; more in YAML, up to the card width)',
  'Schriftgröße (Schieber 0.5 bis 6, Standard 1 = automatisch; der Text passt sich immer dem Kreis an)': 'Font size (slider 0.5 to 6, default 1 = automatic; the text always fits the circle)',
  'Name (z. B. Garagentor, Fenster)': 'Name (e.g. garage door, windows)',
  'Sensor / Entität (Tor, Fenster, Rauchmelder, Temperatur ...)': 'Sensor / entity (gate, window, smoke detector, temperature ...)',
  'Mehrere Sensoren (z. B. alle Fenster oder alle Rauchmelder)': 'Several sensors (e.g. all windows or all smoke detectors)',
  'Wo anzeigen (leer = Kopfzeile)': 'Where to show it (empty = header)',
  'Kopfzeile': 'Header',
  'Infozeile': 'Info row',
  'Kreise unten (einer pro Sensor)': 'Circles at the bottom (one per sensor)',
  'Abzeichen am Kreis mit diesem Namen (z. B. Garage / Keller)': 'Badge on the circle with this name (e.g. garage / basement)',
  'Art (leer = automatisch)': 'Type (empty = automatic)',
  'Fenster': 'Window',
  'Tür': 'Door',
  'Schloss': 'Lock',
  'Rauchmelder': 'Smoke detector',
  'Gasmelder': 'Gas detector',
  'CO-Melder': 'CO detector',
  'Wassermelder': 'Water detector',
  'Störung / Problem': 'Fault / problem',
  'Anwesenheit': 'Presence',
  'Licht': 'Light',
  'Schalter / Steckdose': 'Switch / socket',
  'Temperatur': 'Temperature',
  'Luftfeuchtigkeit': 'Humidity',
  'Beliebiger Messwert oder Text': 'Any reading or text',
  'Symbol (leer = passend zur Art)': 'Icon (empty = matching the type)',
  'Symbol im Zustand „offen/aktiv“ (optional)': 'Icon while “open/active” (optional)',
  'Text bei offen/aktiv (statt „offen“, „Alarm“ ...)': 'Text when open/active (instead of “open”, “Alarm” ...)',
  'Text bei zu/normal (statt „zu“, „OK“ ...)': 'Text when closed/normal (instead of “closed”, “OK” ...)',
  'Nachkommastellen (Messwerte)': 'Decimals (readings)',
  'Messwert: Warnung (orange) über': 'Reading: warning (orange) above',
  'Messwert: Warnung (orange) unter': 'Reading: warning (orange) below',
  'Messwert: Alarm (rot, blinkend) über': 'Reading: alarm (red, flashing) above',
  'Messwert: Alarm (rot, blinkend) unter': 'Reading: alarm (red, flashing) below',
  'Text-Zustände mit Warnung (orange), mehrere möglich': 'Text states with a warning (orange), several possible',
  'Text-Zustände mit Alarm (rot), mehrere möglich': 'Text states with an alarm (red), several possible',
  'Rot und blinkend nach (Sekunden offen; bei Rauchmelder usw. sofort)': 'Red and flashing after (seconds open; immediately for smoke detectors etc.)',
  'Farbe zu / normal (z. B. #43a047, leer = Standard)': 'Colour closed / normal (e.g. #43a047, empty = default)',
  'Farbe offen / aktiv / Warnung (z. B. #fb8c00)': 'Colour open / active / warning (e.g. #fb8c00)',
  'Farbe während öffnet / schließt (leer = wie offen)': 'Colour while opening / closing (empty = like open)',
  'Farbe Alarm (z. B. #e53935)': 'Colour alarm (e.g. #e53935)',
  'Farbe nicht verfügbar (z. B. #888888)': 'Colour unavailable (e.g. #888888)',
  'Abzeichen nur zeigen, wenn offen': 'Show the badge only when open',
  'Sensor „an“ bedeutet zu': 'Sensor “on” means closed',
  'Schalter-Knopf (Entität, z. B. cover.garagentor; bei einem Sensor derselbe)': 'Switch button (entity, e.g. cover.garage_door; may be the sensor itself)',
  'Vor dem Schalten mit dem Knopf nachfragen': 'Ask before switching with the button',
  'Antippen schaltet (Tor öffnen/schließen, Schloss)': 'Tapping operates it (open/close the gate, lock)',
  'Rahmen um Zone und Geräte': 'Frame around the zone and its devices',
  'Phasen (kleine Kreise über der Zone)': 'Phases (small circles above the zone)',
  'Geräte der Zone': 'Devices of the zone',
  'Standard (Design von Home Assistant)': 'Default (Home Assistant theme)',
  'Dunkel': 'Dark',
  'Schwarz (OLED)': 'Black (OLED)',
  'Hell': 'Light',
  'Mitternacht (Verlauf)': 'Midnight (gradient)',
  'Polarlicht (Verlauf)': 'Aurora (gradient)',
  'Abendrot (Verlauf)': 'Sunset (gradient)',
  'Ozean (Verlauf)': 'Ocean (gradient)',
  'Wald (Verlauf)': 'Forest (gradient)',
  'Raster': 'Grid pattern',
  'Punkte': 'Dots',
  'Marineblau (Bauplan, Standard beim Schaltplan)': 'Navy blue (blueprint, default for the wiring diagram)',
  'Eigene Farbe': 'Custom colour',
  'Eigener Verlauf': 'Custom gradient',
  'Eigenes Bild': 'Custom image',
  'Keines': 'None',
  'Neon-Nacht': 'Neon night',
  'Glas-Polarlicht': 'Glass aurora',
  'Minimal hell': 'Minimal light',
  'Hex-Tech': 'Hex tech',
  'Gemütlich (Abendrot)': 'Cozy (sunset)',
  'Ozean ruhig': 'Calm ocean',
  'Bauplan': 'Blueprint',
  'Waagrecht': 'Horizontal',
  'Senkrecht': 'Vertical',
  'Engineer (Schaltplan)': 'Engineer (wiring diagram)',
  'Haus (3D-Zeichnung)': 'House (3D drawing)',
  'Je nach Ausrichtung des Fensters': 'Depending on the window orientation',
  'Karte: Titel, Layout, Bedienung': 'Card: title, layout, controls',
  'Erscheint links oben in der Karte': 'Shown at the top left of the card',
  'Datum-Sensor': 'Date sensor',
  'z. B. sensor.date': 'e.g. sensor.date',
  'Uhrzeit-Sensor': 'Time sensor',
  'z. B. sensor.time': 'e.g. sensor.time',
  'Uhrzeit mit Sekunden anzeigen': 'Show the time with seconds',
  'Größe von Datum und Uhrzeit': 'Size of date and time',
  '1 = normal, 0.5 bis 4 (in YAML bis 6)': '1 = normal, 0.5 to 4 (up to 6 in YAML)',
  'Senkrecht (baut sich nach unten auf)': 'Vertical (grows downwards)',
  'Engineer (Schaltplan mit Symbolen und Schriftfeld)': 'Engineer (wiring diagram with symbols and title block)',
  'Haus (3D-Zeichnung mit Dach, Speicher, Netz und Auto)': 'House (3D drawing with roof, storage, grid and car)',
  'Fenster hochkant': 'Portrait window',
  'Fenster quer': 'Landscape window',
  'Kompakter Modus': 'Compact mode',
  'Aus': 'Off',
  'Automatisch bei schmaler Karte': 'Automatic on a narrow card',
  'Immer': 'Always',
  'Vollbild-Knopf anzeigen': 'Show the full-screen button',
  'Zoomen und Verschieben (Strg + Mausrad, Pinch, Knöpfe + / −)': 'Zoom and pan (Ctrl + mouse wheel, pinch, + / − buttons)',
  'Ansichten (Tabs)': 'Views (tabs)',
  'Ansichten (Tabs, ab 2 Einträgen sichtbar)': 'Views (tabs, visible from 2 entries)',
  'Layout dieser Ansicht (leer = wie die Karte)': 'Layout of this view (empty = like the card)',
  '… dabei Fenster hochkant': '… with a portrait window',
  '… dabei Fenster quer': '… with a landscape window',
  'Nur zeigen (leer = alles): grid, solar, battery, devices, rest, status, status_circles, status_chips, zones, home oder ein Zonen-Name. Nur Status gewählt = ohne Haus und Energiefluss': 'Show only (empty = everything): grid, solar, battery, devices, rest, status, status_circles, status_chips, zones, home or a zone name. Only status selected = without home and energy flow',
  'Alle Zonen': 'All zones',
  'Geräte': 'Devices',
  'Sammelkreis Rest': 'Collective circle “Rest”',
  'Status: Kreise und Chips': 'Status: circles and chips',
  'Status: nur die Kreise unten': 'Status: only the circles at the bottom',
  'Status: nur die Chips oben': 'Status: only the chips at the top',
  'Auto (Haus-Ansicht)': 'Car (house view)',
  'Haus (bei nur Status: Haus trotzdem zeigen)': 'Home (status only: show the home anyway)',
  'Startansicht (Name; leer = erste)': 'Start view (name; empty = first)',
  'Layout-Assistent und Zeitreise': 'Layout assistant and time travel',
  'Layout-Assistent (Kreise per Ziehen verschieben, Knopf oben rechts)': 'Layout assistant (move circles by dragging, button at the top right)',
  'Layout-ID (Speicherplatz der Positionen)': 'Layout ID (storage slot of the positions)',
  'Nur nötig bei mehreren Karten ohne Titel: jede bekommt einen eigenen Namen. Bisherige Positionen werden beim ersten Setzen übernommen.': 'Only needed for several cards without a title: give each its own name. Existing positions are taken over when it is first set.',
  'Zeitreise-Regler (Uhr-Knopf oben rechts)': 'Time travel slider (clock button at the top right)',
  'Zeitreise: wie viele Stunden zurück (1 – 168, Standard 24)': 'Time travel: how many hours back (1 – 168, default 24)',
  'Leistung (ein Sensor)': 'Power (one sensor)',
  'Positiv = Bezug, negativ = Einspeisung. Alternativ unten getrennt eintragen.': 'Positive = import, negative = export. Or enter them separately below.',
  'Bezug (W)': 'Import (W)',
  'Einspeisung (W)': 'Export (W)',
  'Netzfrequenz (Hz)': 'Grid frequency (Hz)',
  'Strompreis-Sensor': 'Electricity price sensor',
  'Erscheint als Chip in der Infozeile': 'Shown as a chip in the info row',
  'Günstig bis (grün)': 'Cheap up to (green)',
  'Teuer ab (rot)': 'Expensive from (red)',
  'Rand des Netz-Kreises nach Preis färben': 'Colour the edge of the grid circle by price',
  'Farbe bei Bezug': 'Colour for import',
  'Farbe bei Einspeisung': 'Colour for export',
  'Phasen L1/L2/L3 (kleine Kreise, bis 6)': 'Phases L1/L2/L3 (small circles, up to 6)',
  '15-Minuten-Spitze (Netzentgelte)': '15-minute peak (grid charges)',
  'Monatsmaximum': 'Monthly maximum',
  'Aktuelle Viertelstunde (live)': 'Current quarter hour (live)',
  'Letzte Viertelstunde': 'Last quarter hour',
  'Untergrenze (Mindestleistung)': 'Lower limit (minimum billed power)',
  'Nur Haus-Ansicht: darunter warnt der Spitzenwächter nie': 'House view only: the peak guard never warns below this',
  'Warnung ab (%)': 'Warning from (%)',
  'Standard 90': 'Default 90',
  'Beschriftung': 'Label',
  'Standard: Spitze 15 min': 'Default: 15 min peak',
  'Farbe OK': 'Colour OK',
  'Farbe Warnung': 'Colour warning',
  'Farbe Alarm': 'Colour alarm',
  'Zählerstände (kWh)': 'Meter readings (kWh)',
  'Zählerstand Bezug': 'Meter reading import',
  'Zählerstand Einspeisung': 'Meter reading export',
  'Beschriftung Bezug': 'Label import',
  'Beschriftung Einspeisung': 'Label export',
  'Nachkommastellen': 'Decimals',
  'Standard 1': 'Default 1',
  'Leistung': 'Power',
  'Leer lassen: Summe der Panels': 'Leave empty: sum of the panels',
  'Installierte Leistung (W) für den Auslastungs-Ring': 'Installed power (W) for the utilisation ring',
  'Leer = kein Ring': 'Empty = no ring',
  'Einzelne Panels (bis 10, kleine Kreise)': 'Single panels (up to 10, small circles)',
  'Positiv = Entladen': 'Positive = discharging',
  'Ausgangsleistung (Entladen)': 'Output power (discharging)',
  'Eingangsleistung (Laden)': 'Input power (charging)',
  'Richtung des einzelnen Leistungssensors umkehren': 'Reverse the direction of the single power sensor',
  'Ladestand (SOC)': 'State of charge (SOC)',
  'Ladestand im Kreis statt als kleiner Kreis': 'State of charge inside the circle instead of a small circle',
  'Icon passt sich dem Ladestand an': 'Icon follows the state of charge',
  'Ring mit dem Ladestand um die Batterie': 'Ring with the state of charge around the battery',
  'Kapazität (kWh)': 'Capacity (kWh)',
  'Sensor, oder Zahl direkt in der YAML (z. B. 10)': 'Sensor, or a number in the YAML (e.g. 10)',
  'Entladegrenze (%) für die Restlaufzeit': 'Discharge limit (%) for the remaining time',
  'Entität (z. B. number.hub_2000_min_soc) oder Zahl in der YAML, Standard 0': 'Entity (e.g. number.hub_2000_min_soc) or a number in the YAML, default 0',
  'Ladegrenze (%) für „voll in“': 'Charge limit (%) for “full in”',
  'Entität (z. B. number.hub_2000_soc_set) oder Zahl in der YAML, Standard 100': 'Entity (e.g. number.hub_2000_soc_set) or a number in the YAML, default 100',
  'Farbe beim Laden': 'Colour while charging',
  'Farbe beim Entladen': 'Colour while discharging',
  'Netzbezug darf auch die Batterie laden (Punkte)': 'The grid may charge the battery too (dots)',
  'Einzelne Batterien (bis 10, kleine Kreise)': 'Single batteries (up to 10, small circles)',
  'Leer lassen: Summe aus Netz, Solar und Batterie': 'Leave empty: sum of grid, solar and battery',
  'Außenring mit den Anteilen der Zonen/Geräte': 'Outer ring with the shares of the zones/devices',
  'Wechselrichter (nur Schaltplan)': 'Inverter (wiring diagram only)',
  'AC-Leistung (W)': 'AC power (W)',
  'Leer lassen: Solar + Entladen − Laden': 'Leave empty: solar + discharging − charging',
  'Standard: Wechselrichter': 'Default: Inverter',
  'Kein Wechselrichter-Symbol (Quellen direkt an der Schiene)': 'No inverter symbol (sources directly on the busbar)',
  'Auto (nur Haus-Ansicht)': 'Car (house view only)',
  'Ladeleistung (W)': 'Charging power (W)',
  'Zählt zum Hausverbrauch, wie ein Gerät': 'Counts towards the home consumption, like a device',
  'Zeigt das Ladekabel auch ohne Leistung': 'Shows the charging cable even without power',
  'Reichweite': 'Range',
  'Restladezeit': 'Remaining charging time',
  'Minuten, Stunden oder Zeitpunkt; zeigt beim Laden „voll um …“': 'Minutes, hours or a point in time; shows “full at …” while charging',
  'Akkugröße (kWh)': 'Battery size (kWh)',
  'Schätzt das Ladeende, wenn keine Restladezeit da ist': 'Estimates the end of charging when there is no remaining time',
  'Ladeziel (%)': 'Charging target (%)',
  'Standard: Auto': 'Default: Car',
  'Farbe der Leitung': 'Colour of the cable',
  'Farbcode, z. B. #26a69a': 'Colour code, e.g. #26a69a',
  'Nur zeigen, wenn zuhause': 'Show only when home',
  'Person, Tracker oder zone.home; bei Ladeleistung immer sichtbar. Leer = immer': 'Person, tracker or zone.home; always visible while charging. Empty = always',
  'Lackfarbe': 'Body colour',
  'Farbcode, z. B. #8d97a5': 'Colour code, e.g. #8d97a5',
  'Schalter (Knopf an der Beschriftung)': 'Switch (button on the label)',
  'Haus-Ansicht (Layout Haus)': 'House view (layout House)',
  'Geräte zeigen': 'Show devices',
  'Nicht zeigen': 'Do not show',
  'Aufgeschnittenes Haus (Geräte in den Zimmern)': 'Open house (devices in the rooms)',
  'Liste oben links, nach Verbrauch sortiert': 'List at the top left, sorted by consumption',
  'Kacheln unter dem Haus, mit Schaltern': 'Tiles below the house, with switches',
  'Aufgeschnittenes Haus und Kacheln': 'Open house and tiles',
  'Auswahlknopf auf der Karte (jeder Browser merkt sich die Wahl)': 'Selection button on the card (every browser remembers the choice)',
  'Geräte bewegen sich, solange sie laufen (nur aufgeschnittenes Haus)': 'Devices move while they are running (open house only)',
  'Saugroboter': 'Robot vacuum',
  'Fährt im aufgeschnittenen Haus, solange er reinigt': 'Drives through the open house while it is cleaning',
  'Stockwerk des Saugroboters': 'Floor of the robot vacuum',
  'Standard 0 = Erdgeschoss': 'Default 0 = ground floor',
  'Anzahl Module am Dach': 'Number of modules on the roof',
  'Standard 8. Ab 2 eingetragenen Panels (Solar) gilt deren Anzahl, dann leuchtet jedes einzeln': 'Default 8. With 2 or more panels entered (solar), their number counts and each one glows on its own',
  'Licht im Haus (Fenster leuchten, wenn es draussen dunkel ist)': 'Light in the house (windows glow when it is dark outside)',
  'Licht nur, wenn zuhause': 'Light only when home',
  'Person, Tracker oder zone.home; leer = immer': 'Person, tracker or zone.home; empty = always',
  'Wetter für das Licht': 'Weather for the light',
  'Leer = Wetter-Hintergrund der Karte': 'Empty = weather background of the card',
  'Garten zeigen (Bäume und Details)': 'Show the garden (trees and details)',
  'Jahreszeiten': 'Seasons',
  'Automatisch nach Datum': 'Automatic by date',
  'Immer Frühling': 'Always spring',
  'Immer Sommer': 'Always summer',
  'Immer Herbst': 'Always autumn',
  'Immer Winter': 'Always winter',
  'Schnee': 'Snow',
  'Automatisch nach dem Wetter': 'Automatic by weather',
  'Weihnachten': 'Christmas',
  '1. Dezember bis 6. Jänner': '1 December to 6 January',
  'Spitzenwächter am Mast (braucht die 15-Minuten-Spitze beim Netz)': 'Peak guard on the pylon (needs the 15-minute peak of the grid)',
  'Tiefgarage mit Tor': 'Underground garage with gate',
  'Zustand des Tors': 'State of the gate',
  'Sensor, Kontakt oder cover (offen, zu, öffnet, schließt)': 'Sensor, contact or cover (open, closed, opening, closing)',
  'Tor bewegen beim Antippen': 'Operate the gate by tapping',
  'Schalter, Taste, Skript oder cover; leer = nur Verlauf öffnen': 'Switch, button, script or cover; empty = only open the history',
  'Vor dem Bewegen nachfragen': 'Ask before moving',
  'Standard: Garage': 'Default: Garage',
  'Laufzeit des Tors (s)': 'Travel time of the gate (s)',
  'Standard 10': 'Default 10',
  'Leuchte bei zu': 'Lamp when closed',
  'Standard rot': 'Default red',
  'Leuchte bei offen': 'Lamp when open',
  'Standard grün': 'Default green',
  'Leuchte beim Fahren': 'Lamp while moving',
  'Standard orange': 'Default orange',
  'Farbe der Wände': 'Colour of the walls',
  'Leer = passend zum Design': 'Empty = matching the theme',
  'Farbe des Dachs': 'Colour of the roof',
  'Schaltplan (Layout Engineer)': 'Wiring diagram (layout Engineer)',
  'Schriftfeld unter dem Plan (Titel, Datum, Uhrzeit, in Betrieb, autark, Wetter, Infozeile)': 'Title block below the diagram (title, date, time, load, self-sufficient, weather, info row)',
  'Symbol der Verbraucher (einzeln änderbar beim Gerät)': 'Symbol of the consumers (can be changed per device)',
  'Wetter im Schriftfeld': 'Weather in the title block',
  'Leer = Wetter-Hintergrund bzw. erste weather-Entität': 'Empty = weather background or first weather entity',
  'Raster auf dem Zeichenblatt': 'Grid on the drawing sheet',
  'Zonen, Geräte und Rest': 'Zones, devices and rest',
  'Zonen (z. B. Stockwerke, bis 6)': 'Zones (e.g. floors, up to 6)',
  'Rahmen um jede Zone samt Geräten (einzeln pro Zone abschaltbar)': 'Frame around each zone with its devices (can be switched off per zone)',
  'Geräte direkt am Haus': 'Devices directly at the home',
  'Name der Zone für „Geräte direkt am Haus“': 'Name of the zone for “Devices directly at the home”',
  'Nur wenn zusätzlich Zonen existieren, Standard: Sonstige': 'Only if there are zones as well, default: Other',
  'Sammelkreis "Rest" (Hausverbrauch minus alle Zonen und Geräte)': 'Collective circle "Rest" (home consumption minus all zones and devices)',
  'Status (Tore, Fenster, Rauchmelder, Sensoren, beliebige Entitäten)': 'Status (gates, windows, smoke detectors, sensors, any entity)',
  'Infozeile unter der Karte': 'Info row below the card',
  'Autarkie (live)': 'Self-sufficiency (live)',
  'Eigenverbrauch (live)': 'Self-consumption (live)',
  'Akku: Restlaufzeit bzw. Zeit bis voll (braucht die Kapazität bei Batterie)': 'Battery: remaining time or time until full (needs the capacity of the battery)',
  'CO₂-Einsparung: Energiesensor (kWh, z. B. Solarertrag heute)': 'CO₂ savings: energy sensor (kWh, e.g. solar yield today)',
  'CO₂-Faktor in kg pro kWh': 'CO₂ factor in kg per kWh',
  'Standard 0.2': 'Default 0.2',
  'Weitere Werte (z. B. Tageswerte in kWh)': 'More values (e.g. daily values in kWh)',
  'Einheit (leer = vom Sensor)': 'Unit (empty = from the sensor)',
  'Aussehen: Design-Vorlage und Hintergrund': 'Appearance: theme and background',
  'Design-Vorlage (setzt Hintergrund, Kreisstil, Animation, Form)': 'Theme (sets background, circle style, animation, shape)',
  'Hintergrund (bei Tag)': 'Background (by day)',
  'Nur bei „Eigene Farbe“, z. B. #1e293b oder rgb(30, 41, 59)': 'Only for “Custom colour”, e.g. #1e293b or rgb(30, 41, 59)',
  'Eigener Verlauf (CSS)': 'Custom gradient (CSS)',
  'Nur bei „Eigener Verlauf“, z. B. linear-gradient(160deg, #0f172a, #334155)': 'Only for “Custom gradient”, e.g. linear-gradient(160deg, #0f172a, #334155)',
  'Bildadresse': 'Image address',
  'Nur bei „Eigenes Bild“, z. B. /local/haus.jpg': 'Only for “Custom image”, e.g. /local/house.jpg',
  'Bild abdunkeln': 'Darken the image',
  '0 bis 0.9, Standard 0.35': '0 to 0.9, default 0.35',
  'Bild weichzeichnen (px)': 'Blur the image (px)',
  '0 bis 30, Standard 0': '0 to 30, default 0',
  'Schriftfarbe': 'Text colour',
  'Automatisch': 'Automatic',
  'Keine': 'None',
  'Wandernde Farbflächen': 'Drifting colour areas',
  'Funkelnde Sterne': 'Twinkling stars',
  'Wetter-Entität (Regen, Schnee, Wolken … im Hintergrund)': 'Weather entity (rain, snow, clouds … in the background)',
  'z. B. weather.home; leer = kein Wetter-Effekt': 'e.g. weather.home; empty = no weather effect',
  'Nachts (Tag/Nacht-Automatik)': 'At night (automatic day/night)',
  'Aus (kein Wechsel)': 'Off (no change)',
  'Sensor für Tag/Nacht': 'Sensor for day/night',
  'Standard sun.sun (Nacht = unter dem Horizont); bei anderen Entitäten bedeutet „an“ Nacht': 'Default sun.sun (night = below the horizon); for other entities “on” means night',
  'Aussehen: Kreise (Form, Größe, Stil, Icons)': 'Appearance: circles (shape, size, style, icons)',
  'Form der Kreise': 'Shape of the circles',
  'Kreis': 'Circle',
  'Viereck (abgerundet)': 'Square (rounded)',
  'Sechseck': 'Hexagon',
  'Größe aller Kreise (0.6 – 1.4, Standard 1)': 'Size of all circles (0.6 – 1.4, default 1)',
  'Schrift wächst mit der Kreisgröße (pro Kreis überschreibbar mit dem Schrift-Schieber)': 'Text grows with the circle size (can be overridden per circle with the font slider)',
  'Kreisstil': 'Circle style',
  'Standard': 'Default',
  'Flach (ohne Verlauf und Schatten)': 'Flat (without gradient and shadow)',
  'Glas (halbtransparent)': 'Glass (semi-transparent)',
  'Neon (dünner Ring, starkes Leuchten)': 'Neon (thin ring, strong glow)',
  'Füllstand im Kreis (Batterie: Ladestand, Solar: Auslastung)': 'Fill level in the circle (battery: state of charge, solar: utilisation)',
  'Mini-Verlauf (Sparkline) in den Kreisen': 'Mini history (sparkline) in the circles',
  'Zeigt die letzten Stunden hinter dem Messwert': 'Shows the last hours behind the reading',
  'Zeitraum des Verlaufs in Stunden (1 – 48)': 'Period of the history in hours (1 – 48)',
  'Eigene Icons und Bilder (verwenden als my:name im Icon-Feld)': 'Custom icons and images (use as my:name in the icon field)',
  'Bild-URL (z. B. /local/icons/wallbox.svg)': 'Image URL (e.g. /local/icons/wallbox.svg)',
  'Mit Icon-Farbe einfärben (nur einfarbige Bilder)': 'Tint with the icon colour (single-colour images only)',
  'Aussehen: Linien und Punkte': 'Appearance: lines and dots',
  'Linienstil': 'Line style',
  'Durchgezogen': 'Solid',
  'Gestrichelt': 'Dashed',
  'Gepunktet': 'Dotted',
  'Fliegende Striche (animiert)': 'Flying dashes (animated)',
  'Neon (leuchtende Linien)': 'Neon (glowing lines)',
  'Marker auf den Linien': 'Markers on the lines',
  'Punkt': 'Dot',
  'Pfeil': 'Arrow',
  'Raute': 'Diamond',
  'Funken (Partikel mit Schweif)': 'Sparks (particles with a tail)',
  'Tropfen': 'Drops',
  'Partikel nach Quelle (Funken bei Solar/Batterie, Tropfen sonst)': 'Particles by source (sparks for solar/battery, drops otherwise)',
  'Anzahl der Punkte pro Linie': 'Number of dots per line',
  'Einer': 'One',
  'Zwei': 'Two',
  'Drei': 'Three',
  'Automatisch (mehr bei mehr Leistung)': 'Automatic (more with more power)',
  'Ecken der Linien': 'Corners of the lines',
  'Abgerundet': 'Rounded',
  'Eckig (rechte Winkel)': 'Square (right angles)',
  'Linien mit Farbverlauf (von Quelle zu Ziel)': 'Lines with a colour gradient (from source to target)',
  'Schwebende Wert-Labels an allen Linien (einzeln pro Kreis per Schalter dort)': 'Floating value labels on all lines (individually with the switch of each circle)',
  'Linien werden mit der Leistung dicker': 'Lines get thicker with more power',
  'Maximale Linienstärke': 'Maximum line width',
  'Standard 6': 'Default 6',
  'Punkte am schnellsten bei (W)': 'Dots are fastest at (W)',
  'Standard 3000': 'Default 3000',
  'Aussehen: Leuchten, Zahlen, Antippen': 'Appearance: glow, numbers, tapping',
  'Aktive Kreise leuchten': 'Active circles glow',
  'Starke Verbraucher pulsieren': 'Heavy consumers pulse',
  'Pulsieren ab (W)': 'Pulse from (W)',
  'Standard 1000': 'Default 1000',
  'Farbverlauf und Schatten in den Kreisen': 'Gradient and shadow in the circles',
  'Größe der Zahlen in den Kreisen': 'Size of the numbers in the circles',
  '1 = normal, 0.5 bis 1.6': '1 = normal, 0.5 to 1.6',
  'Zahlen zählen sanft zum neuen Wert': 'Numbers count smoothly to the new value',
  'Antippen öffnet den Verlauf des Sensors': 'Tapping opens the history of the sensor',
  'Geräte mit 0 W ausgrauen': 'Grey out devices at 0 W',
  'Als „aus“ gilt unter (W)': 'Counts as “off” below (W)',
  'Deckkraft ausgegraut': 'Opacity when greyed out',
  '0 bis 1, Standard 0.4': '0 to 1, default 0.4',
  'Ruhemodus (z. B. nachts)': 'Calm mode (e.g. at night)',
  'Immer ruhig': 'Always calm',
  'Sensor/Schalter: ruhig, solange „an“': 'Sensor/switch: calm while “on”',
  'z. B. input_boolean oder sun.sun (ruhig unter dem Horizont)': 'e.g. input_boolean or sun.sun (calm below the horizon)',
  'Ruhig von': 'Calm from',
  'Punkte im Ruhemodus': 'Dots in calm mode',
  'Langsam (Standard)': 'Slow (default)',
  'Helligkeit der Karte': 'Brightness of the card',
  '0.2 bis 1, Standard 0.75': '0.2 to 1, default 0.75',
  'Auch ruhig, wenn das Gerät „Animationen reduzieren“ eingestellt hat': 'Also calm when the device is set to “reduce motion”',
  'Grenzwerte (Warnfarbe)': 'Limits (warning colour)',
  'Kreise und Werte rot färben, wenn ein Grenzwert verletzt wird': 'Colour circles and values red when a limit is exceeded',
  'Grenzwerte': 'Limits',
  'Spannung min. (V)': 'Voltage min. (V)',
  'Standard 207': 'Default 207',
  'Spannung max. (V)': 'Voltage max. (V)',
  'Standard 253': 'Default 253',
  'Strom max. (A)': 'Current max. (A)',
  'Standard: keine Grenze': 'Default: no limit',
  'Frequenz min. (Hz)': 'Frequency min. (Hz)',
  'Standard 49.8': 'Default 49.8',
  'Frequenz max. (Hz)': 'Frequency max. (Hz)',
  'Standard 50.2': 'Default 50.2',
  'Warnfarbe': 'Warning colour',
  'Standard #e53935': 'Default #e53935',
  'bis': 'to',
  'Standard 100': 'Default 100',
  'aktualisiert {0}': 'updated {0}',
  'Letzte Aktualisierung': 'Last update',
  'Zeitpunkt-Sensor oder ein Wert des Autos, z. B. der Ladestand; zeigt „aktualisiert …“': 'Timestamp sensor or any value of the car, e.g. the state of charge; shows “updated …”',
  'unterwegs': 'away',
  '{0} entfernt': '{0} from home',
  'Wenn das Auto weg ist (Haus-Ansicht)': 'When the car is away (house view)',
  'Ausblenden': 'Hide',
  'Umriss am Platz, mit Nadel und Ladestand': 'Outline in its place, with pin and state of charge',
  'Auf der Straße, mit Nadel und Ladestand': 'On the road, with pin and state of charge',
  'akt. {0}': 'upd. {0}',
  'Entfernung': 'Distance',
  'Tracker oder Person mit Standort, oder ein Sensor in km': 'Tracker or person with a location, or a sensor in km',
  '{0} weg': '{0} away',
};
// ----- Ende der englischen Texte -----

class FlowCardVAWEditor extends HTMLElement {
  setConfig(config) {
    this._config = config || {};
    this._ensure();
    this._form.data = vawToForm(this._config);
  }

  set hass(h) {
    this._hass = h;
    if (this._form) this._form.hass = h;
  }

  _ensure() {
    if (this._form) return;
    vawLang(this._hass);
    const note = document.createElement('div');
    note.style.cssText = 'font-size:12px;opacity:.7;margin:0 0 12px';
    note.textContent = 'Flow Card Version 1.6.0 \u00b7 ' + vawT('Ansichten (views) und Positionen (positions) sowie Sonderf\u00e4lle (secondary, extra, Namen der Ringe usw.) bleiben erhalten und lassen sich im Code-Editor (\u201eYAML\u201c) erg\u00e4nzen.');
    const form = document.createElement('ha-form');
    form.schema = VAW_LG === 'en' ? vawTr(VAW_SCHEMA) : VAW_SCHEMA;
    form.hass = this._hass;
    form.computeLabel = (s) => s.label || s.name;
    form.computeHelper = (s) => s.helper || '';
    form.addEventListener('value-changed', (ev) => {
      ev.stopPropagation();
      const cfg = vawFromForm(ev.detail.value, this._config);
      this._config = cfg;
      this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: cfg }, bubbles: true, composed: true }));
    });
    this._form = form;
    this.appendChild(note);
    this.appendChild(form);
  }
}
customElements.define('flow-card-vaw-editor', FlowCardVAWEditor);

vawLang();
console.info('%c FLOW-CARD-VAW %c Version 1.6.0 ', 'background:#03a9f4;color:#fff', 'background:#333;color:#fff');
customElements.define('flow-card-vaw', FlowCardVAW);
window.customCards = window.customCards || [];
window.customCards.push({
  type: 'flow-card-vaw',
  name: 'Flow Card (W / A / V)',
  description: vawT('Energiefluss mit Leistung, Strom und Spannung') + ' (Version 1.6.0)',
  preview: true,
  documentationURL: 'https://github.com/xFirefliesx/flow-card-vaw',
});
