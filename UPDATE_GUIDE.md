# How the job data is researched and updated

This file is the instruction set for every data update (run Monday, Tuesday, Wednesday, Friday and Sunday afternoon, Pakistan time).
All jobs live in `data/jobs.json`. The checker (run with `--fix`) copies them into the `job-data` block of `index.html`, which is what visitors load. Never edit that block by hand.

## Two runs

The work is split so that every source gets proper time. Both runs happen on Monday, Tuesday, Wednesday, Friday and Sunday, Pakistan time.

- **Main run (3:00 PM):** everything under "Sources to check on every run" except universities.
- **University run (4:30 PM):** only the universities in `data/universities.json`, one fifth of the list per day, so each one is checked once a week. See "Universities".

If your instructions do not say "university run", you are the main run. Each run follows the routine below for its own part. Pull the latest `main` before starting and again before pushing.

## Update routine

1. Read `data/jobs.json`.
2. Research new openings from the sources below (web search + opening the pages themselves).
3. Add new jobs, update changed ones (extended deadlines), keep still-open ones. Edit `data/jobs.json` directly.
   Reopen the page of every job that has no closing date, and remove the job if the page is gone or says it is closed.
4. Run `node scripts/validate.mjs --fix` – it removes expired jobs, removes duplicates, checks every field and stamps `lastUpdated`.
5. If validation passes, commit `data/jobs.json` and `index.html` and push. If it fails, fix the entries it names and run it again. Never push a file that fails validation.

## Rules for every job

- **Real and verified.** Only list a job you saw on a page you opened in this run. Never invent a job, a deadline or a link.
- **Still open.** The deadline must be today or later. If a page shows no deadline, set `deadline` to `null` and only keep the job if it was posted in the last 30 days.
- **Primary link first.** `applyUrl` must be the employer's own page (its careers page, its advert PDF, or the official commission / testing-service page such as fpsc.gov.pk, ppsc.gop.pk, nts.org.pk, etea.edu.pk, njp.gov.pk).
  - If the job is only found on a real job portal (Rozee.pk, Indeed, Mustakbil, BrightSpyre, LinkedIn, Bayt), link the portal's own job page and set `sourceType` to `"portal"`.
  - Never link a third-party re-poster (newspaper-ad aggregators, blogs, "jobs alert" sites, Facebook pages). Use them only as leads, then find the primary page.
  - If a job portal blocks automated reading, see "Job portals that block reading".
- **One entry per advert post.** A commission advert with many posts: list each distinct post that a graduate could apply for (cap at about 15 per advert, most relevant first).
- **Plain descriptions.** 1–3 sentences, written in your own words: what the role is, who can apply, anything unusual (age limit, quota, test date). Do not copy advert text.
- Priority audience: students and fresh graduates. Prefer entry-level roles, internships, trainee programmes and government posts over senior roles. Senior roles (5+ years) are allowed but should stay under about 15% of the list.

## Job fields

```json
{
  "id": "fpsc-2026-12-assistant-director-moit",
  "title": "Assistant Director (BS-17)",
  "organization": "Ministry of IT & Telecom",
  "recruiter": "FPSC",
  "sector": "Government",
  "provinces": ["Islamabad"],
  "city": "Islamabad",
  "field": "IT & Software",
  "jobType": "Job",
  "education": "Bachelor's",
  "experience": "Fresh",
  "positions": 4,
  "salary": "BS-17",
  "description": "Entry-level officer post in the ministry's policy wing. Open to graduates in computer science or IT, age 22–30.",
  "posted": "2026-12-20",
  "deadline": "2027-01-11",
  "applyUrl": "https://www.fpsc.gov.pk/...",
  "sourceName": "FPSC",
  "sourceType": "official"
}
```

| Field | Allowed values |
|---|---|
| `id` | unique, lowercase, letters/digits/hyphens |
| `sector` | `Government`, `Private` (Private covers companies, NGOs, UN and international bodies, private universities and hospitals) |
| `provinces` | one or more of `Punjab`, `Sindh`, `Khyber Pakhtunkhwa`, `Balochistan`, `Islamabad`, `Azad Kashmir`, `Gilgit-Baltistan`, `Nationwide`, `Remote` |
| `field` | `Engineering`, `IT & Software`, `Medical & Health`, `Education & Teaching`, `Social Sciences`, `NGO & Development`, `Banking & Finance`, `Business & Management`, `Marketing & Sales`, `Law & Judiciary`, `Media & Communication`, `Agriculture & Environment`, `Admin & Clerical`, `Defence & Police`, `Science & Research`, `Other` |
| `jobType` | `Job`, `Internship`, `Trainee Programme`, `Fellowship`, `Contract` |
| `education` | the minimum required: `Matric`, `Intermediate`, `Diploma`, `Bachelor's`, `Master's`, `MPhil / PhD` |
| `experience` | `Fresh`, `1-2 years`, `3-5 years`, `5+ years` |
| `sourceType` | `official` (employer or commission page) or `portal` (job portal page) |
| `recruiter`, `city`, `positions`, `salary`, `posted`, `deadline` | optional; use `null` when unknown. Dates are `YYYY-MM-DD`. |

## Universities

`data/universities.json` holds every university and degree-awarding institute recognised by the Higher Education Commission, with its province, city, website and check day (`Mon`, `Tue`, `Wed`, `Fri` or `Sun`).

1. Run `node scripts/check-universities.mjs Mon 0 30`, then `30 60` (use today's day). It opens each website, finds its jobs page and prints anything that looks like an advert.
2. Open every promising advert and check the date, the posts and the closing date. Many university pages keep old adverts online.
3. For universities with no website listed, no jobs link or a site that did not open, run a web search such as `"University of Loralai" jobs 2027 advertisement`.
4. List teaching, research, administrative and internship posts, with `applyUrl` on the university's own site. Public universities are `Government`; private ones are `Private`.
5. If a run finds the correct website for a university that has none, say so in the summary. Do not edit the list.

## Sources to check on every run

**Federal government:** FPSC (fpsc.gov.pk), National Job Portal (njp.gov.pk), NTS (nts.org.pk), PTS, OTS, CTSP, UTS, ministries and attached departments, Pakistan Army / Navy / PAF recruitment sites, NADRA, WAPDA, PAEC, SUPARCO, State Bank (sbp.org.pk), HEC, NHA, Pakistan Railways, FBR, ASF, ANF, FIA.

**Punjab:** PPSC (ppsc.gop.pk), Punjab Job Portal (jobs.punjab.gov.pk), Punjab Police, school and health departments, PITB.

**Sindh:** SPSC (spsc.gov.pk), SIBA Testing Services (sts.net.pk), IBA Karachi testing, Sindh Police, Sindh job portal.

**Khyber Pakhtunkhwa:** KPPSC (kppsc.gov.pk), ETEA (etea.edu.pk), KP job portal, KP Police, ESED.

**Balochistan:** BPSC (bpsc.gob.pk), Balochistan testing services, provincial departments.

**Azad Kashmir and Gilgit-Baltistan:** AJKPSC (ajkpsc.gov.pk), GB government and FPSC posts for GB.

**Job portals:** Rozee.pk, Indeed Pakistan (pk.indeed.com), Mustakbil, BrightSpyre, LinkedIn Jobs, Bayt, Glassdoor, GulfTalent (Pakistan jobs only), Internee.pk, Wellfound, and any other real portal where employers post directly.

**Government portals:** National Job Portal, Punjab Job Portal, Sindh job portal (sjp.gos.pk), and the Khyber Pakhtunkhwa, Balochistan, Azad Kashmir and Gilgit-Baltistan government job pages.

**Testing services:** NTS, PTS, OTS, CTSP, UTS, ETEA, SIBA Testing Services, and any other testing service named in an official advert.

**Leads only, never linked:** Jobz.pk, PakistanJobsBank, Ilmkidunya, Jooble, Careerjet and similar sites that repeat other people's adverts.

### Job portals that block reading

Rozee, Indeed, Mustakbil, Glassdoor and LinkedIn often refuse automated reading. Do not try to get around a block. Search the web instead, on every main run:

1. Run several searches per portal, such as `site:rozee.pk fresh graduate Lahore`, `site:pk.indeed.com internship Karachi` and `site:mustakbil.com trainee`, changing the city and field each time.
2. Treat each result as a lead: note the employer and the job title.
3. Look for the same job on the employer's own careers page, or on another portal that does open, and list it from there.
4. If no page for the job can be opened, leave it out. A search result alone does not show whether the job is still open.

**NGO and international:** UN Jobs / UNDP / UNICEF / WHO / WFP / UNHCR / IOM Pakistan pages, ReliefWeb (reliefweb.int, country Pakistan), PakNGOs as a lead, BrightSpyre, Aga Khan Development Network, British Council, IRC, Islamic Relief, Save the Children, World Bank and ADB Pakistan.

**Private employers with regular graduate hiring:** banks (HBL, UBL, MCB, Meezan, Bank Alfalah, Allied, NBP, Bank of Punjab), telecom (Jazz, Telenor, Zong, Ufone/PTCL), FMCG (Unilever, Nestlé, P&G, Engro, Reckitt, PepsiCo, Coca-Cola), IT (Systems Ltd, NetSol, 10Pearls, Arbisoft, Devsinc, Contour, Folio3, Afiniti, Careem, Bykea), energy (PSO, OGDCL, PPL, Mari, K-Electric, SNGPL, SSGC), pharma and hospitals (Aga Khan University Hospital, Shaukat Khanum, Indus Hospital, Getz, Searle), universities (LUMS, NUST, IBA, AKU, GIKI, FAST, COMSATS).

**Internships and trainee programmes:** the employers above plus PM Youth Programme, Kamyab Jawan, NAVTTC, HEC internships, State Bank SBOTS, bank MTO batches, summer and winter internship drives.
