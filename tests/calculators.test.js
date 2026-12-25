"use strict";
/* Unit tests for calculators.js. Run: node tests/calculators.test.js */
var calc = require("../calculators.js");

var passed = 0, failed = 0;
function check(name, condition, detail) {
  if (condition) { passed++; console.log("PASS " + name); }
  else { failed++; console.log("FAIL " + name + (detail ? " | " + detail : "")); }
}
function near(actual, expected, tolerance) {
  return typeof actual === "number" && Math.abs(actual - expected) <= (tolerance || 0.01);
}

/* EMI */
check("EMI 100000 at 12% for 1 year is about 8884.88", near(calc.calcEMI(100000, 12, 1).emi, 8884.88, 0.01), String(calc.calcEMI(100000, 12, 1).emi));
check("EMI zero rate splits evenly", near(calc.calcEMI(12000, 0, 1).emi, 1000));
check("EMI zero principal is zero", near(calc.calcEMI(0, 10, 5).emi, 0));
check("EMI large loan stays finite", isFinite(calc.calcEMI(10000000, 7.5, 30).emi));
check("EMI decimal rate and term", near(calc.calcEMI(50000.5, 5.25, 2.5).months, 30));
check("EMI negative principal is invalid", calc.calcEMI(-100, 5, 1) === null);
check("EMI zero term is invalid", calc.calcEMI(1000, 5, 0) === null);
check("EMI NaN input is invalid", calc.calcEMI(NaN, 5, 1) === null);

/* Compound */
check("Compound 10000 at 12% monthly for 1 year is about 11268.25", near(calc.calcCompound(10000, 0, 12, 1).futureValue, 11268.25, 0.01), String(calc.calcCompound(10000, 0, 12, 1).futureValue));
check("Compound zero rate adds contributions only", near(calc.calcCompound(1000, 100, 0, 1).futureValue, 2200));
check("Compound zero years returns principal", near(calc.calcCompound(5000, 100, 8, 0).futureValue, 5000));
check("Compound interest equals future value minus contributions", (function () {
  var r = calc.calcCompound(10000, 500, 8, 10);
  return near(r.interest, r.futureValue - r.contributions, 0.001);
})());
check("Compound negative rate is invalid", calc.calcCompound(1000, 0, -1, 1) === null);

/* Mortgage */
check("Mortgage 300000 loan at 6% for 30 years is about 1798.65", near(calc.calcMortgage(375000, 75000, 6, 30).monthlyPayment, 1798.65, 0.01), String(calc.calcMortgage(375000, 75000, 6, 30).monthlyPayment));
check("Mortgage deposit above price is invalid", calc.calcMortgage(100000, 150000, 5, 20) === null);
check("Mortgage full deposit means zero payment", near(calc.calcMortgage(100000, 100000, 5, 20).monthlyPayment, 0));

/* Emergency fund, retirement, net worth */
check("Emergency fund target multiplies expenses by months", near(calc.calcEmergency(80000, 6, 20000).target, 480000));
check("Emergency fund months to save rounds up", calc.calcEmergency(1000, 3, 700).monthsToSave === 5);
check("Emergency fund no saving gives null months", calc.calcEmergency(1000, 3, 0).monthsToSave === null);
check("Retirement estimate grows with contributions", calc.calcRetirement(30, 60, 200000, 20000, 8).futureValue > 200000 + 20000 * 360);
check("Retirement age before current age is invalid", calc.calcRetirement(60, 30, 0, 100, 5) === null);
check("Net worth is assets minus liabilities", near(calc.calcNetWorth(200000, 60000).netWorth, 140000));
check("Net worth can be negative", near(calc.calcNetWorth(1000, 5000).netWorth, -4000));

/* DTI, ROI/CAGR, simple interest, inflation, salary */
check("DTI 500 of 5000 is 10 percent", near(calc.calcDTI(500, 5000).percent, 10, 0.001));
check("DTI zero income is invalid", calc.calcDTI(500, 0) === null);
check("CAGR 10000 to 20000 in 5 years is about 14.87 percent", near(calc.calcROI(10000, 20000, 5).cagrPercent, 14.87, 0.01), String(calc.calcROI(10000, 20000, 5).cagrPercent));
check("ROI doubling is 100 percent", near(calc.calcROI(10000, 20000, 5).roiPercent, 100, 0.001));
check("ROI loss is negative", calc.calcROI(10000, 8000, 2).roiPercent < 0);
check("Simple interest 10000 at 5% for 3 years is 1500", near(calc.calcSimpleInterest(10000, 5, 3).interest, 1500));
check("Inflation future cost compounds", near(calc.calcInflation(10000, 3, 10).futureCost, 13439.16, 0.5));
check("Inflation purchasing power falls", calc.calcInflation(10000, 3, 10).purchasingPower < 10000);
check("Salary hourly to annual", near(calc.calcSalary(25, 40, 52000).annualFromHourly, 52000));
check("Salary annual to hourly", near(calc.calcSalary(25, 40, 52000).hourlyFromAnnual, 25));
check("Salary zero hours is invalid", calc.calcSalary(25, 0, 52000) === null);

/* Debt payoff simulation */
var debts = [
  { balance: 3000, apr: 24, minPayment: 75 },
  { balance: 8000, apr: 12, minPayment: 160 },
  { balance: 15000, apr: 8, minPayment: 300 }
];
var snow = calc.calcDebtPayoff(debts, 200, "snowball");
var aval = calc.calcDebtPayoff(debts, 200, "avalanche");
check("Debt payoff snowball clears in finite months", snow !== null && snow.months > 0 && snow.months < 120, JSON.stringify(snow));
check("Debt payoff avalanche clears in finite months", aval !== null && aval.months > 0 && aval.months < 120, JSON.stringify(aval));
check("Avalanche interest is not higher than snowball", aval.totalInterest <= snow.totalInterest + 0.01,
  "snowball " + snow.totalInterest.toFixed(2) + " avalanche " + aval.totalInterest.toFixed(2));
check("Debt payoff with no debts is zero months", calc.calcDebtPayoff([], 100, "snowball").months === 0);
check("Debt payoff extra money shortens the term", calc.calcDebtPayoff(debts, 500, "avalanche").months < aval.months);
check("Debt payoff invalid method is rejected", calc.calcDebtPayoff(debts, 100, "random") === null);
check("Debt payoff negative balance is rejected", calc.calcDebtPayoff([{ balance: -5, apr: 10, minPayment: 10 }], 0, "snowball") === null);

/* Rounding and currency formatting */
check("Currency formatting USD has dollar sign and 2 decimals", calc.formatCurrency(1234.5, "USD").indexOf("$") !== -1 && calc.formatCurrency(1234.5, "USD").indexOf("1,234.50") !== -1, calc.formatCurrency(1234.5, "USD"));
check("Currency formatting GBP has pound sign", calc.formatCurrency(100, "GBP").indexOf("£") !== -1, calc.formatCurrency(100, "GBP"));
check("Currency formatting PKR mentions PKR or Rs", /PKR|Rs/.test(calc.formatCurrency(100, "PKR")), calc.formatCurrency(100, "PKR"));
check("Currency formatting invalid amount is empty", calc.formatCurrency(NaN, "USD") === "");
check("EMI rounds to cents cleanly", near(Math.round(calc.calcEMI(100000, 12, 1).emi * 100) / 100, 8884.88, 0.001));

console.log("");
console.log(passed + " passed, " + failed + " failed, " + (passed + failed) + " total");
process.exit(failed ? 1 : 0);
