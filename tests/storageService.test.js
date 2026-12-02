const test = require("node:test");
const assert = require("node:assert/strict");
const storage = require("../assets/js/services/storageService.js");

function createMemoryStorage() {
    const values = new Map();
    return {
        getItem(key) {
            return values.has(key) ? values.get(key) : null;
        },
        setItem(key, value) {
            values.set(key, value);
        },
        removeItem(key) {
            values.delete(key);
        }
    };
}

test("saves and restores versioned budget data", () => {
    global.localStorage = createMemoryStorage();
    const data = {
        activeProfile: "standart",
        incomeItems: [{ name: "Maaş", category: "Maaş", amount: 50000, date: "2026-12-03" }],
        expenseItems: [],
        incomeCategories: ["Ek İş"],
        expenseCategories: ["Evcil Hayvan"],
        monthlyBudgets: { "2026-12": { totalLimit: 30000, categoryLimits: { Market: 5000 } } },
        savingsGoals: { "2026-12": 10000 }
    };

    storage.save(data);
    assert.deepEqual(storage.load(), { schemaVersion: 2, ...data });
    storage.clear();
    assert.equal(storage.load(), null);
    delete global.localStorage;
});

test("migrates valid version-one records and preserves their contents", () => {
    const data = {
        schemaVersion: 1,
        activeProfile: "standart",
        incomeItems: [],
        expenseItems: [{ name: "Kira", category: "Konut/Kira", amount: 10000, date: "2026-12-03" }]
    };
    global.localStorage = {
        getItem() { return JSON.stringify(data); },
        setItem() {},
        removeItem() {}
    };

    const migrated = storage.load();
    assert.equal(migrated.schemaVersion, 2);
    assert.equal(migrated.needsMigration, true);
    assert.equal(migrated.expenseItems[0].name, "Kira");
    assert.equal(migrated.expenseItems[0].recurring, false);
    assert.deepEqual(migrated.monthlyBudgets, {});
    delete global.localStorage;
});

test("rejects malformed stored data without overwriting it", () => {
    const original = "{not-json";
    global.localStorage = {
        getItem() { return original; },
        setItem() { assert.fail("Malformed data must not be overwritten"); },
        removeItem() {}
    };

    assert.throws(() => storage.load(), /Kayıtlı bütçe verisi okunamıyor/);
    delete global.localStorage;
});
