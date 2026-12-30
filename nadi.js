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

// صفحة القناة لا تعطي رابط ملفات الصوت، فتصل عبر بوت: حوّل له المنشور (أو اجعله مشرفاً)
async function audios(all, off) {
  const T = process.env.TG_TOKEN;
  if (!T) return off;
  const api = async (m) => (await (await fetch(`https://api.telegram.org/bot${T}/${m}`)).json());
  const u = await api('getUpdates?offset=' + off);
  if (!u.ok) { console.log('bot:', u.description); return off; }
  for (const x of u.result) {
    off = x.update_id + 1;
    const m = x.channel_post || x.message;
    if (!m) continue;
    // لا يُقبل إلا ما أصله من القناة نفسها
    const o = x.channel_post ? m : m.forward_origin;
    if (!o || (o.chat || {}).username?.toLowerCase() !== CH) continue;
    const id = o.message_id, p = all.get(id);
    const a = m.audio || m.voice || (/^audio\//.test(m.document?.mime_type) && m.document);
    if (!p || !a) continue;
    if (a.file_size > 19e6) { console.log('كبير على البوت', id); continue; }
    const f = await api('getFile?file_id=' + a.file_id);
    if (!f.ok) { console.log('getFile', id, f.description); continue; }
    const r = await fetch(`https://api.telegram.org/file/bot${T}/${f.result.file_path}`);
    if (!r.ok) throw new Error('audio HTTP ' + r.status);
    const ext = ((a.file_name || f.result.file_path).match(/\.(mp3|m4a|ogg|oga|opus|wav|aac)$/i) || [0, 'mp3'])[1].toLowerCase();
    fs.mkdirSync('audio', { recursive: true });
    fs.writeFileSync(`audio/${id}.${ext}`, Buffer.from(await r.arrayBuffer()));
    p.au = `https://cdn.jsdelivr.net/gh/omermohammed5456-collab/rusookh-notify@main/audio/${id}.${ext}`;
    p.more = false;
    console.log('audio', id);
  }
  return off;
}

async function main() {
  let old = [], ic = '', off = 0;
  try { ({ posts: old, ic = '', off = 0 } = JSON.parse(fs.readFileSync('nadi.json', 'utf8'))); } catch {}
  const all = new Map(old.map(p => [p.id, p]));
  let before = '', got = 0;
  for (let i = 0; i < (old.length ? 2 : 8); i++) {
    const r = await fetch(`https://t.me/s/${CH}${before}`);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const html = await r.text();
    if (!i) ic = await avatar(html) || ic;
    const ps = parse(html);
    if (!ps.length) break;
    ps.forEach(p => { const k = all.get(p.id); if (k?.au && !p.au) { p.au = k.au; p.more = false; } all.set(p.id, p); });
    got += ps.length;
    before = '?before=' + Math.min(...ps.map(p => p.id));
  }
  if (!got) throw new Error('لم يُقرأ أي منشور');
  off = await audios(all, off);
  const posts = [...all.values()].sort((a, b) => b.id - a.id).slice(0, 200);
  fs.writeFileSync('nadi.json', JSON.stringify({ ch: CH, ic, off, posts }));
  console.log('posts', posts.length);
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { parse };
