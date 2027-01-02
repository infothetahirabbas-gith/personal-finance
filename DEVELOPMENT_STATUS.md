# Personal Finance: Development Status

Last updated: 30 December 2026 (PKT). Updated as phases ship and verify.
A phase is only marked complete after live plain-URL verification.

## Stack decision (documented honestly)

Static HTML, CSS and JavaScript, no build step, no external CDN. This is the
SSG-equivalent choice for Phase 1 to 3: fast, reliable GitHub publish and
Vercel deploy, zero dependency breakage. Next.js, React, TypeScript, Tailwind,
Postgres and Prisma (PRD sections 19 to 21) are Phase 4 and start only when
real credentials exist. The working static build is not restarted to chase
the stack.

## Phase status

### Phase 1: Core platform (live, plain-URL verified 26 December 2026)
- Brand, hero, header, footer, homepage sections, hubs explorer, guides,
  dashboard planner (localStorage), budget, goals, transactions.
- Live: https://personal-finance-sand-sigma.vercel.app (production, plain URL HTTP 200 verified).

### Phase 2: Tools (in progress with Phase 1)
- Core calculators first, then expansion toward the 55 listed in the PRD.
- Calculator unit tests in tests/calculators.test.js, run with node.
- Implemented vs pending list is maintained in docs/DELIVERY.md.

### Phase 3: Global finance (partial in Phase 1)
- Country cards with jurisdiction labels and official resources.
- Full verified country hubs (14 sections each) pending editorial verification.
- No tax, pension, credit or deposit rules stated without official sources.

### Phase 4: Accounts, CMS, database (not implemented, pending inputs)
Needs before build, none faked:
- DATABASE_URL (Postgres) for users, saved items, CMS content.
- Auth provider keys (for example NextAuth secret, OAuth client IDs) for
  registration, login, password reset, profile, export, deletion.
- Email provider key for verification and newsletter delivery.
- Admin RBAC (7 roles) and 10 editorial statuses live on top of the above.
Until then: localStorage planner with export and delete-my-data, clearly
labelled. No bank or card credentials are ever requested.

### Phase 5: Education and research (partial in Phase 1)
- Academy 5 levels, starter lessons, progress, scored quiz.
- Glossary searchable. Research and news: editorial standards structure only,
  no invented headlines or studies.

### Phase 6: Optimization (pending)
- Performance and accessibility measurement against targets (LCP 2.5s,
  INP 200ms, CLS 0.1, Lighthouse 90/95/95, WCAG 2.2 AA). Measured values only,
  never claimed unmeasured.
- Analytics: GA4 and Search Console only when IDs are provided. No sensitive
  financial inputs ever sent to analytics or ads.

## Publishing status

- GitHub: public repo infothetahirabbas-gith/personal-finance, main branch.
  Initial 14/14 files pushed and verified (commit 699374df). Vercel project
  is Git-linked to this repo, production branch main, auto-deploy on push.
- Premium blog overhaul 26 December 2026: 49 blog articles (49/85 target)
  across 17 categories at clean /blog/<slug>/ URLs, blog index, 17 category
  pages, 68 HTML pages total, homepage 62 images, 52 unique image sources
  site-wide (131 candidate photo URLs verified HTTP 200 before deploy),
  alt missing 0, broken internal links 0, unique titles 68/68, em dash 0,
  calculator tests 46/46. Regenerate with python3 scripts/build_blog.py.
- Daily 10 articles programme started 30 December 2026 (Tahir order, cron
  personal-finance-daily-10-articles daily around 17:41 PKT from 31 December).
  Day 1: 10 new articles (Batch A 9 categories plus Money Psychology
  spotlight), 15-field research sheet per article, unique verified
  thumbnails 10/10. Totals after Day 1: 59 blog articles (59/85 target),
  78 HTML pages, sitemap 78 URLs, unique titles 78/78, alt missing 0,
  broken internal links 0, em dash 0, calculator tests 46/46. Governing
  prompt summary in docs/SEO-MASTER-PROMPT.md.
- Vercel: LIVE at https://personal-finance-sand-sigma.vercel.app (project
  personal-finance, team infothetahirabbas-2598s-projects, inline deployment
  of all 14 files). Team alias is SSO protected as normal; the sand-sigma
  production alias is public. After GitHub repo exists, link the Vercel
  project to the repo for auto-deploy on push.

## Non-negotiables

No dead buttons, no empty categories, no thin pages, no fake reviews, prices,
returns, statistics or news, no invented tax or legal specifics, no fake
accounts or integrations, em dash count zero, plain-URL live verification
before anything is called done.

- Daily 10, 1 Jan 2027: dedupe first (0/10 today, 69 articles, sitemap 88),
  published 10 new (79 articles total, sitemap 98 URLs), commit e3affc1,
  single push/deploy, plain-verified 10/10 HTTP 200, em dash 0, FAQ schema
  equals visible 6/6, table and TOC on each. Research sheets:
  docs/research-sheets-2027-01-01.md. Honest quality 89/100 (deductions:
  body 604-725 words vs longer competitor guides, 3 thumbnails generic
  finance scenes, no GSC/GA4/Trends data). Log updated locally after deploy
  to keep single-deploy limit; rides next push.
