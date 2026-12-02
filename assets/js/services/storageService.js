(function (root, factory) {
    const storage = factory(root);

    if (typeof module !== "undefined" && module.exports) {
        module.exports = storage;
    } else {
        root.BudgetStorage = storage;
    }
}(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
    const STORAGE_KEY = "istanbul-butce-data";
    const SCHEMA_VERSION = 2;
    const DEFAULT_DATA = {
        incomeCategories: [],
        expenseCategories: [],
        monthlyBudgets: {},
        savingsGoals: {}
    };

    function isValidDate(value) {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
        if (!match) return false;
        const date = new Date(Date.UTC(
            Number(match[1]),
            Number(match[2]) - 1,
            Number(match[3])
        ));
        return date.getUTCFullYear() === Number(match[1]) &&
            date.getUTCMonth() === Number(match[2]) - 1 &&
            date.getUTCDate() === Number(match[3]);
    }

    function isValidItem(item) {
        return item &&
            typeof item.name === "string" &&
            item.name.trim().length > 0 &&
            typeof item.category === "string" &&
            item.category.length > 0 &&
            typeof item.amount === "number" &&
            Number.isFinite(item.amount) &&
            item.amount >= 0 &&
            typeof item.date === "string" &&
            isValidDate(item.date) &&
            (item.recurring === undefined || typeof item.recurring === "boolean");
    }

    function isRecord(value) {
        return value !== null && typeof value === "object" && !Array.isArray(value);
    }

    function isValidMonth(month) {
        return /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
    }

    function isValidCategories(categories) {
        return Array.isArray(categories) &&
            categories.every(category => typeof category === "string" && category.trim().length > 0) &&
            new Set(categories).size === categories.length;
    }

    function isValidMonthlyBudgets(budgets) {
        return isRecord(budgets) && Object.entries(budgets).every(([month, budget]) =>
            isValidMonth(month) &&
            isRecord(budget) &&
            (budget.totalLimit === null ||
                (typeof budget.totalLimit === "number" && Number.isFinite(budget.totalLimit) && budget.totalLimit >= 0)) &&
            isRecord(budget.categoryLimits) &&
            Object.entries(budget.categoryLimits).every(([category, limit]) =>
                category.length > 0 && typeof limit === "number" && Number.isFinite(limit) && limit >= 0
            )
        );
    }

    function isValidSavingsGoals(goals) {
        return isRecord(goals) && Object.entries(goals).every(([month, goal]) =>
            isValidMonth(month) && typeof goal === "number" && Number.isFinite(goal) && goal >= 0
        );
    }

    function load() {
        let serialized;
        try {
            serialized = root.localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            throw new Error("Tarayıcı depolaması okunamadı: " + error.message);
        }

        if (serialized === null) return null;

        let data;
        try {
            data = JSON.parse(serialized);
        } catch (error) {
            throw new Error("Kayıtlı bütçe verisi okunamıyor. Kayıt değiştirilmedi.");
        }

        if (!data || ![1, SCHEMA_VERSION].includes(data.schemaVersion) ||
            !Array.isArray(data.incomeItems) || !Array.isArray(data.expenseItems) ||
            !data.incomeItems.every(isValidItem) || !data.expenseItems.every(isValidItem) ||
            (data.activeProfile !== null && typeof data.activeProfile !== "string")) {
            throw new Error("Kayıtlı bütçe verisinin biçimi geçersiz. Kayıt değiştirilmedi.");
        }

        if (data.schemaVersion === 1) {
            return {
                ...DEFAULT_DATA,
                ...data,
                schemaVersion: SCHEMA_VERSION,
                needsMigration: true,
                incomeItems: data.incomeItems.map(item => ({ ...item, recurring: false })),
                expenseItems: data.expenseItems.map(item => ({ ...item, recurring: false }))
            };
        }

        if (!isValidCategories(data.incomeCategories) ||
            !isValidCategories(data.expenseCategories) ||
            !isValidMonthlyBudgets(data.monthlyBudgets) ||
            !isValidSavingsGoals(data.savingsGoals)) {
            throw new Error("Kayıtlı bütçe ayarlarının biçimi geçersiz. Kayıt değiştirilmedi.");
        }

        return data;
    }

    function save(data) {
        if (!data || (data.activeProfile !== null && typeof data.activeProfile !== "string") ||
            !Array.isArray(data.incomeItems) || !Array.isArray(data.expenseItems) ||
            !data.incomeItems.every(isValidItem) || !data.expenseItems.every(isValidItem) ||
            !isValidCategories(data.incomeCategories) || !isValidCategories(data.expenseCategories) ||
            !isValidMonthlyBudgets(data.monthlyBudgets) || !isValidSavingsGoals(data.savingsGoals)) {
            throw new Error("Bütçe verisi kaydedilemedi: kayıt biçimi geçersiz.");
        }

        const record = {
            schemaVersion: SCHEMA_VERSION,
            activeProfile: data.activeProfile,
            incomeItems: data.incomeItems,
            expenseItems: data.expenseItems,
            incomeCategories: data.incomeCategories,
            expenseCategories: data.expenseCategories,
            monthlyBudgets: data.monthlyBudgets,
            savingsGoals: data.savingsGoals
        };

        try {
            root.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
        } catch (error) {
            throw new Error("Bütçe verisi kaydedilemedi: " + error.message);
        }
    }

    function clear() {
        try {
            root.localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            throw new Error("Kayıtlı bütçe verisi silinemedi: " + error.message);
        }
    }

    return { load, save, clear };
}));
