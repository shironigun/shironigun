// Draws the profile's project showcase from the table below, so every card says the same true thing.
//   node assets/build/portfolio.mjs
// Writes assets/work/<slug>.svg (project cards), assets/nav/<slug>.svg (the small cards other repos use to link
// back into the portfolio) and assets/capabilities.svg (which project shows which capability).
//
// Style: the profile's own panels (assets/track.svg, assets/marketplace.svg): a dark gradient, a faint dot grid,
// a hairline border and Schibsted Grotesk. Each project keeps its own brand colour and mark, so a card reads as
// that product at a glance. Every number comes from the project itself (its README or the portfolio's
// src/content/projects.js); change it there first, then here.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FONT = `font-family="'Schibsted Grotesk', 'Inter', 'Segoe UI Variable Display', 'Segoe UI', 'SF Pro Display', -apple-system, 'Helvetica Neue', Arial, sans-serif"`;
const INK = '#ECEDEF', BODY = '#B4B8C0', MUTED = '#8E939C', HAIR = '#262A32';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---- Brand marks, each in its product's own drawing, at d x d with the top-left at (x, y) ----
const MARKS = {
  // Redline: the app's logo (client/src/components/RedlineMark.tsx).
  redline: (x, y, d) => `<g transform="translate(${x} ${y}) scale(${d / 64})"><rect x="1" y="1" width="62" height="62" rx="13" fill="#0b0e16" stroke="#3a4670" stroke-width="2"/><rect x="12" y="14" width="30" height="6" rx="3" fill="#e7e9f0"/><rect x="12" y="29" width="34" height="6" rx="3" fill="#ff3b4e"/><circle cx="53" cy="32" r="4" fill="#ff3b4e"/><rect x="12" y="44" width="22" height="6" rx="3" fill="#e7e9f0"/></g>`,
  // Beacon: the lighthouse in Beacon blue (frontend/src/components/BeaconMark.tsx).
  beacon: (x, y, d) => `<g transform="translate(${x} ${y}) scale(${d / 200})"><rect width="200" height="200" rx="48" fill="#ffffff"/><g transform="translate(12 12) scale(0.88)"><circle cx="100" cy="66" r="46" fill="#4c9be8" opacity="0.12"/><path d="M100 66 L24 40 M100 66 L20 86 M100 66 L176 40 M100 66 L180 86" fill="none" stroke="#4c9be8" stroke-width="7" stroke-linecap="round" opacity="0.5"/><path d="M82 178 L89 86 H111 L118 178 Z" fill="#4c9be8"/><path d="M86 118 H114 M84 150 H116" fill="none" stroke="#ffffff" stroke-width="9"/><rect x="84" y="56" width="32" height="30" rx="5" fill="#1e4f86"/><rect x="91" y="62" width="18" height="18" rx="3" fill="#ffe8a3"/><path d="M80 56 L100 36 L120 56 Z" fill="#1e4f86"/><rect x="66" y="174" width="68" height="10" rx="5" fill="#1e4f86"/></g></g>`,
  // The marketplace: a plug on the marketplace's night-blue tile.
  marketplace: (x, y, d) => `<g transform="translate(${x} ${y}) scale(${d / 200})"><rect width="200" height="200" rx="48" fill="#151d3b" stroke="#2c3a6e" stroke-width="4"/><g transform="translate(20 22) scale(0.8)"><rect x="80" y="30" width="12" height="40" rx="6" fill="#c7d0e6"/><rect x="108" y="30" width="12" height="40" rx="6" fill="#c7d0e6"/><rect x="62" y="64" width="76" height="62" rx="16" fill="#7c9cff"/><path d="M100 126 V146 C100 170 70 168 58 182" fill="none" stroke="#7c9cff" stroke-width="12" stroke-linecap="round"/><circle cx="100" cy="95" r="9" fill="#151d3b"/></g></g>`,
  // AI evaluation: three runs, each passing (the portfolio's picture for it).
  evals: (x, y, d) => `<g transform="translate(${x} ${y}) scale(${d / 200})"><rect width="200" height="200" rx="48" fill="#0f2a27" stroke="#1f4d47" stroke-width="4"/>${[56, 100, 144].map((cy) => `<rect x="82" y="${cy - 13}" width="80" height="26" rx="13" fill="#2dd4bf" fill-opacity=".18" stroke="#2dd4bf" stroke-width="3"/><circle cx="54" cy="${cy}" r="17" fill="#0f2a27" stroke="#2dd4bf" stroke-width="5"/><path d="M46 ${cy} l6 6 l11 -12" fill="none" stroke="#2dd4bf" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`,
  // The portfolio: a browser window with the site's little agent.
  portfolio: (x, y, d) => `<g transform="translate(${x} ${y}) scale(${d / 200})"><rect width="200" height="200" rx="48" fill="#1d1b2e" stroke="#3b3560" stroke-width="4"/><rect x="34" y="46" width="132" height="108" rx="14" fill="none" stroke="#a78bfa" stroke-width="6"/><path d="M34 72 H166" stroke="#a78bfa" stroke-width="6"/><circle cx="50" cy="59" r="4.5" fill="#a78bfa"/><circle cx="64" cy="59" r="4.5" fill="#a78bfa"/><rect x="80" y="92" width="40" height="36" rx="10" fill="#a78bfa"/><circle cx="92" cy="108" r="4.5" fill="#1d1b2e"/><circle cx="108" cy="108" r="4.5" fill="#1d1b2e"/><path d="M100 92 V82" stroke="#a78bfa" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="79" r="5" fill="#a78bfa"/></g>`,
  // Security labs: a shield with a check.
  security: (x, y, d) => `<g transform="translate(${x} ${y}) scale(${d / 200})"><rect width="200" height="200" rx="48" fill="#2b1a12" stroke="#5a3320" stroke-width="4"/><path d="M100 36 L152 56 V100 C152 134 128 156 100 166 C72 156 48 134 48 100 V56 Z" fill="#FF6633" fill-opacity=".16" stroke="#FF6633" stroke-width="7" stroke-linejoin="round"/><path d="M78 102 l15 15 l30 -32" fill="none" stroke="#FF6633" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>`,
};

// ---- The work. `area` places it in the capability matrix; `kpi` is the project's own headline number. ----
const WORK = [
  { slug: 'redline', name: 'Redline', accent: '#ff3b4e', eyebrow: 'AI agents · QA workbench',
    line: 'Takes a user story to house-style test cases, Playwright automation, pipeline runs and bug reports. A person approves every write to Azure DevOps.',
    kpi: ['19', 'specialised AI agents'], meta: ['.NET 8', 'React 19', 'PostgreSQL', '271 tests'],
    links: 'Live demo · public code', href: 'https://github.com/shironigun/Redline',
    nav: 'User story to reviewed tests and bugs' },
  { slug: 'marketplace', name: 'Claude Code marketplace', accent: '#7c9cff', eyebrow: 'Agent skills · developer tools',
    line: 'Plugins for the work around shipping software: QA, bug filing, release notes, design review, guides and films. Each waits for a yes before it writes.',
    kpi: ['41', 'skills in 11 plugins'], meta: ['Claude Code', 'MCP', 'Playwright', 'CI-validated'],
    links: 'Public code · one-line install', href: 'https://github.com/shironigun/marketplace',
    nav: '11 plugins, 41 skills, human-gated' },
  { slug: 'evals', name: 'Skills Evals Lab', accent: '#2dd4bf', eyebrow: 'AI evaluation',
    line: 'How to decide an AI feature is ready when its answers change from run to run, and a 17-lesson beginner course with six hands-on labs.',
    kpi: ['3 of 3', 'runs must pass before a case counts'], meta: ['Eval design', 'Repeated runs', '17 lessons'],
    links: 'Case study · interactive lab', href: 'https://shironigun.github.io/case-studies/ai-evaluation',
    nav: 'Releasing AI features you can trust' },
  { slug: 'beacon', name: 'Beacon', accent: '#4c9be8', eyebrow: 'Product · board analytics',
    line: 'A support-board dashboard for Azure DevOps: every number recomputes from the filters, and any view saves as one offline report.',
    kpi: ['1 file', 'offline report, filters still working'], meta: ['FastAPI', 'React', 'AI summaries'],
    links: 'Live demo · private code', href: 'https://beacon-demo-2f8e.onrender.com',
    nav: 'Board analytics that follow your filters' },
  { slug: 'portfolio', name: 'Portfolio', accent: '#a78bfa', eyebrow: 'Product · case studies',
    line: 'The case studies behind the work: the question each project answered, what I decided, and what shipped. Built with AI agents, reviewed by me.',
    kpi: ['31', 'projects and case studies'], meta: ['React', 'Vite', 'GitHub Pages'],
    links: 'Live site · public code', href: 'https://shironigun.github.io',
    nav: 'Case studies and the thinking behind them' },
  { slug: 'security', name: 'Web security labs', accent: '#FF6633', eyebrow: 'Security testing practice',
    line: 'Lab-by-lab notes from the PortSwigger Web Security Academy: access control, authentication, DOM-based bugs and XSS, with steps, payloads and takeaways.',
    kpi: ['4', 'vulnerability classes, lab by lab'], meta: ['Burp Suite', 'Write-ups'],
    links: 'Public notes', href: 'https://github.com/shironigun/PortSwigger-Learning',
    nav: 'PortSwigger Academy lab write-ups' },
];

// Which capabilities each project actually exercises (from what each one does, not aspiration).
const AREAS = ['Applied AI and agents', 'AI evaluation and quality', 'Developer tools and automation', 'Product and analytics'];
const MATRIX = {
  redline: [1, 1, 1, 0],
  marketplace: [1, 1, 1, 0],
  evals: [1, 1, 0, 0],
  beacon: [1, 0, 0, 1],
  portfolio: [1, 0, 0, 1],
  security: [0, 1, 0, 0],
};

// ---- Helpers ----
function wrap(text, max) {
  const out = []; let line = '';
  for (const w of text.split(' ')) {
    if ((line + ' ' + w).trim().length > max) { out.push(line.trim()); line = w; } else line += ' ' + w;
  }
  if (line.trim()) out.push(line.trim());
  return out;
}
const tlines = (arr, x, y, lh, attrs) => arr.map((l, i) => `<text x="${x}" y="${y + i * lh}" ${attrs}>${esc(l)}</text>`).join('\n');
function panel(id, W, H, rx, accent) {
  return `<defs>
  <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#161920"/><stop offset="1" stop-color="#0F1115"/></linearGradient>
  <radialGradient id="${id}-glow" cx="1" cy="0" r="0.8"><stop offset="0" stop-color="${accent}" stop-opacity=".16"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
  <pattern id="${id}-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#fff" fill-opacity=".07"/></pattern>
</defs>
<rect width="${W}" height="${H}" rx="${rx}" fill="url(#${id}-bg)"/>
<rect width="${W}" height="${H}" rx="${rx}" fill="url(#${id}-dots)"/>
<rect width="${W}" height="${H}" rx="${rx}" fill="url(#${id}-glow)"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${rx}" fill="none" stroke="${HAIR}"/>`;
}
const svg = (W, H, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}" ${FONT}>
<title>${esc(label)}</title>
${body}
</svg>
`;
function chip(x, y, text, color) {
  const w = text.length * 7.6 + 26;
  return { w, s: `<rect x="${x}" y="${y}" width="${w}" height="28" rx="14" fill="${color}" fill-opacity=".1" stroke="${color}" stroke-opacity=".35"/><text x="${x + w / 2}" y="${y + 19}" text-anchor="middle" font-size="13" font-weight="600" fill="${BODY}">${esc(text)}</text>` };
}

// Rough advance widths for the 34px bold headline number, so its label sits a fixed gap after it.
const kpiWidth = (s) => [...s].reduce((w, ch) => w + (ch === ' ' ? 9 : /[0-9]/.test(ch) ? 20 : /[il1]/.test(ch) ? 10 : 18), 0);

// ---- Project card, 600 x 340 ----
function card(p) {
  const W = 600, H = 340;
  let cx = 32; const chips = p.meta.map((m) => { const c = chip(cx, 256, m, p.accent); cx += c.w + 8; return c.s; }).join('\n');
  const label = `${p.name}: ${p.kpi[0]} ${p.kpi[1]}. ${p.line} ${p.links}.`;
  return svg(W, H, label, `${panel(`w-${p.slug}`, W, H, 24, p.accent)}
<rect x="32" y="0" width="64" height="4" rx="2" fill="${p.accent}"/>
${MARKS[p.slug](32, 30, 60)}
<text x="108" y="52" font-size="12.5" font-weight="700" letter-spacing="1.6" fill="${p.accent}">${esc(p.eyebrow.toUpperCase())}</text>
<text x="108" y="82" font-size="27" font-weight="700" fill="${INK}">${esc(p.name)}</text>
${tlines(wrap(p.line, 66), 32, 132, 23, `font-size="16" fill="${BODY}"`)}
<text x="32" y="234" font-size="34" font-weight="700" fill="${p.accent}">${esc(p.kpi[0])}</text>
<text x="${32 + kpiWidth(p.kpi[0]) + 12}" y="232" font-size="15" fill="${MUTED}">${esc(p.kpi[1])}</text>
${chips}
<text x="568" y="316" text-anchor="end" font-size="13.5" font-weight="600" fill="${MUTED}">${esc(p.links)}  →</text>`);
}

// ---- Small card for other repos' "more from" rows, 420 x 104 ----
function nav(p) {
  const W = 420, H = 104;
  return svg(W, H, `${p.name}: ${p.nav}`, `${panel(`n-${p.slug}`, W, H, 18, p.accent)}
${MARKS[p.slug](22, 22, 60)}
<text x="98" y="47" font-size="20" font-weight="700" fill="${INK}">${esc(p.name)}</text>
<text x="98" y="73" font-size="14.5" fill="${MUTED}">${esc(p.nav)}</text>
<rect x="22" y="${H - 3}" width="44" height="3" rx="1.5" fill="${p.accent}"/>`);
}

// ---- Capability matrix: projects down, capabilities across, 1280 wide ----
function capabilities() {
  const W = 1280, rowH = 62, top = 128, H = top + WORK.length * rowH + 40, nameW = 360;
  const colW = (W - 64 - nameW) / AREAS.length;
  const head = AREAS.map((a, i) => {
    const x = 32 + nameW + colW * i + colW / 2;
    return tlines(wrap(a, 18), x, 76, 19, `text-anchor="middle" font-size="14.5" font-weight="700" fill="${INK}"`);
  }).join('\n');
  const rows = WORK.map((p, r) => {
    const y = top + r * rowH;
    const cells = MATRIX[p.slug].map((on, i) => {
      const x = 32 + nameW + colW * i + colW / 2;
      return on
        ? `<circle cx="${x}" cy="${y + rowH / 2}" r="11" fill="${p.accent}"/><circle class="pulse" cx="${x}" cy="${y + rowH / 2}" r="11" fill="${p.accent}" style="animation-delay:${(r * 0.35 + i * 0.15).toFixed(2)}s"/>`
        : `<circle cx="${x}" cy="${y + rowH / 2}" r="5" fill="none" stroke="#3A3F49" stroke-width="2"/>`;
    }).join('');
    return `<rect x="24" y="${y + 4}" width="${W - 48}" height="${rowH - 8}" rx="14" fill="#ffffff" fill-opacity="${r % 2 ? 0 : 0.025}"/>
${MARKS[p.slug](40, y + 13, 36)}
<text x="90" y="${y + 37}" font-size="18" font-weight="700" fill="${INK}">${esc(p.name)}</text>
<line x1="${32 + nameW}" y1="${y + rowH / 2}" x2="${W - 32}" y2="${y + rowH / 2}" stroke="${HAIR}" stroke-width="2"/>
${cells}`;
  }).join('\n');
  const label = 'Which project shows which capability. ' + WORK.map((p) => `${p.name}: ${AREAS.filter((_, i) => MATRIX[p.slug][i]).join(', ')}`).join('. ') + '.';
  return svg(W, H, label, `<style>.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 3.2s ease-out infinite}@keyframes pulse{0%{transform:scale(1);opacity:.5}70%,100%{transform:scale(2.2);opacity:0}}@media (prefers-reduced-motion: reduce){.pulse{animation:none;opacity:0}}</style>
${panel('cap', W, H, 28, '#7c9cff')}
<text x="40" y="58" font-size="12.5" font-weight="700" letter-spacing="1.6" fill="${MUTED}">CAPABILITY MAP</text>
<text x="40" y="86" font-size="15" fill="${BODY}">What each project shows</text>
${head}
${rows}`);
}

mkdirSync(join(OUT, 'work'), { recursive: true });
mkdirSync(join(OUT, 'nav'), { recursive: true });
for (const p of WORK) {
  writeFileSync(join(OUT, 'work', `${p.slug}.svg`), card(p));
  writeFileSync(join(OUT, 'nav', `${p.slug}.svg`), nav(p));
}
writeFileSync(join(OUT, 'capabilities.svg'), capabilities());
console.log(`Wrote ${WORK.length} project cards, ${WORK.length} nav cards and capabilities.svg.`);
