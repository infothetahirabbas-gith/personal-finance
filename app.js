"use strict";

/* Personal Finance: browser-only app. Data lives in localStorage with pf_ keys. */

var INCOME_CATEGORIES = ["Salary", "Business", "Freelance", "Investments", "Other Income"];
var EXPENSE_CATEGORIES = ["Housing", "Food", "Transport", "Utilities", "Health", "Education", "Shopping", "Entertainment", "Debt Payments", "Savings", "Other"];
var ALL_CATEGORIES = INCOME_CATEGORIES.concat(EXPENSE_CATEGORIES);

/* Pure calculator formulas live in calculators.js (loaded before this file, unit tested in tests/). */

/* ---------- Browser app ---------- */
if (typeof document !== "undefined") {
  var state = {
    transactions: [],
    budgets: {},
    goals: [],
    currency: "PKR",
    sample: false
  };

  function $(id) { return document.getElementById(id); }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function fmt(amount) {
    var n = Number(amount) || 0;
    try {
      return new Intl.NumberFormat("en", { style: "currency", currency: state.currency, maximumFractionDigits: 0 }).format(n);
    } catch (e) {
      return state.currency + " " + n.toFixed(0);
    }
  }
  function fmtExact(amount) {
    var n = Number(amount) || 0;
    try {
      return new Intl.NumberFormat("en", { style: "currency", currency: state.currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
    } catch (e) {
      return state.currency + " " + n.toFixed(2);
    }
  }

  function uid() { return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8); }

  function toISODate(d) {
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }
  function dateInMonth(monthOffset, day) {
    var now = new Date();
    var d = new Date(now.getFullYear(), now.getMonth() + monthOffset, Math.min(day, 28));
    return toISODate(d);
  }
  function currentMonthKey() { return toISODate(new Date()).slice(0, 7); }
  function monthLabel(key) {
    var parts = key.split("-");
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
    return d.toLocaleDateString("en", { month: "long", year: "numeric" });
  }
  function prettyDate(iso) {
    var parts = String(iso).split("-");
    if (parts.length !== 3) return escapeHtml(iso);
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return d.toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
  }

  function seedData() {
    var txns = [
      ["income", 220000, "Salary", 0, 1, "Monthly salary"],
      ["income", 35000, "Freelance", 0, 6, "Freelance project payment"],
      ["expense", 65000, "Housing", 0, 2, "Rent"],
      ["expense", 28000, "Food", 0, 4, "Groceries"],
      ["expense", 12000, "Transport", 0, 5, "Fuel and rides"],
      ["expense", 14500, "Utilities", 0, 7, "Electricity, water and internet"],
      ["expense", 9000, "Shopping", 0, 9, "Household items"],
      ["expense", 6000, "Entertainment", 0, 10, "Family outing"],
      ["expense", 30000, "Savings", 0, 3, "Monthly savings transfer"],
      ["expense", 15000, "Debt Payments", 0, 8, "Loan instalment"],
      ["income", 220000, "Salary", -1, 1, "Monthly salary"],
      ["income", 18000, "Business", -1, 12, "Small business income"],
      ["expense", 65000, "Housing", -1, 2, "Rent"],
      ["expense", 31500, "Food", -1, 5, "Groceries and eating out"],
      ["expense", 10500, "Transport", -1, 6, "Fuel"],
      ["expense", 13200, "Utilities", -1, 7, "Utility bills"],
      ["expense", 7500, "Health", -1, 14, "Pharmacy and checkup"],
      ["expense", 30000, "Savings", -1, 3, "Monthly savings transfer"],
      ["expense", 15000, "Debt Payments", -1, 8, "Loan instalment"]
    ].map(function (row) {
      return { id: uid() + Math.random().toString(36).slice(2, 5), type: row[0], amount: row[1], category: row[2], date: dateInMonth(row[3], row[4]), note: row[5] };
    });
    var budgets = { Housing: 70000, Food: 35000, Transport: 15000, Utilities: 18000, Health: 10000, Education: 10000, Shopping: 12000, Entertainment: 8000, "Debt Payments": 15000, Savings: 30000, Other: 5000 };
    var goals = [
      { id: uid(), name: "Emergency fund", target: 600000, saved: 180000, targetDate: dateInMonth(12, 1) },
      { id: uid(), name: "New laptop", target: 250000, saved: 90000, targetDate: dateInMonth(6, 1) },
      { id: uid(), name: "Family trip", target: 400000, saved: 60000, targetDate: dateInMonth(10, 1) }
    ];
    return { transactions: txns, budgets: budgets, goals: goals };
  }

  function save() {
    localStorage.setItem("pf_transactions", JSON.stringify(state.transactions));
    localStorage.setItem("pf_budgets", JSON.stringify(state.budgets));
    localStorage.setItem("pf_goals", JSON.stringify(state.goals));
    localStorage.setItem("pf_currency", state.currency);
    localStorage.setItem("pf_sample", state.sample ? "1" : "0");
    localStorage.setItem("pf_initialized", "1");
  }

  function load() {
    state.currency = localStorage.getItem("pf_currency") || "PKR";
    if (!localStorage.getItem("pf_initialized")) {
      var seed = seedData();
      state.transactions = seed.transactions;
      state.budgets = seed.budgets;
      state.goals = seed.goals;
      state.sample = true;
      save();
      return;
    }
    try { state.transactions = JSON.parse(localStorage.getItem("pf_transactions") || "[]"); } catch (e) { state.transactions = []; }
    try { state.budgets = JSON.parse(localStorage.getItem("pf_budgets") || "{}"); } catch (e) { state.budgets = {}; }
    try { state.goals = JSON.parse(localStorage.getItem("pf_goals") || "[]"); } catch (e) { state.goals = []; }
    state.sample = localStorage.getItem("pf_sample") === "1";
    if (!Array.isArray(state.transactions)) state.transactions = [];
    if (!Array.isArray(state.goals)) state.goals = [];
    if (!state.budgets || typeof state.budgets !== "object") state.budgets = {};
  }

  function monthTotals(key) {
    var income = 0, expenses = 0;
    state.transactions.forEach(function (t) {
      if (String(t.date).slice(0, 7) === key) {
        if (t.type === "income") income += Number(t.amount) || 0;
        else expenses += Number(t.amount) || 0;
      }
    });
    return { income: income, expenses: expenses, net: income - expenses };
  }
  function spentByCategory(key) {
    var map = {};
    state.transactions.forEach(function (t) {
      if (t.type === "expense" && String(t.date).slice(0, 7) === key) {
        map[t.category] = (map[t.category] || 0) + (Number(t.amount) || 0);
      }
    });
    return map;
  }

  /* ---------- Dashboard ---------- */
  function renderDashboard() {
    var key = currentMonthKey();
    var totals = monthTotals(key);
    var allIncome = 0, allExpenses = 0;
    state.transactions.forEach(function (t) {
      if (t.type === "income") allIncome += Number(t.amount) || 0;
      else allExpenses += Number(t.amount) || 0;
    });
    $("totalBalance").textContent = fmt(allIncome - allExpenses);
    $("monthIncome").textContent = fmt(totals.income);
    $("monthExpenses").textContent = fmt(totals.expenses);
    $("monthNet").textContent = fmt(totals.net);
    $("monthNet").className = totals.net >= 0 ? "positive" : "negative";
    $("savingsRate").textContent = totals.income > 0 ? ((totals.net / totals.income) * 100).toFixed(1) + "%" : "n/a";
    $("monthLabelIncome").textContent = monthLabel(key);
    $("monthLabelExpenses").textContent = monthLabel(key);
    $("chartMonth").textContent = monthLabel(key);
    $("monthSummary").textContent = totals.income === 0 && totals.expenses === 0
      ? "No transactions yet this month. Add your first one to get started."
      : "In " + monthLabel(key) + " you received " + fmt(totals.income) + " and spent " + fmt(totals.expenses) + ", a net of " + fmt(totals.net) + ".";

    $("sampleBanner").hidden = !state.sample;
    $("ownDataBar").hidden = state.sample;

    var spent = spentByCategory(key);
    var rows = Object.keys(spent).map(function (c) { return { category: c, amount: spent[c] }; })
      .sort(function (a, b) { return b.amount - a.amount; });
    if (!rows.length) {
      $("categoryChart").innerHTML = '<p class="empty">No expenses recorded this month yet.</p>';
    } else {
      var max = rows[0].amount || 1;
      $("categoryChart").innerHTML = rows.map(function (r) {
        var pct = Math.max(2, Math.round((r.amount / max) * 100));
        return '<div class="chart-row"><span>' + escapeHtml(r.category) + '</span>' +
          '<svg width="100%" height="14" role="img" aria-label="' + escapeHtml(r.category) + ' ' + escapeHtml(fmt(r.amount)) + '">' +
          '<rect x="0" y="0" width="100%" height="14" rx="7" fill="#eee5cf"></rect>' +
          '<rect x="0" y="0" width="' + pct + '%" height="14" rx="7" fill="#12806d"></rect></svg>' +
          '<span class="amt">' + escapeHtml(fmt(r.amount)) + "</span></div>";
      }).join("");
    }

    var sorted = state.transactions.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var recent = sorted.slice(0, 8);
    $("recentList").innerHTML = recent.length ? recent.map(function (t) {
      var sign = t.type === "income" ? "+" : "-";
      return "<li><span>" + escapeHtml(t.note || t.category) + "<small>" + escapeHtml(t.category) + " | " + prettyDate(t.date) + "</small></span>" +
        '<strong class="' + (t.type === "income" ? "positive" : "negative") + '">' + sign + escapeHtml(fmt(t.amount)) + "</strong></li>";
    }).join("") : '<li class="muted">No transactions yet.</li>';

    var dayOfMonth = new Date().getDate();
    var avgDaily = dayOfMonth > 0 ? totals.expenses / dayOfMonth : 0;
    var largest = 0;
    state.transactions.forEach(function (t) {
      if (t.type === "expense" && String(t.date).slice(0, 7) === key) largest = Math.max(largest, Number(t.amount) || 0);
    });
    var goalTarget = state.goals.reduce(function (s, g) { return s + (Number(g.target) || 0); }, 0);
    var goalSaved = state.goals.reduce(function (s, g) { return s + (Number(g.saved) || 0); }, 0);
    var goalPct = goalTarget > 0 ? Math.min(100, (goalSaved / goalTarget) * 100) : 0;
    $("quickStats").innerHTML =
      "<li><span>Transactions recorded</span><strong>" + state.transactions.length + "</strong></li>" +
      "<li><span>Average daily spend this month</span><strong>" + escapeHtml(fmt(avgDaily)) + "</strong></li>" +
      "<li><span>Largest expense this month</span><strong>" + escapeHtml(fmt(largest)) + "</strong></li>" +
      "<li><span>Savings goals progress</span><strong>" + (state.goals.length ? goalPct.toFixed(0) + "% of " + escapeHtml(fmt(goalTarget)) : "No goals yet") + "</strong></li>";
  }

  /* ---------- Transactions ---------- */
  function fillCategoryOptions(selectEl, type) {
    var cats = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    selectEl.innerHTML = cats.map(function (c) { return '<option value="' + escapeHtml(c) + '">' + escapeHtml(c) + "</option>"; }).join("");
  }
  function filteredTransactions() {
    var q = $("txnSearch").value.trim().toLowerCase();
    var type = $("filterType").value;
    var cat = $("filterCategory").value;
    var month = $("filterMonth").value;
    return state.transactions.filter(function (t) {
      if (type !== "all" && t.type !== type) return false;
      if (cat !== "all" && t.category !== cat) return false;
      if (month && String(t.date).slice(0, 7) !== month) return false;
      if (q && (String(t.note || "") + " " + String(t.category)).toLowerCase().indexOf(q) === -1) return false;
      return true;
    }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  }
  function renderTransactions() {
    var list = filteredTransactions();
    var income = 0, expenses = 0;
    list.forEach(function (t) {
      if (t.type === "income") income += Number(t.amount) || 0;
      else expenses += Number(t.amount) || 0;
    });
    $("txnCount").textContent = list.length + " shown";
    $("txnTotals").textContent = "Filtered totals: income " + fmt(income) + ", expenses " + fmt(expenses) + ", net " + fmt(income - expenses) + ".";
    if (!list.length) {
      $("txnList").innerHTML = '<p class="empty">No transactions match. Add one above or clear the filters.</p>';
      return;
    }
    $("txnList").innerHTML = list.map(function (t) {
      var sign = t.type === "income" ? "+" : "-";
      return '<div class="txn-row"><div><span class="pill ' + escapeHtml(t.type) + '">' + escapeHtml(t.type) + "</span> <strong>" +
        escapeHtml(t.note || t.category) + '</strong><div class="txn-meta">' + escapeHtml(t.category) + " | " + prettyDate(t.date) + "</div></div>" +
        '<span class="txn-amount ' + (t.type === "income" ? "positive" : "negative") + '">' + sign + escapeHtml(fmt(t.amount)) + "</span>" +
        '<span class="row-actions"><button type="button" class="btn btn-ghost btn-small" data-edit="' + escapeHtml(t.id) + '">Edit</button>' +
        '<button type="button" class="btn btn-ghost btn-small danger-text" data-delete="' + escapeHtml(t.id) + '">Delete</button></span></div>';
    }).join("");
  }
  function resetTxnForm() {
    $("txnForm").reset();
    $("txnEditId").value = "";
    $("txnType").value = "expense";
    fillCategoryOptions($("txnCategory"), "expense");
    $("txnDate").value = toISODate(new Date());
    $("txnFormTitle").textContent = "Add transaction";
    $("txnSubmit").textContent = "Add transaction";
    $("txnCancel").hidden = true;
    $("txnError").textContent = "";
  }
  function exportCSV() {
    var rows = filteredTransactions();
    function cell(v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }
    var lines = ["Date,Type,Category,Amount,Note"];
    rows.forEach(function (t) {
      lines.push([t.date, t.type, t.category, Number(t.amount) || 0, t.note || ""].map(cell).join(","));
    });
    var blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "personal-finance-transactions.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  }

  /* ---------- Budget ---------- */
  function renderBudget() {
    var key = currentMonthKey();
    var spent = spentByCategory(key);
    var totalBudget = 0, totalSpent = 0, overCount = 0;
    EXPENSE_CATEGORIES.forEach(function (c) {
      totalBudget += Number(state.budgets[c]) || 0;
      totalSpent += spent[c] || 0;
      if ((Number(state.budgets[c]) || 0) > 0 && (spent[c] || 0) > (Number(state.budgets[c]) || 0)) overCount++;
    });
    $("budgetTotal").textContent = fmt(totalBudget);
    $("budgetSpent").textContent = fmt(totalSpent);
    $("budgetRemaining").textContent = fmt(totalBudget - totalSpent);
    $("budgetRemaining").className = totalBudget - totalSpent >= 0 ? "positive" : "negative";
    $("budgetOverCount").textContent = String(overCount);

    $("budgetList").innerHTML = EXPENSE_CATEGORIES.map(function (c) {
      var budget = Number(state.budgets[c]) || 0;
      var actual = spent[c] || 0;
      var pct = budget > 0 ? Math.min(100, (actual / budget) * 100) : (actual > 0 ? 100 : 0);
      var over = budget > 0 && actual > budget;
      var status = budget === 0
        ? "No budget set. Spent " + fmt(actual) + "."
        : over
          ? '<span class="over">Over budget by ' + escapeHtml(fmt(actual - budget)) + "</span> (" + escapeHtml(fmt(actual)) + " of " + escapeHtml(fmt(budget)) + ")"
          : escapeHtml(fmt(actual)) + " of " + escapeHtml(fmt(budget)) + " (" + pct.toFixed(0) + "%)";
      return '<div class="budget-row"><span class="cat">' + escapeHtml(c) + "</span>" +
        '<label class="small">Monthly budget<input type="number" min="0" step="0.01" inputmode="decimal" data-budget="' + escapeHtml(c) + '" value="' + (budget || "") + '" placeholder="0" aria-label="Monthly budget for ' + escapeHtml(c) + '"></label>' +
        '<div class="progress" role="progressbar" aria-valuenow="' + pct.toFixed(0) + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + escapeHtml(c) + ' budget used"><div class="' + (over ? "over-fill" : "") + '" style="width:' + pct + '%"></div></div>' +
        '<span class="budget-status">' + status + "</span></div>";
    }).join("");
    renderRule();
  }
  function renderRule() {
    var income = Number($("ruleIncome").value) || 0;
    if (income <= 0) {
      $("ruleResults").innerHTML = '<p class="empty">Enter your monthly take-home income to see the 50/30/20 split.</p>';
      return;
    }
    $("ruleResults").innerHTML =
      '<article class="stat-card"><span>Needs (50%)</span><strong>' + escapeHtml(fmt(income * 0.5)) + "</strong><small>Housing, food basics, bills, transport</small></article>" +
      '<article class="stat-card"><span>Wants (30%)</span><strong>' + escapeHtml(fmt(income * 0.3)) + "</strong><small>Entertainment, dining out, extras</small></article>" +
      '<article class="stat-card"><span>Savings (20%)</span><strong>' + escapeHtml(fmt(income * 0.2)) + "</strong><small>Savings, goals, extra debt payments</small></article>";
  }

  /* ---------- Goals ---------- */
  function goalEstimateText(goal, monthly) {
    var remaining = Math.max(0, (Number(goal.target) || 0) - (Number(goal.saved) || 0));
    if (remaining === 0) return "Goal reached. Well done.";
    var parts = [];
    if (monthly > 0) parts.push("At " + fmt(monthly) + " per month: about " + Math.ceil(remaining / monthly) + " month(s) to go.");
    if (goal.targetDate) {
      var now = new Date();
      var target = new Date(goal.targetDate + "T00:00:00");
      var months = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
      if (months > 0) parts.push("To hit " + prettyDate(goal.targetDate) + ": save about " + fmt(remaining / months) + " per month.");
      else if (months === 0) parts.push("Target date is this month: " + fmt(remaining) + " still needed.");
      else parts.push("Target date has passed: " + fmt(remaining) + " still needed.");
    }
    return parts.length ? parts.join(" ") : "Enter a monthly contribution to estimate time to target.";
  }
  function renderGoals() {
    if (!state.goals.length) {
      $("goalList").innerHTML = '<p class="empty">No savings goals yet. Create your first goal above.</p>';
      return;
    }
    $("goalList").innerHTML = state.goals.map(function (g) {
      var target = Number(g.target) || 0;
      var saved = Number(g.saved) || 0;
      var pct = target > 0 ? Math.min(100, (saved / target) * 100) : 0;
      return '<article class="card goal-card"><div class="card-head"><h3>' + escapeHtml(g.name) + '</h3>' +
        '<button type="button" class="btn btn-ghost btn-small danger-text" data-goal-delete="' + escapeHtml(g.id) + '">Delete</button></div>' +
        "<p><strong>" + escapeHtml(fmt(saved)) + "</strong> of " + escapeHtml(fmt(target)) + " (" + pct.toFixed(1) + "%)</p>" +
        '<div class="progress" role="progressbar" aria-valuenow="' + pct.toFixed(0) + '" aria-valuemin="0" aria-valuemax="100" aria-label="Progress for ' + escapeHtml(g.name) + '"><div style="width:' + pct + '%"></div></div>' +
        (g.targetDate ? '<p class="muted small">Target date: ' + prettyDate(g.targetDate) + "</p>" : "") +
        '<label class="small">Monthly contribution for estimate<input type="number" min="0" step="0.01" inputmode="decimal" placeholder="e.g. 20000" data-goal-monthly="' + escapeHtml(g.id) + '"></label>' +
        '<p class="muted small" data-goal-estimate="' + escapeHtml(g.id) + '">' + escapeHtml(goalEstimateText(g, 0)) + "</p>" +
        '<div class="contrib-row"><input type="number" min="0.01" step="0.01" inputmode="decimal" placeholder="Add contribution" aria-label="Contribution amount for ' + escapeHtml(g.name) + '" data-goal-amount="' + escapeHtml(g.id) + '">' +
        '<button type="button" class="btn btn-dark btn-small" data-goal-add="' + escapeHtml(g.id) + '">Add</button></div></article>';
    }).join("");
  }

  /* ---------- Calculators ---------- */
  function num(id) { var v = Number($(id).value); return isFinite(v) ? v : NaN; }
  function renderCalculators() {
    var p = num("ciPrincipal"), m = num("ciMonthly"), r = num("ciRate"), y = num("ciYears");
    if ([p, m, r, y].some(function (v) { return isNaN(v) || v < 0; })) {
      $("ciResult").innerHTML = "Enter valid numbers (0 or more) to see the result.";
    } else {
      var ci = calcCompound(p, m, r, y);
      $("ciResult").innerHTML = '<span class="big">' + escapeHtml(fmtExact(ci.futureValue)) + "</span>Future value after " + y + " year(s), monthly compounding." +
        "<ul><li>Total contributions: " + escapeHtml(fmtExact(ci.contributions)) + "</li><li>Interest earned: " + escapeHtml(fmtExact(ci.interest)) + "</li></ul>";
    }

    var ep = num("emiPrincipal"), er = num("emiRate"), ey = num("emiYears");
    if ([ep, er, ey].some(function (v) { return isNaN(v) || v < 0; }) || ey === 0) {
      $("emiResult").innerHTML = "Enter a loan amount, a rate (0 or more) and a term above 0 years.";
    } else {
      var emi = calcEMI(ep, er, ey);
      $("emiResult").innerHTML = '<span class="big">' + escapeHtml(fmtExact(emi.emi)) + "</span>Monthly EMI over " + emi.months + " month(s)." +
        "<ul><li>Total payment: " + escapeHtml(fmtExact(emi.totalPayment)) + "</li><li>Total interest: " + escapeHtml(fmtExact(emi.totalInterest)) + "</li></ul>";
    }

    var ee = num("efExpenses"), em = num("efMonths"), es = num("efMonthly");
    $("efMonthsOut").textContent = String(em);
    if ([ee, em, es].some(function (v) { return isNaN(v) || v < 0; })) {
      $("efResult").innerHTML = "Enter valid numbers (0 or more) to see the result.";
    } else {
      var ef = calcEmergency(ee, em, es);
      $("efResult").innerHTML = '<span class="big">' + escapeHtml(fmt(ef.target)) + "</span>Target for " + em + " month(s) of essential expenses." +
        (ef.monthsToSave !== null && ef.target > 0
          ? "<ul><li>At " + escapeHtml(fmt(es)) + " per month: about " + ef.monthsToSave + " month(s) to save it.</li></ul>"
          : "<ul><li>Enter a monthly saving amount to see how long it takes.</li></ul>");
    }

    var age = num("retAge"), retire = num("retRetireAge"), sav = num("retSavings"), rm = num("retMonthly"), rr = num("retRate");
    if ([age, retire, sav, rm, rr].some(function (v) { return isNaN(v) || v < 0; }) || retire <= age) {
      $("retResult").innerHTML = "Enter valid ages (retirement age above current age) and amounts of 0 or more.";
    } else {
      var ret = calcRetirement(age, retire, sav, rm, rr);
      $("retResult").innerHTML = '<span class="big">' + escapeHtml(fmt(ret.futureValue)) + "</span>Estimated pot at age " + retire + " (" + ret.years + " years). Estimate only, not a guarantee." +
        "<ul><li>Total contributions: " + escapeHtml(fmt(ret.contributions)) + "</li><li>Estimated growth: " + escapeHtml(fmt(ret.interest)) + "</li></ul>";
    }
  }

  /* ---------- Guides ---------- */
  function renderGuides() {
    var q = $("guideSearch").value.trim().toLowerCase();
    var cards = document.querySelectorAll("[data-guide]");
    var shown = 0;
    cards.forEach(function (card) {
      var match = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
      card.style.display = match ? "" : "none";
      if (match) shown++;
    });
    $("guideCount").textContent = shown + " of " + cards.length + " guides shown.";
  }

  function renderAll() {
    renderDashboard();
    renderTransactions();
    renderBudget();
    renderGoals();
    renderCalculators();
    renderGuides();
  }

  /* ---------- Routing ---------- */
  var SECTIONS = ["dashboard", "transactions", "budget", "goals", "calculators", "guides", "hubs", "countries", "academy", "glossary"];
  function route() {
    var hash = (location.hash || "#dashboard").replace("#", "");
    if (SECTIONS.indexOf(hash) === -1) hash = "dashboard";
    SECTIONS.forEach(function (name) {
      $("section-" + name).hidden = name !== hash;
    });
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("data-nav") === hash);
    });
  }

  /* ---------- Events ---------- */
  function init() {
    load();
    $("currencySelect").value = state.currency;
    fillCategoryOptions($("txnCategory"), "expense");
    $("filterCategory").innerHTML = '<option value="all">All categories</option>' +
      ALL_CATEGORIES.map(function (c) { return '<option value="' + escapeHtml(c) + '">' + escapeHtml(c) + "</option>"; }).join("");
    resetTxnForm();
    route();
    renderAll();

    window.addEventListener("hashchange", route);

    $("currencySelect").addEventListener("change", function () {
      state.currency = this.value;
      save();
      renderAll();
    });

    function clearToOwn() {
      state.transactions = [];
      state.budgets = {};
      state.goals = [];
      state.sample = false;
      save();
      resetTxnForm();
      renderAll();
    }
    function restoreSample() {
      var seed = seedData();
      state.transactions = seed.transactions;
      state.budgets = seed.budgets;
      state.goals = seed.goals;
      state.sample = true;
      save();
      resetTxnForm();
      renderAll();
    }
    $("clearSampleBtn").addEventListener("click", clearToOwn);
    $("clearAllBtn").addEventListener("click", clearToOwn);
    $("restoreSampleBtn").addEventListener("click", restoreSample);
    $("restoreSampleBtn2").addEventListener("click", restoreSample);

    $("txnType").addEventListener("change", function () { fillCategoryOptions($("txnCategory"), this.value); });
    $("txnCancel").addEventListener("click", resetTxnForm);
    $("txnForm").addEventListener("submit", function (event) {
      event.preventDefault();
      var amount = Number($("txnAmount").value);
      var date = $("txnDate").value;
      if (!isFinite(amount) || amount <= 0) { $("txnError").textContent = "Enter an amount greater than 0."; return; }
      if (!date) { $("txnError").textContent = "Choose a date."; return; }
      var data = {
        type: $("txnType").value,
        amount: amount,
        category: $("txnCategory").value,
        date: date,
        note: $("txnNote").value.trim()
      };
      var editId = $("txnEditId").value;
      if (editId) {
        state.transactions = state.transactions.map(function (t) {
          return t.id === editId ? Object.assign({}, t, data) : t;
        });
      } else {
        data.id = uid();
        state.transactions.push(data);
      }
      save();
      resetTxnForm();
      renderAll();
    });

    ["txnSearch", "filterType", "filterCategory", "filterMonth"].forEach(function (id) {
      $(id).addEventListener("input", renderTransactions);
      $(id).addEventListener("change", renderTransactions);
    });
    $("clearFiltersBtn").addEventListener("click", function () {
      $("txnSearch").value = "";
      $("filterType").value = "all";
      $("filterCategory").value = "all";
      $("filterMonth").value = "";
      renderTransactions();
    });
    $("exportCsvBtn").addEventListener("click", exportCSV);

    $("txnList").addEventListener("click", function (event) {
      var editId = event.target.getAttribute("data-edit");
      var deleteId = event.target.getAttribute("data-delete");
      if (editId) {
        var t = state.transactions.find(function (x) { return x.id === editId; });
        if (!t) return;
        $("txnEditId").value = t.id;
        $("txnType").value = t.type;
        fillCategoryOptions($("txnCategory"), t.type);
        $("txnCategory").value = t.category;
        $("txnAmount").value = t.amount;
        $("txnDate").value = t.date;
        $("txnNote").value = t.note || "";
        $("txnFormTitle").textContent = "Edit transaction";
        $("txnSubmit").textContent = "Save changes";
        $("txnCancel").hidden = false;
        $("txnAmount").focus();
      }
      if (deleteId) {
        state.transactions = state.transactions.filter(function (x) { return x.id !== deleteId; });
        save();
        renderAll();
      }
    });

    $("budgetList").addEventListener("change", function (event) {
      var cat = event.target.getAttribute("data-budget");
      if (!cat) return;
      var value = Number(event.target.value);
      state.budgets[cat] = isFinite(value) && value > 0 ? value : 0;
      save();
      renderBudget();
      renderDashboard();
    });
    $("ruleIncome").addEventListener("input", renderRule);

    $("goalForm").addEventListener("submit", function (event) {
      event.preventDefault();
      var name = $("goalName").value.trim();
      var target = Number($("goalTarget").value);
      var saved = Number($("goalSaved").value) || 0;
      if (!name) { $("goalError").textContent = "Give your goal a name."; return; }
      if (!isFinite(target) || target <= 0) { $("goalError").textContent = "Enter a target amount greater than 0."; return; }
      if (saved < 0) { $("goalError").textContent = "Saved so far cannot be negative."; return; }
      state.goals.push({ id: uid(), name: name, target: target, saved: saved, targetDate: $("goalDate").value || "" });
      save();
      this.reset();
      $("goalError").textContent = "";
      renderAll();
    });

    $("goalList").addEventListener("click", function (event) {
      var addId = event.target.getAttribute("data-goal-add");
      var deleteId = event.target.getAttribute("data-goal-delete");
      if (addId) {
        var input = document.querySelector('[data-goal-amount="' + addId + '"]');
        var amount = input ? Number(input.value) : 0;
        if (!isFinite(amount) || amount <= 0) { if (input) input.focus(); return; }
        state.goals = state.goals.map(function (g) {
          return g.id === addId ? Object.assign({}, g, { saved: (Number(g.saved) || 0) + amount }) : g;
        });
        save();
        renderAll();
      }
      if (deleteId) {
        state.goals = state.goals.filter(function (g) { return g.id !== deleteId; });
        save();
        renderAll();
      }
    });
    $("goalList").addEventListener("input", function (event) {
      var id = event.target.getAttribute("data-goal-monthly");
      if (!id) return;
      var goal = state.goals.find(function (g) { return g.id === id; });
      var out = document.querySelector('[data-goal-estimate="' + id + '"]');
      if (goal && out) out.textContent = goalEstimateText(goal, Number(event.target.value) || 0);
    });

    ["ciPrincipal", "ciMonthly", "ciRate", "ciYears", "emiPrincipal", "emiRate", "emiYears",
     "efExpenses", "efMonths", "efMonthly", "retAge", "retRetireAge", "retSavings", "retMonthly", "retRate"]
      .forEach(function (id) { $(id).addEventListener("input", renderCalculators); });

    $("guideSearch").addEventListener("input", renderGuides);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
}

/* ---------- Phase 1 expansion: hubs, countries, academy, glossary,
   extra calculators, dashboard extras, search, newsletter ---------- */
if (typeof document !== "undefined") {
  (function () {
    function el(id) { return document.getElementById(id); }
    function esc(v) {
      return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;")
        .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }
    function currency() { return localStorage.getItem("pf_currency") || "PKR"; }
    function money(n) {
      try {
        return new Intl.NumberFormat("en", { style: "currency", currency: currency(), maximumFractionDigits: 0 }).format(Number(n) || 0);
      } catch (e) { return currency() + " " + (Number(n) || 0).toFixed(0); }
    }
    function money2(n) { return window.PFCalc ? PFCalc.formatCurrency(Number(n) || 0, currency()) : money(n); }
    function num(id) { var v = Number(el(id).value); return isFinite(v) ? v : NaN; }
    function store(key, fallback) {
      try { var v = JSON.parse(localStorage.getItem(key) || "null"); return v === null ? fallback : v; }
      catch (e) { return fallback; }
    }

    /* ----- Hubs: 20 master hubs as structured data ----- */
    var HUBS = [
      ["Personal Finance", "The big picture: income, spending, saving, debt and future plans working together. Start here to see how each part of your money affects the others.", ["Money basics", "Net worth", "Financial planning", "Money habits"], "#guides", "Read the guides"],
      ["Budgeting", "Give every month a plan you can actually follow. Learn to set category limits, handle irregular bills and review without guilt.", ["Monthly budget", "50/30/20 rule", "Expense tracking", "Irregular expenses"], "#budget", "Open the budget planner"],
      ["Saving Money", "Build buffers and reach goals with steady contributions. Covers emergency funds, sinking funds and automating savings.", ["Emergency fund", "Savings goals", "Sinking funds", "High-interest accounts"], "#goals", "Set a savings goal"],
      ["Debt Management", "Understand interest, minimum payments and payoff order. Compare snowball and avalanche with your own numbers.", ["Snowball vs avalanche", "Debt payoff calculator", "Minimum payments", "Consolidation basics"], "#calculators", "Try the debt payoff calculator"],
      ["Credit", "How credit scores and reports generally work, what influences them, and how to check yours through official channels.", ["Credit scores", "Credit reports", "Utilization", "Building credit"], "#guides", "Read credit score basics"],
      ["Banking", "Current accounts, savings accounts, fees and deposit protection explained plainly, with local rules to verify.", ["Account types", "Fees", "Deposit protection", "Switching accounts"], "#countries", "Check your country card"],
      ["Investing", "Long-term growth, risk, diversification and costs, explained before you put money anywhere. No product recommendations.", ["Saving vs investing", "Diversification", "Fees", "Risk basics"], "#guides", "Read saving vs investing"],
      ["Retirement", "Pensions, contributions and time horizons. Estimate a future pot and understand why projections are illustrations, not promises.", ["Pension basics", "Retirement estimate", "Contributions", "Access ages to verify"], "#calculators", "Try the retirement estimate"],
      ["Taxes", "How tax bands, allowances and deductions generally work. Rates and deadlines are local, so official sources decide.", ["Tax bands explained", "Allowances", "Self-employment tax", "Record keeping"], "#guides", "Read tax basics"],
      ["Insurance", "Transfer risks you cannot afford to carry. Learn cover, exclusions, excesses and how to read a policy.", ["Cover types", "Exclusions", "Excess and deductible", "Reviewing cover"], "#guides", "Read insurance basics"],
      ["Income and Career", "Grow and protect what you earn: salary negotiation basics, side income, and planning around pay changes.", ["Salary basics", "Side income", "Hourly vs annual pay", "Career moves"], "#calculators", "Try the salary calculator"],
      ["Family Finance", "Shared budgets, children costs, and planning as a household without money becoming a daily argument.", ["Household budget", "Children and costs", "Shared goals", "Protection planning"], "#budget", "Plan a household budget"],
      ["Student Finance", "Term-time budgeting, careful use of credit, and where to get help at your institution.", ["Student budget", "Part-time work", "Avoiding costly credit", "Student support"], "#guides", "Read student money basics"],
      ["Freelancer Finance", "Variable income systems: tax pots, paying yourself steadily, invoicing and bigger emergency buffers.", ["Tax pots", "Invoicing", "Income smoothing", "Pensions for freelancers"], "#guides", "Read freelancer money basics"],
      ["Property Finance", "Deposits, mortgages, repayment maths and the true cost of borrowing over a full term.", ["Mortgage calculator", "Deposits", "Interest costs", "Rent vs buy basics"], "#calculators", "Try the mortgage calculator"],
      ["Money Psychology", "Why we spend the way we do, and how to design habits and defaults that help instead of relying on willpower.", ["Spending triggers", "Habit design", "Lifestyle creep", "Money conversations"], "#guides", "Read expense tracking that works"],
      ["Financial Independence", "The maths of saving rate, time and spending choices, without hype or guaranteed timelines.", ["Savings rate", "Spending choices", "Long-term planning", "Work optional basics"], "#calculators", "Try compound growth"],
      ["Financial Security", "Protecting against shocks and scams: emergency funds, insurance, passwords and fraud awareness.", ["Emergency fund", "Scam awareness", "Insurance basics", "Account security"], "#calculators", "Size your emergency fund"],
      ["Country Finance", "Money systems differ by country. See what to verify locally and which official bodies publish guidance.", ["Tax authorities", "Regulators", "Deposit protection", "Pension systems"], "#countries", "Explore country cards"],
      ["Financial News", "How to read money news critically. We publish editorial standards and explainers, not unverified headlines.", ["Editorial standards", "Reading rates news", "Inflation explainers", "Corrections policy"], "#guides", "Read the guides"]
    ];

    /* ----- Countries: 18 cards, no invented rules ----- */
    var VERIFY = "Verify locally: income tax and allowances, pension rules and access ages, credit reporting, deposit protection limits, and consumer rights with your regulator.";
    var COUNTRIES = [
      ["United States", "US dollar (USD)", "Consumer Financial Protection Bureau (CFPB), Federal Trade Commission (FTC), Securities and Exchange Commission (SEC), Internal Revenue Service (IRS)"],
      ["United Kingdom", "Pound sterling (GBP)", "Financial Conduct Authority (FCA), HM Revenue and Customs (HMRC), MoneyHelper"],
      ["Canada", "Canadian dollar (CAD)", "Financial Consumer Agency of Canada (FCAC), Canada Revenue Agency (CRA)"],
      ["Australia", "Australian dollar (AUD)", "Australian Securities and Investments Commission (ASIC), Moneysmart, Australian Taxation Office (ATO)"],
      ["Pakistan", "Pakistani rupee (PKR)", "State Bank of Pakistan (SBP), Federal Board of Revenue (FBR), Securities and Exchange Commission of Pakistan (SECP)"],
      ["United Arab Emirates", "UAE dirham (AED)", "Central Bank of the UAE, UAE Ministry of Finance"],
      ["Germany", "Euro (EUR)", "BaFin (financial regulator), Deutsche Bundesbank, Federal Central Tax Office"],
      ["France", "Euro (EUR)", "Autorite des marches financiers (AMF), Banque de France, Direction generale des finances publiques"],
      ["India", "Indian rupee (INR)", "Reserve Bank of India (RBI), Securities and Exchange Board of India (SEBI), Income Tax Department"],
      ["Saudi Arabia", "Saudi riyal (SAR)", "Saudi Central Bank (SAMA), Zakat, Tax and Customs Authority (ZATCA)"],
      ["Singapore", "Singapore dollar (SGD)", "Monetary Authority of Singapore (MAS), Inland Revenue Authority of Singapore (IRAS)"],
      ["Japan", "Japanese yen (JPY)", "Financial Services Agency (FSA), Bank of Japan, National Tax Agency"],
      ["New Zealand", "New Zealand dollar (NZD)", "Financial Markets Authority (FMA), Inland Revenue (IRD), Sorted"],
      ["Switzerland", "Swiss franc (CHF)", "Swiss Financial Market Supervisory Authority (FINMA), Swiss National Bank, Federal Tax Administration"],
      ["South Africa", "South African rand (ZAR)", "Financial Sector Conduct Authority (FSCA), South African Revenue Service (SARS), South African Reserve Bank"],
      ["Spain", "Euro (EUR)", "Comision Nacional del Mercado de Valores (CNMV), Banco de Espana, Agencia Tributaria"],
      ["Netherlands", "Euro (EUR)", "Autoriteit Financiele Markten (AFM), De Nederlandsche Bank, Belastingdienst"],
      ["Italy", "Euro (EUR)", "Commissione Nazionale per le Societa e la Borsa (CONSOB), Banca d'Italia, Agenzia delle Entrate"]
    ];

    /* ----- Glossary: 24 terms ----- */
    var GLOSSARY = [
      ["APR", "Annual percentage rate: the yearly cost of borrowing including interest and some fees.", "A card at 24% APR charges roughly 2% interest per month on unpaid balances.", "Interest rate, APY"],
      ["APY", "Annual percentage yield: yearly return on savings including compounding.", "Savings at 5% APY grow slightly faster than 5% simple interest.", "APR, Compound interest"],
      ["Asset", "Something you own that has value, such as cash, investments or property.", "Your savings account and laptop are assets; the laptop usually falls in value.", "Liability, Net worth"],
      ["Liability", "Money you owe, such as a loan balance or credit card debt.", "A remaining car loan of 8,000 is a liability.", "Asset, Net worth, Debt"],
      ["Compound interest", "Interest earned on both your original amount and past interest.", "10,000 at 12% compounded monthly for a year grows to about 11,268.", "Simple interest, APY"],
      ["Inflation", "The general rise in prices over time, which reduces buying power.", "At 3% inflation, an item costing 100 today may cost about 103 next year.", "Purchasing power, Interest rate"],
      ["Net worth", "Total assets minus total liabilities.", "Assets of 200,000 minus debts of 60,000 gives net worth of 140,000.", "Asset, Liability"],
      ["Credit utilization", "The share of your available credit limit that you are using.", "Using 300 of a 1,000 limit is 30% utilization.", "Credit score, APR"],
      ["Capital gains", "Profit from selling an asset for more than you paid. Tax rules vary by country.", "Buying shares for 1,000 and selling for 1,300 is a gain of 300 before tax and fees.", "Equity, Tax allowance"],
      ["Mortgage", "A loan used to buy property, repaid over a long term with interest.", "A 300,000 mortgage at 6% over 30 years costs about 1,799 per month.", "Principal, Interest rate, Equity"],
      ["Equity", "Ownership value: in property, the part you own outright; in investing, shares in a company.", "A home worth 400,000 with a 250,000 mortgage has 150,000 of equity.", "Mortgage, Asset, Dividend"],
      ["Liquidity", "How quickly an asset can be turned into cash without a big loss.", "Cash is liquid; a house is not, because selling takes time.", "Asset, Emergency fund"],
      ["Diversification", "Spreading money across different assets so one failure does not sink everything.", "Holding many companies through a broad fund is more diversified than one share.", "Risk, Equity"],
      ["Dividend", "A payment some companies make to shareholders from profits. Not guaranteed.", "A share paying 2 per year on a 100 price has a 2% dividend yield.", "Equity, ROI"],
      ["Deductible", "The amount you pay first on an insurance claim, also called an excess in some countries.", "With a 500 deductible on a 2,000 claim, the insurer may pay 1,500 if covered.", "Insurance, Premium"],
      ["Budget", "A plan that assigns income to spending, saving and debt categories.", "A monthly budget might cap food at 35,000 and savings at 30,000.", "50/30/20 rule, Emergency fund"],
      ["Emergency fund", "Cash set aside for essential expenses during income loss or surprises.", "Three months of 80,000 essentials is a 240,000 target.", "Liquidity, Budget"],
      ["Principal", "The original amount borrowed or invested, before interest.", "On a 100,000 loan, principal is 100,000; interest is charged on top.", "Interest rate, Mortgage, EMI"],
      ["Interest rate", "The percentage charged for borrowing or paid for saving, usually per year.", "At 10% yearly, 1,000 borrowed for a year costs about 100 in simple interest.", "APR, Compound interest"],
      ["Credit score", "A summary number lenders may use, with other information, to assess repayment risk.", "Paying on time and keeping utilization low generally helps over time.", "Credit utilization, APR"],
      ["Pension", "Long-term retirement saving, often with employer or state involvement and local tax rules.", "Contributing monthly from your twenties gives growth more time.", "Retirement, Tax allowance"],
      ["Tax allowance", "An amount of income or gains taxed at a lower or zero rate. Amounts differ by country.", "Income within a personal allowance may be taxed at 0% in some systems.", "Capital gains, Pension"],
      ["EMI", "Equated monthly instalment: a fixed monthly loan payment covering interest and principal.", "100,000 at 12% over one year has an EMI of about 8,885.", "Principal, Mortgage, APR"],
      ["Debt-to-income ratio", "Monthly debt payments divided by gross monthly income.", "Payments of 500 on income of 5,000 is a 10% ratio.", "Budget, Credit score"]
    ];

    /* ----- Academy: 5 levels, 4 lessons each ----- */
    var ACADEMY = [
      ["Level 1: Basics", ["What a budget really is", "Income vs expenses", "Needs, wants and savings", "Your first money snapshot"]],
      ["Level 2: Managing Money", ["Building an emergency fund", "Tracking expenses weekly", "Handling irregular bills", "Automating savings"]],
      ["Level 3: Financial Products", ["Bank accounts and fees", "Credit cards and APR", "Loans and EMI maths", "Insurance cover and exclusions"]],
      ["Level 4: Building Wealth", ["Saving vs investing", "Compound growth", "Diversification and risk", "Fees and long-term costs"]],
      ["Level 5: Advanced Planning", ["Retirement planning basics", "Tax awareness by country", "Property and mortgage decisions", "Reviewing your plan yearly"]]
    ];
    var QUIZ = [
      ["If income is 5,000 and monthly debt payments are 500, what is the debt-to-income ratio?", ["5%", "10%", "20%"], 1, "500 divided by 5,000 is 0.10, which is 10%."],
      ["An emergency fund is mainly for:", ["Holidays", "Essential expenses during surprises", "Investing in shares"], 1, "It covers essentials when income stops or an unexpected bill arrives."],
      ["Compound interest means interest is earned on:", ["Principal only", "Principal plus past interest", "Fees only"], 1, "That is why growth speeds up over longer periods."],
      ["In the avalanche debt method, extra money targets:", ["The smallest balance", "The newest debt", "The highest APR"], 2, "Avalanche targets highest APR first; snowball targets smallest balance."],
      ["Changing currency in this app:", ["Converts amounts at live rates", "Only changes symbol and formatting", "Sends data to a bank"], 1, "Amounts are not converted and data stays in your browser."]
    ];

    function renderHubs() {
      el("hubGrid").innerHTML = HUBS.map(function (h) {
        return '<article class="card hub-card"><h3>' + esc(h[0]) + "</h3><p>" + esc(h[1]) + "</p><ul>" +
          h[2].map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") +
          '</ul><a class="text-link" href="' + esc(h[3]) + '">' + esc(h[4]) + "</a></article>";
      }).join("");
    }
    function renderCountries() {
      el("countryGrid").innerHTML = COUNTRIES.map(function (c) {
        return '<article class="card hub-card"><h3>' + esc(c[0]) + '</h3><p><strong>Currency:</strong> ' + esc(c[1]) +
          '</p><p><strong>Jurisdiction:</strong> ' + esc(c[0]) + ". Rules differ by country, check official sources.</p><p>" +
          esc(VERIFY) + '</p><p><strong>Official resources:</strong> ' + esc(c[2]) + ".</p></article>";
      }).join("");
    }
    function renderGlossary() {
      var q = el("glossarySearch").value.trim().toLowerCase();
      var shown = GLOSSARY.filter(function (g) {
        return !q || (g[0] + " " + g[1] + " " + g[3]).toLowerCase().indexOf(q) !== -1;
      });
      el("glossaryCount").textContent = shown.length + " of " + GLOSSARY.length + " terms shown.";
      el("glossaryGrid").innerHTML = shown.length ? shown.map(function (g) {
        return '<article class="card hub-card"><h3>' + esc(g[0]) + "</h3><p>" + esc(g[1]) +
          '</p><p class="muted small"><strong>Example:</strong> ' + esc(g[2]) +
          '</p><p class="muted small"><strong>Related:</strong> ' + esc(g[3]) + "</p></article>";
      }).join("") : '<p class="empty">No glossary terms match your search.</p>';
    }
    function academyDone() { return store("pf_academy", {}); }
    function renderAcademy() {
      var done = academyDone();
      var total = 0, completed = 0;
      el("academyLevels").innerHTML = ACADEMY.map(function (level, li) {
        var items = level[1].map(function (lesson, i) {
          var key = li + "-" + i; total++;
          if (done[key]) completed++;
          return '<li><label class="check-label"><input type="checkbox" data-lesson="' + key + '"' +
            (done[key] ? " checked" : "") + "> " + esc(lesson) + "</label></li>";
        }).join("");
        return '<article class="card hub-card"><h3>' + esc(level[0]) + '</h3><ul class="lesson-list">' + items + "</ul></article>";
      }).join("");
      var pct = total ? Math.round((completed / total) * 100) : 0;
      el("academyProgress").innerHTML = "<strong>Learning progress: " + completed + " of " + total +
        " lessons (" + pct + "%)</strong><br>Saved in this browser. No certificate is issued.";
      var summary = el("learningSummary");
      if (summary) summary.textContent = "Academy: " + completed + " of " + total + " lessons complete (" + pct + "%).";
    }
    function renderQuiz() {
      el("quizForm").innerHTML = QUIZ.map(function (q, qi) {
        return "<fieldset class=\"quiz-q\"><legend>" + (qi + 1) + ". " + esc(q[0]) + "</legend>" +
          q[1].map(function (opt, oi) {
            return '<label class="check-label"><input type="radio" name="quiz-' + qi + '" value="' + oi + '"> ' + esc(opt) + "</label>";
          }).join("") + "</fieldset>";
      }).join("");
    }

    /* ----- Extra calculators ----- */
    function invalid(id, msg) { el(id).innerHTML = esc(msg); }
    function renderExtraCalcs() {
      if (!window.PFCalc) return;
      var mg = PFCalc.calcMortgage(num("mgPrice"), num("mgDeposit"), num("mgRate"), num("mgYears"));
      if (!mg) invalid("mgResult", "Enter valid numbers: deposit cannot exceed price and term must be above 0.");
      else el("mgResult").innerHTML = '<span class="big">' + esc(money2(mg.monthlyPayment)) + "</span>Monthly mortgage payment on a loan of " + esc(money(mg.loan)) +
        "<ul><li>Total interest: " + esc(money2(mg.totalInterest)) + "</li><li>Total paid: " + esc(money2(mg.totalPaid || mg.totalPayment)) + "</li></ul>";

      var assets = num("nwCalcCash") + num("nwCalcInvest") + num("nwCalcProperty");
      var nw = PFCalc.calcNetWorth(assets, num("nwCalcDebts"));
      if (!nw || isNaN(assets)) invalid("nwCalcResult", "Enter valid amounts of 0 or more.");
      else el("nwCalcResult").innerHTML = '<span class="big">' + esc(money(nw.netWorth)) + "</span>Net worth: assets " + esc(money(nw.assets)) + " minus liabilities " + esc(money(nw.liabilities)) + ".";

      var dti = PFCalc.calcDTI(num("dtiDebt"), num("dtiIncome"));
      if (!dti) invalid("dtiResult", "Enter debt payments and gross income above 0.");
      else el("dtiResult").innerHTML = '<span class="big">' + dti.percent.toFixed(1) + "%</span>Debt-to-income ratio. Lender rules for what counts vary, so check theirs.";

      var roi = PFCalc.calcROI(num("roiInitial"), num("roiFinal"), num("roiYears"));
      if (!roi) invalid("roiResult", "Enter an initial amount above 0, a final amount, and years above 0.");
      else el("roiResult").innerHTML = '<span class="big">' + roi.cagrPercent.toFixed(2) + "% per year</span>CAGR over the period. Hypothetical illustration, not a guaranteed return." +
        "<ul><li>Total ROI: " + roi.roiPercent.toFixed(1) + "%</li><li>Gain: " + esc(money(roi.gain)) + "</li></ul>";

      var si = PFCalc.calcSimpleInterest(num("siPrincipal"), num("siRate"), num("siYears"));
      if (!si) invalid("siResult", "Enter valid numbers of 0 or more.");
      else el("siResult").innerHTML = '<span class="big">' + esc(money2(si.total)) + "</span>Total after simple interest of " + esc(money2(si.interest)) + ".";

      var inf = PFCalc.calcInflation(num("infAmount"), num("infRate"), num("infYears"));
      if (!inf) invalid("infResult", "Enter valid numbers of 0 or more.");
      else el("infResult").innerHTML = '<span class="big">' + esc(money(inf.futureCost)) + "</span>Future cost of what costs " + esc(money(num("infAmount"))) + " today." +
        "<ul><li>Purchasing power of that amount later: " + esc(money(inf.purchasingPower)) + " in today's money.</li></ul>";

      var sal = PFCalc.calcSalary(num("salHourly"), num("salHours"), num("salAnnual"));
      if (!sal) invalid("salResult", "Enter valid numbers and hours per week above 0.");
      else el("salResult").innerHTML = '<span class="big">' + esc(money(sal.annualFromHourly)) + " per year</span>From the hourly rate, before tax." +
        "<ul><li>Monthly equivalent: " + esc(money(sal.monthlyFromHourly)) + "</li><li>Hourly rate from the annual salary: " + esc(money2(sal.hourlyFromAnnual)) + "</li></ul>";

      var debts = [1, 2, 3].map(function (i) {
        return { balance: num("dpBal" + i), apr: num("dpApr" + i), minPayment: num("dpMin" + i) };
      });
      var snow = PFCalc.calcDebtPayoff(debts, num("dpExtra"), "snowball");
      var aval = PFCalc.calcDebtPayoff(debts, num("dpExtra"), "avalanche");
      if (!snow || !aval) invalid("dpResult", "Check the debts: balances, APRs and minimums must be 0 or more, and payments must cover interest so debts can clear within 50 years.");
      else el("dpResult").innerHTML =
        "<ul><li><strong>Snowball:</strong> debt-free in " + snow.months + " month(s), total interest " + esc(money2(snow.totalInterest)) + ".</li>" +
        "<li><strong>Avalanche:</strong> debt-free in " + aval.months + " month(s), total interest " + esc(money2(aval.totalInterest)) + ".</li></ul>" +
        "Avalanche usually costs less interest; snowball clears a first debt sooner for momentum.";
    }

    /* ----- Dashboard extras ----- */
    function renderNetWorthSnapshot() {
      var saved = store("pf_networth", {});
      if (document.activeElement !== el("nwAssets")) el("nwAssets").value = saved.assets == null ? "" : saved.assets;
      if (document.activeElement !== el("nwLiabilities")) el("nwLiabilities").value = saved.liabilities == null ? "" : saved.liabilities;
      var a = Number(el("nwAssets").value) || 0, l = Number(el("nwLiabilities").value) || 0;
      el("nwSnapshotResult").innerHTML = "<strong>Net worth: " + esc(money(a - l)) + "</strong><br>Assets " + esc(money(a)) + " minus liabilities " + esc(money(l)) + ".";
    }
    function renderDebts() {
      var debts = store("pf_debts", []);
      if (!debts.length) { el("debtList").innerHTML = '<p class="muted">No debts listed yet.</p>'; return; }
      var total = debts.reduce(function (s, d) { return s + (Number(d.balance) || 0); }, 0);
      var mins = debts.reduce(function (s, d) { return s + (Number(d.minPayment) || 0); }, 0);
      el("debtList").innerHTML = debts.map(function (d, i) {
        return '<div class="txn-row"><div><strong>' + esc(d.name) + '</strong><div class="txn-meta">APR ' + esc(d.apr) +
          "% | Minimum " + esc(money(d.minPayment)) + '</div></div><span class="txn-amount negative">' + esc(money(d.balance)) +
          '</span><span class="row-actions"><button type="button" class="btn btn-ghost btn-small danger-text" data-debt-remove="' + i + '">Remove</button></span></div>';
      }).join("") + '<p><strong>Total debt: ' + esc(money(total)) + "</strong> | Total minimums: " + esc(money(mins)) + " per month.</p>";
    }
    function savedGuides() { return store("pf_saved_guides", []); }
    function renderSavedGuides() {
      var list = savedGuides();
      el("savedGuides").innerHTML = list.length
        ? "<ul>" + list.map(function (t) { return '<li><a href="#guides">' + esc(t) + "</a></li>"; }).join("") + "</ul>"
        : '<p class="muted">Bookmark a guide and it will appear here.</p>';
      document.querySelectorAll("[data-bookmark]").forEach(function (btn) {
        var title = btn.getAttribute("data-bookmark");
        btn.textContent = list.indexOf(title) !== -1 ? "Saved" : "Bookmark";
        btn.setAttribute("aria-pressed", list.indexOf(title) !== -1 ? "true" : "false");
      });
    }
    function addBookmarks() {
      document.querySelectorAll("[data-guide]").forEach(function (card) {
        var h = card.querySelector("h3");
        if (!h || card.querySelector("[data-bookmark]")) return;
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-ghost btn-small bookmark-btn";
        btn.setAttribute("data-bookmark", h.textContent.trim());
        btn.textContent = "Bookmark";
        card.insertBefore(btn, card.firstChild);
      });
    }

    /* ----- Search index ----- */
    function searchIndex() {
      var index = [];
      document.querySelectorAll("[data-guide]").forEach(function (card) {
        var h = card.querySelector("h3");
        if (h) index.push({ title: h.textContent.trim(), type: "Guide", href: "#guides", text: card.textContent });
      });
      HUBS.forEach(function (h) { index.push({ title: h[0], type: "Hub", href: "#hubs", text: h[0] + " " + h[1] + " " + h[2].join(" ") }); });
      COUNTRIES.forEach(function (c) { index.push({ title: c[0], type: "Country", href: "#countries", text: c.join(" ") }); });
      GLOSSARY.forEach(function (g) { index.push({ title: g[0], type: "Glossary", href: "#glossary", text: g.join(" ") }); });
      document.querySelectorAll(".calc-card h3").forEach(function (h) {
        index.push({ title: h.textContent.trim(), type: "Calculator", href: "#calculators", text: h.textContent });
      });
      [["Budget planner", "#budget"], ["Savings goals", "#goals"], ["Expense tracker", "#transactions"],
       ["Financial Academy", "#academy"], ["My Dashboard", "#dashboard"]].forEach(function (t) {
        index.push({ title: t[0], type: "Tool", href: t[1], text: t[0] });
      });
      return index;
    }
    function runSearch(query, container) {
      var q = query.trim().toLowerCase();
      if (!q) { container.innerHTML = '<p class="muted">Start typing to see suggestions.</p>'; return; }
      var hits = searchIndex().filter(function (item) {
        return (item.title + " " + item.text).toLowerCase().indexOf(q) !== -1;
      }).slice(0, 10);
      container.innerHTML = hits.length
        ? '<ul class="search-results">' + hits.map(function (h) {
            return '<li><a href="' + esc(h.href) + '">' + esc(h.title) + '</a> <span class="pill income">' + esc(h.type) + "</span></li>";
          }).join("") + "</ul>"
        : '<p class="empty">No results for "' + esc(query) + '". Try a word like budget, debt, mortgage or APR.</p>';
    }

    function initExtra() {
      renderHubs(); renderCountries(); renderGlossary(); renderAcademy(); renderQuiz();
      renderExtraCalcs(); renderNetWorthSnapshot(); renderDebts(); addBookmarks(); renderSavedGuides();

      el("glossarySearch").addEventListener("input", renderGlossary);
      el("academyLevels").addEventListener("change", function (e) {
        var key = e.target.getAttribute("data-lesson");
        if (!key) return;
        var done = academyDone();
        if (e.target.checked) done[key] = true; else delete done[key];
        localStorage.setItem("pf_academy", JSON.stringify(done));
        renderAcademy();
      });
      el("quizCheck").addEventListener("click", function () {
        var score = 0, lines = [];
        QUIZ.forEach(function (q, qi) {
          var chosen = document.querySelector('input[name="quiz-' + qi + '"]:checked');
          var correct = chosen && Number(chosen.value) === q[2];
          if (correct) score++;
          lines.push("<li>" + (correct ? "Correct. " : "Not quite. ") + esc(q[3]) + "</li>");
        });
        el("quizResult").innerHTML = '<p class="calc-result"><strong>You scored ' + score + " of " + QUIZ.length + ".</strong></p><ol>" + lines.join("") + "</ol>";
      });
      el("printWorksheetBtn").addEventListener("click", function () { window.print(); });

      ["mgPrice","mgDeposit","mgRate","mgYears","nwCalcCash","nwCalcInvest","nwCalcProperty","nwCalcDebts",
       "dtiDebt","dtiIncome","roiInitial","roiFinal","roiYears","siPrincipal","siRate","siYears",
       "infAmount","infRate","infYears","salHourly","salHours","salAnnual","dpExtra",
       "dpBal1","dpApr1","dpMin1","dpBal2","dpApr2","dpMin2","dpBal3","dpApr3","dpMin3"]
        .forEach(function (id) { if (el(id)) el(id).addEventListener("input", renderExtraCalcs); });

      document.querySelectorAll("[data-reset]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var card = btn.closest(".calc-card");
          if (!card) return;
          card.querySelectorAll("input").forEach(function (input) { input.value = input.defaultValue; });
          renderExtraCalcs();
          card.querySelectorAll("input").forEach(function (input) {
            input.dispatchEvent(new Event("input", { bubbles: true }));
          });
        });
      });

      ["nwAssets", "nwLiabilities"].forEach(function (id) {
        el(id).addEventListener("input", function () {
          localStorage.setItem("pf_networth", JSON.stringify({
            assets: Number(el("nwAssets").value) || 0,
            liabilities: Number(el("nwLiabilities").value) || 0
          }));
          renderNetWorthSnapshot();
        });
      });
      el("debtForm").addEventListener("submit", function (e) {
        e.preventDefault();
        var name = el("debtName").value.trim();
        var balance = Number(el("debtBalance").value);
        if (!name || !isFinite(balance) || balance <= 0) return;
        var debts = store("pf_debts", []);
        debts.push({ name: name, balance: balance, apr: Number(el("debtApr").value) || 0, minPayment: Number(el("debtMin").value) || 0 });
        localStorage.setItem("pf_debts", JSON.stringify(debts));
        this.reset();
        renderDebts();
      });
      el("debtList").addEventListener("click", function (e) {
        var i = e.target.getAttribute("data-debt-remove");
        if (i === null) return;
        var debts = store("pf_debts", []);
        debts.splice(Number(i), 1);
        localStorage.setItem("pf_debts", JSON.stringify(debts));
        renderDebts();
      });

      document.addEventListener("click", function (e) {
        var title = e.target.getAttribute && e.target.getAttribute("data-bookmark");
        if (!title) return;
        var list = savedGuides();
        var idx = list.indexOf(title);
        if (idx === -1) list.push(title); else list.splice(idx, 1);
        localStorage.setItem("pf_saved_guides", JSON.stringify(list));
        renderSavedGuides();
      });

      el("exportJsonBtn").addEventListener("click", function () {
        var data = {};
        Object.keys(localStorage).forEach(function (k) {
          if (k.indexOf("pf_") === 0) {
            try { data[k] = JSON.parse(localStorage.getItem(k)); }
            catch (err) { data[k] = localStorage.getItem(k); }
          }
        });
        var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url; a.download = "personal-finance-data.json";
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 500);
      });
      el("deleteAllDataBtn").addEventListener("click", function () {
        Object.keys(localStorage).filter(function (k) { return k.indexOf("pf_") === 0; })
          .forEach(function (k) { localStorage.removeItem(k); });
        location.hash = "#dashboard";
        location.reload();
      });

      /* Search: hero box + overlay */
      el("heroSearch").addEventListener("input", function () { runSearch(this.value, el("heroSearchResults")); });
      var overlay = el("searchOverlay");
      el("searchOpenBtn").addEventListener("click", function () {
        overlay.hidden = false;
        el("globalSearch").focus();
      });
      el("searchCloseBtn").addEventListener("click", function () { overlay.hidden = true; });
      overlay.addEventListener("click", function (e) {
        if (e.target === overlay || e.target.closest("a")) overlay.hidden = true;
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") overlay.hidden = true;
      });
      el("globalSearch").addEventListener("input", function () { runSearch(this.value, el("globalSearchResults")); });
      el("heroSearchResults").addEventListener("click", function () { el("heroSearchResults").innerHTML = ""; });

      /* Mobile drawer + dropdown aria */
      var toggle = el("navToggle"), nav = el("mainNav");
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.addEventListener("click", function (e) {
        if (e.target.closest("a")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
      });
      document.querySelectorAll(".nav-drop-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var expanded = btn.getAttribute("aria-expanded") === "true";
          btn.setAttribute("aria-expanded", expanded ? "false" : "true");
          btn.parentElement.classList.toggle("open", !expanded);
        });
      });

      /* Newsletter: honest, local only */
      el("newsletterForm").addEventListener("submit", function (e) {
        e.preventDefault();
        var email = el("newsletterEmail").value.trim();
        var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        if (!valid) { el("newsletterMsg").textContent = "Enter a valid email address."; return; }
        if (!el("newsletterConsent").checked) { el("newsletterMsg").textContent = "Please tick the consent box first."; return; }
        localStorage.setItem("pf_newsletter", JSON.stringify({ email: email, savedAt: new Date().toISOString() }));
        el("newsletterMsg").textContent = "Saved in this browser only. Subscriptions are not yet active and no email has been sent.";
      });

      var select = el("currencySelect");
      if (select) select.addEventListener("change", function () {
        setTimeout(function () { renderExtraCalcs(); renderNetWorthSnapshot(); renderDebts(); }, 0);
      });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initExtra);
    else initExtra();
  })();
}
