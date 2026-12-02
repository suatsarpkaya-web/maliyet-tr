(function (root, factory) {
    const monthlyService = factory();

    if (typeof module !== "undefined" && module.exports) {
        module.exports = monthlyService;
    } else {
        root.BudgetMonthlyService = monthlyService;
    }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
    function getMonthEntries(items, month) {
        return items.reduce((entries, item, index) => {
            const itemMonth = item.date.slice(0, 7);
            const isRecurring = item.recurring === true;
            if (isRecurring ? itemMonth > month : itemMonth !== month) return entries;

            let displayDate = item.date;
            if (isRecurring && itemMonth < month) {
                const day = Number(item.date.slice(8, 10));
                const [year, monthNumber] = month.split("-").map(Number);
                const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
                displayDate = `${month}-${String(Math.min(day, lastDay)).padStart(2, "0")}`;
            }

            entries.push({
                item,
                index,
                displayDate,
                isRecurring,
                isRecurringProjection: isRecurring && itemMonth < month
            });
            return entries;
        }, []);
    }

    function getMonthRange(incomeItems, expenseItems, throughMonth) {
        const months = [...incomeItems, ...expenseItems]
            .map(item => item.date.slice(0, 7))
            .filter(month => month <= throughMonth);
        const firstMonth = months.length ? months.sort()[0] : throughMonth;
        const [firstYear, firstMonthNumber] = firstMonth.split("-").map(Number);
        const [endYear, endMonth] = throughMonth.split("-").map(Number);
        const endIndex = endYear * 12 + endMonth - 1;
        const startIndex = Math.max(firstYear * 12 + firstMonthNumber - 1, endIndex - 119);
        const result = [];
        let year = Math.floor(startIndex / 12);
        let month = startIndex % 12 + 1;

        while (year < endYear || (year === endYear && month <= endMonth)) {
            result.push(`${year}-${String(month).padStart(2, "0")}`);
            month += 1;
            if (month === 13) {
                month = 1;
                year += 1;
            }
        }

        return result;
    }

    function createCsv(incomeEntries, expenseEntries) {
        const escapeCell = value => {
            const text = String(value);
            return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
        };
        const rows = [
            ["Tür", "Kalem", "Kategori", "Tutar (₺)", "Tarih", "Tekrarlayan"],
            ...incomeEntries.map(entry => [
                "Gelir", entry.item.name, entry.item.category, entry.item.amount, entry.displayDate, "Hayır"
            ]),
            ...expenseEntries.map(entry => [
                "Gider", entry.item.name, entry.item.category, entry.item.amount, entry.displayDate,
                entry.isRecurring ? "Evet" : "Hayır"
            ])
        ];

        return "\uFEFF" + rows.map(row => row.map(escapeCell).join(",")).join("\r\n");
    }

    return { getMonthEntries, getMonthRange, createCsv };
}));
