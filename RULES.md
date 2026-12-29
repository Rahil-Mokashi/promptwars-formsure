# Rules register

Generated from the scheme packs in `src/core/schemes/`. Do not edit by hand: run `npm run rules:register`. A test fails if this file is out of date.

## How rules are trusted

- **Source kinds:** `official` (a government page), `college-notice` (a notice published by a college) and `secondary` (guides and news).
- **Status:** `verified` (backed by an official source or a college notice), `pending` (no source strong enough yet) and `conflicting` (sources disagree).
- **Scored:** a `verified` rule with at least one `official` or `college-notice` source. Only these change the readiness score.
- **Advisory:** a `pending` rule, or a `conflicting` rule whose sources disagree on details. It runs and its result is shown as a warning to check by hand, but it never changes the score.
- **Skipped:** a `conflicting` limit, such as a maximum income. It is not run, because the limit itself is unknown.
- **Evidence year:** each quote comes from the academic year named for its pack. Whether the same rule holds for another year is not verified, and the app says so when the application is for a later year.
- **Reported, not confirmed:** something FormSure has been told about but has not checked in the original text. It is never quoted and never decides a result; it only makes the advice more careful.
- Quotes are verbatim from the sources, read on the "last checked" date. The college-notice PDFs were read as text with `pdftotext`; the official page and the guides were read through a web fetch tool, so re-check a quote against the live page before relying on it.

## Post-Matric Scholarship for OBC students

Pack file `src/core/schemes/mahadbt-postmatric-obc.2025-26.json`, version 2.1.0, evidence from academic year 2025-26.

### Summary

| Rule id | Description | Treatment | Status | Source (kind) | Evidence year | Version | Last checked | Tests |
|---|---|---|---|---|---|---|---|---|
| `required-documents` | Every required slot holds a file. | advisory | conflicting | [MahaDBT scheme page: Post Matric Scholarship to OBC Students](https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51AB02E984835E89FEFDB316E301CE6A991F41C5D42B01A7D7E) (official) | 2025-26 | 2.0.0 | 2026-10-28 | `core/engine.test.ts` “names every missing document” |
| `right-document` | Each file is legible and is the kind of document its slot accepts. | scored | verified | [KET’s V. G. Vaze College notice VC/2025-26/SFC/532, 11/02/2026](https://vazecollege.net/wp-content/uploads/2026/02/Notice-for-Reserve-Caste-Cetogary-Students-SFC-for-2025-26.pdf) (college-notice) | 2025-26 | 2.0.0 | 2026-10-28 | `core/engine.test.ts` “fails on the wrong kind of document in a slot”<br>`core/engine.test.ts` “needs review when nothing could be recognised in a file” |
| `income-financial-year` | The income certificate was issued in the current Indian financial year (1 April to 31 March, IST). For an application year after the evidence year, an earlier certificate gets neutral advice to confirm with the college. | advisory | conflicting | [College notice: MahaDBT Scholarship Application Process for 2025-26 (tirpude.edu.in)](https://www.tirpude.edu.in/wp-content/uploads/2025/10/Notice-of-Scholarship-2025.pdf) (college-notice) | 2025-26 | 2.1.0 | 2026-10-28 | `core/engine.test.ts` “certificate issued 31 March fails on 1 April, passes on 31 March”<br>`core/engine.test.ts` “uses India time: 20:00 UTC on 31 March is already 1 April in IST”<br>`core/engine.test.ts` “2026-27 Renewal: neutral advice to confirm with the college” |
| `income-ncl` | For OBC, SBC and VJNT applicants the income certificate slot holds the income certificate and the non-creamy-layer certificate in one PDF. | scored | verified | [KET’s V. G. Vaze College notice VC/2025-26/SFC/532, 11/02/2026](https://vazecollege.net/wp-content/uploads/2026/02/Notice-for-Reserve-Caste-Cetogary-Students-SFC-for-2025-26.pdf) (college-notice) | 2025-26 | 2.0.0 | 2026-10-28 | `core/engine.test.ts` “is not evaluated for a category outside OBC / SBC / VJNT”<br>`core/engine.test.ts` “says there is no matching certificate when nothing was recognised in the file” |
| `name-match` | The applicant name matches the form on all seven documents (English exactly after normalisation, Devanagari through a phonetic key; order swaps and initials need review). | advisory | pending | [MahaDBT 2.0 guide (anantamias.com)](https://anantamias.com/mahadbt/) (secondary) | 2025-26 | 2.0.0 | 2026-10-28 | `core/nameMatch.test.ts` “an unreadable name on ANY of the seven documents needs review”<br>`core/nameMatch.test.ts` “a Devanagari document passes on the phonetic key of its transliteration” |
| `dob-match` | The date of birth on the form matches the Aadhaar. | advisory | pending | [CareerIndia: MahaDBT verification steps](https://www.careerindia.com/news/mahadbt-1-0-portal-closing-today-urgent-scholarship-verification-steps-2026-011-65787.html) (secondary) | 2025-26 | 2.0.0 | 2026-10-28 | `core/engine.test.ts` “fails on a different date of birth or category” |
| `category-match` | The category on the form matches the caste certificate. | advisory | pending | [College notice: MahaDBT Scholarship Application Process for 2025-26 (tirpude.edu.in)](https://www.tirpude.edu.in/wp-content/uploads/2025/10/Notice-of-Scholarship-2025.pdf) (college-notice) | 2025-26 | 2.0.0 | 2026-10-28 | `core/engine.test.ts` “fails on a different date of birth or category” |
| `income-limit` | Annual family income is within the scheme limit. | skipped | conflicting | [MahaDBT scheme page: Post Matric Scholarship to OBC Students](https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51AB02E984835E89FEFDB316E301CE6A991F41C5D42B01A7D7E) (official) | 2025-26 | 2.0.0 | 2026-10-28 | `core/engine.test.ts` “passes at the maximum, fails above it, needs review when unreadable”<br>`core/engine.test.ts` “a conflicting rule is not evaluated even when its data would fail it” |

### Evidence

#### `required-documents`: Required documents present

Status: **conflicting**, advisory. Last checked 2026-10-28.

- **Official source**, [MahaDBT scheme page: Post Matric Scholarship to OBC Students](https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51AB02E984835E89FEFDB316E301CE6A991F41C5D42B01A7D7E): “Caste certificate - should be issued by competent authority(Issued by Govt. of Maharashtra)”
- **Official source**, [MahaDBT scheme page: Post Matric Scholarship to OBC Students](https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51AB02E984835E89FEFDB316E301CE6A991F41C5D42B01A7D7E): “Income certificate / Income Declaration - should be issued by competent authority”
- **Official source**, [MahaDBT scheme page: Post Matric Scholarship to OBC Students](https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51AB02E984835E89FEFDB316E301CE6A991F41C5D42B01A7D7E): “HSC or SSC marksheet or last examination marksheet.”
- **College notice**, [KET’s V. G. Vaze College notice VC/2025-26/SFC/532, 11/02/2026](https://vazecollege.net/wp-content/uploads/2026/02/Notice-for-Reserve-Caste-Cetogary-Students-SFC-for-2025-26.pdf): “Domicile Certificate (for Applicant)”
- **College notice**, [KET’s V. G. Vaze College notice VC/2025-26/SFC/532, 11/02/2026](https://vazecollege.net/wp-content/uploads/2026/02/Notice-for-Reserve-Caste-Cetogary-Students-SFC-for-2025-26.pdf): “Bank Adhar Seeding Form (available in MahaDBT Portal)”
- **College notice**, [College notice: MahaDBT Scholarship Application Process for 2025-26 (tirpude.edu.in)](https://www.tirpude.edu.in/wp-content/uploads/2025/10/Notice-of-Scholarship-2025.pdf): “College Bonafide Certificate”
- **College notice**, [College notice: Scholarship Notice AY 2025-26 (mitcorer.edu.in)](https://mitcorer.edu.in/pdf/Fy-Pdf/Scholarship-Notice-AY-2025-26.pdf): “Bank Passbook (Adhar Link)”

#### `right-document`: Right document in each slot

Status: **verified**, scored. Last checked 2026-10-28.

- **College notice**, [KET’s V. G. Vaze College notice VC/2025-26/SFC/532, 11/02/2026](https://vazecollege.net/wp-content/uploads/2026/02/Notice-for-Reserve-Caste-Cetogary-Students-SFC-for-2025-26.pdf): “OBC, SBC & VJNT category students should upload the Income Certificate & Non Creamy layer Certificate merge in one PDF format and upload in option of Income certificate.”

#### `income-financial-year`: Income certificate from this financial year

Status: **conflicting**, advisory. Last checked 2026-10-28.

- **College notice**, [College notice: Scholarship Notice AY 2025-26 (mitcorer.edu.in)](https://mitcorer.edu.in/pdf/Fy-Pdf/Scholarship-Notice-AY-2025-26.pdf): “Income Certificate (Financial Year 2024-25)”
- **College notice**, [College notice: MahaDBT Scholarship Application Process for 2025-26 (tirpude.edu.in)](https://www.tirpude.edu.in/wp-content/uploads/2025/10/Notice-of-Scholarship-2025.pdf): “Income Certificate for 2025-26 (Parent/Guardian)”
- **Secondary source**, [MahaDBT 2.0 guide (anantamias.com)](https://anantamias.com/mahadbt/): “Income certificate issued in the current financial year; an older one gets the application rejected”

Reported, not confirmed:

- A Maharashtra government resolution dated 25 May 2026 may change how long an income certificate stays valid for renewal students. [Government resolution, 25 May 2026 (dhepune.gov.in)](https://dhepune.gov.in/wp-content/uploads/1964/11/202605251321041908.pdf). Seen only as a machine summary. The text has not been read, so nothing is quoted and no verdict uses it. Recorded 2026-12-30.
- A 2026-27 college notice may ask new applicants for an income certificate from the previous financial year. [College notice for 2026-27 (tsec.edu)](https://tsec.edu/wp-content/uploads/2026/08/All-Category-Scholarship-Notice-2026-27.pdf). Seen only as a machine summary. The text has not been read, so nothing is quoted and no verdict uses it. Recorded 2026-12-30.

#### `income-ncl`: Income + non-creamy layer in one PDF

Status: **verified**, scored. Last checked 2026-10-28.

- **College notice**, [KET’s V. G. Vaze College notice VC/2025-26/SFC/532, 11/02/2026](https://vazecollege.net/wp-content/uploads/2026/02/Notice-for-Reserve-Caste-Cetogary-Students-SFC-for-2025-26.pdf): “OBC, SBC & VJNT category students should upload the Income Certificate & Non Creamy layer Certificate merge in one PDF format and upload in option of Income certificate.”

#### `name-match`: Name matches across documents

Status: **pending**, advisory. Last checked 2026-10-28.

- **Secondary source**, [MahaDBT 2.0 guide (anantamias.com)](https://anantamias.com/mahadbt/): “Your MahaDBT name comes from Aadhaar.”
- **Secondary source**, [MahaDBT 2.0 guide (anantamias.com)](https://anantamias.com/mahadbt/): “Correct Aadhaar, or get the certificate corrected so both match.”
- **Secondary source**, [CareerIndia: MahaDBT verification steps](https://www.careerindia.com/news/mahadbt-1-0-portal-closing-today-urgent-scholarship-verification-steps-2026-011-65787.html): “Re-check name order, date of birth, and category fields.”

#### `dob-match`: Date of birth matches Aadhaar

Status: **pending**, advisory. Last checked 2026-10-28.

- **Secondary source**, [CareerIndia: MahaDBT verification steps](https://www.careerindia.com/news/mahadbt-1-0-portal-closing-today-urgent-scholarship-verification-steps-2026-011-65787.html): “Re-check name order, date of birth, and category fields.”

#### `category-match`: Category matches caste certificate

Status: **pending**, advisory. Last checked 2026-10-28.

- **College notice**, [College notice: MahaDBT Scholarship Application Process for 2025-26 (tirpude.edu.in)](https://www.tirpude.edu.in/wp-content/uploads/2025/10/Notice-of-Scholarship-2025.pdf): “Category : Must belong to SC, ST, OBC, SBC, VJNT, or SEBC and possess a valid caste certificate.”
- **Secondary source**, [CareerIndia: MahaDBT verification steps](https://www.careerindia.com/news/mahadbt-1-0-portal-closing-today-urgent-scholarship-verification-steps-2026-011-65787.html): “Re-check name order, date of birth, and category fields.”

#### `income-limit`: Family income within scheme limit

Status: **conflicting**, skipped. Last checked 2026-10-28.

- **Official source**, [MahaDBT scheme page: Post Matric Scholarship to OBC Students](https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51AB02E984835E89FEFDB316E301CE6A991F41C5D42B01A7D7E): “The parents/Guardians annual Income should be less than or equal to Rs.2.50 Lac.”
- **College notice**, [College notice: Scholarship Notice AY 2025-26 (mitcorer.edu.in)](https://mitcorer.edu.in/pdf/Fy-Pdf/Scholarship-Notice-AY-2025-26.pdf): “Up to 1.50 Lakhs Post Matric Scholarship to VINT, OBC & SBC Students”
- **College notice**, [College notice: MahaDBT Scholarship Application Process for 2025-26 (tirpude.edu.in)](https://www.tirpude.edu.in/wp-content/uploads/2025/10/Notice-of-Scholarship-2025.pdf): “OBC, SBC, VJNT & SEBC : 8,00,000 or less.”

## Post-Matric Scholarship for SC students

Pack file `src/core/schemes/mahadbt-postmatric-sc.2025-26.json`, version 1.1.0, evidence from academic year 2025-26.

### Summary

| Rule id | Description | Treatment | Status | Source (kind) | Evidence year | Version | Last checked | Tests |
|---|---|---|---|---|---|---|---|---|
| `required-documents` | Every required slot holds a file. | advisory | conflicting | [KET’s V. G. Vaze College notice VC/2025-26/SFC/532, 11/02/2026](https://vazecollege.net/wp-content/uploads/2026/02/Notice-for-Reserve-Caste-Cetogary-Students-SFC-for-2025-26.pdf) (college-notice) | 2025-26 | 2.0.0 | 2026-10-28 | `core/engine.test.ts` “names every missing document” |
| `right-document` | Each file is legible and is the kind of document its slot accepts. | advisory | pending | [KET’s V. G. Vaze College notice VC/2025-26/SFC/532, 11/02/2026](https://vazecollege.net/wp-content/uploads/2026/02/Notice-for-Reserve-Caste-Cetogary-Students-SFC-for-2025-26.pdf) (college-notice) | 2025-26 | 2.0.0 | 2026-10-28 | `core/engine.test.ts` “fails on the wrong kind of document in a slot”<br>`core/engine.test.ts` “needs review when nothing could be recognised in a file” |
| `income-financial-year` | The income certificate was issued in the current Indian financial year (1 April to 31 March, IST). For an application year after the evidence year, an earlier certificate gets neutral advice to confirm with the college. | advisory | conflicting | [College notice: MahaDBT Scholarship Application Process for 2025-26 (tirpude.edu.in)](https://www.tirpude.edu.in/wp-content/uploads/2025/10/Notice-of-Scholarship-2025.pdf) (college-notice) | 2025-26 | 2.1.0 | 2026-10-28 | `core/engine.test.ts` “certificate issued 31 March fails on 1 April, passes on 31 March”<br>`core/engine.test.ts` “uses India time: 20:00 UTC on 31 March is already 1 April in IST”<br>`core/engine.test.ts` “2026-27 Renewal: neutral advice to confirm with the college” |
| `name-match` | The applicant name matches the form on all seven documents (English exactly after normalisation, Devanagari through a phonetic key; order swaps and initials need review). | advisory | pending | [MahaDBT 2.0 guide (anantamias.com)](https://anantamias.com/mahadbt/) (secondary) | 2025-26 | 2.0.0 | 2026-10-28 | `core/nameMatch.test.ts` “an unreadable name on ANY of the seven documents needs review”<br>`core/nameMatch.test.ts` “a Devanagari document passes on the phonetic key of its transliteration” |
| `dob-match` | The date of birth on the form matches the Aadhaar. | advisory | pending | [CareerIndia: MahaDBT verification steps](https://www.careerindia.com/news/mahadbt-1-0-portal-closing-today-urgent-scholarship-verification-steps-2026-011-65787.html) (secondary) | 2025-26 | 2.0.0 | 2026-10-28 | `core/engine.test.ts` “fails on a different date of birth or category” |
| `category-match` | The category on the form matches the caste certificate. | advisory | pending | [College notice: MahaDBT Scholarship Application Process for 2025-26 (tirpude.edu.in)](https://www.tirpude.edu.in/wp-content/uploads/2025/10/Notice-of-Scholarship-2025.pdf) (college-notice) | 2025-26 | 2.0.0 | 2026-10-28 | `core/engine.test.ts` “fails on a different date of birth or category” |
| `income-limit` | Annual family income is within the scheme limit. | scored | verified | [MahaDBT scheme page: Government of India Post-Matric Scholarship for SC Students](https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51AA80D58C08A463388) (official) | 2025-26 | 2.0.0 | 2026-10-28 | `core/engine.test.ts` “passes at the maximum, fails above it, needs review when unreadable”<br>`core/engine.test.ts` “a conflicting rule is not evaluated even when its data would fail it” |

### Evidence

#### `required-documents`: Required documents present

Status: **conflicting**, advisory. Last checked 2026-10-28.

- **College notice**, [KET’s V. G. Vaze College notice VC/2025-26/SFC/532, 11/02/2026](https://vazecollege.net/wp-content/uploads/2026/02/Notice-for-Reserve-Caste-Cetogary-Students-SFC-for-2025-26.pdf): “Domicile Certificate (for Applicant)”
- **College notice**, [KET’s V. G. Vaze College notice VC/2025-26/SFC/532, 11/02/2026](https://vazecollege.net/wp-content/uploads/2026/02/Notice-for-Reserve-Caste-Cetogary-Students-SFC-for-2025-26.pdf): “Bank Adhar Seeding Form (available in MahaDBT Portal)”
- **College notice**, [College notice: MahaDBT Scholarship Application Process for 2025-26 (tirpude.edu.in)](https://www.tirpude.edu.in/wp-content/uploads/2025/10/Notice-of-Scholarship-2025.pdf): “College Bonafide Certificate”
- **College notice**, [College notice: Scholarship Notice AY 2025-26 (mitcorer.edu.in)](https://mitcorer.edu.in/pdf/Fy-Pdf/Scholarship-Notice-AY-2025-26.pdf): “Bank Passbook (Adhar Link)”

#### `right-document`: Right document in each slot

Status: **pending**, advisory. Last checked 2026-10-28.

- **College notice**, [KET’s V. G. Vaze College notice VC/2025-26/SFC/532, 11/02/2026](https://vazecollege.net/wp-content/uploads/2026/02/Notice-for-Reserve-Caste-Cetogary-Students-SFC-for-2025-26.pdf): “All above documents should be uploaded to mahaDBT portal.”

#### `income-financial-year`: Income certificate from this financial year

Status: **conflicting**, advisory. Last checked 2026-10-28.

- **College notice**, [KET’s V. G. Vaze College notice VC/2025-26/SFC/532, 11/02/2026](https://vazecollege.net/wp-content/uploads/2026/02/Notice-for-Reserve-Caste-Cetogary-Students-SFC-for-2025-26.pdf): “SC Caste (Scholarship & Freeship) Form 16 (year 2024-25)”
- **College notice**, [College notice: Scholarship Notice AY 2025-26 (mitcorer.edu.in)](https://mitcorer.edu.in/pdf/Fy-Pdf/Scholarship-Notice-AY-2025-26.pdf): “Income Certificate (Financial Year 2024-25)”
- **College notice**, [College notice: MahaDBT Scholarship Application Process for 2025-26 (tirpude.edu.in)](https://www.tirpude.edu.in/wp-content/uploads/2025/10/Notice-of-Scholarship-2025.pdf): “Income Certificate for 2025-26 (Parent/Guardian)”

Reported, not confirmed:

- A Maharashtra government resolution dated 25 May 2026 may change how long an income certificate stays valid for renewal students. [Government resolution, 25 May 2026 (dhepune.gov.in)](https://dhepune.gov.in/wp-content/uploads/1964/11/202605251321041908.pdf). Seen only as a machine summary. The text has not been read, so nothing is quoted and no verdict uses it. Recorded 2026-12-30.
- A 2026-27 college notice may ask new applicants for an income certificate from the previous financial year. [College notice for 2026-27 (tsec.edu)](https://tsec.edu/wp-content/uploads/2026/08/All-Category-Scholarship-Notice-2026-27.pdf). Seen only as a machine summary. The text has not been read, so nothing is quoted and no verdict uses it. Recorded 2026-12-30.

#### `name-match`: Name matches across documents

Status: **pending**, advisory. Last checked 2026-10-28.

- **Secondary source**, [MahaDBT 2.0 guide (anantamias.com)](https://anantamias.com/mahadbt/): “Your MahaDBT name comes from Aadhaar.”
- **Secondary source**, [MahaDBT 2.0 guide (anantamias.com)](https://anantamias.com/mahadbt/): “Correct Aadhaar, or get the certificate corrected so both match.”
- **Secondary source**, [CareerIndia: MahaDBT verification steps](https://www.careerindia.com/news/mahadbt-1-0-portal-closing-today-urgent-scholarship-verification-steps-2026-011-65787.html): “Re-check name order, date of birth, and category fields.”

#### `dob-match`: Date of birth matches Aadhaar

Status: **pending**, advisory. Last checked 2026-10-28.

- **Secondary source**, [CareerIndia: MahaDBT verification steps](https://www.careerindia.com/news/mahadbt-1-0-portal-closing-today-urgent-scholarship-verification-steps-2026-011-65787.html): “Re-check name order, date of birth, and category fields.”

#### `category-match`: Category matches caste certificate

Status: **pending**, advisory. Last checked 2026-10-28.

- **College notice**, [College notice: MahaDBT Scholarship Application Process for 2025-26 (tirpude.edu.in)](https://www.tirpude.edu.in/wp-content/uploads/2025/10/Notice-of-Scholarship-2025.pdf): “Category : Must belong to SC, ST, OBC, SBC, VJNT, or SEBC and possess a valid caste certificate.”
- **Secondary source**, [CareerIndia: MahaDBT verification steps](https://www.careerindia.com/news/mahadbt-1-0-portal-closing-today-urgent-scholarship-verification-steps-2026-011-65787.html): “Re-check name order, date of birth, and category fields.”

#### `income-limit`: Family income within scheme limit

Status: **verified**, scored. Last checked 2026-10-28.

- **Official source**, [MahaDBT scheme page: Government of India Post-Matric Scholarship for SC Students](https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51AA80D58C08A463388): “Income limit for SC student: Family annual income limit is Rs. 2,50,000/- or less.”
- **College notice**, [College notice: MahaDBT Scholarship Application Process for 2025-26 (tirpude.edu.in)](https://www.tirpude.edu.in/wp-content/uploads/2025/10/Notice-of-Scholarship-2025.pdf): “SC & ST : 2,50,000 or less.”
- **College notice**, [College notice: Scholarship Notice AY 2025-26 (mitcorer.edu.in)](https://mitcorer.edu.in/pdf/Fy-Pdf/Scholarship-Notice-AY-2025-26.pdf): “Up to 2.50 Lakhs Government of India Post-Matric Scholarship.”
