// Builds assets/profile.svg: one self-contained animated card for the GitHub profile README.
// Run: node build.mjs   (no dependencies; reads src/avatar.jpg)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const W = 1000;
const H = 1504;
const C = {
  bg: '#0a0f22', panel: '#121934', line: '#232c52', ink: '#edf0fa', muted: '#9aa5c4', dim: '#5f6a8c',
  teal: '#45d6cf', amber: '#ffb04a', blue: '#8fa2ff',
};
const SANS = "'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif";
const MONO = "'JetBrains Mono','SFMono-Regular',Menlo,Consolas,'Liberation Mono',monospace";
const CH = 0.61; // monospace advance per px of font size

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const t = (x, y, s, { size = 15, fill = C.ink, font = SANS, weight = 400, anchor = 'start', ls = 0, extra = '' } = {}) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${ls ? ` letter-spacing="${ls}"` : ''} ${extra}>${esc(s)}</text>`;
const reveal = (d, body) => `<g class="r" style="animation-delay:${d}s">${body}</g>`;

// The skill count and names come from the marketplace catalog, so the card cannot go out of date. Run after every VinSkills change.
const catalog = JSON.parse(readFileSync(process.env.CATALOG || new URL('../vinskills/catalog.json', import.meta.url)));
const SKILLS = catalog.skills.map((s) => s.name);

const avatar = readFileSync(new URL('./src/avatar.jpg', import.meta.url)).toString('base64');

// ---------- header bar ----------
const header = `
  <rect x="0" y="0" width="${W}" height="52" rx="20" fill="${C.panel}"/>
  <rect x="0" y="30" width="${W}" height="22" fill="${C.panel}"/>
  <line x1="0" y1="52" x2="${W}" y2="52" stroke="${C.line}"/>
  <circle cx="34" cy="26" r="5" fill="${C.teal}" class="pulse"/>
  ${t(50, 31, 'VINVIRTUAL', { font: MONO, size: 13, fill: C.ink, weight: 600, ls: 3 })}
  ${t(176, 31, '/ field log', { font: MONO, size: 13, fill: C.dim })}
  ${t(W - 32, 31, 'KUALA LUMPUR · UTC+8', { font: MONO, size: 12, fill: C.muted, anchor: 'end', ls: 2 })}`;

// ---------- hero: avatar ----------
const AX = 40, AY = 84, AW = 396, AH = 528;
const corner = (x, y, dx, dy) => `<path d="M${x} ${y + dy * 22}V${y}H${x + dx * 22}" fill="none" stroke="${C.amber}" stroke-width="2.5"/>`;
const avatarBlock = reveal(0.05, `
  <clipPath id="ac"><rect x="${AX}" y="${AY}" width="${AW}" height="${AH}" rx="14"/></clipPath>
  <g clip-path="url(#ac)">
    <image href="data:image/jpeg;base64,${avatar}" x="${AX}" y="${AY}" width="${AW}" height="${AH}" preserveAspectRatio="xMidYMid slice"/>
    <rect x="${AX}" y="${AY + AH - 120}" width="${AW}" height="120" fill="url(#fadeDown)"/>
    <rect class="scan" x="${AX}" y="${AY - 60}" width="${AW}" height="60" fill="url(#scanG)"/>
  </g>
  <rect x="${AX}" y="${AY}" width="${AW}" height="${AH}" rx="14" fill="none" stroke="${C.line}"/>
  ${corner(AX - 8, AY - 8, 1, 1)}${corner(AX + AW + 8, AY - 8, -1, 1)}
  ${corner(AX - 8, AY + AH + 8, 1, -1)}${corner(AX + AW + 8, AY + AH + 8, -1, -1)}
  <rect x="${AX + 16}" y="${AY + 16}" width="132" height="26" rx="6" fill="${C.bg}" fill-opacity="0.75" stroke="${C.line}"/>
  <circle cx="${AX + 30}" cy="${AY + 29}" r="4" fill="${C.teal}" class="pulse"/>
  ${t(AX + 42, AY + 34, 'ONLINE · KL', { font: MONO, size: 12, fill: C.teal, weight: 600, ls: 1.5 })}
  ${t(AX + 22, AY + AH - 46, 'LASHVIN', { font: MONO, size: 20, fill: C.ink, weight: 700, ls: 4 })}
  ${t(AX + 22, AY + AH - 22, 'AI engineer · robots, agents, products', { font: MONO, size: 13, fill: C.teal })}`);

// ---------- hero: right column ----------
const RX = 480;
const kv = [
  ['Now', 'Humanoid robotics at Eastworlds'],
  ['Before', 'AI agents and voice characters'],
  ['Building', 'Gathiqo · The Three Minds studio'],
  ['Open', `${SKILLS.length} Claude Code skills, MIT`],
  ['Stack', 'Python · TypeScript · C++'],
  ['Base', 'Kuala Lumpur, Malaysia'],
];
const kvRows = kv.map(([k, v], i) => {
  const y = 420 + i * 29;
  const dots = '.'.repeat(Math.max(2, 11 - k.length));
  return reveal(0.55 + i * 0.07, `${t(RX, y, k, { font: MONO, size: 15, fill: C.teal, weight: 600 })}${t(RX + k.length * 15 * CH + 6, y, dots, { font: MONO, size: 15, fill: C.dim })}${t(RX + 118, y, v, { font: MONO, size: 15, fill: C.ink })}`);
}).join('');

// telemetry wave: a sine that scrolls left inside a clip
const wavePath = (() => {
  let d = 'M0 0';
  for (let x = 0; x <= 560; x += 4) d += ` L${x} ${(Math.sin(x / 40 * Math.PI * 2) * 6 + Math.sin(x / 13) * 2).toFixed(1)}`;
  return d;
})();
const wave = reveal(0.45, `
  <clipPath id="wc"><rect x="${RX}" y="334" width="480" height="48"/></clipPath>
  <rect x="${RX}" y="334" width="480" height="48" rx="8" fill="${C.panel}" stroke="${C.line}"/>
  <g clip-path="url(#wc)"><g transform="translate(${RX} 364)"><path class="wave" d="${wavePath}" fill="none" stroke="${C.teal}" stroke-width="2" stroke-linejoin="round"/></g></g>
  <rect x="${RX + 1}" y="335" width="60" height="46" fill="url(#waveFadeL)"/>
  <rect x="${RX + 419}" y="335" width="60" height="46" fill="url(#waveFadeR)"/>
  <rect x="${RX + 6}" y="339" width="92" height="16" rx="4" fill="${C.panel}"/>${t(RX + 12, 351, 'TELEOP LINK', { font: MONO, size: 10, fill: C.muted, ls: 2 })}
  <rect x="${RX + 436}" y="365" width="38" height="15" rx="4" fill="${C.panel}"/>${t(RX + 468, 376, 'live', { font: MONO, size: 10, fill: C.amber, anchor: 'end', ls: 1 })}`);

const heroText = `
  ${reveal(0.15, t(RX, 112, '// whoami', { font: MONO, size: 14, fill: C.teal }))}
  ${reveal(0.22, t(RX - 3, 182, 'Lashvin', { size: 66, weight: 700, ls: -1.5 }))}
  ${reveal(0.29, t(RX - 3, 250, 'Manimaran', { size: 66, weight: 700, ls: -1.5, fill: C.ink }))}
  ${reveal(0.36, t(RX, 288, 'I build AI that ships: humanoid robots,', { size: 19, fill: C.muted }))}
  ${reveal(0.4, t(RX, 313, 'AI agents and products people pay for.', { size: 19, fill: C.muted }))}
  ${wave}${kvRows}
  ${reveal(1.05, `<rect x="${RX}" y="${612 - 40}" width="${W - RX - 40}" height="40" rx="8" fill="none" stroke="${C.line}"/>${t(RX + 14, 597, '→ www.lashvin.com', { font: MONO, size: 15, fill: C.amber, weight: 600 })}${t(W - 54, 597, 'portfolio · notes · games', { font: MONO, size: 12, fill: C.muted, anchor: 'end' })}`)}`;


// ---------- section heading ----------
const heading = (y, num, label, d) => reveal(d, `${t(40, y, num, { font: MONO, size: 13, fill: C.amber, weight: 700, ls: 2 })}${t(78, y, label, { font: MONO, size: 13, fill: C.muted, ls: 3 })}<line x1="${78 + label.length * 13 * CH + 30}" y1="${y - 4}" x2="${W - 40}" y2="${y - 4}" stroke="${C.line}"/>`);

// ---------- what I work on: three panels with live icons ----------
const PY = 690, PW = 293, PH = 236, PG = 20;
const panels = [
  { n: '01', title: 'Robots', color: C.teal, lead: 'Teleop, safety and data', sub: 'for humanoid robots.', pts: ['VR, mocap and glove teleop', 'On-robot safety and watchdogs', 'Recorders and dataset tools'] },
  { n: '02', title: 'Agents', color: C.blue, lead: 'AI that does real work,', sub: 'not demos.', pts: ['Voice characters and avatars', 'Agent pipelines at scale', 'Evals for bots and RAG'] },
  { n: '03', title: 'Products', color: C.amber, lead: 'Live products, built', sub: 'to sell.', pts: ['Gathiqo marketplace', 'Doorline ticketing', 'Crowd Lights · Photo Drop'] },
];
const iconRobot = (x, y, c) => `
  <g stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none">
    <path d="M${x - 16} ${y + 26}H${x + 16}"/><path d="M${x} ${y + 26}V${y + 14}"/>
    <g class="arm1" style="transform-origin:${x}px ${y + 14}px">
      <path d="M${x} ${y + 14}L${x + 14} ${y - 6}"/>
      <g class="arm2" style="transform-origin:${x + 14}px ${y - 6}px"><path d="M${x + 14} ${y - 6}L${x + 34} ${y - 2}"/><path d="M${x + 34} ${y - 2}l5 -5M${x + 34} ${y - 2}l5 5"/></g>
    </g>
  </g><circle cx="${x}" cy="${y + 14}" r="4" fill="${c}"/>`;
const iconAgents = (x, y, c) => {
  const p = [[x, y - 14], [x - 18, y + 18], [x + 22, y + 16]];
  const loop = `M${p[0]} L${p[1]} L${p[2]} Z`.replace(/,/g, ' ');
  return `<path d="${loop}" fill="none" stroke="${c}" stroke-opacity="0.5" stroke-width="2"/>${p.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6" fill="${C.panel}" stroke="${c}" stroke-width="2.5"/>`).join('')}
  <circle r="3.5" fill="${C.ink}"><animateMotion dur="3s" repeatCount="indefinite" path="${loop}"/></circle>
  <circle r="3" fill="${c}"><animateMotion dur="3s" begin="-1.5s" repeatCount="indefinite" path="${loop}"/></circle>`;
};
const iconProducts = (x, y, c) => [0, 1, 2].map((i) => `<rect class="bob" style="animation-delay:${-i * 0.5}s" x="${x - 20 + i * 4}" y="${y + 12 - i * 13}" width="40" height="10" rx="3" fill="${i === 2 ? c : 'none'}" stroke="${c}" stroke-width="2.5"/>`).join('');
const icons = [iconRobot, iconAgents, iconProducts];
const panelSvg = panels.map((p, i) => {
  const x = 40 + i * (PW + PG);
  const pts = p.pts.map((s, j) => `<circle cx="${x + 26}" cy="${PY + 160 + j * 26 - 5}" r="3" fill="${p.color}"/>${t(x + 38, PY + 160 + j * 26, s, { size: 14, fill: C.muted })}`).join('');
  return reveal(1.15 + i * 0.12, `
    <rect x="${x}" y="${PY}" width="${PW}" height="${PH}" rx="14" fill="${C.panel}" stroke="${C.line}"/>
    <rect x="${x}" y="${PY}" width="${PW}" height="3" rx="1.5" fill="${p.color}"/>
    ${t(x + 22, PY + 38, p.n, { font: MONO, size: 12, fill: p.color, weight: 700, ls: 2 })}
    ${t(x + 22, PY + 72, p.title, { size: 28, weight: 700 })}
    ${t(x + 22, PY + 104, p.lead, { size: 15, fill: C.ink })}
    ${t(x + 22, PY + 124, p.sub, { size: 15, fill: C.ink })}
    ${icons[i](x + PW - 58, PY + 48, p.color)}
    <line x1="${x + 22}" y1="${PY + 140}" x2="${x + PW - 22}" y2="${PY + 140}" stroke="${C.line}"/>
    ${pts}`);
}).join('');

// ---------- shipped ----------
const SY = 992;
const shipped = [
  ['Gathiqo', 'Event vendor marketplace, Malaysia', 'LIVE', C.teal],
  ['Doorline', 'Ticketing with QR door scanning', 'PRODUCT', C.amber],
  ['Crowd Lights', "A crowd's phones become one light show", 'PRODUCT', C.amber],
  ['Photo Drop', 'Guests upload, the album updates live', 'PRODUCT', C.amber],
  ['The Three Minds', 'Design and build studio, three founders', 'STUDIO', C.blue],
  ['lashvin.com', '3D portfolio, notes and browser games', 'LIVE', C.teal],
];
const shipSvg = shipped.map(([name, line, tag, c], i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = 40 + col * 470, y = SY + row * 62;
  const tw = tag.length * 11 * CH + 18;
  return reveal(1.6 + i * 0.06, `
    <rect x="${x}" y="${y}" width="450" height="50" rx="10" fill="${C.panel}" stroke="${C.line}" class="hov"/>
    ${t(x + 18, y + 22, name, { size: 16, weight: 700 })}
    ${t(x + 18, y + 40, line, { size: 13, fill: C.muted })}
    <rect x="${x + 450 - 14 - tw}" y="${y + 15}" width="${tw}" height="20" rx="10" fill="${c}" fill-opacity="0.14" stroke="${c}" stroke-opacity="0.5"/>
    ${t(x + 450 - 14 - tw / 2, y + 29, tag, { font: MONO, size: 11, fill: c, weight: 700, anchor: 'middle', ls: 0.5 })}`);
}).join('');

// ---------- open source: two marquee rows ----------
const OY = 1252;
const inTheme = (...t) => catalog.skills.filter((s) => t.includes(s.theme)).map((s) => s.name);
const makers = inTheme('vin-media', 'vin-3d', 'vin-web');
const tools = SKILLS.filter((n) => !makers.includes(n));
const [rowA, rowB] = [makers, tools];
let keyframes = '';
const marquee = (names, y, color, id, dur, reverse) => {
  let x = 0, chips = '';
  for (const n of names) {
    const w = n.length * 13 * CH + 26;
    chips += `<rect x="${x}" y="0" width="${w}" height="30" rx="15" fill="${C.panel}" stroke="${color}" stroke-opacity="0.45"/>${t(x + w / 2, 20, n, { font: MONO, size: 13, fill: C.ink, anchor: 'middle' })}`;
    x += w + 10;
  }
  const sw = x;
  keyframes += `@keyframes ${id}{from{transform:translateX(${reverse ? -sw : 0}px)}to{transform:translateX(${reverse ? 0 : -sw}px)}}.${id}{animation:${id} ${dur}s linear infinite}`;
  return `<g transform="translate(40 ${y})"><g class="${id}">${chips}<g transform="translate(${sw} 0)">${chips}</g></g></g>`;
};
const openSource = `
  ${reveal(2.0, `${t(40, OY, `${SKILLS.length} skills for Claude Code`, { size: 24, weight: 700 })}${t(40, OY + 26, 'Video, voice, robots and dev tools that run on your own machine. MIT licence.', { size: 15, fill: C.muted })}`)}
  ${reveal(2.1, `<g clip-path="url(#mc)" mask="url(#mm)">${marquee(rowA, OY + 48, C.teal, 'mqa', rowA.length * 3.7, false)}${marquee(rowB, OY + 88, C.blue, 'mqb', rowB.length * 3.5, true)}</g>`)}
  ${reveal(2.25, `<rect x="40" y="${OY + 136}" width="${W - 80}" height="44" rx="10" fill="#060a18" stroke="${C.line}"/>
    ${t(58, OY + 164, '$', { font: MONO, size: 15, fill: C.teal, weight: 700 })}
    <clipPath id="typ"><rect class="type" x="76" y="${OY + 140}" width="0" height="36"/></clipPath>
    <g clip-path="url(#typ)">${t(76, OY + 164, 'claude plugin marketplace add VinVirtual/vinskills', { font: MONO, size: 15, fill: C.ink })}</g>
    <rect class="cur" x="76" y="${OY + 150}" width="9" height="19" fill="${C.amber}"/>`)}`;

// ---------- self-updating sites ----------
const DY = 1464;
const sites = ['radar', 'mcp', 'datasets', 'models', 'prices', 'status', 'changelog'];
let sx = 40 + 158;
const siteChips = sites.map((s, i) => {
  const w = s.length * 13 * CH + 22;
  const out = `<rect x="${sx}" y="${DY - 19}" width="${w}" height="28" rx="6" fill="none" stroke="${C.line}"/>${t(sx + w / 2, DY, s, { font: MONO, size: 13, fill: C.amber, anchor: 'middle' })}`;
  sx += w + 8;
  return out;
}).join('');
const sitesSvg = reveal(2.4, `${t(40, DY, 'Self-updating sites', { size: 14, fill: C.muted, weight: 600 })}${siteChips}${t(sx + 2, DY, '.lashvin.com', { font: MONO, size: 13, fill: C.dim })}`);

// ---------- assemble ----------
const css = `
.r{opacity:0;animation:up .9s cubic-bezier(.16,1,.3,1) forwards}
@keyframes up{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.pulse{animation:pulse 2.4s ease-in-out infinite}@keyframes pulse{0%,100%{opacity:.35}50%{opacity:1}}
.scan{animation:scan 6s cubic-bezier(.45,0,.55,1) infinite}@keyframes scan{from{transform:translateY(0)}to{transform:translateY(${AH + 60}px)}}
.wave{animation:wave 2s linear infinite}@keyframes wave{from{transform:translateX(0)}to{transform:translateX(-80px)}}
.arm1{animation:arm1 4s ease-in-out infinite alternate}@keyframes arm1{from{transform:rotate(-14deg)}to{transform:rotate(12deg)}}
.arm2{animation:arm2 4s ease-in-out infinite alternate}@keyframes arm2{from{transform:rotate(24deg)}to{transform:rotate(-26deg)}}
.bob{animation:bob 2.6s ease-in-out infinite alternate}@keyframes bob{from{transform:translateY(0)}to{transform:translateY(-5px)}}
.type{animation:type 2.4s steps(50) 2.6s forwards}@keyframes type{to{width:${50 * 15 * CH + 4}px}}
.cur{animation:cur 2.4s steps(50) 2.6s forwards,blink 1s steps(1) infinite}@keyframes cur{to{transform:translateX(${50 * 15 * CH + 4}px)}}@keyframes blink{50%{opacity:0}}
${keyframes}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.r{opacity:1}.type{width:${50 * 15 * CH + 4}px}.cur{transform:translateX(${50 * 15 * CH + 4}px)}}`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Lashvin Manimaran, AI engineer in Kuala Lumpur. Humanoid robotics, AI agents and shipped products: Gathiqo, Doorline, Crowd Lights, Photo Drop, The Three Minds. ${SKILLS.length} open-source Claude Code skills. www.lashvin.com">
<style>${css}</style>
<defs>
  <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.teal}" stop-opacity=".7"/><stop offset=".5" stop-color="#4d6dff" stop-opacity=".35"/><stop offset="1" stop-color="${C.amber}" stop-opacity=".6"/></linearGradient>
  <linearGradient id="fadeDown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg}" stop-opacity="0"/><stop offset="1" stop-color="${C.bg}" stop-opacity=".92"/></linearGradient>
  <linearGradient id="scanG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.teal}" stop-opacity="0"/><stop offset=".9" stop-color="${C.teal}" stop-opacity=".22"/><stop offset="1" stop-color="${C.teal}" stop-opacity=".7"/></linearGradient>
  <linearGradient id="waveFadeL"><stop offset="0" stop-color="${C.panel}"/><stop offset="1" stop-color="${C.panel}" stop-opacity="0"/></linearGradient>
  <linearGradient id="waveFadeR"><stop offset="0" stop-color="${C.panel}" stop-opacity="0"/><stop offset="1" stop-color="${C.panel}"/></linearGradient>
  <radialGradient id="glowT" cx=".85" cy=".1" r=".6"><stop offset="0" stop-color="#4d6dff" stop-opacity=".18"/><stop offset="1" stop-color="#4d6dff" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowB" cx=".1" cy=".95" r=".5"><stop offset="0" stop-color="${C.amber}" stop-opacity=".08"/><stop offset="1" stop-color="${C.amber}" stop-opacity="0"/></radialGradient>
  <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#ffffff" stroke-opacity=".025"/></pattern>
  <clipPath id="mc"><rect x="40" y="${OY + 44}" width="${W - 80}" height="80"/></clipPath>
  <linearGradient id="mg"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".06" stop-color="#fff"/><stop offset=".94" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <mask id="mm"><rect x="40" y="${OY + 44}" width="${W - 80}" height="80" fill="url(#mg)"/></mask>
</defs>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="${C.bg}"/>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="url(#grid)"/>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="url(#glowT)"/>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="url(#glowB)"/>
${header}
${avatarBlock}
${heroText}
${heading(662, '01', 'WHAT I WORK ON', 1.1)}
${panelSvg}
${heading(966, '02', 'SHIPPED', 1.55)}
${shipSvg}
${heading(1210, '03', 'OPEN SOURCE', 1.95)}
${openSource}
${sitesSvg}
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="none" stroke="url(#edge)" stroke-width="1.5"/>
</svg>`;

mkdirSync(new URL('./assets/', import.meta.url), { recursive: true });
writeFileSync(new URL('./assets/profile.svg', import.meta.url), svg);
const top = catalog.picks['vin-top'].skills.map((n) => catalog.skills.find((s) => s.name === n));
const file = new URL('./README.md', import.meta.url);
const readme = readFileSync(file, 'utf8').replace(/\d+ open-source Claude Code skills/, `${SKILLS.length} open-source Claude Code skills`)
  .replace(/(<!-- top:begin -->)[\s\S]*(<!-- top:end -->)/, (_, a, b) => `${a}\n| I want to | Skill |\n| --- | --- |\n${top.map((s) => `| ${s.goal} | [${s.name}](https://github.com/${s.repo}) |`).join('\n')}\n\n[See all ${SKILLS.length} skills, with pictures](https://github.com/VinVirtual/vinskills#the-skills)\n${b}`);
writeFileSync(file, readme);
console.log(`assets/profile.svg ${(svg.length / 1024).toFixed(0)} KB`);
