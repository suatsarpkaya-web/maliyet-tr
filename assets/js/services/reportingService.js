(function (root, factory) {
    const monthlyService = typeof module !== "undefined" && module.exports
        ? require("./monthlyService")
        : root.BudgetMonthlyService;
    const reportingService = factory(monthlyService);

    if (typeof module !== "undefined" && module.exports) {
        module.exports = reportingService;
    } else {
        root.BudgetReportingService = reportingService;
    }
}(typeof globalThis !== "undefined" ? globalThis : this, function (monthlyService) {
    function getMonthSequence(throughMonth, count) {
        const [year, month] = throughMonth.split("-").map(Number);
        const endIndex = year * 12 + month - 1;
        const monthCount = Number.isInteger(count) && count > 0 ? count : 12;

        return Array.from({ length: monthCount }, (_, index) => {
            const monthIndex = endIndex - monthCount + index + 1;
            const sequenceYear = Math.floor(monthIndex / 12);
            const sequenceMonth = monthIndex % 12 + 1;
            return `${sequenceYear}-${String(sequenceMonth).padStart(2, "0")}`;
        });
    }

    function getMonthlySummary(incomeItems, expenseItems, month) {
        const incomeEntries = monthlyService.getMonthEntries(incomeItems, month);
        const expenseEntries = monthlyService.getMonthEntries(expenseItems, month);
        const income = incomeEntries.reduce((total, entry) => total + (Number(entry.item.amount) || 0), 0);
        const expense = expenseEntries.reduce((total, entry) => total + (Number(entry.item.amount) || 0), 0);
        const categories = Object.create(null);

        expenseEntries.forEach(({ item }) => {
            const category = String(item.category || "");
            categories[category] = (categories[category] || 0) + (Number(item.amount) || 0);
        });

        let topCategory = null;
        Object.entries(categories).forEach(([category, amount]) => {
            if (!topCategory || amount > topCategory.amount) topCategory = { category, amount };
        });

        return {
            month,
            income,
            expense,
            net: income - expense,
            savingsRate: income > 0 ? ((income - expense) / income) * 100 : 0,
            topCategory
        };
    }

    function getMonthlyTrend(incomeItems, expenseItems, throughMonth, count = 12) {
        return getMonthSequence(throughMonth, count)
            .map(month => getMonthlySummary(incomeItems, expenseItems, month));
    }

    function getPreviousMonth(month) {
        const [year, monthNumber] = month.split("-").map(Number);
        const previous = monthNumber === 1
            ? [year - 1, 12]
            : [year, monthNumber - 1];
        return `${previous[0]}-${String(previous[1]).padStart(2, "0")}`;
    }

    function addMonths(month, offset) {
        const [year, monthNumber] = month.split("-").map(Number);
        const monthIndex = year * 12 + monthNumber - 1 + offset;
        const resultYear = Math.floor(monthIndex / 12);
        const resultMonth = monthIndex % 12 + 1;
        return `${resultYear}-${String(resultMonth).padStart(2, "0")}`;
    }

    function getChange(current, previous) {
        const amount = current - previous;
        return {
            amount,
            percentage: previous === 0
                ? (current === 0 ? 0 : null)
                : (amount / Math.abs(previous)) * 100
        };
    }

    function getMonthlyComparison(incomeItems, expenseItems, month) {
        const previousMonth = getPreviousMonth(month);
        const current = getMonthlySummary(incomeItems, expenseItems, month);
        const previous = getMonthlySummary(incomeItems, expenseItems, previousMonth);

        return {
            current,
            previous,
            incomeChange: getChange(current.income, previous.income),
            expenseChange: getChange(current.expense, previous.expense),
            netChange: getChange(current.net, previous.net)
        };
    }

    function getSavingsScenarios(incomeItems, expenseItems, throughMonth, count = 12) {
        const summary = getMonthlySummary(incomeItems, expenseItems, throughMonth);
        const monthCount = Number.isInteger(count) && count > 0 ? count : 12;
        const months = getMonthSequence(addMonths(throughMonth, monthCount), monthCount);
        const monthlySavings = [
            { label: "Mevcut düzen", amount: summary.net },
            { label: "Giderler %10 azalır", amount: summary.income - (summary.expense * 0.9) },
            { label: "Giderler %10 artar", amount: summary.income - (summary.expense * 1.1) }
        ];

        return {
            months,
            scenarios: monthlySavings.map(scenario => ({
                label: scenario.label,
                values: months.map((_, index) => Math.round(scenario.amount * (index + 1)))
            }))
        };
    }

    return {
        getMonthlySummary,
        getMonthlyTrend,
        getMonthlyComparison,
        getSavingsScenarios
    };
}));
