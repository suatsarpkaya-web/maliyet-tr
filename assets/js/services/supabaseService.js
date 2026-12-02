(function (root, factory) {
    const createBudgetCloudService = factory();

    if (typeof module !== "undefined" && module.exports) {
        module.exports = createBudgetCloudService;
    } else {
        root.BudgetCloudService = createBudgetCloudService(root.supabase, root.BudgetSupabaseConfig);
    }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
    return function createBudgetCloudService(supabaseSdk, config) {
        const client = supabaseSdk && typeof supabaseSdk.createClient === "function" &&
            config && config.url && config.publishableKey
            ? supabaseSdk.createClient(config.url, config.publishableKey, {
                auth: {
                    persistSession: true,
                    autoRefreshToken: true,
                    detectSessionInUrl: true
                }
            })
            : null;

        function requireClient() {
            if (!client) {
                throw new Error("Bulut hesabı başlatılamadı. Supabase bağlantı ayarlarını kontrol edin.");
            }
            return client;
        }

        async function unwrap(request) {
            const result = await request;
            if (result.error) throw new Error(result.error.message);
            return result.data;
        }

        async function getCurrentUser() {
            const result = await unwrap(requireClient().auth.getUser());
            if (!result.user) throw new Error("Bulut işlemi için önce giriş yapın.");
            return result.user;
        }

        return {
            isConfigured: Boolean(client),
            signUp(email, password) {
                return unwrap(requireClient().auth.signUp({ email, password }));
            },
            signIn(email, password) {
                return unwrap(requireClient().auth.signInWithPassword({ email, password }));
            },
            signOut() {
                return unwrap(requireClient().auth.signOut());
            },
            async getSession() {
                const result = await unwrap(requireClient().auth.getSession());
                return result.session;
            },
            onAuthStateChange(callback) {
                return requireClient().auth.onAuthStateChange((_event, session) => callback(session));
            },
            async saveBackup(data) {
                if (!data || data.schemaVersion !== 2) {
                    throw new Error("Yedek verisinin şeması geçersiz.");
                }
                const user = await getCurrentUser();
                await unwrap(requireClient().from("user_budget_data").upsert({
                    user_id: user.id,
                    data,
                    updated_at: new Date().toISOString()
                }, { onConflict: "user_id" }));
            },
            async loadBackup() {
                const user = await getCurrentUser();
                return unwrap(requireClient()
                    .from("user_budget_data")
                    .select("data, updated_at")
                    .eq("user_id", user.id)
                    .maybeSingle());
            },
            async deleteBackup() {
                const user = await getCurrentUser();
                await unwrap(requireClient()
                    .from("user_budget_data")
                    .delete()
                    .eq("user_id", user.id));
            }
        };
    };
}));
