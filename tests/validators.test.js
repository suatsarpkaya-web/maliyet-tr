const test = require("node:test");
const assert = require("node:assert/strict");
const { validateField } = require("../assets/js/utils/validators.js");

test("rejects empty names and invalid or negative amounts", () => {
    assert.equal(validateField("name", "  ").valid, false);
    assert.equal(validateField("amount", "").valid, false);
    assert.equal(validateField("amount", "-1").valid, false);
    assert.deepEqual(validateField("amount", "0"), { valid: true, value: 0 });
});

test("accepts valid dates and rejects impossible calendar dates", () => {
    assert.deepEqual(validateField("date", "2026-12-03"), { valid: true, value: "2026-12-03" });
    assert.equal(validateField("date", "2026-02-30").valid, false);
});
