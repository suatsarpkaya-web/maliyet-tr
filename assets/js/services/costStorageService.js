(function (root, factory) {
    const storage = factory(root);

    if (typeof module !== "undefined" && module.exports) {
        module.exports = storage;
    } else {
        root.MaliyetStorage = storage;
    }
}(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
    const STORAGE_KEY = "maliyet-tr-data";
    const SCHEMA_VERSION = 1;
    const MAX_ITEMS = 30;

    function isValidItem(item) {
        return item &&
            typeof item.name === "string" &&
            item.name.length <= 120 &&
            typeof item.amount === "number" &&
            Number.isFinite(item.amount) &&
            item.amount >= 0;
    }

    function isValidData(data) {
        return data &&
            data.schemaVersion === SCHEMA_VERSION &&
            Array.isArray(data.incomeItems) &&
            data.incomeItems.length <= MAX_ITEMS &&
            data.incomeItems.every(isValidItem) &&
            Array.isArray(data.expenseItems) &&
            data.expenseItems.length <= MAX_ITEMS &&
            data.expenseItems.every(isValidItem);
    }

    function load() {
        let serialized;
        try {
            serialized = root.localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            throw new Error("Bu tarayıcıda kayıtlar okunamadı: " + error.message);
        }

        if (serialized === null) return null;

        let data;
        try {
            data = JSON.parse(serialized);
        } catch (error) {
            throw new Error("Kayıtlı hesap okunamıyor. Mevcut kayıt değiştirilmedi.");
        }

        if (!isValidData(data)) {
            throw new Error("Kayıtlı hesap verisinin biçimi geçersiz. Mevcut kayıt değiştirilmedi.");
        }

        return data;
    }

    function save(data) {
        if (!isValidData(data)) {
            throw new Error("Hesap kaydedilemedi: en fazla 30 kalem ekleyin ve tutarları kontrol edin.");
        }

        try {
            root.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (error) {
            throw new Error("Hesap bu tarayıcıya kaydedilemedi: " + error.message);
        }
    }

    function clear() {
        try {
            root.localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            throw new Error("Hesap kaydı temizlenemedi: " + error.message);
        }
    }

    return { load, save, clear, MAX_ITEMS };
}));
