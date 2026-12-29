// Paints the SVG backs made by backs_liguria.py. Usage: CHROME=<path> node tools/backs_paint.mjs <folder>
import { chromium } from '@playwright/test'; import fs from 'fs';
const dir = process.argv[2], font = (pack, file) => fs.readFileSync(`node_modules/@fontsource/${pack}/files/${file}.woff2`).toString('base64');
const css = `<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${font('im-fell-double-pica-sc', 'im-fell-double-pica-sc-latin-400-normal')})}@font-face{font-family:FI;src:url(data:font/woff2;base64,${font('im-fell-double-pica', 'im-fell-double-pica-latin-400-italic')})}body{margin:0}</style>`;
const b = await chromium.launch({ executablePath: process.env.CHROME }), p = await b.newPage({ viewport: { width: 440, height: 770 }, deviceScaleFactor: 2 });
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.svg'))) { await p.setContent(css + fs.readFileSync(`${dir}/${f}`, 'utf8')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200); await p.screenshot({ path: `${dir}/${f.replace('.svg', '.png')}` }); }
await b.close();
