"use strict";

const MAX_ITEMS = window.MaliyetStorage.MAX_ITEMS;
const MAX_AMOUNT = 999999999999999;
const createEmptyItem = () => ({ name: "", amount: 0 });
const getCurrentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};
const isValidMonth = month => /^\d{4}-(0[1-9]|1[0-2])$/.test(month) &&
    Number(month.slice(0, 4)) >= 2000 && Number(month.slice(0, 4)) <= 2100;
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
let monthlyData = Object.create(null);
let incomeItems = [createEmptyItem()];
let expenseItems = [createEmptyItem()];
let storageWritable = true;
let incomeChart = null;
let expenseChart = null;
let authSession = null;
const authService = window.BudgetCloudService;
const { calculateTotals } = window.BudgetCalculations;
const { createMarkdown } = window.MaliyetReportExports;

function showStorageStatus(message, isError = false) {
    const status = document.getElementById("storageStatus");
    status.textContent = message;
    status.classList.toggle("status-error", isError);
}

function showAuthStatus(message, isError = false) {
    const status = document.getElementById("authStatus");
    status.textContent = message;
    status.classList.toggle("status-error", isError);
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

function persistState() {
    if (!storageWritable) {
        showStorageStatus("Önceki kayıt okunamadı; kayıt korunuyor ve değişiklikler kaydedilmedi.", true);
        return false;
    }

    monthlyData[selectedMonth] = {
        incomeItems: incomeItems.map(item => ({ ...item })),
        expenseItems: expenseItems.map(item => ({ ...item }))
    };

    try {
        window.MaliyetStorage.save({
            schemaVersion: 2,
            selectedMonth,
            months: monthlyData
        });
        showStorageStatus("Değişikliklerin bu tarayıcıya otomatik kaydedildi.");
        return true;
    } catch (error) {
        showStorageStatus(error.message, true);
        return false;
    }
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

function formatMonthName(year, monthNumber) {
    return new Intl.DateTimeFormat("tr-TR", {
        month: "long",
        timeZone: "UTC"
    }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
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
            <th scope="row"><button class="month-link" type="button" data-month="${month}" aria-label="${escapeHtml(formatMonth(month))} ayını aç">${escapeHtml(formatMonthName(year, index + 1))}</button></th>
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

    document.getElementById("monthPicker").value = selectedMonth;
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
    persistState();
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

        persistState();
        updateReport();
    });

    body.addEventListener("click", event => {
        const button = event.target.closest("[data-remove]");
        if (!button) return;

        const items = getItems(type);
        items.splice(Number(button.dataset.index), 1);
        if (items.length === 0) items.push(createEmptyItem());
        renderRows(type);
        persistState();
        updateReport();
    });
}

function switchMonth(month) {
    if (!isValidMonth(month)) {
        document.getElementById("monthPicker").value = selectedMonth;
        showStorageStatus("Geçerli bir ay seçin.", true);
        return;
    }
    if (month === selectedMonth) return;

    persistState();
    selectedMonth = month;
    const data = monthlyData[month];
    incomeItems = copyOrCreateItems(data && data.incomeItems);
    expenseItems = copyOrCreateItems(data && data.expenseItems);
    renderRows("income");
    renderRows("expense");
    updateReport();
    if (persistState()) showStorageStatus(`${formatMonth(month)} hesabı açıldı ve bu tarayıcıya kaydedildi.`);
}

function moveMonth(offset) {
    const [year, month] = selectedMonth.split("-").map(Number);
    const next = new Date(Date.UTC(year, month - 1 + offset, 1));
    switchMonth(`${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}`);
}

function resetMonth() {
    if (!window.confirm(`${formatMonth(selectedMonth)} gelir ve gider kalemleri temizlensin mi? Diğer aylar korunur.`)) return;
    incomeItems = [createEmptyItem()];
    expenseItems = [createEmptyItem()];
    delete monthlyData[selectedMonth];
    renderRows("income");
    renderRows("expense");
    const saved = persistState();
    updateReport();
    if (saved) showStorageStatus(`${formatMonth(selectedMonth)} temizlendi. Diğer ayların kayıtları korundu.`);
}

function getReportData() {
    const incomes = getNamedItems(incomeItems);
    const expenses = getNamedItems(expenseItems);
    return {
        month: formatMonth(selectedMonth),
        monthKey: selectedMonth,
        generatedAt: new Intl.DateTimeFormat("tr-TR", {
            dateStyle: "medium",
            timeStyle: "short"
        }).format(new Date()),
        incomeItems: incomes,
        expenseItems: expenses,
        totals: calculateTotals(incomes, expenses)
    };
}

function requireLoginForDownload() {
    if (authSession && authSession.user) return true;
    showAuthStatus("Rapor indirmek için hesap oluşturup giriş yapmalısın.", true);
    document.getElementById("authForm").scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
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

function downloadMarkdownReport() {
    if (!requireLoginForDownload()) return;
    try {
        const content = createMarkdown(getReportData(), formatMoney);
        downloadBlob(
            new Blob(["\uFEFF", content], { type: "text/markdown;charset=utf-8" }),
            `maliyet-tr-${selectedMonth}.md`
        );
        document.getElementById("downloadHint").textContent = "Markdown raporu indirildi.";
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
    const height = 76 + rows.length * 62;
    context.fillStyle = "#ffffff";
    context.fillRect(x, y, width, height);
    context.strokeStyle = "#e2e9e4";
    context.strokeRect(x, y, width, height);
    context.fillStyle = "#172c23";
    context.font = "700 24px Segoe UI, sans-serif";
    context.fillText(title, x + 24, y + 38);
    context.fillStyle = "#718078";
    context.font = "600 15px Segoe UI, sans-serif";
    context.fillText(formatMoney(total), x + width - 24, y + 38, 240);
    context.textAlign = "right";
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

function createReportCanvas(report) {
    const width = 1600;
    const rowCount = Math.max(report.incomeItems.length, report.expenseItems.length, 1);
    const columnY = 390;
    const columnHeight = 76 + rowCount * 62;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = columnY + columnHeight + 92;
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

function downloadPngReport() {
    if (!requireLoginForDownload()) return;
    try {
        const canvas = createReportCanvas(getReportData());
        canvas.toBlob(blob => {
            if (!blob) {
                document.getElementById("downloadHint").textContent = "PNG raporu oluşturulamadı. Lütfen tekrar deneyin.";
                return;
            }
            downloadBlob(blob, `maliyet-tr-${selectedMonth}.png`);
            document.getElementById("downloadHint").textContent = "PNG raporu indirildi.";
        }, "image/png");
    } catch (error) {
        document.getElementById("downloadHint").textContent = error.message;
    }
}

function printPdfReport() {
    if (!requireLoginForDownload()) return;
    const originalTitle = document.title;
    document.title = `Maliyet-TR-${selectedMonth}-rapor`;
    document.getElementById("downloadHint").textContent = "Yazdır penceresinde hedef olarak PDF kaydet seçeneğini seç.";
    window.print();
    window.setTimeout(() => { document.title = originalTitle; }, 1000);
}

function updateDownloadAccess() {
    const signedIn = Boolean(authSession && authSession.user);
    const authAvailable = Boolean(authService && authService.isConfigured);
    ["downloadMarkdownBtn", "downloadPdfBtn", "downloadPngBtn"].forEach(id => {
        document.getElementById(id).disabled = !signedIn;
    });
    document.getElementById("authForm").classList.toggle("d-none", signedIn);
    document.getElementById("signedInPanel").classList.toggle("d-none", !signedIn);
    document.getElementById("signedInEmail").textContent =
        signedIn ? authSession.user.email || "Hesap" : "";
    document.getElementById("downloadHint").textContent = signedIn
        ? "MD ve PNG doğrudan indirilir. PDF için yazdır penceresinde “PDF olarak kaydet” seç."
        : authAvailable
            ? "İndirilebilir raporlar için hesap oluşturup giriş yap."
            : "Rapor hesabı şu anda kullanılamıyor; hesaplamalar bu cihazda çalışmaya devam eder.";
}

function setAuthSession(session) {
    authSession = session && session.user ? session : null;
    updateDownloadAccess();
    if (authSession) {
        showAuthStatus("Giriş yapıldı. Rapor indirme açıldı; aylık hesapların buluta aktarılmaz.");
    }
}

async function signUpAccount() {
    const form = document.getElementById("authForm");
    if (!form.reportValidity()) return;

    try {
        const result = await authService.signUp(
            document.getElementById("authEmail").value.trim(),
            document.getElementById("authPassword").value
        );
        document.getElementById("authPassword").value = "";
        if (result.session) {
            setAuthSession(result.session);
            showAuthStatus("Hesap oluşturuldu. Raporları indirebilirsin.");
        } else {
            showAuthStatus("Kayıt isteği alındı. E-posta doğrulaması istenirse gelen kutunu kontrol et.");
        }
    } catch (error) {
        showAuthStatus(error.message, true);
    }
}

async function signInAccount() {
    try {
        const result = await authService.signIn(
            document.getElementById("authEmail").value.trim(),
            document.getElementById("authPassword").value
        );
        document.getElementById("authPassword").value = "";
        setAuthSession(result.session);
        showAuthStatus("Giriş yapıldı. Raporları indirebilirsin; hesap verilerin buluta gönderilmez.");
    } catch (error) {
        showAuthStatus(error.message, true);
    }
}

async function signOutAccount() {
    try {
        await authService.signOut();
        setAuthSession(null);
        showAuthStatus("Oturum kapatıldı. Bu cihazdaki aylık hesapların korundu.");
    } catch (error) {
        showAuthStatus(error.message, true);
    }
}

function initializeAuth() {
    if (!authService || !authService.isConfigured) {
        document.querySelectorAll("#authForm input, #authForm button").forEach(control => {
            control.disabled = true;
        });
        updateDownloadAccess();
        showAuthStatus("Rapor hesabı şu anda kullanılamıyor. Aylık hesapların bu cihazda çalışmaya devam eder.", true);
        return;
    }

    authService.onAuthStateChange(setAuthSession);
    authService.getSession()
        .then(setAuthSession)
        .catch(error => showAuthStatus(error.message, true));
}

function bindEvents() {
    document.getElementById("addIncomeBtn").addEventListener("click", () => addItem("income"));
    document.getElementById("addExpenseBtn").addEventListener("click", () => addItem("expense"));
    document.getElementById("resetMonthBtn").addEventListener("click", resetMonth);
    document.getElementById("monthPicker").addEventListener("change", event => switchMonth(event.target.value));
    document.getElementById("previousMonthBtn").addEventListener("click", () => moveMonth(-1));
    document.getElementById("nextMonthBtn").addEventListener("click", () => moveMonth(1));
    document.getElementById("annualSummaryRows").addEventListener("click", event => {
        const button = event.target.closest("[data-month]");
        if (button) switchMonth(button.dataset.month);
    });

    document.getElementById("downloadMarkdownBtn").addEventListener("click", downloadMarkdownReport);
    document.getElementById("downloadPdfBtn").addEventListener("click", printPdfReport);
    document.getElementById("downloadPngBtn").addEventListener("click", downloadPngReport);

    document.getElementById("authForm").addEventListener("submit", event => {
        event.preventDefault();
        signInAccount();
    });
    document.getElementById("signUpBtn").addEventListener("click", signUpAccount);
    document.getElementById("signOutBtn").addEventListener("click", signOutAccount);

    bindList("income");
    bindList("expense");
}

function initializeApp() {
    let saved = null;
    try {
        saved = window.MaliyetStorage.load();
        if (saved) {
            selectedMonth = saved.selectedMonth;
            monthlyData = saved.months;
            const data = monthlyData[selectedMonth];
            incomeItems = copyOrCreateItems(data && data.incomeItems);
            expenseItems = copyOrCreateItems(data && data.expenseItems);
        }
    } catch (error) {
        storageWritable = false;
        showStorageStatus(`${error.message} Eski İstanbul Bütçe kayıtları korunuyor.`, true);
    }

    renderRows("income");
    renderRows("expense");
    bindEvents();
    updateReport();
    if (saved && saved.needsMigration) persistState();
    initializeAuth();
}

document.addEventListener("DOMContentLoaded", initializeApp);
