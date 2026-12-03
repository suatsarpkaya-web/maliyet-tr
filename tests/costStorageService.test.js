const test = require("node:test");
const assert = require("node:assert/strict");
const storage = require("../assets/js/services/costStorageService.js");

function createMemoryStorage(initialValue = null) {
    let value = initialValue;
    return {
        getItem() {
            return value;
        },
        setItem(_key, nextValue) {
            value = nextValue;
        },
        removeItem() {
            value = null;
        }
    };
}

test("saves and restores independent month records", () => {
    global.localStorage = createMemoryStorage();
    const data = {
        schemaVersion: 2,
        selectedMonth: "2027-01",
        months: {
            "2026-12": {
                incomeItems: [{ name: "Aralık satışı", amount: 12500.5 }, { name: "", amount: 0 }],
                expenseItems: [{ name: "Malzeme", amount: 3200 }]
            },
            "2027-01": {
                incomeItems: [{ name: "Ocak satışı", amount: 8000 }],
                expenseItems: [{ name: "İşçilik", amount: 4200 }]
            }
        }
    };

    storage.save(data);
    assert.deepEqual(storage.load(), data);
    storage.clear();
    assert.equal(storage.load(), null);
    delete global.localStorage;
});

test("migrates version-one rows into the current month", () => {
    global.localStorage = createMemoryStorage(JSON.stringify({
        schemaVersion: 1,
        incomeItems: [{ name: "Satış", amount: 2500 }],
        expenseItems: [{ name: "Malzeme", amount: 900 }]
    }));

    const migrated = storage.load();
    const currentMonth = new Date();
    const expectedMonth = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, "0")}`;

    assert.equal(migrated.schemaVersion, 2);
    assert.equal(migrated.selectedMonth, expectedMonth);
    assert.equal(migrated.months[expectedMonth].incomeItems[0].name, "Satış");
    assert.equal(migrated.months[expectedMonth].expenseItems[0].name, "Malzeme");
    assert.equal(migrated.needsMigration, true);
    delete global.localStorage;
});

test("rejects more than 30 rows in a month without overwriting the saved account", () => {
    let writes = 0;
    global.localStorage = {
        getItem() { return null; },
        setItem() { writes += 1; },
        removeItem() {}
    };

    assert.throws(() => storage.save({
        schemaVersion: 2,
        selectedMonth: "2026-12",
        months: {
            "2026-12": {
                incomeItems: [],
                expenseItems: Array.from({ length: 31 }, () => ({ name: "Gider", amount: 1 }))
            }
        }
    }), /en fazla 30 kalem/);
    assert.equal(writes, 0);
    delete global.localStorage;
});

test("rejects corrupt stored data without deleting or overwriting it", () => {
    const original = "{not-json";
    global.localStorage = {
        getItem() { return original; },
        setItem() { assert.fail("Corrupt data must not be overwritten"); },
        removeItem() { assert.fail("Corrupt data must not be deleted"); }
    };

    assert.throws(() => storage.load(), /Kayıtlı hesap okunamıyor/);
    delete global.localStorage;
});
