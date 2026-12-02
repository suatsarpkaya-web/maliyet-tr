const test = require("node:test");
const assert = require("node:assert/strict");
const {
    getMonthlySummary,
    getMonthlyTrend,
    getMonthlyComparison,
    getSavingsScenarios
} = require("../assets/js/services/reportingService");

const incomeItems = [
    { name: "Ekim maaşı", category: "Maaş", amount: 50000, date: "2026-10-01" },
    { name: "Kasım maaşı", category: "Maaş", amount: 50000, date: "2026-11-01" }
];
const expenseItems = [
    { name: "Kira", category: "Konut", amount: 20000, date: "2026-10-31", recurring: true },
    { name: "Market", category: "Market", amount: 5000, date: "2026-10-15" },
    { name: "Fatura", category: "Fatura", amount: 1000, date: "2026-11-10" }
];

test("summarizes monthly income, recurring expenses and top category", () => {
    const summary = getMonthlySummary(incomeItems, expenseItems, "2026-11");

    assert.equal(summary.income, 50000);
    assert.equal(summary.expense, 21000);
    assert.equal(summary.net, 29000);
    assert.equal(Number(summary.savingsRate.toFixed(1)), 58);
    assert.deepEqual(summary.topCategory, { category: "Konut", amount: 20000 });
});

test("builds a continuous 12-month trend, including months without transactions", () => {
    const trend = getMonthlyTrend(incomeItems, expenseItems, "2026-11");

    assert.equal(trend.length, 12);
    assert.equal(trend[0].month, "2025-12");
    assert.equal(trend[trend.length - 1].month, "2026-11");
    assert.equal(trend[0].income, 0);
});

test("compares the selected month with the previous month and handles zero baselines", () => {
    const comparison = getMonthlyComparison(incomeItems, expenseItems, "2026-11");

    assert.equal(comparison.previous.month, "2026-10");
    assert.equal(comparison.incomeChange.amount, 0);
    assert.equal(comparison.incomeChange.percentage, 0);
    assert.equal(comparison.expenseChange.amount, -4000);
    assert.equal(comparison.expenseChange.percentage, -4000 / 25000 * 100);

    const firstIncome = getMonthlyComparison([
        { name: "Maaş", category: "Maaş", amount: 1000, date: "2026-11-01" }
    ], [], "2026-11");
    assert.equal(firstIncome.incomeChange.percentage, null);
});

test("projects current, reduced-expense and increased-expense savings scenarios", () => {
    const projection = getSavingsScenarios(incomeItems, expenseItems, "2026-11");

    assert.equal(projection.months.length, 12);
    assert.equal(projection.months[0], "2026-12");
    assert.equal(projection.scenarios[0].values[11], 348000);
    assert.equal(projection.scenarios[1].values[11], 373200);
    assert.equal(projection.scenarios[2].values[11], 322800);
});
