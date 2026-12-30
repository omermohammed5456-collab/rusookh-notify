// يقرأ صفحة القناة العامة ويحفظها في nadi.json
const fs = require('fs');
const CH = 'alnadialdinirawasi';
const dec = s => s.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();

function parse(html) {
  return html.split('data-post="').slice(1).map(b => {
    const id = +((b.match(/^[^"]*\/(\d+)"/) || [])[1]);
    const t = b.match(/js-message_text[^>]*>([\s\S]*?)<\/div>/);
    const img = [...b.matchAll(/tgme_widget_message_photo_wrap[^>]*?background-image:url\('([^']+)'\)/g)].map(m => m[1]);
    const au = (b.match(/<audio[^>]*src="([^"]+)"/) || [])[1];
    const d = (b.match(/<time datetime="([^"]+)"/) || [])[1];
    const more = /message_video|message_document|message_poll/.test(b);
    return { id, d, t: t ? dec(t[1]) : '', img, au: au ? dec(au) : '', more };
  }).filter(p => p.id && (p.t || p.img.length || p.au || p.more));
}

// صورة القناة تُحفظ داخل الملف لتكون أيقونة القسم
async function avatar(html) {
  const u = (html.match(/property="og:image" content="([^"]+)"/) || [])[1];
  if (!u) return '';
  try {
    const r = await fetch(dec(u));
    const type = r.headers.get('content-type') || '';
    if (!r.ok || !type.startsWith('image/')) return '';
    return `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`;
  } catch { return ''; }
}

async function main() {
  let old = [], ic = '';
  try { ({ posts: old, ic = '' } = JSON.parse(fs.readFileSync('nadi.json', 'utf8'))); } catch {}
  const all = new Map(old.map(p => [p.id, p]));
  let before = '', got = 0;
  for (let i = 0; i < (old.length ? 2 : 8); i++) {
    const r = await fetch(`https://t.me/s/${CH}${before}`);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const html = await r.text();
    if (!i) ic = await avatar(html) || ic;
    const ps = parse(html);
    if (!ps.length) break;
    ps.forEach(p => all.set(p.id, p));
    got += ps.length;
    before = '?before=' + Math.min(...ps.map(p => p.id));
  }
  if (!got) throw new Error('لم يُقرأ أي منشور');
  const posts = [...all.values()].sort((a, b) => b.id - a.id).slice(0, 200);
  fs.writeFileSync('nadi.json', JSON.stringify({ ch: CH, ic, posts }));
  console.log('posts', posts.length);
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { parse };
