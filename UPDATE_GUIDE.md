# How the job data is researched and updated

This file is the instruction set for every data update (run Monday, Wednesday and Friday afternoon, Pakistan time).
All jobs live in `data/jobs.json`. The checker (run with `--fix`) copies them into the `job-data` block of `index.html`, which is what visitors load. Never edit that block by hand.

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

## Sources to check on every run

**Federal government:** FPSC (fpsc.gov.pk), National Job Portal (njp.gov.pk), NTS (nts.org.pk), PTS, OTS, CTSP, UTS, ministries and attached departments, Pakistan Army / Navy / PAF recruitment sites, NADRA, WAPDA, PAEC, SUPARCO, State Bank (sbp.org.pk), HEC, NHA, Pakistan Railways, FBR, ASF, ANF, FIA.

**Punjab:** PPSC (ppsc.gop.pk), Punjab Job Portal (jobs.punjab.gov.pk), Punjab Police, school and health departments, PITB.

**Sindh:** SPSC (spsc.gov.pk), SIBA Testing Services (sts.net.pk), IBA Karachi testing, Sindh Police, Sindh job portal.

**Khyber Pakhtunkhwa:** KPPSC (kppsc.gov.pk), ETEA (etea.edu.pk), KP job portal, KP Police, ESED.

**Balochistan:** BPSC (bpsc.gob.pk), Balochistan testing services, provincial departments.

**Azad Kashmir and Gilgit-Baltistan:** AJKPSC (ajkpsc.gov.pk), GB government and FPSC posts for GB.

**Job portals:** Rozee.pk, Indeed Pakistan (pk.indeed.com), Mustakbil, BrightSpyre, LinkedIn Jobs, Bayt, Jobz.pk only as a lead.

**NGO and international:** UN Jobs / UNDP / UNICEF / WHO / WFP / UNHCR / IOM Pakistan pages, ReliefWeb (reliefweb.int, country Pakistan), PakNGOs as a lead, BrightSpyre, Aga Khan Development Network, British Council, IRC, Islamic Relief, Save the Children, World Bank and ADB Pakistan.

**Private employers with regular graduate hiring:** banks (HBL, UBL, MCB, Meezan, Bank Alfalah, Allied, NBP, Bank of Punjab), telecom (Jazz, Telenor, Zong, Ufone/PTCL), FMCG (Unilever, Nestlé, P&G, Engro, Reckitt, PepsiCo, Coca-Cola), IT (Systems Ltd, NetSol, 10Pearls, Arbisoft, Devsinc, Contour, Folio3, Afiniti, Careem, Bykea), energy (PSO, OGDCL, PPL, Mari, K-Electric, SNGPL, SSGC), pharma and hospitals (Aga Khan University Hospital, Shaukat Khanum, Indus Hospital, Getz, Searle), universities (LUMS, NUST, IBA, AKU, GIKI, FAST, COMSATS).

**Internships and trainee programmes:** the employers above plus PM Youth Programme, Kamyab Jawan, NAVTTC, HEC internships, State Bank SBOTS, bank MTO batches, summer and winter internship drives.
