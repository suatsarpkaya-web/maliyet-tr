const test = require("node:test");
const assert = require("node:assert/strict");
const { createCsv, getMonthEntries, getMonthRange } = require("../assets/js/services/monthlyService.js");

test("filters entries by month and projects recurring expenses to the selected month", () => {
    const items = [
        { name: "Tek seferlik", category: "Diğer", amount: 10, date: "2026-01-02" },
        { name: "Kira", category: "Konut/Kira", amount: 100, date: "2026-01-31", recurring: true },
        { name: "Gelecek", category: "Diğer", amount: 20, date: "2026-03-01", recurring: true }
    ];

    const entries = getMonthEntries(items, "2026-02");
    assert.equal(entries.length, 1);
    assert.equal(entries[0].item.name, "Kira");
    assert.equal(entries[0].displayDate, "2026-02-28");
    assert.equal(entries[0].isRecurringProjection, true);
});

test("creates a continuous month range through the selected month", () => {
    assert.deepEqual(
        getMonthRange([{ date: "2026-11-03" }], [], "2027-01"),
        ["2026-11", "2026-12", "2027-01"]
    );
});

test("exports filtered records as escaped UTF-8 CSV", () => {
    const csv = createCsv([], [{
        item: { name: 'Kira, "Merkez"', category: "Konut/Kira", amount: 15000 },
        displayDate: "2026-12-03",
        isRecurring: true
    }]);

    assert.match(csv, /^\uFEFFTür,Kalem/);
    assert.match(csv, /"Kira, ""Merkez"""/);
    assert.match(csv, /2026-12-03,Evet/);
});
