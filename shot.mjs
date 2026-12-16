import { chromium } from '/home/robo/projects/teleop-playground/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const out = process.argv[2] || 'shots';
for (const [name, scheme, wait, w] of [['dark', 'dark', 6000, 1000], ['light', 'light', 6000, 900], ['early', 'dark', 700, 1000]]) {
  const p = await b.newPage({ viewport: { width: w + 64, height: 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
  const bg = scheme === 'dark' ? '#0d1117' : '#ffffff';

  await p.goto(`file://${process.cwd()}/page-${name}.html`).catch(()=>{});
  await p.waitForTimeout(wait);
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: true });
}
await b.close();
