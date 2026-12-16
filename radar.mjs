// Builds assets/radar.svg: this week's top AI Radar picks, for the profile README.
// Run: node radar.mjs   (Node 18+, no dependencies). A GitHub Action runs it daily.
// On any fetch or parse problem it exits non-zero and leaves the old SVG in place.
import { writeFileSync } from 'node:fs';

const FEED = 'https://radar.lashvin.com/feed.json';
const TOP = 3;
const W = 1000, H = 280;
const C = {
  bg: '#0a0f22', panel: '#121934', line: '#232c52', ink: '#edf0fa', muted: '#9aa5c4', dim: '#5f6a8c',
  teal: '#45d6cf', amber: '#ffb04a',
};
const SANS = "'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif";
const MONO = "'JetBrains Mono','SFMono-Regular',Menlo,Consolas,'Liberation Mono',monospace";

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unhtml = (s) => s.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/[\s,.;:]+\S*$/, '') + '…' : s);
const t = (x, y, s, { size = 14, fill = C.ink, font = SANS, weight = 400, anchor = 'start', ls = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${ls ? ` letter-spacing="${ls}"` : ''}>${esc(s)}</text>`;

function parsePicks(html) {
  const re = /<li><a href="([^"]+)">([^<]+)<\/a> \(score ([\d.]+), licence: ([^)]+)\):\s*([\s\S]*?)<\/li>/g;
  const picks = [];
  for (const m of html.matchAll(re)) {
    picks.push({ url: m[1], name: unhtml(m[2]), score: Number(m[3]), licence: unhtml(m[4]), blurb: unhtml(m[5]) });
  }
  return picks.sort((a, b) => b.score - a.score).slice(0, TOP);
}

async function main() {
  const res = await fetch(FEED, { headers: { 'user-agent': 'vinvirtual-profile-radar' } });
  if (!res.ok) throw new Error(`feed HTTP ${res.status}`);
  const feed = await res.json();
  const issue = feed.items?.[0];
  if (!issue?.content_html) throw new Error('feed has no items');
  // Prefer the Robotics section; fall back to the whole issue.
  const robotics = issue.content_html.split(/<h3>/).find((sec) => /^Robotics</.test(sec));
  let picks = parsePicks(robotics || '');
  if (picks.length < TOP) picks = parsePicks(issue.content_html);
  if (picks.length < TOP) throw new Error(`only ${picks.length} picks parsed`);

  const week = issue.title.replace(/^AI Radar\s*/, '');
  const summary = issue.summary.replace(/\.$/, '');
  const max = picks[0].score;

  const rows = picks.map((p, i) => {
    const y = 98 + i * 54;
    const bar = Math.max(8, Math.round((p.score / max) * 120));
    return `<g class="r" style="animation-delay:${0.15 + i * 0.12}s">
      ${t(40, y, String(i + 1).padStart(2, '0'), { font: MONO, size: 13, fill: C.amber, weight: 600 })}
      ${t(76, y, clip(p.name, 46), { font: MONO, size: 14, weight: 600 })}
      ${t(76, y + 19, clip(p.blurb, 92), { size: 12.5, fill: C.muted })}
      <rect x="790" y="${y - 10}" width="120" height="6" rx="3" fill="${C.line}"/>
      <rect class="bar" x="790" y="${y - 10}" width="${bar}" height="6" rx="3" fill="${C.teal}" style="animation-delay:${0.3 + i * 0.12}s"/>
      ${t(W - 40, y - 3, p.score.toFixed(1), { font: MONO, size: 13, fill: C.ink, anchor: 'end' })}
      ${t(910, y + 19, clip(p.licence, 14), { font: MONO, size: 11, fill: C.dim, anchor: 'end' })}
    </g>`;
  }).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="AI Radar ${esc(week)}: top picks ${esc(picks.map((p) => p.name).join(', '))}">
<style>
  .r{opacity:0;animation:up .6s cubic-bezier(.23,1,.32,1) forwards}
  .bar{transform-box:fill-box;transform-origin:left;transform:scaleX(0);animation:grow .9s cubic-bezier(.23,1,.32,1) forwards}
  .pulse{animation:pulse 2s ease-in-out infinite}
  @keyframes up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  @keyframes grow{to{transform:scaleX(1)}}
  @keyframes pulse{50%{opacity:.25}}
  @media (prefers-reduced-motion:reduce){.r,.bar,.pulse{animation:none;opacity:1;transform:none}}
</style>
<rect width="${W}" height="${H}" rx="20" fill="${C.bg}"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="20" fill="none" stroke="${C.line}"/>
<circle cx="44" cy="40" r="5" fill="${C.teal}" class="pulse"/>
${t(60, 45, 'AI RADAR', { font: MONO, size: 13, weight: 600, ls: 3 })}
${t(172, 45, `/ ${week} · top ${TOP} in robotics`, { font: MONO, size: 13, fill: C.dim })}
${t(W - 40, 45, summary, { font: MONO, size: 12, fill: C.muted, anchor: 'end' })}
<line x1="40" y1="62" x2="${W - 40}" y2="62" stroke="${C.line}"/>
${rows}
<line x1="40" y1="${H - 42}" x2="${W - 40}" y2="${H - 42}" stroke="${C.line}"/>
${t(40, H - 18, 'Open models, datasets and papers, ranked weekly. This strip refreshes itself daily.', { size: 12, fill: C.dim })}
${t(W - 40, H - 18, 'radar.lashvin.com →', { font: MONO, size: 12, fill: C.teal, anchor: 'end' })}
</svg>
`;
  writeFileSync(new URL('./assets/radar.svg', import.meta.url), svg);
  console.log(`radar.svg: ${week}, ${picks.map((p) => `${p.name} ${p.score}`).join(' | ')}`);
}

main().catch((e) => { console.error(`radar: ${e.message}`); process.exit(1); });
