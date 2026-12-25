# Personal Finance

Build a smarter relationship with money.

Understand Money. Make Better Decisions. Build Your Financial Future.

Live link placeholder: https://personal-finance-sand-sigma.vercel.app

A premium, genuinely functional personal finance web app built as static files with no build step and no external CDN. It runs entirely in the browser.

## Features

- Dashboard: total balance, this-month income and expenses, savings rate, spending-by-category SVG chart, recent transactions, quick stats, net worth snapshot, debt overview, saved guides, learning progress, JSON export and delete-all-data control.
- Transactions: add, edit and delete income and expenses, search, filter by type, category and month, CSV export.
- Budget planner: monthly budget per expense category with progress bars and over-budget warnings, plus a 50/30/20 guide calculator.
- Savings goals: create goals, add contributions, progress bars, time-to-target and required-monthly estimates.
- Calculators (13, all computing from your inputs): compound interest, loan EMI, emergency fund, retirement estimate, 50/30/20 split, mortgage, net worth, debt payoff snowball vs avalanche, debt-to-income ratio, ROI and CAGR, simple interest, inflation, and salary hourly/annual. Each shows its formula, assumptions, a reset button and a disclaimer.
- Hubs explorer: 20 personal finance topic hubs with descriptions and subtopics.
- Countries: 18 country cards naming official resources to verify local tax, pension, credit and deposit protection rules. No invented rates or rules.
- Financial Academy: 5 levels, 20 lessons with saved progress, a scored 5-question quiz with explanations, and a printable worksheet.
- Glossary: 24 searchable plain-English terms with examples and related terms.
- Guides: 49 blog articles (49/85 planning target) plus 12 in-app guides with search and bookmarks.
- Search across guides, hubs, calculators, glossary terms and countries, from the hero box or the header Search overlay.
- Currency selector: PKR, USD, GBP and EUR formatting via Intl.NumberFormat. Changing currency only changes symbol and formatting; amounts are not converted.
- Sample data is clearly labelled, seeded only when storage is empty, with clear and restore controls.
- Newsletter interest form with validation and consent. Subscriptions are not yet active; an address entered is stored only in this browser and nothing is sent.

## Privacy

Your data stays in your browser localStorage (keys prefixed with pf_). Nothing is sent to a server, there are no accounts and no bank credentials are ever requested. Export a JSON copy from the dashboard for backup, or delete all data there.

## How to run locally

Open index.html in a browser, or serve the folder:

    python3 -m http.server 8000

Then visit http://localhost:8000

## Tests

Calculator formulas live in calculators.js, shared by the browser app and the Node test suite:

    node tests/calculators.test.js
    node --check app.js
    node --check calculators.js

## Files

- index.html: single page app shell with all sections and SEO metadata
- styles.css: design system (deep navy, financial teal, muted green, off-white)
- app.js: application logic, structured content data and rendering
- calculators.js: pure calculator formulas, requireable in Node
- tests/calculators.test.js: calculator unit tests
- favicon.svg, manifest.webmanifest, robots.txt, sitemap.xml

## Disclaimer

Educational information only, not financial advice. Calculator outputs are estimates from your inputs and stated assumptions, and are not guarantees. Money rules differ by country; check official sources before making decisions.
