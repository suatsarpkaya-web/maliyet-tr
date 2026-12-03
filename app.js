"use strict";

const MAX_ITEMS = window.MaliyetStorage.MAX_ITEMS;
const MAX_AMOUNT = 999999999999999;
const MIN_MONTH_YEAR = 2000;
const MAX_MONTH_YEAR = 2100;
const MONTH_NAMES = Array.from({ length: 12 }, (_unused, index) =>
    new Intl.DateTimeFormat("tr-TR", { month: "long", timeZone: "UTC" })
        .format(new Date(Date.UTC(2020, index, 1)))
);
const createEmptyItem = () => ({ name: "", amount: 0 });
const getCurrentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};
const isValidMonth = month => /^\d{4}-(0[1-9]|1[0-2])$/.test(month) &&
    Number(month.slice(0, 4)) >= MIN_MONTH_YEAR && Number(month.slice(0, 4)) <= MAX_MONTH_YEAR;
const formatMoney = value => new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 2
}).format(value || 0);
const formatCompactMoney = value => new Intl.NumberFormat("tr-TR", {
    notation: "compact",
    maximumFractionDigits: 1
}).format(value) + " ₺";
const escapeHtml = value => String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

let selectedMonth = getCurrentMonth();
let draftPickerMonth = selectedMonth;
let manualPickerMode = false;
let monthlyData = Object.create(null);
let incomeItems = [createEmptyItem()];
let expenseItems = [createEmptyItem()];
let storageErrorMessage = "";
let incomeChart = null;
let expenseChart = null;
const { calculateTotals } = window.BudgetCalculations;
const { createMarkdown, createCombinedMarkdown } = window.MaliyetReportExports;
let pendingReportType = null;

function showStorageStatus(message, isError = false) {
    const status = document.getElementById("storageStatus");
    status.textContent = message;
    status.classList.toggle("status-error", isError);
}

function showSessionStatus(message) {
    showStorageStatus(storageErrorMessage || message, Boolean(storageErrorMessage));
}

function getItems(type) {
    return type === "income" ? incomeItems : expenseItems;
}

function copyOrCreateItems(items) {
    return items && items.length
        ? items.map(item => ({ ...item }))
        : [createEmptyItem()];
}

function getNamedItems(items) {
    return items.filter(item => item.name.trim());
}

function renderRows(type) {
    const items = getItems(type);
    const body = document.getElementById(`${type}Body`);
    const label = type === "income" ? "Gelir" : "Gider";
    const placeholder = type === "income"
        ? "Örn. Ürün satışı, maaş, kira geliri"
        : "Örn. Malzeme, işçilik, kira, pasta maliyeti";

    body.innerHTML = items.map((item, index) => `
        <tr>
            <td>
                <label class="visually-hidden" for="${type}-name-${index}">${label} kalem adı ${index + 1}</label>
                <input id="${type}-name-${index}" class="item-input name-input" type="text" maxlength="120"
                    placeholder="${placeholder}" autocomplete="off" data-type="${type}" data-index="${index}" data-field="name"
                    value="${escapeHtml(item.name)}">
            </td>
            <td>
                <label class="visually-hidden" for="${type}-amount-${index}">${label} tutarı ${index + 1}, Türk lirası</label>
                <div class="amount-input-wrap"><span aria-hidden="true">₺</span>
                    <input id="${type}-amount-${index}" class="item-input amount-input" type="number" min="0" max="${MAX_AMOUNT}"
                        step="0.01" inputmode="decimal" placeholder="0" data-type="${type}" data-index="${index}" data-field="amount"
                        value="${item.amount === 0 ? "" : item.amount}">
                </div>
            </td>
            <td class="action-cell">
                <button class="remove-item-button" type="button" data-remove="${type}" data-index="${index}"
                    aria-label="${label} kalemini sil" title="Kalemi sil"><span aria-hidden="true">×</span></button>
            </td>
        </tr>
    `).join("");

    document.getElementById(`${type}Count`).textContent = `${items.length} / ${MAX_ITEMS}`;
    document.getElementById(type === "income" ? "addIncomeBtn" : "addExpenseBtn").disabled = items.length >= MAX_ITEMS;
}

function saveSessionState() {
    monthlyData[selectedMonth] = {
        incomeItems: incomeItems.map(item => ({ ...item })),
        expenseItems: expenseItems.map(item => ({ ...item }))
    };

    showSessionStatus("Değerler sekme açıkken korunur; sayfayı yenileyince sıfırlanır.");
}

function getMonthData(month) {
    if (month === selectedMonth) return { incomeItems, expenseItems };
    return monthlyData[month] || { incomeItems: [], expenseItems: [] };
}

function getMonthSummary(month) {
    const data = getMonthData(month);
    const incomes = getNamedItems(data.incomeItems);
    const expenses = getNamedItems(data.expenseItems);
    return {
        incomeItems: incomes,
        expenseItems: expenses,
        totals: calculateTotals(incomes, expenses),
        hasEntries: incomes.length > 0 || expenses.length > 0
    };
}

function formatMonth(month) {
    const [year, monthNumber] = month.split("-").map(Number);
    return new Intl.DateTimeFormat("tr-TR", {
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
}

function formatMonthName(monthNumber) {
    return MONTH_NAMES[monthNumber - 1];
}

function initializeMonthPicker() {
    const monthOptions = document.getElementById("monthOptions");
    MONTH_NAMES.forEach(name => {
        const option = document.createElement("option");
        option.value = name;
        monthOptions.appendChild(option);
    });

    const yearOptions = document.getElementById("yearOptions");
    const pickerYear = document.getElementById("pickerYear");
    for (let year = MIN_MONTH_YEAR; year <= MAX_MONTH_YEAR; year += 1) {
        const yearValue = String(year);
        const datalistOption = document.createElement("option");
        datalistOption.value = yearValue;
        yearOptions.appendChild(datalistOption);
        const selectOption = document.createElement("option");
        selectOption.value = yearValue;
        selectOption.textContent = yearValue;
        pickerYear.appendChild(selectOption);
    }

    const monthGrid = document.getElementById("monthGrid");
    MONTH_NAMES.forEach((name, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "month-option";
        button.dataset.month = String(index + 1).padStart(2, "0");
        button.setAttribute("aria-pressed", "false");
        button.textContent = name;
        monthGrid.appendChild(button);
    });
}

function syncMonthPicker() {
    document.getElementById("monthPickerValue").textContent = formatMonth(selectedMonth);
}

function renderPickerDraft(syncManualFields = true) {
    const [year, month] = draftPickerMonth.split("-").map(Number);
    const isCurrentMonth = draftPickerMonth === getCurrentMonth();
    document.getElementById("monthPickerPreview").textContent = formatMonth(draftPickerMonth);
    document.getElementById("pickerYear").value = String(year);
    document.getElementById("pickerPreviousMonthBtn").disabled =
        year === MIN_MONTH_YEAR && month === 1;
    document.getElementById("pickerNextMonthBtn").disabled =
        year === MAX_MONTH_YEAR && month === 12;

    document.querySelectorAll("#monthGrid .month-option").forEach(button => {
        const monthSelected = Number(button.dataset.month) === month;
        button.classList.toggle("is-selected", monthSelected);
        button.classList.toggle("is-current", isCurrentMonth && monthSelected);
        button.setAttribute("aria-pressed", String(monthSelected));
        if (isCurrentMonth && monthSelected) button.setAttribute("aria-current", "date");
        else button.removeAttribute("aria-current");
    });

    if (syncManualFields) {
        document.getElementById("manualMonthPicker").value = formatMonthName(month);
        document.getElementById("manualYearPicker").value = String(year);
    }
    document.getElementById("confirmMonthPickerBtn").disabled = false;
    document.getElementById("monthPickerError").textContent = "";
}

function openMonthPicker() {
    draftPickerMonth = selectedMonth;
    manualPickerMode = false;
    document.getElementById("monthPickerBrowse").hidden = false;
    document.getElementById("monthPickerManual").hidden = true;
    document.getElementById("toggleManualPicker").setAttribute("aria-pressed", "false");
    renderPickerDraft();
    document.getElementById("monthPickerPopover").hidden = false;
    document.getElementById("monthPickerTrigger").setAttribute("aria-expanded", "true");
    document.getElementById("pickerYear").focus();
}

function closeMonthPicker(confirmSelection = false, restoreFocus = true) {
    if (confirmSelection) {
        if (!isValidMonth(draftPickerMonth)) return;
        switchMonth(draftPickerMonth);
    }

    document.getElementById("monthPickerPopover").hidden = true;
    document.getElementById("monthPickerTrigger").setAttribute("aria-expanded", "false");
    manualPickerMode = false;
    if (restoreFocus) document.getElementById("monthPickerTrigger").focus();
}

function setPickerDraft(month) {
    if (!isValidMonth(month)) return;
    draftPickerMonth = month;
    renderPickerDraft();
}

function movePickerMonth(offset) {
    const [year, month] = draftPickerMonth.split("-").map(Number);
    const next = new Date(Date.UTC(year, month - 1 + offset, 1));
    const nextMonth = `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}`;
    if (isValidMonth(nextMonth)) setPickerDraft(nextMonth);
}

function updateManualPickerDraft() {
    const monthName = document.getElementById("manualMonthPicker").value.trim().toLocaleLowerCase("tr-TR");
    const year = document.getElementById("manualYearPicker").value.trim();
    const month = MONTH_NAMES.findIndex(name => name.toLocaleLowerCase("tr-TR") === monthName) + 1;
    const requestedMonth = month && /^\d{4}$/.test(year)
        ? `${year}-${String(month).padStart(2, "0")}`
        : "";

    if (!isValidMonth(requestedMonth)) {
        document.getElementById("confirmMonthPickerBtn").disabled = true;
        document.getElementById("monthPickerError").textContent =
            `Ay adını girin ve ${MIN_MONTH_YEAR}–${MAX_MONTH_YEAR} arasında bir yıl seçin.`;
        return;
    }

    draftPickerMonth = requestedMonth;
    renderPickerDraft(false);
}

function toggleManualPicker() {
    manualPickerMode = !manualPickerMode;
    const browse = document.getElementById("monthPickerBrowse");
    const manual = document.getElementById("monthPickerManual");
    const toggle = document.getElementById("toggleManualPicker");
    browse.hidden = manualPickerMode;
    manual.hidden = !manualPickerMode;
    toggle.setAttribute("aria-pressed", String(manualPickerMode));

    if (manualPickerMode) {
        document.getElementById("manualMonthPicker").focus();
        return;
    }

    renderPickerDraft();
    document.getElementById("pickerYear").focus();
}

function handleMonthGridClick(event) {
    const button = event.target.closest("[data-month]");
    if (!button) return;
    const year = draftPickerMonth.slice(0, 4);
    setPickerDraft(`${year}-${button.dataset.month}`);
}

function renderYearSummary() {
    const year = Number(selectedMonth.slice(0, 4));
    document.getElementById("yearSummaryHeading").textContent = `${year} aylık hesapları`;
    document.getElementById("annualSummaryRows").innerHTML = Array.from({ length: 12 }, (_unused, index) => {
        const month = `${year}-${String(index + 1).padStart(2, "0")}`;
        const summary = getMonthSummary(month);
        const totals = summary.totals;
        const selected = month === selectedMonth ? " class=\"selected-month\"" : "";
        const values = summary.hasEntries
            ? `<td>${formatMoney(totals.income)}</td><td>${formatMoney(totals.expense)}</td><td class="${totals.net >= 0 ? "amount-positive" : "amount-negative"}">${formatMoney(totals.net)}</td>`
            : '<td class="empty-month">—</td><td class="empty-month">—</td><td class="empty-month">—</td>';

        return `<tr${selected}>
            <th scope="row"><button class="month-link" type="button" data-month="${month}" aria-label="${escapeHtml(formatMonth(month))} ayını aç">${escapeHtml(formatMonthName(index + 1))}</button></th>
            ${values}
        </tr>`;
    }).join("");
}

function renderChart(type, items) {
    const isIncome = type === "income";
    const canvas = document.getElementById(`${type}Chart`);
    const holder = document.getElementById(`${type}ChartHolder`);
    const scroll = holder.parentElement;
    const empty = document.getElementById(`${type}ChartEmpty`);
    const namedItems = getNamedItems(items);
    const color = isIncome ? "#25815f" : "#dc6859";
    const chart = isIncome ? incomeChart : expenseChart;

    if (!window.Chart || namedItems.length === 0) {
        if (chart) chart.destroy();
        if (isIncome) incomeChart = null;
        else expenseChart = null;
        scroll.classList.add("d-none");
        empty.textContent = window.Chart
            ? `${isIncome ? "Gelir" : "Gider"} kalemlerini eklediğinde isimli grafiğin burada oluşur.`
            : "Grafik yüklenemedi. Kalem raporu ve toplamlar çalışmaya devam ediyor.";
        empty.classList.remove("d-none");
        return;
    }

    scroll.classList.remove("d-none");
    empty.classList.add("d-none");
    holder.style.height = `${Math.max(220, Math.min(1080, namedItems.length * 34))}px`;

    const labels = namedItems.map(item => item.name.trim());
    const values = namedItems.map(item => item.amount);
    if (chart) {
        chart.data.labels = labels;
        chart.data.datasets[0].data = values;
        chart.update();
        return;
    }

    const newChart = new window.Chart(canvas, {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: isIncome ? "Gelir" : "Gider",
                data: values,
                backgroundColor: color,
                borderRadius: 6,
                borderSkipped: false,
                maxBarThickness: 20
            }]
        },
        options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        title: context => context[0].label,
                        label: context => formatMoney(context.parsed.x)
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    border: { display: false },
                    grid: { color: "rgba(25, 50, 39, 0.08)" },
                    ticks: {
                        maxTicksLimit: 5,
                        callback: value => formatCompactMoney(value)
                    }
                },
                y: {
                    border: { display: false },
                    grid: { display: false },
                    ticks: {
                        autoSkip: false,
                        font: { size: 10 },
                        callback(value) {
                            const label = this.getLabelForValue(value);
                            return label.length > 28 ? `${label.slice(0, 27)}…` : label;
                        }
                    }
                }
            }
        }
    });

    if (isIncome) incomeChart = newChart;
    else expenseChart = newChart;
}

function renderReportTable(type, items, total) {
    const body = document.getElementById(`report${type === "income" ? "Income" : "Expense"}Rows`);
    const label = type === "income" ? "gelir" : "gider";
    if (items.length === 0) {
        body.innerHTML = `<tr><td class="empty-report-row" colspan="3">Bu ay ${label} kalemi girilmedi.</td></tr>`;
        return;
    }

    body.innerHTML = items.map(item => {
        const share = total > 0 ? (item.amount / total) * 100 : 0;
        return `<tr>
            <td>${escapeHtml(item.name.trim())}</td>
            <td class="report-amount">${formatMoney(item.amount)}</td>
            <td><span class="share-value">%${share.toFixed(1)}</span><span class="share-track"><span style="width:${Math.max(0, Math.min(100, share))}%"></span></span></td>
        </tr>`;
    }).join("");
}

function updateReport() {
    const summary = getMonthSummary(selectedMonth);
    const { incomeItems: incomes, expenseItems: expenses, totals } = summary;
    const hasEntries = summary.hasEntries;

    syncMonthPicker();
    document.getElementById("entryHeading").textContent = `${formatMonth(selectedMonth)} hesabı`;
    document.getElementById("reportMonthLabel").textContent = formatMonth(selectedMonth);
    document.getElementById("totalIncome").textContent = formatMoney(totals.income);
    document.getElementById("totalExpense").textContent = formatMoney(totals.expense);

    const net = document.getElementById("netTotal");
    net.textContent = formatMoney(totals.net);
    net.classList.toggle("net-positive", totals.net > 0);
    net.classList.toggle("net-negative", totals.net < 0);
    document.getElementById("netLabel").textContent = !hasEntries
        ? "Hesaplamaya hazır"
        : totals.net > 0 ? "Gelir giderden yüksek"
            : totals.net < 0 ? "Gider gelirden yüksek" : "Gelir ve gider eşit";

    document.getElementById("incomeLineSummary").textContent = `${incomes.length} kalem`;
    document.getElementById("expenseLineSummary").textContent = `${expenses.length} kalem`;

    const message = document.getElementById("reportMessage");
    if (!hasEntries) {
        message.textContent = "Kalemleri eklediğinde ayın sonucu burada görünür.";
        message.className = "report-message";
    } else if (totals.net > 0) {
        message.textContent = `Bu ay gelirlerin giderlerinden ${formatMoney(totals.net)} fazla.`;
        message.className = "report-message report-positive";
    } else if (totals.net < 0) {
        message.textContent = `Bu ay giderlerin gelirlerinden ${formatMoney(Math.abs(totals.net))} fazla.`;
        message.className = "report-message report-negative";
    } else {
        message.textContent = "Bu ay gelir ve giderlerin eşit.";
        message.className = "report-message";
    }

    renderChart("income", incomeItems);
    renderChart("expense", expenseItems);
    renderReportTable("income", incomes, totals.income);
    renderReportTable("expense", expenses, totals.expense);
    renderYearSummary();
}

function addItem(type) {
    const items = getItems(type);
    if (items.length >= MAX_ITEMS) return;
    items.push(createEmptyItem());
    renderRows(type);
    saveSessionState();
    updateReport();
    document.querySelector(`#${type}Body [data-index="${items.length - 1}"][data-field="name"]`).focus();
}

function bindList(type) {
    const body = document.getElementById(`${type}Body`);
    body.addEventListener("input", event => {
        const input = event.target.closest("[data-field][data-index]");
        if (!input) return;

        const item = getItems(type)[Number(input.dataset.index)];
        if (!item) return;
        if (input.dataset.field === "name") {
            item.name = input.value;
        } else {
            const amount = input.value === "" ? 0 : Number(input.value);
            if (!Number.isFinite(amount) || amount < 0 || amount > MAX_AMOUNT) {
                showStorageStatus("Tutar sıfır veya daha büyük, geçerli bir sayı olmalıdır.", true);
                return;
            }
            item.amount = amount;
        }

        saveSessionState();
        updateReport();
    });

    body.addEventListener("click", event => {
        const button = event.target.closest("[data-remove]");
        if (!button) return;

        const items = getItems(type);
        items.splice(Number(button.dataset.index), 1);
        if (items.length === 0) items.push(createEmptyItem());
        renderRows(type);
        saveSessionState();
        updateReport();
    });
}

function switchMonth(month) {
    if (!isValidMonth(month)) {
        syncMonthPicker();
        showStorageStatus("Geçerli bir ay seçin.", true);
        return;
    }
    if (month === selectedMonth) {
        syncMonthPicker();
        return;
    }

    saveSessionState();
    selectedMonth = month;
    const data = monthlyData[month];
    incomeItems = copyOrCreateItems(data && data.incomeItems);
    expenseItems = copyOrCreateItems(data && data.expenseItems);
    renderRows("income");
    renderRows("expense");
    updateReport();
    saveSessionState();
    showSessionStatus(`${formatMonth(month)} hesabı açıldı. Değerler yenilemeye kadar korunur.`);
}

function resetMonth() {
    if (!window.confirm(`${formatMonth(selectedMonth)} gelir ve gider kalemleri temizlensin mi? Diğer aylar bu sekme açıkken korunur.`)) return;
    incomeItems = [createEmptyItem()];
    expenseItems = [createEmptyItem()];
    delete monthlyData[selectedMonth];
    renderRows("income");
    renderRows("expense");
    saveSessionState();
    updateReport();
    showSessionStatus(`${formatMonth(selectedMonth)} temizlendi. Diğer aylar bu sekme açıkken korunur.`);
}

function getReportData(month = selectedMonth) {
    const data = getMonthData(month);
    const incomes = getNamedItems(data.incomeItems);
    const expenses = getNamedItems(data.expenseItems);
    return {
        month: formatMonth(month),
        monthKey: month,
        generatedAt: new Intl.DateTimeFormat("tr-TR", {
            dateStyle: "medium",
            timeStyle: "short"
        }).format(new Date()),
        incomeItems: incomes,
        expenseItems: expenses,
        totals: calculateTotals(incomes, expenses)
    };
}

function getCalculatedReportData() {
    return Array.from(new Set([...Object.keys(monthlyData), selectedMonth]))
        .filter(isValidMonth)
        .sort()
        .map(month => getReportData(month))
        .filter(report => report.incomeItems.length > 0 || report.expenseItems.length > 0);
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadMarkdownReport(reports) {
    try {
        const isMultiMonth = reports.length > 1;
        const content = isMultiMonth
            ? createCombinedMarkdown(reports, formatMoney)
            : createMarkdown(reports[0], formatMoney);
        downloadBlob(
            new Blob(["\uFEFF", content], { type: "text/markdown;charset=utf-8" }),
            isMultiMonth
                ? "maliyet-tr-tum-hesaplanan-aylar.md"
                : `maliyet-tr-${reports[0].monthKey}.md`
        );
        document.getElementById("downloadHint").textContent = isMultiMonth
            ? `${reports.length} aylık Markdown raporu indirildi.`
            : `${reports[0].month} Markdown raporu indirildi.`;
    } catch (error) {
        document.getElementById("downloadHint").textContent = error.message;
    }
}

function wrapCanvasText(context, value, maxWidth, maxLines = 2) {
    const words = String(value).trim().split(/\s+/);
    const lines = [];
    let line = "";

    words.forEach(word => {
        const candidate = line ? `${line} ${word}` : word;
        if (line && context.measureText(candidate).width > maxWidth && lines.length < maxLines - 1) {
            lines.push(line);
            line = word;
        } else {
            line = candidate;
        }
    });
    if (line) lines.push(line);
    if (lines.length > maxLines) lines.length = maxLines;
    if (words.length && lines.length === maxLines) {
        const combined = lines[maxLines - 1];
        if (context.measureText(combined).width > maxWidth) {
            lines[maxLines - 1] = `${combined.slice(0, Math.max(0, combined.length - 2))}…`;
        }
    }
    return lines;
}

function drawReportColumn(context, x, y, width, title, items, total, color) {
    const rows = items.length ? items : [{ name: "Bu ay kalem girilmedi", amount: 0 }];
    const height = 100 + rows.length * 62;
    context.fillStyle = "#ffffff";
    context.fillRect(x, y, width, height);
    context.strokeStyle = "#e2e9e4";
    context.strokeRect(x, y, width, height);
    context.fillStyle = "#172c23";
    context.font = "700 24px Segoe UI, sans-serif";
    context.fillText(title, x + 24, y + 38);
    context.fillStyle = "#718078";
    context.font = "600 15px Segoe UI, sans-serif";
    context.textAlign = "right";
    context.fillText(formatMoney(total), x + width - 24, y + 38, 240);
    context.fillText("Toplam", x + width - 24, y + 61);
    context.textAlign = "left";

    rows.forEach((item, index) => {
        const rowY = y + 84 + index * 62;
        context.fillStyle = "#53645a";
        context.font = "600 15px Segoe UI, sans-serif";
        const lines = wrapCanvasText(context, item.name, width - 230);
        lines.forEach((line, lineIndex) => context.fillText(line, x + 24, rowY + 16 + lineIndex * 17, width - 230));
        context.fillStyle = "#172c23";
        context.font = "700 15px Segoe UI, sans-serif";
        context.textAlign = "right";
        context.fillText(formatMoney(item.amount), x + width - 24, rowY + 18, 185);
        context.textAlign = "left";

        const share = total > 0 ? Math.max(0, Math.min(100, item.amount / total * 100)) : 0;
        context.fillStyle = "#edf2ee";
        context.fillRect(x + 24, rowY + 40, width - 48, 7);
        context.fillStyle = color;
        context.fillRect(x + 24, rowY + 40, (width - 48) * share / 100, 7);
        context.fillStyle = "#7b8980";
        context.font = "500 12px Segoe UI, sans-serif";
        context.fillText(`Pay: %${share.toFixed(1)}`, x + 24, rowY + 59);
    });

    return height;
}

function getReportCanvasHeight(report) {
    const rowCount = Math.max(report.incomeItems.length, report.expenseItems.length, 1);
    return 390 + 100 + rowCount * 62 + 92;
}

function createReportCanvas(report) {
    const width = 1600;
    const rowCount = Math.max(report.incomeItems.length, report.expenseItems.length, 1);
    const columnY = 390;
    const columnHeight = 100 + rowCount * 62;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = getReportCanvasHeight(report);
    const context = canvas.getContext("2d");
    const margin = 72;
    const gap = 28;
    const columnWidth = (width - margin * 2 - gap) / 2;

    context.fillStyle = "#f4f7f4";
    context.fillRect(0, 0, canvas.width, canvas.height);
    const header = context.createLinearGradient(0, 0, width, 170);
    header.addColorStop(0, "#10251e");
    header.addColorStop(1, "#1c5038");
    context.fillStyle = header;
    context.fillRect(0, 0, width, 190);
    context.fillStyle = "#b6e2c6";
    context.font = "700 17px Segoe UI, sans-serif";
    context.fillText("MALIYET-TR  /  AYLIK RAPOR", margin, 48);
    context.fillStyle = "#ffffff";
    context.font = "750 42px Segoe UI, sans-serif";
    context.fillText(report.month, margin, 108);
    context.fillStyle = "#d1e0d6";
    context.font = "500 16px Segoe UI, sans-serif";
    context.fillText(`Oluşturulma: ${report.generatedAt}`, margin, 148);

    const metrics = [
        { label: "TOPLAM GELİR", value: report.totals.income, color: "#25815f" },
        { label: "TOPLAM GİDER", value: report.totals.expense, color: "#dc6859" },
        { label: "NET FARK", value: report.totals.net, color: report.totals.net >= 0 ? "#176247" : "#bd5043" }
    ];
    const metricY = 218;
    const metricGap = 20;
    const metricWidth = (width - margin * 2 - metricGap * 2) / 3;
    metrics.forEach((metric, index) => {
        const x = margin + index * (metricWidth + metricGap);
        context.fillStyle = "#ffffff";
        context.fillRect(x, metricY, metricWidth, 120);
        context.strokeStyle = "#e2e9e4";
        context.strokeRect(x, metricY, metricWidth, 120);
        context.fillStyle = "#78877e";
        context.font = "700 14px Segoe UI, sans-serif";
        context.fillText(metric.label, x + 22, metricY + 34);
        context.fillStyle = metric.color;
        context.font = "750 29px Segoe UI, sans-serif";
        context.fillText(formatMoney(metric.value), x + 22, metricY + 82, metricWidth - 44);
    });

    drawReportColumn(context, margin, columnY, columnWidth, "Gelir kalemleri", report.incomeItems, report.totals.income, "#25815f");
    drawReportColumn(context, margin + columnWidth + gap, columnY, columnWidth, "Gider kalemleri", report.expenseItems, report.totals.expense, "#dc6859");
    context.fillStyle = "#748279";
    context.font = "500 13px Segoe UI, sans-serif";
    context.fillText("Maliyet-TR · Hesaplama bu cihazda oluşturuldu.", margin, canvas.height - 34);
    return canvas;
}

function createCombinedReportCanvas(reports) {
    const reportHeights = reports.map(getReportCanvasHeight);
    const naturalHeight = reportHeights.reduce((height, reportHeight) => height + reportHeight, 0);
    const scale = Math.min(0.75, 24000 / naturalHeight, Math.sqrt(30000000 / (1600 * naturalHeight)));
    if (scale < 0.45) {
        throw new Error("Tüm ayları tek PNG dosyasına sığdırmak mümkün değil. Bu rapor için PDF veya Markdown seçin.");
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(1600 * scale);
    canvas.height = Math.round(naturalHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("PNG raporu için görsel alanı oluşturulamadı.");

    let naturalY = 0;
    let y = 0;
    reports.forEach((report, index) => {
        const monthCanvas = createReportCanvas(report);
        naturalY += reportHeights[index];
        const nextY = Math.round(naturalY * scale);
        const height = nextY - y;
        context.drawImage(monthCanvas, 0, y, canvas.width, height);
        y = nextY;
        monthCanvas.width = 0;
        monthCanvas.height = 0;
    });

    return canvas;
}

function downloadPngReport(reports) {
    try {
        const isMultiMonth = reports.length > 1;
        const canvas = isMultiMonth
            ? createCombinedReportCanvas(reports)
            : createReportCanvas(reports[0]);
        canvas.toBlob(blob => {
            if (!blob) {
                document.getElementById("downloadHint").textContent = "PNG raporu oluşturulamadı. Lütfen tekrar deneyin.";
                return;
            }
            downloadBlob(
                blob,
                isMultiMonth
                    ? "maliyet-tr-tum-hesaplanan-aylar.png"
                    : `maliyet-tr-${reports[0].monthKey}.png`
            );
            document.getElementById("downloadHint").textContent = isMultiMonth
                ? `${reports.length} aylık PNG raporu indirildi.`
                : `${reports[0].month} PNG raporu indirildi.`;
        }, "image/png");
    } catch (error) {
        document.getElementById("downloadHint").textContent = error.message;
    }
}

function createPrintableReport(report) {
    const formatRows = (items, total) => items.length
        ? items.map(item => {
            const share = total > 0 ? (item.amount / total) * 100 : 0;
            return `<tr><td>${escapeHtml(item.name)}</td><td>${formatMoney(item.amount)}</td><td>%${share.toFixed(1)}</td></tr>`;
        }).join("")
        : '<tr><td colspan="3">Bu ay kalem girilmedi.</td></tr>';

    return `<article class="print-month-report">
        <h1>Maliyet-TR — ${escapeHtml(report.month)}</h1>
        <p>Oluşturulma: ${escapeHtml(report.generatedAt)}</p>
        <div class="print-month-summary">
            <div><strong>TOPLAM GELİR</strong><span>${formatMoney(report.totals.income)}</span></div>
            <div><strong>TOPLAM GİDER</strong><span>${formatMoney(report.totals.expense)}</span></div>
            <div><strong>NET FARK</strong><span>${formatMoney(report.totals.net)}</span></div>
        </div>
        <h2>Gelir kalemleri</h2>
        <table><thead><tr><th>Kalem adı</th><th>Tutar</th><th>Pay</th></tr></thead><tbody>${formatRows(report.incomeItems, report.totals.income)}</tbody></table>
        <h2>Gider kalemleri</h2>
        <table><thead><tr><th>Kalem adı</th><th>Tutar</th><th>Pay</th></tr></thead><tbody>${formatRows(report.expenseItems, report.totals.expense)}</tbody></table>
    </article>`;
}

function printPdfReport(reports) {
    const isMultiMonth = reports.length > 1;
    const originalTitle = document.title;
    const printContainer = document.getElementById("multiMonthPrintReports");
    document.title = isMultiMonth
        ? "Maliyet-TR-tum-hesaplanan-aylar-rapor"
        : `Maliyet-TR-${reports[0].monthKey}-rapor`;
    document.getElementById("downloadHint").textContent = isMultiMonth
        ? "Tüm hesaplanan aylar yazdırma penceresinde açıldı. PDF olarak kaydedebilirsiniz."
        : "Yazdır penceresinde hedef olarak PDF kaydet seçeneğini seç.";

    if (isMultiMonth) {
        printContainer.innerHTML = reports.map(createPrintableReport).join("");
        printContainer.hidden = false;
        document.body.classList.add("multi-month-printing");
    }

    try {
        window.print();
    } finally {
        if (isMultiMonth) {
            printContainer.hidden = true;
            printContainer.replaceChildren();
            document.body.classList.remove("multi-month-printing");
        }
    }
    window.setTimeout(() => { document.title = originalTitle; }, 1000);
}

function performReportDownload(type, reports) {
    if (type === "markdown") downloadMarkdownReport(reports);
    else if (type === "pdf") printPdfReport(reports);
    else if (type === "png") downloadPngReport(reports);
}

function requestReportDownload(type) {
    const reports = getCalculatedReportData();
    if (reports.length < 2) {
        performReportDownload(type, [getReportData()]);
        return;
    }

    pendingReportType = type;
    document.getElementById("reportScopeDescription").textContent =
        `${reports.length} ayda hesap verisi bulundu. İndirmek istediğiniz kapsamı seçin.`;
    document.getElementById("downloadCurrentScopeBtn").textContent =
        `Sadece ${formatMonth(selectedMonth)}`;
    document.getElementById("downloadAllScopeBtn").textContent =
        `Bütün hesaplanan aylar (${reports.length})`;
    document.getElementById("reportScopeDialog").showModal();
}

function chooseReportScope(scope) {
    const type = pendingReportType;
    pendingReportType = null;
    document.getElementById("reportScopeDialog").close();
    if (!type) return;

    const reports = scope === "all"
        ? getCalculatedReportData()
        : [getReportData()];
    performReportDownload(type, reports);
}

function bindEvents() {
    document.getElementById("addIncomeBtn").addEventListener("click", () => addItem("income"));
    document.getElementById("addExpenseBtn").addEventListener("click", () => addItem("expense"));
    document.getElementById("resetMonthBtn").addEventListener("click", resetMonth);
    const picker = document.getElementById("monthPicker");
    const popover = document.getElementById("monthPickerPopover");
    document.getElementById("monthPickerTrigger").addEventListener("click", () => {
        if (popover.hidden) openMonthPicker();
        else closeMonthPicker();
    });
    document.getElementById("toggleManualPicker").addEventListener("click", toggleManualPicker);
    document.getElementById("pickerYear").addEventListener("change", event => {
        const month = draftPickerMonth.slice(5, 7);
        setPickerDraft(`${event.target.value}-${month}`);
    });
    document.getElementById("pickerPreviousMonthBtn").addEventListener("click", () => movePickerMonth(-1));
    document.getElementById("pickerNextMonthBtn").addEventListener("click", () => movePickerMonth(1));
    document.getElementById("monthGrid").addEventListener("click", handleMonthGridClick);
    ["manualMonthPicker", "manualYearPicker"].forEach(id => {
        const picker = document.getElementById(id);
        picker.addEventListener("input", updateManualPickerDraft);
        picker.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                window.setTimeout(() => {
                    if (!document.getElementById("confirmMonthPickerBtn").disabled) closeMonthPicker(true);
                }, 0);
            }
        });
    });
    document.getElementById("cancelMonthPickerBtn").addEventListener("click", () => closeMonthPicker());
    document.getElementById("confirmMonthPickerBtn").addEventListener("click", () => closeMonthPicker(true));
    document.addEventListener("click", event => {
        if (!popover.hidden && !picker.contains(event.target)) closeMonthPicker(false, false);
    });
    picker.addEventListener("focusout", event => {
        if (!popover.hidden && event.relatedTarget && !picker.contains(event.relatedTarget)) {
            closeMonthPicker(false, false);
        }
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !popover.hidden) closeMonthPicker();
    });
    document.getElementById("annualSummaryRows").addEventListener("click", event => {
        const button = event.target.closest("[data-month]");
        if (button) switchMonth(button.dataset.month);
    });

    document.getElementById("downloadMarkdownBtn").addEventListener("click", () => requestReportDownload("markdown"));
    document.getElementById("downloadPdfBtn").addEventListener("click", () => requestReportDownload("pdf"));
    document.getElementById("downloadPngBtn").addEventListener("click", () => requestReportDownload("png"));
    document.getElementById("downloadCurrentScopeBtn").addEventListener("click", () => chooseReportScope("current"));
    document.getElementById("downloadAllScopeBtn").addEventListener("click", () => chooseReportScope("all"));
    document.getElementById("cancelReportScopeBtn").addEventListener("click", () => {
        document.getElementById("reportScopeDialog").close();
    });
    const reportScopeDialog = document.getElementById("reportScopeDialog");
    reportScopeDialog.addEventListener("close", () => { pendingReportType = null; });
    reportScopeDialog.addEventListener("click", event => {
        if (event.target === reportScopeDialog) reportScopeDialog.close();
    });

    bindList("income");
    bindList("expense");
}

function initializeApp() {
    try {
        window.MaliyetStorage.clear();
    } catch (error) {
        storageErrorMessage = error.message;
    }

    initializeMonthPicker();
    renderRows("income");
    renderRows("expense");
    bindEvents();
    updateReport();
    showSessionStatus("Değerler sekme açıkken korunur; sayfayı yenileyince sıfırlanır.");
    document.getElementById("downloadHint").textContent =
        "Raporları hesap oluşturmadan indirebilirsin. PDF için yazdır penceresinde “PDF olarak kaydet” seç.";
}

document.addEventListener("DOMContentLoaded", initializeApp);
