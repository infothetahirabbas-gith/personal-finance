# Personal Finance: Product Requirements Document Summary

Version: PRD v1.0 summary, received from Tahir Abbas on 26 December 2026 (PKT).
This file is the governing scope summary for the personal-finance project. It is
updated as phases ship. Phase status at the bottom is the honest record: a
phase is only marked done when it is live and verified.

## Brand

- Name: PERSONAL FINANCE
- Tagline: Build a smarter relationship with money.
- Positioning: Understand Money. Make Better Decisions. Build Your Financial Future.
- Hero H1: Take Control of Your Money. Build a Better Financial Future.
- Hero CTAs: Explore Personal Finance / Try Financial Calculators
- Hero search plus quick cards: Budgeting, Saving Money, Debt Management,
  Investing, Credit Scores, Retirement.

## What this platform is

A global financial education, money management and financial intelligence
platform. Education plus tools, not a generic finance blog. Audiences from
students to retirees, with beginner, intermediate and advanced discovery paths.

## Information architecture: 20 master hubs

Clean URLs (target architecture):

- /personal-finance/ /budgeting/ /saving-money/ /debt-management/ /credit/
- /banking/ /investing/ /retirement/ /taxes/ /insurance/ /income-career/
- /family-finance/ /student-finance/ /freelancer-finance/ /property-finance/
- /money-psychology/ /financial-independence/ /financial-security/
- /country-finance/ /financial-news/
- Plus /calculators/ /financial-academy/ /financial-research/ /glossary/ /about/

Each hub: breadcrumbs, H1, intro, featured guide, subcategory cards, beginner
path, popular articles, related calculator, examples, FAQs, related categories,
newsletter CTA. No empty categories and no thin mass pages: only publish pages
with meaningful, original, complete content.

## Homepage: 17 sections

Hero, knowledge explorer, popular guides, explore goals, calculators,
budgeting and saving, debt and credit, investing, banking, retirement, finance
by country, academy learning paths, latest insights, money questions answered,
newsletter, final CTA, global footer (Explore / Financial Planning / Tools and
Resources / Company / Legal and Trust columns, disclaimer, social, sitemap).

## Header and mega menu

Home, Personal Finance, Budgeting, Saving, Debt and Credit, Investing,
Retirement, Tools, Countries, Search, Account. Mega menus per PRD section 14.
Must work on mobile, tablet and desktop.

## Design

Premium financial publication plus modern fintech plus education platform.
Deep navy primary, financial teal secondary, muted green accent, soft off-white
background, white cards, charcoal and navy text. Premium sans, strong editorial
headings, clear number presentation. Search overlay, category, article and
calculator cards, comparison tables, charts, progress bars, breadcrumbs.
Subtle animation, reduced motion respected.

## Calculators: 55 listed in PRD

Budgeting 10, saving 10, debt 7, investing 8, retirement 5, banking and loans
6, planning 9. Every calculator: labels, currency support, validation,
explanation, results summary, breakdown, formula, assumptions, disclaimer,
reset, mobile friendly. Never invented live rates, tax figures or market data.
Hypothetical projections labelled as estimates, no guaranteed returns.

Core set shipped first: budget planner with 50/30/20 guide, compound interest
and savings growth, loan EMI, emergency fund, retirement estimate, mortgage,
net worth, debt payoff snowball vs avalanche, debt-to-income ratio, ROI and
CAGR, simple interest, inflation, salary hourly and annual converter.

## Dashboard and user tools

Local-first phase (browser localStorage, no fake accounts): financial overview,
monthly budget, savings goals, debt overview, net worth tracker, goals, saved
articles and tools, learning progress. Privacy: manual inputs only, no bank
credentials ever, data stays in the browser, export and delete controls.

Accounts, auth, CMS, admin and database (PRD sections 19 to 21, Next.js,
Postgres, Prisma) are a later phase and are never simulated. They need real
inputs before build: DATABASE_URL, auth provider keys, email provider, and a
hosting decision. Until then nothing on the site claims secure accounts exist.

## Financial Academy

/financial-academy/ with 5 levels: Basics, Managing Money, Financial Products,
Building Wealth, Advanced Planning. Lessons, progress tracking, quizzes with
real scoring.

## Glossary

/glossary/ searchable, plain-English definitions with an example and related
terms per entry. Starter set includes APR, APY, asset, liability, compound
interest, inflation, net worth, credit utilization, capital gains, mortgage,
equity, liquidity, diversification, dividend and deductible.

## Country finance

18 countries: United States, United Kingdom, Canada, Australia, Pakistan, UAE,
Germany, France, Italy, Spain, Netherlands, Switzerland, Saudi Arabia, India,
Singapore, New Zealand, Japan, South Africa. Homepage cards: US, UK, Canada,
Australia, Pakistan, UAE, Germany, India.

Country rules are never mixed across jurisdictions. Tax, pension, credit and
deposit protection rules are only stated when grounded in official sources
(for example CFPB, FTC and SEC in the US, FCA and HMRC in the UK, FCAC in
Canada, ASIC and Moneysmart in Australia, State Bank of Pakistan in Pakistan).
Where a fact is unverified, the hub says what to verify and links official
resources, clearly labelled. No invented tax rates or bands.

## Editorial and YMYL rules

Simple clear English, terms explained, real worked examples, reliable official
sources cited, jurisdiction and date labels, risks and limitations stated.
No invented statistics, no promised returns, no fake reviews or testimonials.
Education is distinguished from regulated financial advice. Visible financial
disclaimer. Affiliate and sponsored disclosure, privacy, terms, cookie,
accessibility, editorial policy, fact-checking, corrections, about and contact
pages. Author and review transparency without inventing qualified reviewers.

## SEO

Unique title, meta description and H1 per indexable page, canonical URLs,
breadcrumbs, internal links, Open Graph and Twitter cards, schema.org
Organization, WebSite, WebPage, Article, BreadcrumbList and FAQ only where
truthful, sitemap.xml, robots.txt, crawlable links, mobile first.
Em dash count zero everywhere (portfolio rule).

## Content target

85 initial articles across 14 hubs is a planning target, not a rush order.
Publish quality guides that can be genuinely completed, count them honestly,
list the rest as editorial backlog. No thin content.

## Roadmap phases

1. Core platform: brand, homepage, hubs explorer, guides, dashboard tools.
2. Tools: calculator suite expansion toward the 55 listed.
3. Global finance: country hubs with verified jurisdiction content.
4. Accounts: auth, database, CMS, admin (needs real credentials, see above).
5. Academy: full lesson library, quizzes, progress.
6. Research and news: financial research and news sections with sourcing rules.

## QA

Navigation, mega menu, search, footer and forms responsive. Calculator
formulas checked including zero, negative and invalid inputs, currency
switching and reset. SEO metadata, sitemap, robots and internal links checked
with a broken-link pass. Accessibility: labels, focus states, contrast,
reduced motion. Report counts, not adjectives.

## Acceptance

Homepage complete, header and footer at all sizes, information architecture
implemented, category and article templates, calculators validated, country
jurisdiction clear, disclaimers visible, no fake data, documentation delivered
(README plus this PRD plus phase status).

## Phase status (updated as work ships, 26 December 2026)

- Phase 1 core platform: LIVE 26 December 2026 at https://personal-finance-sand-sigma.vercel.app, plain-URL verified.
- Phase 2 tools: core calculator set building with Phase 1.
- Phase 3 global finance: country cards with official-resource guidance in
  Phase 1; full verified country hubs pending.
- Phase 4 accounts: pending, needs DATABASE_URL, auth and email inputs.
- Phase 5 academy: starter levels, lessons and quiz in Phase 1; full library
  pending.
- Phase 6 research and news: pending.
- GitHub: repository creation via connector returned 403 (app permission);
  repo must be created in the signed-in browser and selected for the Muse
  GitHub App, then code push can complete. Vercel inline deploy ships first.
