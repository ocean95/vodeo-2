// 도구들이 함께 쓰는 부분: shorts 폴더만 보여 주는 임시 서버와 화면 없는 크롬
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.wav': 'audio/wav' };
export async function open(before) {
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const chrome = process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
  const browser = await puppeteer.launch({ executablePath: chrome, headless: true, defaultViewport: { width: 1080, height: 1920 } });
  const page = await browser.newPage(); page.on('pageerror', e => console.error('화면 오류:', e.message));
  if (before) await page.evaluateOnNewDocument(before);
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  await page.waitForFunction(() => !!window.__timelines?.main, { timeout: 60000 });
  return { page, close: async () => { await browser.close(); server.close(); } };
}
