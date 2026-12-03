const test = require("node:test");
const assert = require("node:assert/strict");
const { createMarkdown, createCombinedMarkdown } = require("../assets/js/services/reportExportService.js");

const formatMoney = amount => `${amount.toFixed(2)} ₺`;

test("builds a month-specific report with separate named income and expense items", () => {
    const markdown = createMarkdown({
        month: "Aralık 2026",
        generatedAt: "03.12.2026 10:00",
        totals: { income: 15000, expense: 4000, net: 11000 },
        incomeItems: [{ name: "Daire satışı", amount: 15000 }],
        expenseItems: [{ name: "Beton", amount: 2500 }, { name: "İşçilik", amount: 1500 }]
    }, formatMoney);

    assert.match(markdown, /Maliyet-TR — Aralık 2026/);
    assert.match(markdown, /\| Daire satışı \| 15000\.00 ₺ \| %100\.0 \|/);
    assert.match(markdown, /\| Beton \| 2500\.00 ₺ \| %62\.5 \|/);
    assert.match(markdown, /\| İşçilik \| 1500\.00 ₺ \| %37\.5 \|/);
    assert.match(markdown, /\| Net fark \| 11000\.00 ₺ \|/);
});

test("escapes Markdown table delimiters and labels empty sections", () => {
    const markdown = createMarkdown({
        month: "Ocak 2027",
        totals: { income: 0, expense: 0, net: 0 },
        incomeItems: [{ name: "Satış | hizmet\npaketi", amount: 0 }],
        expenseItems: []
    }, formatMoney);

    assert.match(markdown, /Satış \\\| hizmet paketi/);
    assert.match(markdown, /_Kalem girilmedi_/);
});

test("combines reports for multiple months into one Markdown document", () => {
    const markdown = createCombinedMarkdown([
        {
            month: "Ocak 2027",
            totals: { income: 1000, expense: 400, net: 600 },
            incomeItems: [{ name: "Satış", amount: 1000 }],
            expenseItems: [{ name: "Malzeme", amount: 400 }]
        },
        {
            month: "Şubat 2027",
            totals: { income: 1500, expense: 500, net: 1000 },
            incomeItems: [{ name: "Satış", amount: 1500 }],
            expenseItems: [{ name: "Kira", amount: 500 }]
        }
    ], formatMoney);

    assert.match(markdown, /Maliyet-TR — Ocak 2027/);
    assert.match(markdown, /Maliyet-TR — Şubat 2027/);
    assert.match(markdown, /---\n\n# Maliyet-TR/);
});

test("rejects malformed report data instead of creating a success-shaped file", () => {
    assert.throws(() => createMarkdown({ month: "Ocak 2027" }, formatMoney), /veriler eksik/);
    assert.throws(() => createCombinedMarkdown([], formatMoney), /en az bir ay gerekli/);
});
