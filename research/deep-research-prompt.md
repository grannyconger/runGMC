# Deep research prompt: runGMC accounts, VDOT paces, Garmin, and minors' privacy

Paste everything below the line into a deep-research tool. Save the report it produces as
`research/deep-research-report.md` in this project folder.

---

## Who I am and what I'm building

I'm building **runGMC**, a web app for one high school cross-country team: Greer Middle College Charter
(GMC) in Taylors, South Carolina. The team has about 60 athletes in grades 6–12 (so some are under 13),
boys and girls, one head coach, and volunteer help. The app tracks each athlete's season progress:
PRs, season trends, same-meet comparisons with last year, team ranks and the school's all-time lists.
Results come from MileSplit (sc.milesplit.com). It will add outdoor track (800m, 1600m, 3200m) later.

Today the app is a static site (HTML/CSS/JS, no framework) on GitHub Pages at a custom domain, with data
in a JSON file. The original plan was a Google Sheets + Apps Script backend. I'm open to a different
backend. The top constraint is that **the coach must be able to run it without a developer**: low cost
(free or close to it for a school team), no servers to maintain, nothing that breaks between seasons.

Planned next: **sign-in for runners and parents.** Runners see their own data and paces. Parents follow
their own athlete(s). The coach sees and manages everything, including private notes.

The coach and team use the **VDOT running calculator app** (I believe this is "VDOT O2", based on Jack
Daniels' Running Formula, but please confirm which product it is) and love it. The pain point is the
coach's admin load in giving every athlete personalized training paces. Many runners also wear
**Garmin** watches.

## What I need researched

### 1. The VDOT app and Jack Daniels' VDOT system

- Identify the app exactly: name, company, platforms, and how it relates to Jack Daniels and his
  Running Formula.
- Its features for **athletes** and for **coaches/teams**: pace zones (E, M, T, I, R), equivalent race
  times, training plans, team or roster management, assigning workouts, calendars, messaging, watch
  integrations (Garmin, Apple Watch, others), data export.
- Pricing: individual and coach/team plans, and any school or education pricing.
- **Where the coach's admin load comes from**: what a coach has to do by hand to give each athlete
  personalized paces, and how often (after each race? each week?).
- **The VDOT math.** Is the formula (race time → VDOT → training paces) published? Cite the source
  (book editions, published papers, the Daniels–Gilbert oxygen-cost and drop-dead formulas). What are
  the legal, trademark or licensing limits on calculating "VDOT" in our own app? Could we call it
  something else and use the same published equations? Are there open-source implementations?
- Could our app **auto-calculate each athlete's current VDOT and paces from race results it already
  has** (5K, 3K, track events)? How should course difficulty, hilly XC courses vs flat track, and
  middle-school ages be handled? What do coaches and sports scientists say about VDOT's accuracy for
  youth and for cross-country?
- Does VDOT have an API or any official integration path? If not, what would working *alongside* it
  look like, rather than replacing it?

### 2. Garmin integration

- Garmin's developer programs: the **Garmin Connect Developer Program** (Health API, Activity API,
  Training API / workout push, Courses API), **Connect IQ** (watch apps and data fields), and anything
  newer. For each: what data can be read or written, eligibility, application and approval process,
  cost, review timelines, and whether a small school team or a solo developer is realistically approved.
- Can we **push structured workouts with each athlete's personalized paces to their watch**? Which API
  does it, and what are the limits?
- Can we **read completed runs** (distance, pace, heart rate, splits) to show training alongside race
  results?
- OAuth flow, tokens and webhooks: what backend we'd need, and whether a static site can do any of it.
- Alternatives and aggregators: **Strava API** (current terms and rate limits, including any recent
  restrictions on third-party use), Apple HealthKit, COROS, Polar, Suunto, and services that combine
  several (Terra, Rook, Open Wearables, etc.). Cost and fit for about 60 athletes.
- Examples of high school or club team apps that already do this.

### 3. Accounts: coach, runners, parents

- Sign-in options for teens and parents that are low-friction and low-maintenance: Google sign-in
  (the school uses Google Workspace), email magic links, passkeys, invite codes. How should accounts
  work for athletes **under 13**?
- Data model and roles: coach, assistant coach, athlete, parent. Linking a parent to one or more
  athletes, an athlete with two or more parents, athletes graduating, transfers.
- Row-level security: a runner sees their own private data plus team-public data; a parent sees only
  their own children; coach notes stay coach-only.
- **Backend comparison** for this use: Google Apps Script + Sheets, **Supabase**, **Firebase**,
  **Cloudflare** (Workers + D1 + Access), **PocketBase**, and anything else worth considering. Compare
  free-tier limits, cost at about 60 athletes and 100 parents, auth features, row-level security, a
  coach-friendly admin UI (can the coach edit data without code?), backups and export, vendor lock-in,
  and how much maintenance each needs over years.
- Should our app also serve as a team communication or roster tool, or leave that to existing apps
  (TeamSnap, GroupMe, Remind, etc.)?

### 4. Minors' privacy, consent and school rules

- **COPPA**: what applies when some athletes are under 13, including the 2025 updates to the COPPA
  rule. Does the school-authorization exception apply here?
- **FERPA**: are athletic results and stats "education records" when a school coach maintains them?
  What about directory information and the school's own policies?
- South Carolina student data privacy laws and typical school-district technology approval or
  vendor agreements (for example, Student Data Privacy Consortium agreements).
- Consent and practice for: publishing athletes' names and times publicly (as MileSplit does),
  storing health-adjacent data such as heart rate from watches, and coach notes.
- A practical checklist for a volunteer-built team app: what to get signed, what to keep private,
  and data retention after graduation.

## How to write the report

- Start with a one-page **summary and recommendation**: what to build, in what order, and what to avoid.
- Then one section per topic above, plus a **comparison table** of backends and a **comparison table**
  of wearable APIs (access, cost, approval difficulty, read/write abilities).
- Mark clearly what is **confirmed from a primary source** (official docs, pricing pages, laws) versus
  inferred or from forums. Cite every claim with a link and give the date checked.
- Flag anything that changed in 2025–2026, especially API access policies and privacy rules.
- End with **open questions** that I need to ask the coach, the school, or Garmin directly.
