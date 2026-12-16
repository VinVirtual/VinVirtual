import { chromium } from '/home/robo/projects/teleop-playground/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 1400, height: 1100 }, colorScheme: 'dark' });
await p.goto('https://github.com/VinVirtual', { waitUntil: 'networkidle' });
await p.waitForTimeout(5000);
await p.screenshot({ path: 'shots/live.png' });
console.log(await p.evaluate(() => [...document.querySelectorAll('article img')].map(i => i.src.slice(0, 60) + ' ' + i.naturalWidth)));
await b.close();
