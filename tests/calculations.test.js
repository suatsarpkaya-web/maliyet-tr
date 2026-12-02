const test = require("node:test");
const assert = require("node:assert/strict");
const {
    calculateCategoryTotals,
    calculateTotals
} = require("../assets/js/utils/calculations.js");

test("calculates a positive monthly balance and savings rate", () => {
    assert.deepEqual(
        calculateTotals([{ amount: 50000 }], [{ amount: 30000 }]),
        { income: 50000, expense: 30000, net: 20000, rate: 40 }
    );
});

test("reports a deficit and handles zero income without dividing by zero", () => {
    assert.deepEqual(
        calculateTotals([], [{ amount: 10000 }]),
        { income: 0, expense: 10000, net: -10000, rate: 0 }
    );
});

test("aggregates repeated categories and safely handles prototype-like names", () => {
    const totals = calculateCategoryTotals([
        { category: "Market", amount: 100 },
        { category: "Market", amount: 50 },
        { category: "__proto__", amount: 25 }
    ]);

    assert.equal(totals.Market, 150);
    assert.equal(totals["__proto__"], 25);
});
