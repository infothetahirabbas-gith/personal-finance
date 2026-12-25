"use strict";
/* Pure calculator formulas shared by the browser app and Node tests.
   Invalid input (negative, non-finite, impossible term) returns null. */

function pfValid() {
  for (var i = 0; i < arguments.length; i++) {
    if (typeof arguments[i] !== "number" || !isFinite(arguments[i]) || arguments[i] < 0) return false;
  }
  return true;
}

function calcCompound(principal, monthly, annualRatePct, years) {
  if (!pfValid(principal, monthly, annualRatePct, years)) return null;
  var r = (annualRatePct / 100) / 12;
  var n = Math.round(years * 12);
  var futureValue;
  if (r === 0) {
    futureValue = principal + monthly * n;
  } else {
    var growth = Math.pow(1 + r, n);
    futureValue = principal * growth + monthly * ((growth - 1) / r);
  }
  var contributions = principal + monthly * n;
  return { futureValue: futureValue, contributions: contributions, interest: futureValue - contributions, months: n };
}

function calcEMI(principal, annualRatePct, years) {
  if (!pfValid(principal, annualRatePct, years) || years === 0) return null;
  var r = (annualRatePct / 100) / 12;
  var n = Math.round(years * 12);
  if (n <= 0) return null;
  var emi;
  if (r === 0) {
    emi = principal / n;
  } else {
    var growth = Math.pow(1 + r, n);
    emi = principal * r * growth / (growth - 1);
  }
  var totalPayment = emi * n;
  return { emi: emi, totalPayment: totalPayment, totalInterest: totalPayment - principal, months: n };
}

function calcEmergency(monthlyExpenses, monthsCover, monthlySaving) {
  if (!pfValid(monthlyExpenses, monthsCover, monthlySaving)) return null;
  var target = monthlyExpenses * monthsCover;
  return { target: target, monthsToSave: monthlySaving > 0 ? Math.ceil(target / monthlySaving) : null };
}

function calcRetirement(currentAge, retirementAge, currentSavings, monthly, annualReturnPct) {
  if (!pfValid(currentAge, retirementAge, currentSavings, monthly, annualReturnPct)) return null;
  if (retirementAge <= currentAge) return null;
  var years = retirementAge - currentAge;
  var result = calcCompound(currentSavings, monthly, annualReturnPct, years);
  if (!result) return null;
  result.years = years;
  return result;
}

function calcMortgage(homePrice, deposit, annualRatePct, years) {
  if (!pfValid(homePrice, deposit, annualRatePct, years) || years === 0 || deposit > homePrice) return null;
  var loan = homePrice - deposit;
  var emi = calcEMI(loan, annualRatePct, years);
  if (!emi) return null;
  return { loan: loan, monthlyPayment: emi.emi, totalPayment: emi.totalPayment, totalInterest: emi.totalInterest, months: emi.months };
}

function calcNetWorth(assets, liabilities) {
  if (!pfValid(assets, liabilities)) return null;
  return { assets: assets, liabilities: liabilities, netWorth: assets - liabilities };
}

function calcDTI(monthlyDebtPayments, grossMonthlyIncome) {
  if (!pfValid(monthlyDebtPayments, grossMonthlyIncome) || grossMonthlyIncome === 0) return null;
  return { ratio: monthlyDebtPayments / grossMonthlyIncome, percent: (monthlyDebtPayments / grossMonthlyIncome) * 100 };
}

function calcROI(initial, finalAmount, years) {
  if (!pfValid(initial, finalAmount, years) || initial === 0 || years === 0) return null;
  var roi = ((finalAmount - initial) / initial) * 100;
  var cagr = (Math.pow(finalAmount / initial, 1 / years) - 1) * 100;
  return { gain: finalAmount - initial, roiPercent: roi, cagrPercent: cagr };
}

function calcSimpleInterest(principal, annualRatePct, years) {
  if (!pfValid(principal, annualRatePct, years)) return null;
  var interest = principal * (annualRatePct / 100) * years;
  return { interest: interest, total: principal + interest };
}

function calcInflation(amount, annualInflationPct, years) {
  if (!pfValid(amount, annualInflationPct, years)) return null;
  var factor = Math.pow(1 + annualInflationPct / 100, years);
  return { futureCost: amount * factor, purchasingPower: amount / factor, factor: factor };
}

function calcSalary(hourlyRate, hoursPerWeek, annualSalary) {
  if (!pfValid(hourlyRate, hoursPerWeek, annualSalary) || hoursPerWeek === 0) return null;
  return {
    annualFromHourly: hourlyRate * hoursPerWeek * 52,
    monthlyFromHourly: (hourlyRate * hoursPerWeek * 52) / 12,
    hourlyFromAnnual: annualSalary / (hoursPerWeek * 52)
  };
}

/* debts: [{balance, apr, minPayment}], extra: extra monthly amount,
   method: "snowball" (smallest balance) or "avalanche" (highest APR).
   Total monthly budget stays constant: sum of minimums plus extra. */
function calcDebtPayoff(debts, extra, method) {
  if (!Array.isArray(debts) || !pfValid(extra)) return null;
  if (method !== "snowball" && method !== "avalanche") return null;
  var state = [];
  for (var i = 0; i < debts.length; i++) {
    var d = debts[i] || {};
    if (!pfValid(d.balance, d.apr, d.minPayment)) return null;
    if (d.balance > 0) state.push({ balance: d.balance, apr: d.apr, minPayment: d.minPayment });
  }
  if (!state.length) return { months: 0, totalInterest: 0, totalPaid: 0 };
  var budget = extra + state.reduce(function (s, x) { return s + x.minPayment; }, 0);
  if (budget <= 0) return null;
  var months = 0, totalInterest = 0, totalPaid = 0;
  while (state.some(function (x) { return x.balance > 0.005; })) {
    months++;
    if (months > 600) return null;
    var available = budget;
    state.forEach(function (x) {
      if (x.balance > 0) {
        var interest = x.balance * (x.apr / 100) / 12;
        x.balance += interest;
        totalInterest += interest;
      }
    });
    /* Pay minimums first. */
    state.forEach(function (x) {
      if (x.balance > 0 && available > 0) {
        var pay = Math.min(x.minPayment, x.balance, available);
        x.balance -= pay; available -= pay; totalPaid += pay;
      }
    });
    /* Extra money to the target debt, then the next. */
    while (available > 0.005) {
      var open = state.filter(function (x) { return x.balance > 0.005; });
      if (!open.length) break;
      open.sort(function (a, b) {
        return method === "snowball" ? a.balance - b.balance : b.apr - a.apr;
      });
      var target = open[0];
      var extraPay = Math.min(available, target.balance);
      target.balance -= extraPay; available -= extraPay; totalPaid += extraPay;
    }
  }
  return { months: months, totalInterest: totalInterest, totalPaid: totalPaid };
}

function formatCurrency(amount, currency) {
  if (typeof amount !== "number" || !isFinite(amount)) return "";
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency: currency || "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  } catch (e) {
    return (currency || "USD") + " " + amount.toFixed(2);
  }
}

var PFCalc = {
  calcCompound: calcCompound, calcEMI: calcEMI, calcEmergency: calcEmergency,
  calcRetirement: calcRetirement, calcMortgage: calcMortgage, calcNetWorth: calcNetWorth,
  calcDTI: calcDTI, calcROI: calcROI, calcSimpleInterest: calcSimpleInterest,
  calcInflation: calcInflation, calcSalary: calcSalary, calcDebtPayoff: calcDebtPayoff,
  formatCurrency: formatCurrency
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = PFCalc;
}
if (typeof window !== "undefined") {
  window.PFCalc = PFCalc;
}
