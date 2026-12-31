// Opens the websites in data/universities.json and prints what their jobs pages say, so adverts are quick to spot.
//   node scripts/check-universities.mjs Mon        that day's fifth of the list (Mon, Tue, Wed, Fri or Sun)
//   node scripts/check-universities.mjs all 0 12   universities 0 to 11 of the whole list
// It only finds leads. Open the advert itself before listing a job.
import { readFileSync } from 'node:fs';
const [day = 'all', from = '0', to = '999'] = process.argv.slice(2);
const all = JSON.parse(readFileSync(new URL('../data/universities.json', import.meta.url), 'utf8'));
const list = all.filter(u => day === 'all' || u.day === day).slice(+from, +to);
const JOBS = /\b(jobs?|careers?|vacanc(y|ies)|recruitment|hiring|employment|positions? (available|vacant)|join us|work with us)\b/i;
const SKIP = /career (counsel|guid|develop|services)|alumni|placement|facebook|linkedin|twitter|mailto:|javascript:/i;
const NOISE = /policy|annual ?report|prospectus|newsletter|admission|merit|fee structure|result|date ?sheet|syllabus/i;
const year = new Date().getFullYear();
const HINT = new RegExp(`last date|closing date|deadline|apply (by|before|online)|advertisement|\\b(${year}|${year + 1})\\b`, 'i');
const clean = s => s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
async function open(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'follow' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  if (!/html/.test(r.headers.get('content-type') || 'html')) throw new Error('not a web page');
  return { url: r.url, html: await r.text() };
}
const links = p => [...p.html.matchAll(/<a\b[^>]*?href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)].flatMap(m => {
  try { return [{ url: new URL(m[1].replace(/&amp;/g, '&'), p.url).href, text: clean(m[2]).slice(0, 120) }]; } catch { return []; }
});
async function check(u) {
  const head = `## ${u.name} (${u.city}, ${u.province}, ${u.sector})`;
  if (!u.site) return `${head}\n   no website known: use web search`;
  try {
    const home = await open(u.site);
    const menu = new Set(links(home).map(l => l.url));
    const pages = [...new Map(links(home).filter(l => (JOBS.test(l.text) || JOBS.test(l.url.replace(/[-_/]/g, ' '))) && !SKIP.test(l.text + ' ' + l.url)).map(l => [l.url.split('#')[0], l])).values()].slice(0, 2);
    if (!pages.length) return `${head}\n   ${home.url}: no jobs link on the homepage`;
    const out = [head];
    for (const l of pages) {
      out.push(`   ${l.text || 'jobs page'}: ${l.url}`);
      try {
        const p = await open(l.url);
        const found = [...new Map(links(p).filter(x => x.text.length > 3 && !menu.has(x.url) && !NOISE.test(x.text + ' ' + x.url) && (HINT.test(x.text) || /\.pdf($|\?)/i.test(x.url))).map(x => [x.url, x])).values()].slice(0, 6);
        found.forEach(x => out.push(`      - ${x.text}: ${x.url}`));
        if (!found.length) out.push('      no dated adverts linked');
      } catch (e) { out.push(`      could not open: ${e.cause?.code || e.message}`); }
    }
    return out.join('\n');
  } catch (e) { return `${head}\n   ${u.site} could not open: ${e.cause?.code || e.message}`; }
}
const results = new Array(list.length); let next = 0;
await Promise.all(Array.from({ length: 10 }, async () => { while (next < list.length) { const i = next++; results[i] = await check(list[i]); } }));
console.log(results.join('\n'));
const failed = results.filter(r => /^   \S+ could not open/m.test(r)).length;
console.log(`\n${list.length} universities checked, ${failed} websites could not be opened`);
process.exit(0);
