const test = require("node:test");
const assert = require("node:assert/strict");
const storage = require("../assets/js/services/costStorageService.js");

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

test("saves and restores income and expense rows, including blank draft rows", () => {
    global.localStorage = createMemoryStorage();
    const data = {
        schemaVersion: 1,
        incomeItems: [{ name: "Satış geliri", amount: 12500.5 }, { name: "", amount: 0 }],
        expenseItems: [{ name: "Malzeme", amount: 3200 }]
    };

    storage.save(data);
    assert.deepEqual(storage.load(), data);
    storage.clear();
    assert.equal(storage.load(), null);
    delete global.localStorage;
});

test("rejects more than 30 rows without overwriting the saved account", () => {
    let writes = 0;
    global.localStorage = {
        getItem() { return null; },
        setItem() { writes += 1; },
        removeItem() {}
    };

    assert.throws(() => storage.save({
        schemaVersion: 1,
        incomeItems: [],
        expenseItems: Array.from({ length: 31 }, () => ({ name: "Gider", amount: 1 }))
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
