# jobpulse

Personal job-application pipeline tracker and local AI fit-scoring workspace designed for senior engineers targeting remote engineering roles.

## Language

### Pipeline & Applications

**Job Application**:
A single role at a company that the user is tracking through their job search, holding extracted job metadata, **AI Fit Analysis**, **Application Notes**, and **Activity Events**.
_Avoid_: Opportunity, listing, posting, card, ticket

**Pipeline Stage**:
The current workflow status of a **Job Application**: `discovered` (v2 inbox), `saved`, `applied`, `screening`, `interview`, `offer`, `rejected`, or `archived`.
_Avoid_: Column, lane, bucket, phase

**Follow-Up Nudge**:
A time-based reminder or staleness indicator derived from a **Job Application**'s optional `next_action_at` date and elapsed days since its last stage transition.
_Avoid_: Alert, task, ping

**Import Bookmarklet**:
A lightweight browser bookmark script that sends the current page URL and title into `jobpulse`'s import flow with one click.
_Avoid_: Clipper, extension, plugin (reserve *Chrome Extension* for v2 DOM capture)

### Candidate & AI Fit Scoring

**Candidate Profile**:
The user's structured job-search criteria (target roles, core skills, minimum salary, currency, remote/timezone preferences, work-style preferences) paired with their plain-text master resume used to score every **Job Application**.
_Avoid_: User settings, preferences, CV record

**Analysis Status**:
The asynchronous lifecycle state of a **Job Application**'s background extraction and scoring job: `pending`, `analyzing`, `completed`, or `failed`.
_Avoid_: Scraping state, AI state, job status

**AI Fit Analysis**:
The structured evaluation comparing a **Job Application** against the **Candidate Profile**, consisting of a 0–100 **Fit Score**, summary, **Fit Evidence** (matched skills, missing keywords, pros, cons), **Role Signals**, and suggested interview prep questions.
_Avoid_: Match report, AI review, rating

**Fit Score**:
An integer from `0` to `100` representing overall compatibility between a **Job Application** and the **Candidate Profile** (`≥ 80` High Fit, `60–79` Medium Fit, `< 60` Low Fit).
_Avoid_: Match percentage, rank, grade

**Fit Evidence**:
Specific, explainable signals backing a **Fit Score** — explicitly listing matched skills, missing ATS keywords/gaps, pros, and cons rather than an opaque number.
_Avoid_: Justification, explanation

**Role Signal**:
A work-environment or role-culture indicator extracted from a job description highlighting strengths such as async-first engineering culture or flexible schedules alongside potential caveats like heavy on-call rotations or strict timezone overlap.
_Avoid_: Culture tag, remote flag

### Notes & History

**Application Note**:
A Markdown document attached to a **Job Application** (commonly pasted from **Granola** meeting summaries, recruiter screens, or prep checklists).
_Avoid_: Comment, memo, transcript

**Activity Event**:
An immutable, timestamped audit record automatically appended whenever a **Job Application** is created, changes **Pipeline Stage**, or completes **AI Fit Analysis**.
_Avoid_: Log entry, history item, audit row
