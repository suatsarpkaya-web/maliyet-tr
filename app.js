"use strict";

const MAX_ITEMS = window.MaliyetStorage.MAX_ITEMS;
const MAX_AMOUNT = 999999999999999;
const createEmptyItem = () => ({ name: "", amount: 0 });
const formatMoney = value => new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 2
}).format(value || 0);
const escapeHtml = value => String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

let incomeItems = [createEmptyItem()];
let expenseItems = [createEmptyItem()];
let storageWritable = true;
let incomeExpenseChart = null;
const { calculateTotals } = window.BudgetCalculations;

function showStorageStatus(message, isError = false) {
    const status = document.getElementById("storageStatus");
    status.textContent = message;
    status.classList.toggle("status-error", isError);
}

function getItems(type) {
    return type === "income" ? incomeItems : expenseItems;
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
        showStorageStatus("Önceki kayıt okunamadı; mevcut kayıt korunuyor ve değişiklikler kaydedilmedi.", true);
        return false;
    }

    try {
        window.MaliyetStorage.save({
            schemaVersion: 1,
            incomeItems,
            expenseItems
        });
        showStorageStatus("Değişikliklerin bu tarayıcıya otomatik kaydedildi.");
        return true;
    } catch (error) {
        showStorageStatus(error.message, true);
        return false;
    }
}

function renderChart(totals) {
    const canvas = document.getElementById("incomeExpenseChart");
    const fallback = document.getElementById("chartFallback");
    if (!window.Chart) {
        canvas.classList.add("d-none");
        fallback.classList.remove("d-none");
        return;
    }

    canvas.classList.remove("d-none");
    fallback.classList.add("d-none");
    const data = [totals.income, totals.expense];
    if (incomeExpenseChart) {
        incomeExpenseChart.data.datasets[0].data = data;
        incomeExpenseChart.update();
        return;
    }

    incomeExpenseChart = new window.Chart(canvas, {
        type: "bar",
        data: {
            labels: ["Toplam gelir", "Toplam gider"],
            datasets: [{
                data,
                backgroundColor: ["#25815f", "#dc6859"],
                borderRadius: 9,
                borderSkipped: false,
                maxBarThickness: 68
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: { label: context => formatMoney(context.parsed.y) }
                }
            },
            scales: {
                x: { grid: { display: false }, border: { display: false } },
                y: {
                    beginAtZero: true,
                    border: { display: false },
                    grid: { color: "rgba(25, 50, 39, 0.08)" },
                    ticks: {
                        maxTicksLimit: 5,
                        callback: value => formatMoney(value)
                    }
                }
            }
        }
    });
}

function updateReport() {
    const incomeCount = incomeItems.filter(item => item.name.trim()).length;
    const expenseCount = expenseItems.filter(item => item.name.trim()).length;
    const totals = calculateTotals(
        incomeItems.filter(item => item.name.trim()),
        expenseItems.filter(item => item.name.trim())
    );
    const net = document.getElementById("netTotal");
    const message = document.getElementById("reportMessage");

    document.getElementById("totalIncome").textContent = formatMoney(totals.income);
    document.getElementById("totalExpense").textContent = formatMoney(totals.expense);
    document.getElementById("netLabel").textContent = incomeCount === 0 && expenseCount === 0
        ? "Hesaplamaya hazır"
        : totals.net > 0 ? "Gelir giderden yüksek"
            : totals.net < 0 ? "Gider gelirden yüksek" : "Gelir ve gider eşit";
    net.textContent = formatMoney(totals.net);
    net.classList.toggle("net-positive", totals.net > 0);
    net.classList.toggle("net-negative", totals.net < 0);

    document.getElementById("incomeLineSummary").textContent = `${incomeCount} kalem`;
    document.getElementById("expenseLineSummary").textContent = `${expenseCount} kalem`;
    document.getElementById("reportIncomeCount").textContent = String(incomeCount);
    document.getElementById("reportExpenseCount").textContent = String(expenseCount);

    if (incomeCount === 0 && expenseCount === 0) {
        message.textContent = "Gelir ve gider kalemlerini doldurduğunda net sonuç burada görünür.";
        message.className = "report-message";
    } else if (totals.net > 0) {
        message.textContent = `Gelirlerin giderlerinden ${formatMoney(totals.net)} fazla.`;
        message.className = "report-message report-positive";
    } else if (totals.net < 0) {
        message.textContent = `Giderlerin gelirlerinden ${formatMoney(Math.abs(totals.net))} fazla.`;
        message.className = "report-message report-negative";
    } else {
        message.textContent = "Gelir ve giderlerin eşit; hesap dengede.";
        message.className = "report-message";
    }

    renderChart(totals);
}

function addItem(type) {
    const items = getItems(type);
    if (items.length >= MAX_ITEMS) return;
    items.push(createEmptyItem());
    renderRows(type);
    updateReport();
    persistState();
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

        updateReport();
        persistState();
    });

    body.addEventListener("click", event => {
        const button = event.target.closest("[data-remove]");
        if (!button) return;

        const items = getItems(type);
        items.splice(Number(button.dataset.index), 1);
        if (items.length === 0) items.push(createEmptyItem());
        renderRows(type);
        updateReport();
        persistState();
    });
}

function resetAll() {
    if (!window.confirm("Maliyet-TR'deki gelir ve gider kalemleri temizlensin mi? Eski bütçe kayıtları etkilenmez.")) return;

    try {
        window.MaliyetStorage.clear();
        storageWritable = true;
        incomeItems = [createEmptyItem()];
        expenseItems = [createEmptyItem()];
        renderRows("income");
        renderRows("expense");
        updateReport();
        showStorageStatus("Hesap temizlendi. Eski bütçe kayıtlarına dokunulmadı.");
    } catch (error) {
        showStorageStatus(error.message, true);
    }
}

function initializeApp() {
    try {
        const saved = window.MaliyetStorage.load();
        if (saved) {
            incomeItems = saved.incomeItems.length ? saved.incomeItems : [createEmptyItem()];
            expenseItems = saved.expenseItems.length ? saved.expenseItems : [createEmptyItem()];
        }
    } catch (error) {
        storageWritable = false;
        showStorageStatus(`${error.message} Eski İstanbul Bütçe kayıtları korunuyor.`, true);
    }

    renderRows("income");
    renderRows("expense");
    bindList("income");
    bindList("expense");
    updateReport();

    document.getElementById("addIncomeBtn").addEventListener("click", () => addItem("income"));
    document.getElementById("addExpenseBtn").addEventListener("click", () => addItem("expense"));
    document.getElementById("resetAllBtn").addEventListener("click", resetAll);
}

document.addEventListener("DOMContentLoaded", initializeApp);
