(function (root, factory) {
    const validators = factory();

    if (typeof module !== "undefined" && module.exports) {
        module.exports = validators;
    } else {
        root.BudgetValidators = validators;
    }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
    function validateField(field, value) {
        if (field === "name") {
            const name = String(value).trim();
            return name
                ? { valid: true, value: name }
                : { valid: false, message: "Kalem adı boş bırakılamaz." };
        }

        if (field === "category") {
            const category = String(value);
            return category
                ? { valid: true, value: category }
                : { valid: false, message: "Bir kategori seçin." };
        }

        if (field === "amount") {
            const amount = String(value).trim() === "" ? NaN : Number(value);
            return Number.isFinite(amount) && amount >= 0
                ? { valid: true, value: amount }
                : { valid: false, message: "Tutar sıfır veya daha büyük geçerli bir sayı olmalıdır." };
        }

        if (field === "date") {
            const date = String(value);
            const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
            if (!match) return { valid: false, message: "Geçerli bir tarih seçin." };

            const parsedDate = new Date(Date.UTC(
                Number(match[1]),
                Number(match[2]) - 1,
                Number(match[3])
            ));
            const valid = parsedDate.getUTCFullYear() === Number(match[1]) &&
                parsedDate.getUTCMonth() === Number(match[2]) - 1 &&
                parsedDate.getUTCDate() === Number(match[3]);

            return valid
                ? { valid: true, value: date }
                : { valid: false, message: "Geçerli bir tarih seçin." };
        }

        return { valid: false, message: "Bu alan doğrulanamadı." };
    }

    return { validateField };
}));
