(function (root, factory) {
    const calculations = factory();

    if (typeof module !== "undefined" && module.exports) {
        module.exports = calculations;
    } else {
        root.BudgetCalculations = calculations;
    }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
    function calculateTotals(incomeItems, expenseItems) {
        const income = incomeItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
        const expense = expenseItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
        const net = income - expense;

        return {
            income,
            expense,
            net,
            rate: income > 0 ? (net / income) * 100 : 0
        };
    }

    function calculateCategoryTotals(items) {
        return items.reduce((totals, item) => {
            const category = String(item.category || "");
            totals[category] = (totals[category] || 0) + (Number(item.amount) || 0);
            return totals;
        }, Object.create(null));
    }

    return { calculateTotals, calculateCategoryTotals };
}));
