#!/usr/bin/env python3
import json, os, re, html, shutil, math
ROOT=os.path.expanduser("~/workspace/personal-finance")
STAGE=os.path.join(ROOT,"data") if os.path.exists(os.path.join(ROOT,"data","articles-a.json")) else os.path.expanduser("~/workspace/personal-finance-overhaul-staging")
BASE="https://personal-finance-sand-sigma.vercel.app"
DATE="26 December 2026"; ISO="2026-12-26"
articles=[]
for f in ["articles-a.json","articles-b.json","articles-c.json","articles-d.json","articles-e.json","articles-f.json","articles-g.json"]:
    if not os.path.exists(os.path.join(STAGE,f)): continue
    articles+=json.load(open(os.path.join(STAGE,f)))
images=json.load(open(os.path.join(STAGE,"images-verified.json")))
assert len(articles)>=40, len(articles)
assert len(images)>=40, len(images)
# assign images: topic keyword match else rotate
def pick(a,i):
    q=(a.get("image_query","")+" "+a["category"]+" "+a["title"]).lower()
    best=None;score=-1
    for im in images:
        s=sum(1 for w in re.split(r"\W+",(im.get("topic","")+" "+im.get("alt","")).lower()) if len(w)>3 and w in q)
        if s>score: score=s;best=im
    return best if score>0 else images[i%len(images)]
used={}
for i,a in enumerate(articles):
    # unique image per article, topic-matched among unused first
    q=(a.get("image_query","")+" "+a["category"]+" "+a["title"]).lower()
    unused=[im for im in images if im["url"] not in used]
    def sc(im): return sum(1 for w in re.split(r"\W+",(im.get("topic","")+" "+im.get("alt","")).lower()) if len(w)>3 and w in q)
    pinned=[x for x in images if x["url"]==a.get("image_url")]
    im=pinned[0] if pinned else (max(unused,key=sc) if unused and max(sc(x) for x in unused)>0 else (unused[i%len(unused)] if unused else pick(a,i)))
    used[im["url"]]=used.get(im["url"],0)+1
    a["image"]=im["url"]; a["credit"]=im.get("credit","Photo via Unsplash")
    if not a.get("image_alt"): a["image_alt"]=im.get("alt",a["title"])
    words=len(re.findall(r"\S+",a["intro"]+" "+" ".join(s["body"] for s in a["sections"])+" "+a["example"]["body"]))
    a["words"]=words; a["read"]=max(3,round(words/200)); a["order"]=i; a.setdefault("date",DATE); a.setdefault("iso",ISO)
cats=[]
for a in articles:
    if a["category"] not in cats: cats.append(a["category"])
def slug(s): return re.sub(r"[^a-z0-9]+","-",s.lower()).strip("-")
def esc(s): return html.escape(s,quote=True)
CALC={"budget":("Budget Calculator","/#calculators"),"savings":("Savings Calculator","/#calculators"),"compound":("Compound Interest Calculator","/#calculators"),"debt":("Debt Payoff Calculator","/#calculators"),"loan":("Loan Calculator","/#calculators"),"mortgage":("Mortgage Calculator","/#calculators"),"networth":("Net Worth Calculator","/#calculators"),"retirement":("Retirement Calculator","/#calculators"),"emergency":("Emergency Fund Calculator","/#calculators"),"dti":("Debt-to-Income Calculator","/#calculators"),"roi":("ROI and CAGR Calculator","/#calculators"),"inflation":("Inflation Calculator","/#calculators"),"salary":("Salary Calculator","/#calculators")}
HEADER='''<header class="site-header"><div class="header-inner">
<a class="brand" href="/"><img src="/favicon.svg" alt="Personal Finance logo" width="44" height="44"><span><strong>Personal Finance</strong><small>Build a smarter relationship with money</small></span></a>
<nav class="main-nav" aria-label="Main navigation" style="display:flex">
<a href="/">Home</a><a href="/blog/">Blog</a><a href="/#calculators">Calculators</a><a href="/#budget">Budgeting</a><a href="/#goals">Saving</a><a href="/#guides">Investing</a><a href="/#academy">Academy</a><a href="/#countries">Countries</a><a href="/#glossary">Glossary</a><a href="/#dashboard">Dashboard</a>
</nav></div></header>'''
FOOTER='''<footer class="site-footer"><div class="footer-inner footer-cols">
<div><p class="footer-h">Personal Finance</p><p>Understand Money. Make Better Decisions. Build Your Financial Future.</p><p><a href="/blog/">Read the blog</a></p></div>
<nav aria-label="Explore"><p class="footer-h">Explore</p><a href="/blog/">Blog</a><a href="/#hubs">Personal Finance</a><a href="/#budget">Budgeting</a><a href="/#goals">Saving Money</a><a href="/#guides">Investing</a><a href="/#calculators">Retirement</a></nav>
<nav aria-label="Planning"><p class="footer-h">Financial Planning</p><a href="/category/taxes/">Taxes</a><a href="/category/insurance/">Insurance</a><a href="/category/banking/">Banking</a><a href="/category/family-finance/">Family Finance</a><a href="/category/freelancer-finance/">Freelancer Finance</a><a href="/category/property-finance/">Property Finance</a></nav>
<nav aria-label="Tools"><p class="footer-h">Tools and Resources</p><a href="/#calculators">Financial Calculators</a><a href="/#budget">Budget Planner</a><a href="/#goals">Savings Planner</a><a href="/#academy">Financial Academy</a><a href="/#countries">Country Finance Guides</a><a href="/#glossary">Glossary</a></nav>
<nav aria-label="Company"><p class="footer-h">Company</p><a href="/#legal">About and Editorial Policy</a><a href="/#legal">Fact-Checking Policy</a><a href="/#legal">Corrections Policy</a><a href="/sitemap.xml">Sitemap</a></nav>
<nav aria-label="Legal"><p class="footer-h">Legal and Trust</p><a href="/#legal">Privacy Policy</a><a href="/#legal">Terms of Use</a><a href="/#legal">Financial Disclaimer</a><a href="/#legal">Affiliate Disclosure</a><a href="/#legal">Accessibility</a></nav>
</div><p class="disclaimer">Educational information only, not personalised financial, investment, tax or legal advice. Investments involve risk, including possible loss. Tax, pension, credit and insurance rules vary by country and change over time: verify important decisions with official sources and qualified professionals. Copyright 2026 Personal Finance.</p></footer>
<button id="backTop" type="button" aria-label="Back to top">Top</button>
<script src="/blog.js" defer></script>'''
def meta_desc(desc,title=""):
    d=desc.strip()
    if len(d)>170:
        cut=d[:167]; d=cut[:cut.rfind(" ")].rstrip(",;:")+"."
    if len(d)<70:
        d=d.rstrip(".")+". Plain-language guide with worked examples, common mistakes and free calculators."
        if len(d)>170:
            cut=d[:167]; d=cut[:cut.rfind(" ")].rstrip(",;:")+"."
    return d
def head(title,desc,url,img,typ="website",extra=""):
    desc=meta_desc(desc,title)
    return f'''<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{typ}"><meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}">
<meta property="og:image" content="{esc(img)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/blog.css">{extra}</head><body>'''
def card(a,cls="post-card"):
    return f'''<a class="{cls} reveal" href="/blog/{a["slug"]}/" data-category="{esc(a["category"])}" data-title="{esc(a["title"].lower())}" data-read="{a["read"]}" data-order="{a["order"]}" data-search="{esc((a["title"]+" "+a["category"]+" "+a["summary"]+" "+a.get("keyword","")).lower())}">
<span class="thumb"><img src="{esc(a["image"])}" alt="{esc(a["image_alt"])}" loading="lazy" width="800" height="500"></span>
<span class="post-body"><span class="chip">{esc(a["category"])}</span><h2>{esc(a["title"])}</h2><p>{esc(a["summary"])}</p>
<span class="meta">Personal Finance Editorial Team · {a["date"]} · {a["read"]} min read</span></span></a>'''
def mini(a):
    return f'''<a class="mini-card reveal" href="/blog/{a["slug"]}/"><img src="{esc(a["image"])}" alt="{esc(a["image_alt"])}" loading="lazy" width="400" height="300"><div><span class="chip green">{esc(a["category"])}</span><h2>{esc(a["title"])}</h2><span class="meta">{a["read"]} min read</span></div></a>'''
OFFICIAL={
"sinking-funds-explained-budget-for-irregular-bills":[("Consumer Financial Protection Bureau: bank accounts (United States)","https://www.consumerfinance.gov/consumer-tools/bank-accounts/"),("USA.gov: money and consumer help (United States)","https://www.usa.gov/money")],
"high-yield-savings-accounts-explained-apy-safety-fees":[("FDIC: Understanding Deposit Insurance (United States)","https://www.fdic.gov/resources/deposit-insurance/understanding-deposit-insurance"),("Consumer Financial Protection Bureau: bank accounts (United States)","https://www.consumerfinance.gov/consumer-tools/bank-accounts/")],
"credit-card-minimum-payment-trap-what-it-really-costs":[("Consumer Financial Protection Bureau: credit cards (United States)","https://www.consumerfinance.gov/consumer-tools/credit-cards/")],
"secured-credit-cards-explained-deposit-fees-building-credit":[("Consumer Financial Protection Bureau: credit cards (United States)","https://www.consumerfinance.gov/consumer-tools/credit-cards/")],
"joint-bank-accounts-pros-cons-and-rights-to-check-first":[("FDIC: Understanding Deposit Insurance, joint accounts (United States)","https://www.fdic.gov/resources/deposit-insurance/understanding-deposit-insurance"),("Consumer Financial Protection Bureau: bank accounts (United States)","https://www.consumerfinance.gov/consumer-tools/bank-accounts/")],
"diversification-explained-how-to-spread-investment-risk":[("Investor.gov (US SEC): save and invest basics","https://www.investor.gov/introduction-investing/investing-basics/save-and-invest")],
"pension-basics-explained-state-workplace-and-private-pensions":[("GOV.UK: workplace pensions (United Kingdom)","https://www.gov.uk/workplace-pensions"),("MoneyHelper: how to take your pension (United Kingdom)","https://www.moneyhelper.org.uk/en/pensions-and-retirement/taking-your-pension/how-to-take-your-pension")],
"capital-gains-tax-basics-what-counts-as-a-gain":[("IRS Topic No. 409: Capital Gains and Losses (United States)","https://www.irs.gov/taxtopics/tc409")],
"term-vs-whole-life-insurance-compared":[("USA.gov: money and consumer help (United States)","https://www.usa.gov/money"),("Federal Reserve: consumer resources (United States)","https://www.federalreserve.gov/consumers.htm")],
"new-year-money-reset-financial-goals-you-will-keep":[("Consumer Financial Protection Bureau: consumer tools (United States)","https://www.consumerfinance.gov/consumer-tools/bank-accounts/"),("USA.gov: money and consumer help (United States)","https://www.usa.gov/money")],
}

TABLES={
"sinking-funds-explained-budget-for-irregular-bills":("Worked sinking fund example, illustrative amounts in any currency",["Cost","Target","Months to save","Monthly amount"],[["Annual insurance premium","1,200","12","100"],["Car service and tyres","600","12","50"],["Holiday gifts","600","10","60"],["Home repairs pot","900","12","75"],["Total","","","285 a month"]],"Illustration only, using the formula target divided by months. Replace every amount with your own bill, in your own currency, and check local insurance, tax and registration dates where you live."),
"high-yield-savings-accounts-explained-apy-safety-fees":("High-yield savings account checks before you open one",["Check","What to verify","Why it matters"],[["Deposit protection","Which scheme covers the account in your country, and up to what limit","Protection rules and limits differ by country and account type"],["Rate type","Whether the rate is fixed or variable, and when it can change","A headline rate can fall after you open the account"],["Access","Withdrawal limits, notice periods and transfer times","Emergency money must be reachable when you need it"],["Fees and minimums","Monthly fees, minimum balance and conditions for the best rate","Fees can erase the extra interest"],["Tax","How interest is taxed where you live","After-tax return is what you keep"]],"No live rate is quoted here because rates change and differ by country. Verify the current rate, protection scheme and terms with the provider and your official regulator before opening an account."),
"credit-card-minimum-payment-trap-what-it-really-costs":("Minimum payment compared with a fixed payment, illustrative example",["Choice","How it behaves","Result"],[["Pay only the minimum","The required payment falls as the balance falls","Debt lasts longer and total interest is higher"],["Pay a fixed amount","The same payment keeps cutting the balance faster","Debt ends sooner and total interest is lower"],["Pay in full","No interest on new purchases where the card terms allow a grace period","Cheapest option, if your budget allows it"]],"Illustration of behaviour only, not a quote. Your card agreement sets the minimum formula, grace period and interest rate where you live: read it before deciding."),
}
# GROUPD-EXPANSION-2026-12-31 tables and official sources
TABLES.update({'what-is-debt-to-income-ratio-and-why-lenders-care': ('Debt-to-income benchmarks, United States context', ['Benchmark', 'Figure', 'Status'], [['Housing guideline', '28 percent of gross income', 'Rule of thumb, not a regulation'], ['All debts guideline', '36 percent of gross income', 'Rule of thumb, not a regulation'], ['Old qualified mortgage cap', '43 percent', 'Removed, replaced by price test from 2021'], ['CFPB example', '2,000 on 6,000 income equals 33 percent', 'Official worked example']], 'Benchmarks checked 31 December 2026 against CFPB guidance for the United States. United Kingdom affordability rules differ; check your own regulator.'), 'how-to-track-daily-expenses-without-burning-out': ('Expense tracking rhythm compared', ['Method', 'Time cost', 'Accuracy', 'Risk'], [['Every purchase by hand, daily', 'High', 'High at first', 'Burnout and abandonment'], ['Bank app categories plus weekly sort', 'About 15 minutes a week', 'Good, with admitted gaps', 'Miscategorised items'], ['Monthly statement review only', 'Low', 'Poor detail', 'Leaks found too late'], ['Cash envelope for problem categories', 'Low', 'Exact for that category', 'Only covers cash spending']], 'Illustrative comparison, checked 31 December 2026. Bank app features and cash use differ by country; choose tools available where you live.'), 'how-to-build-credit-history-from-zero': ('First credit steps by country, never mixed', ['Step', 'United States', 'United Kingdom'], [['First product', 'Secured card or authorised user', 'Credit builder card'], ['Identity base', 'Social Security number or ITIN with many issuers', 'Electoral roll registration helps files'], ['Score files', 'Equifax, Experian, TransUnion', 'Experian, Equifax, TransUnion UK'], ['Core habit', 'Pay on time, low balances', 'Pay on time, low balances']], 'Checked 31 December 2026. Product availability, reporting and score models differ by country; verify with issuers and bureaus where you live.'), 'how-to-read-your-credit-report-line-by-line': ('Credit report rights compared by country', ['Item', 'United States', 'United Kingdom'], [['Free reports', 'Weekly online at AnnualCreditReport.com', 'Free statutory reports from each agency'], ['Dispute with', 'Bureau and the furnisher', 'Agency and the firm that supplied data'], ['Investigation time', 'Generally 30 days', 'Firm and agency timescales apply'], ['Escalation', 'CFPB complaint', 'Financial Ombudsman Service']], 'Checked 31 December 2026 against FTC guidance for the United States. United Kingdom routes are summarised; confirm current process with the agencies.'), 'retirement-planning-in-your-20s-30s-and-40s': ('Illustrative growth of 200 a month at an assumed 7 percent a year', ['Start age', 'Years saving', 'Total paid in', 'Illustrative pot at 65'], [['25', '40', '96,000', 'About 524,963'], ['35', '30', '72,000', 'About 243,994'], ['45', '20', '48,000', 'About 104,185']], 'Illustration only, monthly contributions, assumed 7 percent annual growth before fees, tax and inflation. Checked arithmetic 31 December 2026. Pension and tax rules differ by country.'), 'zero-based-budgeting-for-beginners': ('Worked zero based month, illustrative amounts', ['Assignment', 'Amount'], [['Housing', '1,100'], ['Food', '450'], ['Transport', '250'], ['Bills and insurance', '300'], ['Debt payment', '250'], ['Savings', '350'], ['Fun', '200'], ['Buffer', '100'], ['Total assigned', '3,000']], 'Illustration only, any currency. Replace with your take-home pay and local costs; tax and benefit rules differ by country.'), 'what-is-a-credit-score-and-how-does-it-work': ('FICO score categories, United States', ['Category', 'General weight', 'What helps'], [['Payment history', '35 percent', 'Never miss a payment'], ['Amounts owed', '30 percent', 'Low balances against limits'], ['Length of history', '15 percent', 'Keep old accounts open'], ['New credit', '10 percent', 'Space out applications'], ['Credit mix', '10 percent', 'Never borrow just for mix']], 'Weights checked 31 December 2026 against myFICO guidance for the United States. United Kingdom scores use different ranges and models.'), 'compound-growth-explained-why-time-in-the-market-matters': ('Illustrative compound growth of 1,000 at an assumed 7 percent a year', ['Years', 'Illustrative value', 'Growth in that decade'], [['0', '1,000', 'Starting amount'], ['10', 'About 1,967', 'About 967'], ['20', 'About 3,870', 'About 1,903'], ['30', 'About 7,612', 'About 3,742']], 'Illustration only, assumed steady 7 percent before fees, tax and inflation. Checked arithmetic 31 December 2026. Real returns vary and can fall.')})
OFFICIAL.update({k:[tuple(x) for x in v] for k,v in {'what-is-debt-to-income-ratio-and-why-lenders-care': [('USA.gov: money and consumer help (United States)', 'https://www.usa.gov/money')], 'how-to-track-daily-expenses-without-burning-out': [('Consumer Financial Protection Bureau: bank accounts (United States)', 'https://www.consumerfinance.gov/consumer-tools/bank-accounts/')], 'how-to-build-credit-history-from-zero': [('Consumer Financial Protection Bureau: credit cards (United States)', 'https://www.consumerfinance.gov/consumer-tools/credit-cards/')], 'how-to-read-your-credit-report-line-by-line': [('Consumer Financial Protection Bureau: credit cards (United States)', 'https://www.consumerfinance.gov/consumer-tools/credit-cards/')], 'retirement-planning-in-your-20s-30s-and-40s': [('GOV.UK: workplace pensions (United Kingdom)', 'https://www.gov.uk/workplace-pensions'), ('Investor.gov (US SEC): save and invest basics (United States)', 'https://www.investor.gov/introduction-investing/investing-basics/save-and-invest')], 'zero-based-budgeting-for-beginners': [('USA.gov: money and consumer help (United States)', 'https://www.usa.gov/money')], 'what-is-a-credit-score-and-how-does-it-work': [('Consumer Financial Protection Bureau: credit cards (United States)', 'https://www.consumerfinance.gov/consumer-tools/credit-cards/')], 'compound-growth-explained-why-time-in-the-market-matters': [('Investor.gov (US SEC): save and invest basics (United States)', 'https://www.investor.gov/introduction-investing/investing-basics/save-and-invest')]}.items()})

# Day 2026-12-31 tables and official sources
for _tf in ["tables-part1.json","tables-part2.json","tables-part3.json"]:
    _tp=os.path.join(STAGE,_tf)
    if os.path.exists(_tp):
        TABLES.update({k:(v[0],v[1],v[2],v[3]) for k,v in json.load(open(_tp)).items()})
OFFICIAL.update({
"how-to-teach-children-about-money-by-age":[("MoneyHelper: family and money guidance (United Kingdom)","https://www.moneyhelper.org.uk/en"),("Consumer Financial Protection Bureau: bank accounts (United States)","https://www.consumerfinance.gov/consumer-tools/bank-accounts/")],
"how-to-price-freelance-work-hourly-vs-project":[("GOV.UK: working for yourself (United Kingdom)","https://www.gov.uk/working-for-yourself"),("USA.gov: money and consumer help (United States)","https://www.usa.gov/money")],
"part-time-jobs-for-students-balance-work-study":[("GOV.UK: student finance (United Kingdom)","https://www.gov.uk/student-finance"),("MoneyHelper: student money guidance (United Kingdom)","https://www.moneyhelper.org.uk/en")],
"home-maintenance-costs-how-much-to-budget":[("Fannie Mae: build your maintenance and repair budget (United States)","https://yourhome.fanniemae.com/own/how-build-your-maintenance-and-repair-budget"),("Consumer Financial Protection Bureau: bank accounts (United States)","https://www.consumerfinance.gov/consumer-tools/bank-accounts/")],
"sunk-cost-fallacy-why-we-keep-paying":[("USA.gov: money and consumer help (United States)","https://www.usa.gov/money")],
"identity-theft-what-to-do-first-steps":[("FTC IdentityTheft.gov: recovery steps (United States)","https://www.identitytheft.gov/Steps"),("Consumer Financial Protection Bureau: bank accounts (United States)","https://www.consumerfinance.gov/consumer-tools/bank-accounts/")],
"coast-fire-explained-calculate-your-number":[("Investor.gov (US SEC): save and invest basics (United States)","https://www.investor.gov/introduction-investing/investing-basics/save-and-invest")],
"how-to-ask-for-a-pay-rise-and-negotiate":[("MoneyHelper: work and money guidance (United Kingdom)","https://www.moneyhelper.org.uk/en"),("USA.gov: money and consumer help (United States)","https://www.usa.gov/money")],
"grocery-budget-how-to-cut-food-shopping-costs":[("MoneyHelper: budgeting guidance (United Kingdom)","https://www.moneyhelper.org.uk/en"),("MoneySmart: budgeting (Australia)","https://moneysmart.gov.au/budgeting")],
"how-to-save-for-a-holiday-without-debt":[("Consumer Financial Protection Bureau: bank accounts (United States)","https://www.consumerfinance.gov/consumer-tools/bank-accounts/"),("FDIC: Understanding Deposit Insurance (United States)","https://www.fdic.gov/resources/deposit-insurance/understanding-deposit-insurance")],
})


# Day 2027-01-01 official sources
OFFICIAL.update({
"monthly-money-review-30-minutes-checklist":[("Consumer Financial Protection Bureau: budgeting guidance (United States)","https://www.consumerfinance.gov/archive/blog/budgeting-how-to-create-a-budget-and-stick-with-it/")],
"cash-isa-vs-savings-account-uk":[("GOV.UK: Individual Savings Accounts (United Kingdom)","https://www.gov.uk/individual-savings-accounts/print")],
"balance-transfer-credit-cards-explained":[("Consumer Financial Protection Bureau: credit cards (United States)","https://www.consumerfinance.gov/consumer-tools/credit-cards/")],
"credit-freeze-vs-credit-lock-us":[("Consumer Financial Protection Bureau: identity theft guidance (United States)","https://www.consumerfinance.gov/ask-cfpb/what-do-i-do-if-i-am-a-victim-of-identity-theft-en-31/")],
"overdraft-fees-explained-us-opt-in":[("Consumer Financial Protection Bureau: overdraft fee guidance (United States)","https://www.consumerfinance.gov/ask-cfpb/what-can-i-do-if-my-bank-charged-me-a-fee-for-overdrawing-my-account-en-1037/")],
"dollar-cost-averaging-vs-lump-sum":[("Investor.gov: dollar cost averaging (United States)","https://www.investor.gov/introduction-investing/investing-basics/glossary/dollar-cost-averaging")],
"roth-ira-vs-traditional-ira-us":[("IRS: traditional and Roth IRAs (United States)","https://www.irs.gov/retirement-plans/traditional-and-roth-iras"),("IRS Topic No. 451: Individual retirement arrangements (United States)","https://www.irs.gov/taxtopics/tc451")],
"form-w4-withholding-explained-us":[("IRS: Tax Withholding Estimator FAQs (United States)","https://www.irs.gov/individuals/tax-withholding-estimator-faqs")],
"health-insurance-terms-premium-deductible-copay-us":[("HealthCare.gov: glossary of health coverage terms (United States)","https://www.healthcare.gov/sbc-glossary/")],
"subscription-audit-cancel-unused-subscriptions":[("FTC: free trials, auto-renewals and negative option subscriptions (United States)","https://consumer.ftc.gov/articles/getting-and-out-free-trials-auto-renewals-and-negative-option-subscriptions")],
})

# Day 2027-01-02 tables and official sources (EEAT: official citations, checked 2 Jan 2027)
TABLES.update({
"401k-explained-us-employer-match-vesting":("401(k) features to check, United States",["Feature","What it means","Check where"],[["Elective deferral","Pay you choose to put in","Payroll election and plan summary"],["Employer match","Employer adds money by a formula","Plan summary description"],["Vesting","When employer money becomes yours","Vesting schedule in plan documents"],["Roth option","After-tax in, qualified withdrawals tax-free","Plan rules and IRS guidance"]],"Checked 2 January 2027 against IRS 401(k) guidance for the United States. Contribution limits change; verify current limits with the IRS and your plan."),
"paye-tax-code-explained-uk-1257l":("Common PAYE tax codes, United Kingdom",["Code","Meaning","Typical situation"],[["1257L","12,570 pounds tax-free allowance","Standard code for many employees"],["BR","All income taxed at basic rate","Second job or pension"],["0T","No tax-free allowance","Allowance used elsewhere or details missing"],["K code","Taxable benefits added to income","Benefits exceed allowance"],["W1 or M1","Non-cumulative basis","Emergency or in-year change"]],"Checked 2 January 2027 against GOV.UK tax codes guidance for the United Kingdom. Scottish and Welsh prefixes change which rates apply."),
"premium-bonds-explained-uk-prizes-vs-interest":("Premium Bonds rules, United Kingdom",["Feature","NS&I rule","Implication"],[["Return","Monthly prize draw, no interest","You may win nothing"],["Minimum","25 pounds to start","Small start allowed"],["Maximum","50,000 pounds holding","Cap per person"],["Eligibility","Held one full calendar month","New bonds wait for a later draw"],["Tax","Prizes tax-free","No tax on winnings"]],"Checked 2 January 2027 against NS&I Premium Bonds material for the United Kingdom. Prize fund rate and odds change; this article quotes neither as current."),
"certificates-of-deposit-explained-us-cd-ladder":("CD checks before opening, United States",["Check","Why it matters","Verify where"],[["Term and APY","Locks rate and maturity date","Account disclosure"],["Early penalty","Can exceed interest earned","Account agreement"],["Insurance","250,000 dollars per depositor, per bank, per ownership category","FDIC or NCUA"],["Auto-renewal","Can lock money again at maturity","Maturity instructions"]],"Checked 2 January 2027 for the United States. No live CD rates are quoted; compare current APYs and penalties in account disclosures."),
"what-is-apr-credit-cards-vs-loans":("APR types compared, United States",["APR type","Applies to","Watch-out"],[["Purchase APR","Card spending","Grace period can avoid interest"],["Cash advance APR","Cash from card","Often no grace period, plus fees"],["Loan APR","Instalment loan cost","Includes some fees, compare total cost"],["Penalty APR","After serious late payment","Can apply for months"]],"Checked 2 January 2027 against CFPB APR guidance for the United States. Other countries define APR differently; never mix definitions."),
"portfolio-rebalancing-explained-when-and-how":("Rebalancing methods compared",["Method","How it works","Cost or tax note"],[["Sell and buy","Sell overweight, buy underweight","Fees and possible capital gains tax"],["New money","Add contributions to underweight assets","Slower, often cheaper"],["Redirect contributions","Point regular saving to underweight assets","Works while contributions are large"],["Target date fund","Fund rebalances internally","Check date and glide path fit"]],"Checked 2 January 2027 against Investor.gov asset allocation guidance. Tax rules differ by country; general education, not personal advice."),
"how-to-switch-bank-accounts-uk-switch-guarantee":("UK switch stages",["Stage","Timing","What moves"],[["Apply and agree date","At least seven working days ahead","New account opened"],["Payments requested","During the seven working days","Direct Debits, standing orders, salary details"],["Switch date","Agreed working day","Balance moves, old account closes"],["Redirection","Minimum three years","Stray payments sent to new account"]],"Checked 2 January 2027 against Pay.UK Current Account Switch Service guidance for the United Kingdom."),
"fixed-vs-adjustable-rate-mortgage-us":("Fixed versus adjustable mortgage, United States",["Feature","Fixed rate","Adjustable rate"],[["Rate","Set for loan term","Fixed first, then index plus margin"],["Principal and interest","Steady","Can rise or fall after initial period"],["Key risk","Higher starting rate","Payment shock at adjustment"],["Check","Points, fees, escrow","Caps, floor, maximum payment"]],"Checked 2 January 2027 against CFPB mortgage guidance for the United States. No live mortgage rates are quoted."),
"travel-insurance-explained-uk-medical-cancellation":("Travel insurance cover sections, United Kingdom",["Section","Can pay for","Common trap"],[["Emergency medical","Treatment and repatriation","Undeclared pre-existing condition"],["Cancellation","Prepaid costs for insured reasons","Limit below trip cost"],["Baggage","Lost or stolen items","Unattended items excluded"],["Personal liability","Injury or damage to others","Activity exclusions"]],"Checked 2 January 2027 against MoneyHelper guidance for the United Kingdom. Policy wording decides claims; limits and excess vary."),
"student-loan-repayment-uk-plans-thresholds":("UK student loan thresholds 2026/27",["Plan","Yearly threshold","Repayment rate"],[["Plan 1","26,900 pounds","9 percent over threshold"],["Plan 2","29,385 pounds","9 percent over threshold"],["Plan 4","33,795 pounds","9 percent over threshold"],["Plan 5","25,000 pounds","9 percent over threshold"],["Postgraduate Loan","21,000 pounds","6 percent over threshold"]],"2026/27 tax year thresholds checked 2 January 2027 against GOV.UK. Thresholds can change in later tax years."),
})
OFFICIAL.update({
"401k-explained-us-employer-match-vesting":[("IRS: 401(k) plan overview for participants (United States)","https://www.irs.gov/retirement-plans/plan-participant-employee/401k-resource-guide-plan-participants-401k-plan-overview")],
"paye-tax-code-explained-uk-1257l":[("GOV.UK: tax codes (United Kingdom)","https://www.gov.uk/tax-codes")],
"premium-bonds-explained-uk-prizes-vs-interest":[("NS&I: Premium Bonds brochure (United Kingdom)","https://www.nsandi.com/files/asset/pdf/premium-bonds-brochure.pdf")],
"certificates-of-deposit-explained-us-cd-ladder":[("FDIC: Understanding Deposit Insurance (United States)","https://www.fdic.gov/resources/deposit-insurance/understanding-deposit-insurance"),("Consumer Financial Protection Bureau: bank accounts (United States)","https://www.consumerfinance.gov/consumer-tools/bank-accounts/")],
"what-is-apr-credit-cards-vs-loans":[("Consumer Financial Protection Bureau: what APR means (United States)","https://www.consumerfinance.gov/ask-cfpb/what-is-a-credit-card-interest-rate-what-does-apr-mean-en-44/")],
"portfolio-rebalancing-explained-when-and-how":[("Investor.gov: asset allocation and rebalancing (United States)","https://www.investor.gov/introduction-investing/getting-started/asset-allocation")],
"how-to-switch-bank-accounts-uk-switch-guarantee":[("Pay.UK: Current Account Switch Service (United Kingdom)","https://www.wearepay.uk/what-we-do/switching-services/current-account-switch-service/")],
"fixed-vs-adjustable-rate-mortgage-us":[("Consumer Financial Protection Bureau: fixed versus adjustable mortgage (United States)","https://www.consumerfinance.gov/ask-cfpb/what-is-the-difference-between-a-fixed-rate-and-adjustable-rate-mortgage-arm-loan-en-100/")],
"travel-insurance-explained-uk-medical-cancellation":[("MoneyHelper: travel insurance and medical conditions (United Kingdom)","https://www.moneyhelper.org.uk/en/everyday-money/insurance/travel-insurance-if-you-have-a-medical-condition")],
"student-loan-repayment-uk-plans-thresholds":[("GOV.UK: repaying your student loan, what you pay (United Kingdom)","https://www.gov.uk/repaying-your-student-loan/what-you-pay")],
})


def table_html(a):
    tb=TABLES.get(a["slug"])
    if not tb: return ""
    cap,heads,rows,note=tb
    th="".join(f'<th scope="col">{esc(h)}</th>' for h in heads)
    trs="".join("<tr>"+"".join((f'<th scope="row">{esc(c)}</th>' if i==0 else f"<td>{esc(c)}</td>") for i,c in enumerate(r))+"</tr>" for r in rows)
    return f'<figure class="table-wrap"><div class="table-scroll"><table><caption>{esc(cap)}</caption><thead><tr>{th}</tr></thead><tbody>{trs}</tbody></table></div><figcaption>{esc(note)}</figcaption></figure>'

# article pages
for a in articles:
    url=f"{BASE}/blog/{a['slug']}/"
    related=[x for x in articles if x["category"]==a["category"] and x["slug"]!=a["slug"]][:3]
    if len(related)<3: related+= [x for x in articles if x not in related and x["slug"]!=a["slug"]][:3-len(related)]
    toc="".join(f'<a href="#s{i+1}">{esc(s["h2"])}</a>' for i,s in enumerate(a["sections"]))
    secs=""
    for i,s in enumerate(a["sections"]):
        paras="".join(f"<p>{esc(p)}</p>" for p in s["body"].split("\n\n") if p.strip())
        secs+=f'<h2 id="s{i+1}">{esc(s["h2"])}</h2>{paras}'
    intro="".join(f"<p>{esc(p)}</p>" for p in a["intro"].split("\n\n") if p.strip())
    faqs="".join(f'<details class="faq-item"><summary aria-label="Toggle answer: {esc(f["q"])}"><span>{esc(f["q"])}</span><span class="faq-plus" aria-hidden="true">+</span></summary><p>{esc(f["a"])}</p></details>' for f in a["faqs"])
    calc_name,calc_url=CALC.get(a.get("calculator","budget"),CALC["budget"])
    schema=json.dumps({"@context":"https://schema.org","@type":"Article","headline":a["title"],"description":a["summary"],"image":a["image"],"datePublished":a["iso"],"dateModified":a["iso"],"author":{"@type":"Organization","name":"Personal Finance Editorial Team"},"publisher":{"@type":"Organization","name":"Personal Finance"},"mainEntityOfPage":url})
    crumb=json.dumps({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":BASE+"/"},{"@type":"ListItem","position":2,"name":"Blog","item":BASE+"/blog/"},{"@type":"ListItem","position":3,"name":a["category"],"item":f"{BASE}/category/{slug(a['category'])}/"},{"@type":"ListItem","position":4,"name":a["title"],"item":url}]})
    off=OFFICIAL.get(a["slug"],[])
    official_html=("<p>Official sources to verify the rules in your jurisdiction: "+" ".join(f'<a href="{u}" target="_blank" rel="noopener noreferrer">{esc(l)}</a>.' for l,u in off)+"</p>") if off else ""
    if off:
        ctx=" ".join(f'For a related step, read <a href="/blog/{x["slug"]}/">{esc(x["title"])}</a>.' for x in related[:2])
        official_html+=f"<p>{ctx} You can also run your own numbers with the <a href=\"{calc_url}\">{esc(calc_name)}</a> before deciding.</p>"
    loc_labels=", ".join(sorted(set(re.search(r"\(([^)]+)\)$",l).group(1) for l,u in off if re.search(r"\(([^)]+)\)$",l)))) if off else ""
    locality_html=f'<div class="locality-box"><h2>Where this applies</h2><p>{"Official sources linked below are for: "+esc(loc_labels)+". " if loc_labels else ""}Money rules, tax, pension, credit, insurance and deposit protection differ by country and change over time. Amounts in examples are illustrations in the currency stated, not local prices or live rates. Check the official regulator or government guidance for your country before acting.</p></div>'
    faq_schema=json.dumps({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":f["q"],"acceptedAnswer":{"@type":"Answer","text":f["a"]}} for f in a["faqs"]]})
    page=head(f'{a["title"]} | Personal Finance',a["summary"],url,a["image"],"article",
        f'<script type="application/ld+json">{schema}</script><script type="application/ld+json">{crumb}</script><script type="application/ld+json">{faq_schema}</script>')
    page+=f'''<div class="progress-bar" id="readProgress"></div>{HEADER}<main class="article-wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/blog/">Blog</a> / <a href="/category/{slug(a["category"])}/">{esc(a["category"])}</a> / {esc(a["title"])}</nav>
<div class="article-hero"><img src="{esc(a["image"])}" alt="{esc(a["image_alt"])}" width="1600" height="900" fetchpriority="high">
<div class="article-hero-body"><span class="chip gold">{esc(a["category"])}</span><h1>{esc(a["title"])}</h1><p>{esc(a["summary"])}</p>
<p class="meta" style="color:#bcd2e6">By Personal Finance Editorial Team · Published {a["date"]} · Updated {a["date"]} · {a["read"]} min read</p></div></div>
<p class="credit">{esc(a["credit"])}. Image for illustration.</p>
<div class="article-layout"><aside class="toc"><details class="toc-details"><summary class="toc-summary" aria-label="Toggle Table of Contents"><strong>Table of Contents</strong><span class="toc-arrow" aria-hidden="true"></span></summary><nav aria-label="Table of Contents">{toc}<a href="#example">Worked example</a><a href="#mistakes">Common mistakes</a><a href="#takeaways">Key takeaways</a><a href="#faqs">FAQs</a><a href="#sources">Sources and further reading</a></nav></details></aside>
<article class="article-body">{intro}{secs}{table_html(a)}
<div class="example-box" id="example"><h2>{esc(a["example"]["title"])}</h2>{''.join(f"<p>{esc(p)}</p>" for p in a["example"]["body"].split(chr(10)+chr(10)) if p.strip())}</div>
<h2 id="mistakes">Common mistakes to avoid</h2><ul>{''.join(f"<li>{esc(m)}</li>" for m in a["mistakes"])}</ul>
<div class="takeaways" id="takeaways"><h2>Key takeaways</h2><ul>{''.join(f"<li>{esc(t)}</li>" for t in a["takeaways"])}</ul></div>
<h2 id="faqs">Frequently asked questions</h2><div class="faq">{faqs}</div>
{locality_html}<h2 id="sources">Sources and further reading</h2>{official_html}<p>For rules that depend on your country, check your official regulator or government consumer guidance before acting. Examples in this article are educational illustrations, not personalised advice, and any figures shown are examples based on the numbers stated, not live rates or guaranteed outcomes.</p>
<p class="muted small">Editorial note: written and reviewed by the Personal Finance Editorial Team for plain language and correct arithmetic. We do not invent statistics, rates or testimonials.</p>
</article>
<aside><div class="side-box"><p class="side-h">Try the calculator</p><p>Run your own numbers with the free {esc(calc_name)}.</p><a class="btn btn-gold" href="{calc_url}">Open calculator</a></div>
<div class="side-box"><p class="side-h">Editor picks</p>{''.join(mini(x) for x in related[:2])}</div>
<div class="side-box"><p class="side-h">Keep learning</p><p><a href="/#academy">Financial Academy</a><br><a href="/#glossary">Money glossary</a><br><a href="/blog/">All blog articles</a></p></div></aside></div>
<section class="mag"><div class="mag-head"><div><span class="kicker">Related reading</span><h2>More on {esc(a["category"])}</h2></div><a class="btn btn-dark" href="/category/{slug(a["category"])}/">View category</a></div>
<div class="card-grid">{''.join(card(x) for x in related)}</div></section>
</main>{FOOTER}</body></html>'''
    d=os.path.join(ROOT,"blog",a["slug"]); os.makedirs(d,exist_ok=True)
    open(os.path.join(d,"index.html"),"w").write(page)
# blog index
hero_img=images[0]
chips='<button type="button" class="active" data-filter="All">All</button>'+"".join(f'<button type="button" data-filter="{esc(c)}">{esc(c)}</button>' for c in cats)
blog_schema=json.dumps({"@context":"https://schema.org","@type":"CollectionPage","name":"Personal Finance Blog","url":BASE+"/blog/","description":f"{len(articles)} practical personal finance articles with free calculators."})
blog_crumb=json.dumps({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":BASE+"/"},{"@type":"ListItem","position":2,"name":"Blog","item":BASE+"/blog/"}]})
blog=head("Personal Finance Blog: Budgeting, Saving, Debt, Investing and Money Guides",f"{len(articles)} practical personal finance articles across budgeting, saving, debt, credit, investing, retirement and more, with free calculators.",BASE+"/blog/",hero_img["url"],"website",f'<script type="application/ld+json">{blog_schema}</script><script type="application/ld+json">{blog_crumb}</script>')
blog+=f'''{HEADER}<main class="article-wrap">
<div class="page-hero"><img src="{esc(hero_img["url"])}" alt="{esc(hero_img.get("alt","Personal finance planning"))}" width="1600" height="800">
<span class="chip gold">The Personal Finance Blog</span><h1>Money guides that make sense</h1>
<p>{len(articles)} practical articles across {len(cats)} topics. Plain language, worked examples, honest limits, and a free calculator with every guide.</p></div>
<div class="blog-tools"><input id="blogSearch" type="search" placeholder="Search articles, for example emergency fund" aria-label="Search blog articles">
<select id="blogSort" aria-label="Sort articles"><option value="new">Sort: newest first</option><option value="title">Sort: title A to Z</option><option value="read">Sort: shortest read</option></select></div>
<div class="filter-chips" aria-label="Filter by category">{chips}</div>
<p class="meta" id="blogCount"></p>
<div class="card-grid" id="blogGrid">{''.join(card(a) for a in articles)}</div>
</main>{FOOTER}</body></html>'''
os.makedirs(os.path.join(ROOT,"blog"),exist_ok=True)
open(os.path.join(ROOT,"blog","index.html"),"w").write(blog)
# category pages
cat_desc={c:f"Practical {c.lower()} guides with worked examples, common mistakes, FAQs and free calculators. Educational information only, with country rules clearly labelled where they differ." for c in cats}
for ci,c in enumerate(cats):
    arts=list(reversed([a for a in articles if a["category"]==c]))
    im=arts[0]["image"] if arts else images[ci%len(images)]["url"]
    others=[x for x in cats if x!=c][:8]
    cat_schema=json.dumps({"@context":"https://schema.org","@type":"CollectionPage","name":f"{c} Guides and Articles","url":f"{BASE}/category/{slug(c)}/","description":cat_desc[c]})
    cat_crumb=json.dumps({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":BASE+"/"},{"@type":"ListItem","position":2,"name":"Blog","item":BASE+"/blog/"},{"@type":"ListItem","position":3,"name":c,"item":f"{BASE}/category/{slug(c)}/"}]})
    page=head(f"{c} Guides and Articles | Personal Finance",cat_desc[c],f"{BASE}/category/{slug(c)}/",im,"website",f'<script type="application/ld+json">{cat_schema}</script><script type="application/ld+json">{cat_crumb}</script>')
    page+=f'''{HEADER}<main class="article-wrap">
<nav class="crumbs"><a href="/">Home</a> / <a href="/blog/">Blog</a> / {esc(c)}</nav>
<div class="page-hero"><img src="{esc(im)}" alt="{esc(c)} guides" width="1600" height="800"><span class="chip gold">{esc(c)}</span>
<h1>{esc(c)} guides</h1><p>{esc(cat_desc[c])}</p></div>
<div class="card-grid">{''.join(card(a) for a in arts)}</div>
<section class="mag"><div class="mag-head"><div><span class="kicker">Keep exploring</span><h2>More money topics</h2></div></div>
<div class="filter-chips">{''.join(f'<a class="btn btn-ghost btn-small" href="/category/{slug(o)}/">{esc(o)}</a>' for o in others)}</div></section>
</main>{FOOTER}</body></html>'''
    d=os.path.join(ROOT,"category",slug(c)); os.makedirs(d,exist_ok=True)
    open(os.path.join(d,"index.html"),"w").write(page)
# homepage magazine injection
idx=open(os.path.join(ROOT,"index.html")).read()
# strip previous injection
idx=re.sub(r"<!--MAG-START-->.*?<!--MAG-END-->","",idx,flags=re.S)
featured=articles[-1]; side=list(reversed(articles[-5:-1]))
latest=list(reversed(articles[-9:])); picks=[articles[i] for i in (10,18,24,31,38,44) if i<len(articles)]
rail_arts=list(reversed(articles[-21:-9])) if len(articles)>21 else articles[14:26]
cat_cards=""
for ci,c in enumerate(cats[:12]):
    a=[x for x in articles if x["category"]==c][0]
    n=len([x for x in articles if x["category"]==c])
    cat_cards+=f'<a class="cat-card reveal" href="/category/{slug(c)}/"><img src="{esc(a["image"])}" alt="{esc(a["image_alt"])}" loading="lazy" width="700" height="450"><div><strong>{esc(c)}</strong><span>{n} article{"s" if n!=1 else ""} · read the guides</span></div></a>'
ticker_items=["Budgeting","Saving Money","Debt Payoff","Credit Scores","Investing Basics","Retirement","Emergency Funds","Mortgages","Tax Basics","Insurance","Freelancer Finance","Money Psychology","Financial Security","Net Worth"]
ticker="".join(f"<span>{t}</span>" for t in ticker_items*2)
calc_tiles=""
calc_defs=[("Budget Calculator","Plan needs, wants and savings from your income."),("Compound Interest","See how growth builds over time, hypothetically."),("Debt Payoff","Snowball vs avalanche, side by side."),("Mortgage Calculator","Monthly payment from price, deposit and rate.")]
for i,(t,d) in enumerate(calc_defs):
    im=images[(i*9+3)%len(images)]
    calc_tiles+=f'<a class="calc-tile reveal" href="#calculators"><img src="{esc(im["url"])}" alt="{esc(im.get("alt",t))}" loading="lazy" width="700" height="400"><strong>{t}</strong><p>{d}</p></a>'
country_imgs=images[20:28]
country_names=["United States","United Kingdom","Canada","Australia","Pakistan","UAE","Germany","India"]
country_cards="".join(f'<a class="cat-card reveal" href="#countries"><img src="{esc(country_imgs[i]["url"])}" alt="{esc(country_imgs[i].get("alt",n))}" loading="lazy" width="700" height="450"><div><strong>{n}</strong><span>Country finance guide</span></div></a>' for i,n in enumerate(country_names))
academy_img=images[30%len(images)]; cta_img=images[40%len(images)]
mag=f'''<!--MAG-START-->
<div class="ticker" aria-label="Popular money topics"><div class="ticker-track">{ticker}</div></div>
<section class="mag" aria-labelledby="featuredTitle">
<div class="mag-head"><div><span class="kicker">Featured story</span><h2 id="featuredTitle">Start here: money, explained properly</h2>
<p>Our editors pick the guides that answer the questions people ask most, with worked examples and honest limits.</p></div>
<a class="btn btn-dark" href="/blog/">Read the blog</a></div>
<div class="featured">
<a class="feature-card reveal" href="/blog/{featured["slug"]}/"><img src="{esc(featured["image"])}" alt="{esc(featured["image_alt"])}" width="1400" height="900">
<div class="feature-body"><span class="chip gold">Featured · {esc(featured["category"])}</span><h3>{esc(featured["title"])}</h3><p>{esc(featured["summary"])}</p>
<span class="meta">Personal Finance Editorial Team · {featured["read"]} min read</span></div></a>
<div class="side-stack">{''.join(mini(a) for a in side)}</div></div></section>
<section class="mag" aria-label="Site in numbers"><div class="counters reveal">
<div><strong data-count="{len(articles)}">0</strong><span>blog articles published</span></div>
<div><strong data-count="13">0</strong><span>working calculators</span></div>
<div><strong data-count="20">0</strong><span>finance hubs</span></div>
<div><strong data-count="18">0</strong><span>country guides</span></div></div></section>
<section class="mag" aria-labelledby="latestTitle"><div class="mag-head"><div><span class="kicker">Latest articles</span>
<h2 id="latestTitle">Fresh from the blog</h2><p>Different money topics, published as complete guides you can act on today.</p></div>
<a class="btn btn-ghost" href="/blog/">All {len(articles)} articles</a></div>
<div class="card-grid">{''.join(card(a) for a in latest)}</div></section>
<section class="mag" aria-labelledby="catsTitle"><div class="mag-head"><div><span class="kicker">Browse by topic</span>
<h2 id="catsTitle">Explore money categories</h2></div></div><div class="cat-grid">{cat_cards}</div></section>
<section class="mag" aria-labelledby="picksTitle"><div class="mag-head"><div><span class="kicker">Editor picks</span>
<h2 id="picksTitle">Guides worth your time</h2><p>Selected by our editorial team. We label picks honestly and never invent view counts.</p></div></div>
<div class="rail">{''.join(card(a) for a in picks)}</div></section>
<section class="mag" aria-labelledby="railTitle"><div class="mag-head"><div><span class="kicker">Keep reading</span>
<h2 id="railTitle">More money stories</h2></div></div><div class="rail">{''.join(card(a) for a in rail_arts)}</div></section>
<section class="mag" aria-labelledby="calcShowTitle"><div class="mag-head"><div><span class="kicker">Free tools</span>
<h2 id="calcShowTitle">Calculators that show their working</h2><p>Formula, assumptions and disclaimer with every result. Estimates, never promises.</p></div>
<a class="btn btn-dark" href="#calculators">All calculators</a></div><div class="calc-show">{calc_tiles}</div></section>
<section class="mag" aria-labelledby="countryTitle"><div class="mag-head"><div><span class="kicker">Finance by country</span>
<h2 id="countryTitle">Money rules differ by country</h2><p>Tax, pension, credit and deposit rules are never mixed between countries.</p></div>
<a class="btn btn-ghost" href="#countries">All 18 countries</a></div><div class="cat-grid">{country_cards}</div></section>
<section class="mag"><div class="featured">
<a class="feature-card reveal" href="#academy" style="min-height:340px"><img src="{esc(academy_img["url"])}" alt="{esc(academy_img.get("alt","Learning personal finance"))}" loading="lazy" width="1200" height="800">
<div class="feature-body"><span class="chip green">Financial Academy</span><h3>Learn money in five levels</h3><p>Basics, managing money, financial products, building wealth and advanced planning, with lessons and a scored quiz.</p></div></a>
<div class="side-stack">{''.join(mini(a) for a in articles[26:29])}</div></div></section>
<section class="mag"><div class="cta-band reveal"><img src="{esc(cta_img["url"])}" alt="{esc(cta_img.get("alt","Planning a financial future"))}" loading="lazy" width="1600" height="800">
<span class="chip gold">Your next step</span><h2>Your financial future starts with better decisions</h2>
<p>Read one guide, run one calculator, make one better money decision today.</p>
<p><a class="btn btn-gold" href="/blog/">Start reading</a> <a class="btn btn-outline-light" href="#calculators">Try a calculator</a></p></div></section>
<!--MAG-END-->'''
anchor='<div id="sampleBanner"'
assert anchor in idx
idx=idx.replace(anchor,mag+"\n    "+anchor,1)
# hero image + blog nav + css/js links
if 'class="hero-img"' not in idx:
    idx=idx.replace('<div class="hero">',f'<div class="hero"><img class="hero-img" src="{esc(images[1]["url"])}" alt="{esc(images[1].get("alt","Planning personal finances at a desk"))}" width="1600" height="1000">',1)
if 'href="/blog/"' not in idx.split("</nav>")[0]:
    idx=idx.replace('<a href="#hubs" data-nav="hubs">Personal Finance</a>','<a href="/blog/">Blog</a>\n      <a href="#hubs" data-nav="hubs">Personal Finance</a>',1)
if 'blog.css' not in idx:
    idx=idx.replace('<link rel="stylesheet" href="styles.css">','<link rel="stylesheet" href="styles.css">\n<link rel="stylesheet" href="blog.css">',1)
if 'blog.js' not in idx:
    idx=idx.replace('</body>','<button id="backTop" type="button" aria-label="Back to top">Top</button>\n<script src="blog.js" defer></script>\n</body>',1)
idx=idx.replace("12 guides",f"{len(articles)} blog articles")
open(os.path.join(ROOT,"index.html"),"w").write(idx)
shutil.copy(os.path.join(STAGE,"blog.css"),os.path.join(ROOT,"blog.css")) if os.path.exists(os.path.join(STAGE,"blog.css")) else None
shutil.copy(os.path.join(STAGE,"blog.js"),os.path.join(ROOT,"blog.js")) if os.path.exists(os.path.join(STAGE,"blog.js")) else None
# sitemap
maxiso=max(a["iso"] for a in articles)
urls=[(BASE+"/",maxiso),(BASE+"/blog/",maxiso)]+[(f"{BASE}/blog/{a['slug']}/",a["iso"]) for a in articles]+[(f"{BASE}/category/{slug(c)}/",maxiso) for c in cats]
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
for u,lm in urls: sm+=f"<url><loc>{u}</loc><lastmod>{lm}</lastmod></url>\n"
sm+="</urlset>\n"
open(os.path.join(ROOT,"sitemap.xml"),"w").write(sm)
json.dump({"articles":len(articles),"categories":cats,"images_unique_used":len(used),"words_min":min(a["words"] for a in articles),"words_max":max(a["words"] for a in articles),"sitemap_urls":len(urls)},open(os.path.join(STAGE,"build-report.json"),"w"),indent=1)
print(json.dumps({"articles":len(articles),"categories":len(cats),"images_used":len(used),"words_min":min(a["words"] for a in articles),"sitemap":len(urls)}))
