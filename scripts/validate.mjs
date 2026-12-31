// Checks data/jobs.json against the rules in UPDATE_GUIDE.md.
//   node scripts/validate.mjs            check only
//   node scripts/validate.mjs --fix      drop expired + duplicate jobs, stamp lastUpdated, save
//   node scripts/validate.mjs --merge    also pull in every data/raw/*.json first (implies --fix)
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'data', 'jobs.json');
const merge = process.argv.includes('--merge');
const fix = merge || process.argv.includes('--fix');

const ALLOWED = {
  sector: ['Government', 'Private'],
  provinces: ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Islamabad', 'Azad Kashmir', 'Gilgit-Baltistan', 'Nationwide', 'Remote'],
  field: ['Engineering', 'IT & Software', 'Medical & Health', 'Education & Teaching', 'Social Sciences', 'NGO & Development', 'Banking & Finance', 'Business & Management', 'Marketing & Sales', 'Law & Judiciary', 'Media & Communication', 'Agriculture & Environment', 'Admin & Clerical', 'Defence & Police', 'Science & Research', 'Other'],
  jobType: ['Job', 'Internship', 'Trainee Programme', 'Fellowship', 'Contract'],
  education: ['Matric', 'Intermediate', 'Diploma', "Bachelor's", "Master's", 'MPhil / PhD'],
  experience: ['Fresh', '1-2 years', '3-5 years', '5+ years'],
  sourceType: ['official', 'portal'],
};
// Re-poster sites that must never be the apply link.
const BANNED_HOSTS = ['jobz.pk', 'paperpk.com', 'jobsalert.pk', 'ilmkidunya.com', 'pakistanjobsbank.com', 'ready.pk', 'jobustad.com', 'paperads.com', 'newjobs.pk', 'governmentjob.pk', 'facebook.com', 'pakngos.com.pk', 'jobs.com.pk', 'ejobsalert.pk', 'studysols.pk', 'govtjobs.pk', 'prepistan.com'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Today in Pakistan (UTC+5).
const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const daysAgo = n => new Date(Date.now() + 5 * 3600e3 - n * 864e5).toISOString().slice(0, 10);

let data = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { lastUpdated: null, jobs: [] };
let jobs = Array.isArray(data) ? data : data.jobs || [];

if (merge) {
  const rawDir = join(root, 'data', 'raw');
  for (const f of existsSync(rawDir) ? readdirSync(rawDir).filter(f => f.endsWith('.json')) : []) {
    const extra = JSON.parse(readFileSync(join(rawDir, f), 'utf8'));
    const list = Array.isArray(extra) ? extra : extra.jobs || [];
    console.log(`merge: ${f} -> ${list.length} jobs`);
    jobs.push(...list);
  }
}

const notes = [];
if (fix) {
  const before = jobs.length;
  // Later entries win, so an updated job replaces the old one.
  const byKey = new Map();
  for (const j of jobs) {
    if (!j || typeof j !== 'object') continue;
    if (typeof j.provinces === 'string') j.provinces = [j.provinces];
    for (const k of ['recruiter', 'city', 'positions', 'salary', 'posted', 'deadline']) if (j[k] === undefined || j[k] === '') j[k] = null;
    byKey.set(j.id, j);
  }
  const seenContent = new Set();
  jobs = [...byKey.values()].filter(j => {
    const sig = [j.title, j.organization, j.applyUrl, j.city].join('|').toLowerCase();
    if (seenContent.has(sig)) return false;
    seenContent.add(sig);
    if (j.deadline && DATE.test(j.deadline) && j.deadline < today) return false;
    // No deadline: keep only while fresh (45 days from posting).
    if (!j.deadline && j.posted && DATE.test(j.posted) && j.posted < daysAgo(45)) return false;
    return true;
  });
  notes.push(`removed ${before - jobs.length} expired/duplicate entries`);
}

const errors = [];
const ids = new Set();
jobs.forEach((j, i) => {
  const at = `#${i} (${j.id || 'no id'})`;
  const bad = m => errors.push(`${at}: ${m}`);
  if (!j.id || !/^[a-z0-9-]+$/.test(j.id)) bad('id missing or not lowercase letters/digits/hyphens');
  if (ids.has(j.id)) bad('duplicate id');
  ids.add(j.id);
  for (const k of ['title', 'organization', 'description', 'applyUrl', 'sourceName']) if (!j[k] || typeof j[k] !== 'string') bad(`${k} missing`);
  for (const k of ['sector', 'field', 'jobType', 'education', 'experience', 'sourceType']) if (!ALLOWED[k].includes(j[k])) bad(`${k} "${j[k]}" not allowed`);
  if (!Array.isArray(j.provinces) || !j.provinces.length) bad('provinces must be a non-empty list');
  else for (const p of j.provinces) if (!ALLOWED.provinces.includes(p)) bad(`province "${p}" not allowed`);
  for (const k of ['posted', 'deadline']) if (j[k] != null && !DATE.test(j[k])) bad(`${k} must be YYYY-MM-DD or null`);
  if (j.deadline && DATE.test(j.deadline) && j.deadline < today) bad(`deadline ${j.deadline} has passed`);
  if (j.posted && DATE.test(j.posted) && j.posted > today) bad(`posted ${j.posted} is in the future`);
  if (j.positions != null && !(Number.isInteger(j.positions) && j.positions > 0)) bad('positions must be a whole number or null');
  try {
    const u = new URL(j.applyUrl);
    if (!/^https?:$/.test(u.protocol)) bad('applyUrl must be http(s)');
    const host = u.hostname.replace(/^www\./, '');
    if (BANNED_HOSTS.some(b => host === b || host.endsWith('.' + b))) bad(`applyUrl points to a re-poster site (${host})`);
  } catch { bad('applyUrl is not a valid URL'); }
  if (j.description && j.description.length > 600) bad('description longer than 600 characters');
});

console.log(`${jobs.length} jobs checked, ${errors.length} problems.`);
notes.forEach(n => console.log(n));
errors.forEach(e => console.log('  ' + e));

if (fix && !errors.length) {
  jobs.sort((a, b) => (b.posted || '').localeCompare(a.posted || '') || a.title.localeCompare(b.title));
  writeFileSync(file, JSON.stringify({ lastUpdated: today, jobs }, null, 2) + '\n');
  // Put the same data inside index.html, which is what visitors load.
  const page = join(root, 'index.html');
  const html = readFileSync(page, 'utf8');
  const slot = /(<script type="application\/json" id="job-data">)[\s\S]*?(<\/script>)/;
  if (!slot.test(html)) { console.log('index.html has no job-data block, page not updated'); process.exit(1); }
  const json = JSON.stringify({ lastUpdated: today, jobs }).replace(/</g, '\\u003c');
  writeFileSync(page, html.replace(slot, (_, open, close) => open + json + close));
  console.log(`saved data/jobs.json and index.html (lastUpdated ${today})`);
}
process.exit(errors.length ? 1 : 0);
