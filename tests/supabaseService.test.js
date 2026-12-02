const test = require("node:test");
const assert = require("node:assert/strict");
const createBudgetCloudService = require("../assets/js/services/supabaseService");

function createHarness() {
    const calls = [];
    const client = {
        auth: {
            getUser: async () => ({ data: { user: { id: "user-1" } }, error: null }),
            getSession: async () => ({ data: { session: { user: { id: "user-1" } } }, error: null }),
            signUp: async credentials => {
                calls.push(["signUp", credentials]);
                return { data: { session: null }, error: null };
            },
            signInWithPassword: async credentials => {
                calls.push(["signIn", credentials]);
                return { data: { session: { user: { id: "user-1" } } }, error: null };
            },
            signOut: async () => ({ data: {}, error: null }),
            onAuthStateChange: callback => ({ data: { subscription: { callback } } })
        },
        from(table) {
            calls.push(["from", table]);
            return {
                upsert: async (record, options) => {
                    calls.push(["upsert", record, options]);
                    return { data: null, error: null };
                },
                select(columns) {
                    calls.push(["select", columns]);
                    return {
                        eq(column, value) {
                            calls.push(["eq", column, value]);
                            return {
                                maybeSingle: async () => ({
                                    data: {
                                        data: calls.find(([name]) => name === "upsert")?.[1].data ?? { schemaVersion: 2 },
                                        updated_at: "2026-12-01T00:00:00Z"
                                    },
                                    error: null
                                })
                            };
                        }
                    };
                },
                delete() {
                    return {
                        eq: async (column, value) => {
                            calls.push(["delete", column, value]);
                            return { data: null, error: null };
                        }
                    };
                }
            };
        }
    };
    const sdk = {
        createClient(url, key, options) {
            calls.push(["createClient", url, key, options]);
            return client;
        }
    };
    return { calls, sdk };
}

test("does not initialize without a public Supabase configuration", async () => {
    const service = createBudgetCloudService(null, null);

    assert.equal(service.isConfigured, false);
    await assert.rejects(service.getSession(), /bağlantı ayarlarını kontrol edin/);
});

test("uses Supabase Auth for registration and password sign-in", async () => {
    const { calls, sdk } = createHarness();
    const service = createBudgetCloudService(sdk, {
        url: "https://example.supabase.co",
        publishableKey: "sb_publishable_test"
    });

    await service.signUp("user@example.com", "password-123");
    await service.signIn("user@example.com", "password-123");

    assert.equal(service.isConfigured, true);
    assert.deepEqual(calls.filter(([name]) => name === "signUp")[0][1], {
        email: "user@example.com",
        password: "password-123"
    });
    assert.deepEqual(calls.filter(([name]) => name === "signIn")[0][1], {
        email: "user@example.com",
        password: "password-123"
    });
});

test("scopes backup create, read and delete operations to the authenticated user", async () => {
    const { calls, sdk } = createHarness();
    const service = createBudgetCloudService(sdk, {
        url: "https://example.supabase.co",
        publishableKey: "sb_publishable_test"
    });
    const payload = { schemaVersion: 2, incomeItems: [], expenseItems: [] };

    await service.saveBackup(payload);
    const backup = await service.loadBackup();
    await service.deleteBackup();

    assert.deepEqual(backup.data, payload);
    assert.ok(calls.some(([name, record, options]) =>
        name === "upsert" && record.user_id === "user-1" && options.onConflict === "user_id"
    ));
    assert.ok(calls.some(([name, column, value]) => name === "eq" && column === "user_id" && value === "user-1"));
    assert.ok(calls.some(([name, column, value]) => name === "delete" && column === "user_id" && value === "user-1"));
});

test("surfaces API errors and rejects incompatible backup schemas", async () => {
    const { sdk } = createHarness();
    const service = createBudgetCloudService(sdk, {
        url: "https://example.supabase.co",
        publishableKey: "sb_publishable_test"
    });

    await assert.rejects(service.saveBackup({ schemaVersion: 1 }), /şeması geçersiz/);

    const failingService = createBudgetCloudService({
        createClient() {
            return {
                auth: {
                    getUser: async () => ({ data: { user: null }, error: { message: "Auth API unavailable" } })
                }
            };
        }
    }, {
        url: "https://example.supabase.co",
        publishableKey: "sb_publishable_test"
    });
    await assert.rejects(failingService.loadBackup(), /Auth API unavailable/);
});
