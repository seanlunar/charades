// Packs the web export into one HTML file for sharing a quick preview: npm run preview
import { readFileSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const TYPES = { '.ttf': 'font/ttf', '.wav': 'audio/wav', '.png': 'image/png' };
const page = readFileSync(new URL('index.html', dist), 'utf8');
const script = page.match(/<script src="\/([^"]+)"[^>]*><\/script>/);
if (!script) throw new Error('No script found in dist/index.html');

const js = readFileSync(new URL(script[1], dist), 'utf8')
  .replace(/"\/(assets\/[^"?]+)(\?[^"]*)?"/g, (whole, path) => {
    const type = TYPES[extname(path)];
    return type ? `"data:${type};base64,${readFileSync(new URL(path, dist)).toString('base64')}"` : whole;
  })
  .replace(/<\/script/gi, '<\\/script');

// The preview is not served from the site root, so start the router at "/" and keep it from touching the address.
const shim = `<script>{const h=history;for(const k of['pushState','replaceState']){const f=h[k].bind(h);h[k]=(s,t,u)=>{try{f(s,t,u)}catch{f(s,t)}}}h.replaceState(null,'','/')}</script>`;
const about = `<meta name="claude:search" content="A Malawian charades party game in Chichewa and English. One player holds the phone on their head and guesses while friends describe or act out the word. Pick a deck, set teams and round length, then score with Correct and Pass buttons. Bright chitenje-style colours, like Heads Up.">`;

const html = page
  .replace(/<link rel="icon"[^>]*>/, '')
  .replace('</title>', () => `</title>${about}`)
  .replace(script[0], () => `${shim}<script>${js}</script>`);
writeFileSync(new URL('preview.html', dist), html);
console.log(`dist/preview.html, ${Math.round(html.length / 1024)} KB`);
