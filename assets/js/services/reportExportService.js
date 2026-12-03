(function (root, factory) {
    const reportExports = factory();

    if (typeof module !== "undefined" && module.exports) {
        module.exports = reportExports;
    } else {
        root.MaliyetReportExports = reportExports;
    }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
    function escapeMarkdownCell(value) {
        return String(value)
            .replace(/\\/g, "\\\\")
            .replace(/\|/g, "\\|")
            .replace(/\r?\n/g, " ");
    }

    function createMarkdown(report, formatMoney) {
        if (!report || typeof report.month !== "string" ||
            !report.totals || !Array.isArray(report.incomeItems) ||
            !Array.isArray(report.expenseItems) || typeof formatMoney !== "function") {
            throw new Error("Markdown raporu için gerekli veriler eksik.");
        }

        const formatRows = (items, total) => items.length
            ? items.map(item => {
                if (!item || typeof item.name !== "string" ||
                    typeof item.amount !== "number" || !Number.isFinite(item.amount)) {
                    throw new Error("Rapor kaleminin adı veya tutarı geçersiz.");
                }
                const share = total > 0 ? ((item.amount / total) * 100).toFixed(1) : "0.0";
                return `| ${escapeMarkdownCell(item.name)} | ${formatMoney(item.amount)} | %${share} |`;
            })
            : ["| _Kalem girilmedi_ | — | — |"];

        const generatedAt = typeof report.generatedAt === "string" ? report.generatedAt : "";
        const incomeRows = formatRows(report.incomeItems, report.totals.income);
        const expenseRows = formatRows(report.expenseItems, report.totals.expense);

        return [
            `# Maliyet-TR — ${escapeMarkdownCell(report.month)}`,
            "",
            generatedAt ? `Oluşturulma: ${escapeMarkdownCell(generatedAt)}` : "",
            "",
            "## Özet",
            "",
            "| Gösterge | Tutar |",
            "| --- | ---: |",
            `| Toplam gelir | ${formatMoney(report.totals.income)} |`,
            `| Toplam gider | ${formatMoney(report.totals.expense)} |`,
            `| Net fark | ${formatMoney(report.totals.net)} |`,
            "",
            "## Gelir kalemleri",
            "",
            "| Kalem adı | Tutar | Gelir payı |",
            "| --- | ---: | ---: |",
            ...incomeRows,
            "",
            "## Gider kalemleri",
            "",
            "| Kalem adı | Tutar | Gider payı |",
            "| --- | ---: | ---: |",
            ...expenseRows,
            ""
        ].join("\n");
    }

    function createCombinedMarkdown(reports, formatMoney) {
        if (!Array.isArray(reports) || reports.length === 0) {
            throw new Error("Birleşik Markdown raporu için en az bir ay gerekli.");
        }
        return reports
            .map(report => createMarkdown(report, formatMoney))
            .join("\n\n---\n\n");
    }

    return { createMarkdown, createCombinedMarkdown };
}));
