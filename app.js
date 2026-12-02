/* app.js — Istanbul Butce & Tasarruf Hesaplayici */

const incomeCategories = ["Maaş", "Ek Gelir", "Kira Geliri", "Diğer Gelir"];
const expenseCategories = [
    "Konut/Kira", "Aidat", "Elektrik-Su", "Doğalgaz", "Market", "Semt Pazarı",
    "İçecek/Su", "Ulaşım Abonman", "Gece Ulaşımı/Taksi", "Öğle Yemeği",
    "Dışarıda Kahve/Sosyal", "Ev İnterneti", "Cep Telefonu", "Kitap/Kültür/Sanat",
    "Dijital Abonelikler", "Giyim", "Ayakkabı/Bakım", "Ev Temizlik/Eşya",
    "Kişisel Bakım/Sağlık", "Eğitim/Gelişim", "Diğer"
];

const tuikWeights = {
    "Konut/Kira": 25.0, "Aidat": 2.5, "Elektrik-Su": 3.5, "Doğalgaz": 3.0,
    "Market": 18.0, "Semt Pazarı": 4.0, "İçecek/Su": 2.0,
    "Ulaşım Abonman": 6.0, "Gece Ulaşımı/Taksi": 2.0,
    "Öğle Yemeği": 3.0, "Dışarıda Kahve/Sosyal": 3.5,
    "Ev İnterneti": 2.0, "Cep Telefonu": 2.0,
    "Kitap/Kültür/Sanat": 1.5, "Dijital Abonelikler": 1.5,
    "Giyim": 3.0, "Ayakkabı/Bakım": 1.5,
    "Ev Temizlik/Eşya": 2.0, "Kişisel Bakım/Sağlık": 3.0,
    "Eğitim/Gelişim": 1.5, "Diğer": 3.5
};

const istanbulSingleRef = {
    "Konut/Kira": 32.0, "Aidat": 3.0, "Elektrik-Su": 3.5, "Doğalgaz": 2.5,
    "Market": 16.0, "Semt Pazarı": 3.0, "İçecek/Su": 1.5,
    "Ulaşım Abonman": 5.5, "Gece Ulaşımı/Taksi": 2.5,
    "Öğle Yemeği": 4.0, "Dışarıda Kahve/Sosyal": 4.0,
    "Ev İnterneti": 2.0, "Cep Telefonu": 1.5,
    "Kitap/Kültür/Sanat": 1.5, "Dijital Abonelikler": 1.5,
    "Giyim": 3.0, "Ayakkabı/Bakım": 1.5,
    "Ev Temizlik/Eşya": 2.0, "Kişisel Bakım/Sağlık": 3.0,
    "Eğitim/Gelişim": 2.0, "Diğer": 3.5
};

const profiles = {
    standart: {
        income: [
            { name: "Maaş", category: "Maaş", amount: 45000 },
            { name: "Ek Gelir (Freelance)", category: "Ek Gelir", amount: 5000 }
        ],
        expenses: [
            { name: "Kira (1+1)", category: "Konut/Kira", amount: 14000 },
            { name: "Aidat", category: "Aidat", amount: 1200 },
            { name: "Elektrik-Su", category: "Elektrik-Su", amount: 1500 },
            { name: "Doğalgaz", category: "Doğalgaz", amount: 1000 },
            { name: "Market", category: "Market", amount: 6000 },
            { name: "Semt Pazarı", category: "Semt Pazarı", amount: 1500 },
            { name: "İçecek/Su", category: "İçecek/Su", amount: 500 },
            { name: "Ulaşım Abonman", category: "Ulaşım Abonman", amount: 1800 },
            { name: "Gece Ulaşımı/Taksi", category: "Gece Ulaşımı/Taksi", amount: 800 },
            { name: "Öğle Yemeği", category: "Öğle Yemeği", amount: 2500 },
            { name: "Dışarıda Kahve/Sosyal", category: "Dışarıda Kahve/Sosyal", amount: 2000 },
            { name: "Ev İnterneti", category: "Ev İnterneti", amount: 350 },
            { name: "Cep Telefonu", category: "Cep Telefonu", amount: 300 },
            { name: "Kitap/Kültür/Sanat", category: "Kitap/Kültür/Sanat", amount: 600 },
            { name: "Dijital Abonelikler", category: "Dijital Abonelikler", amount: 400 },
            { name: "Giyim", category: "Giyim", amount: 1200 },
            { name: "Ayakkabı/Bakım", category: "Ayakkabı/Bakım", amount: 500 },
            { name: "Ev Temizlik/Eşya", category: "Ev Temizlik/Eşya", amount: 700 },
            { name: "Kişisel Bakım/Sağlık", category: "Kişisel Bakım/Sağlık", amount: 1000 },
            { name: "Eğitim/Gelişim", category: "Eğitim/Gelişim", amount: 800 },
            { name: "Diğer", category: "Diğer", amount: 1000 }
        ]
    },
    yenimezun: {
        income: [{ name: "Maaş (Yeni Mezun)", category: "Maaş", amount: 28000 }],
        expenses: [
            { name: "Kira (1+1, uzak)", category: "Konut/Kira", amount: 10000 },
            { name: "Aidat", category: "Aidat", amount: 800 },
            { name: "Elektrik-Su", category: "Elektrik-Su", amount: 1200 },
            { name: "Doğalgaz", category: "Doğalgaz", amount: 700 },
            { name: "Market", category: "Market", amount: 4500 },
            { name: "Semt Pazarı", category: "Semt Pazarı", amount: 1000 },
            { name: "İçecek/Su", category: "İçecek/Su", amount: 400 },
            { name: "Ulaşım Abonman", category: "Ulaşım Abonman", amount: 1800 },
            { name: "Gece Ulaşımı/Taksi", category: "Gece Ulaşımı/Taksi", amount: 400 },
            { name: "Öğle Yemeği", category: "Öğle Yemeği", amount: 1500 },
            { name: "Dışarıda Kahve/Sosyal", category: "Dışarıda Kahve/Sosyal", amount: 1000 },
            { name: "Ev İnterneti", category: "Ev İnterneti", amount: 300 },
            { name: "Cep Telefonu", category: "Cep Telefonu", amount: 250 },
            { name: "Kitap/Kültür/Sanat", category: "Kitap/Kültür/Sanat", amount: 300 },
            { name: "Dijital Abonelikler", category: "Dijital Abonelikler", amount: 250 },
            { name: "Giyim", category: "Giyim", amount: 800 },
            { name: "Ayakkabı/Bakım", category: "Ayakkabı/Bakım", amount: 300 },
            { name: "Ev Temizlik/Eşya", category: "Ev Temizlik/Eşya", amount: 500 },
            { name: "Kişisel Bakım/Sağlık", category: "Kişisel Bakım/Sağlık", amount: 600 },
            { name: "Eğitim/Gelişim", category: "Eğitim/Gelişim", amount: 500 },
            { name: "Diğer", category: "Diğer", amount: 600 }
        ]
    },
    kidemli: {
        income: [
            { name: "Maaş (Kıdemli)", category: "Maaş", amount: 90000 },
            { name: "Ek Gelir (Yatırım)", category: "Ek Gelir", amount: 15000 }
        ],
        expenses: [
            { name: "Kira (2+1 Merkez)", category: "Konut/Kira", amount: 30000 },
            { name: "Aidat", category: "Aidat", amount: 2500 },
            { name: "Elektrik-Su", category: "Elektrik-Su", amount: 2500 },
            { name: "Doğalgaz", category: "Doğalgaz", amount: 2000 },
            { name: "Market", category: "Market", amount: 12000 },
            { name: "Semt Pazarı", category: "Semt Pazarı", amount: 3000 },
            { name: "İçecek/Su", category: "İçecek/Su", amount: 1000 },
            { name: "Ulaşım Abonman", category: "Ulaşım Abonman", amount: 1800 },
            { name: "Gece Ulaşımı/Taksi", category: "Gece Ulaşımı/Taksi", amount: 2500 },
            { name: "Öğle Yemeği", category: "Öğle Yemeği", amount: 5000 },
            { name: "Dışarıda Kahve/Sosyal", category: "Dışarıda Kahve/Sosyal", amount: 5000 },
            { name: "Ev İnterneti", category: "Ev İnterneti", amount: 500 },
            { name: "Cep Telefonu", category: "Cep Telefonu", amount: 500 },
            { name: "Kitap/Kültür/Sanat", category: "Kitap/Kültür/Sanat", amount: 1500 },
            { name: "Dijital Abonelikler", category: "Dijital Abonelikler", amount: 800 },
            { name: "Giyim", category: "Giyim", amount: 3000 },
            { name: "Ayakkabı/Bakım", category: "Ayakkabı/Bakım", amount: 1500 },
            { name: "Ev Temizlik/Eşya", category: "Ev Temizlik/Eşya", amount: 1500 },
            { name: "Kişisel Bakım/Sağlık", category: "Kişisel Bakım/Sağlık", amount: 2500 },
            { name: "Eğitim/Gelişim", category: "Eğitim/Gelişim", amount: 2000 },
            { name: "Diğer", category: "Diğer", amount: 2000 }
        ]
    },
    kisinti: {
        income: [{ name: "Maaş", category: "Maaş", amount: 45000 }],
        expenses: [
            { name: "Kira (1+0, uzak)", category: "Konut/Kira", amount: 8000 },
            { name: "Aidat", category: "Aidat", amount: 500 },
            { name: "Elektrik-Su", category: "Elektrik-Su", amount: 1000 },
            { name: "Doğalgaz", category: "Doğalgaz", amount: 600 },
            { name: "Market", category: "Market", amount: 3500 },
            { name: "Semt Pazarı", category: "Semt Pazarı", amount: 900 },
            { name: "İçecek/Su", category: "İçecek/Su", amount: 300 },
            { name: "Ulaşım Abonman", category: "Ulaşım Abonman", amount: 1500 },
            { name: "Gece Ulaşımı/Taksi", category: "Gece Ulaşımı/Taksi", amount: 300 },
            { name: "Öğle Yemeği", category: "Öğle Yemeği", amount: 1000 },
            { name: "Dışarıda Kahve/Sosyal", category: "Dışarıda Kahve/Sosyal", amount: 500 },
            { name: "Ev İnterneti", category: "Ev İnterneti", amount: 300 },
            { name: "Cep Telefonu", category: "Cep Telefonu", amount: 250 },
            { name: "Kitap/Kültür/Sanat", category: "Kitap/Kültür/Sanat", amount: 300 },
            { name: "Dijital Abonelikler", category: "Dijital Abonelikler", amount: 200 },
            { name: "Giyim", category: "Giyim", amount: 600 },
            { name: "Ayakkabı/Bakım", category: "Ayakkabı/Bakım", amount: 300 },
            { name: "Ev Temizlik/Eşya", category: "Ev Temizlik/Eşya", amount: 400 },
            { name: "Kişisel Bakım/Sağlık", category: "Kişisel Bakım/Sağlık", amount: 500 },
            { name: "Eğitim/Gelişim", category: "Eğitim/Gelişim", amount: 400 },
            { name: "Diğer", category: "Diğer", amount: 500 }
        ]
    }
};

const blogPosts = [
    { category: "butce", title: "Aylık bütçeyi sıfırdan kurmak", summary: "Gelir ve zorunlu giderlerinizi netleştirin.", body: "<p>Gelirinizden önce kira, fatura ve ulaşım gibi zorunlu giderleri ayırın. Kalan tutarı tasarruf, ihtiyaç ve esnek harcama olarak bölmek bütçe kontrolünü kolaylaştırır.</p>" },
    { category: "kira", title: "İstanbul'da kirayı dengede tutmak", summary: "Gelire göre kira oranını görün.", body: "<p>Kiranız aylık net gelirinizin büyük bölümünü tüketiyorsa, ulaşım süresi ve aidat gibi tüm konut maliyetlerini birlikte değerlendirin.</p>" },
    { category: "mutfak", title: "Market harcamalarını azaltmak", summary: "Liste ve pazar planıyla tasarruf edin.", body: "<p>Haftalık liste hazırlamak, kampanya yerine ihtiyacı karşılamak ve yüksek etiketli ürünleri haftalık menüyle planlamak harcama artışını azaltır.</p>" },
    { category: "acil", title: "Acil durum fonu oluşturmak", summary: "Küçük ama düzenli birikimle başlayın.", body: "<p>İlk hedef olarak bir aylık zorunlu harcama tutarını ayırın. Fon artarken hedefi üç ila altı aylık zorunlu harcamaya yükseltebilirsiniz.</p>" }
];

let incomeItems = [];
let expenseItems = [];
let activeProfile = null;
let lastDeletedItem = null;
let storageWritable = true;
let customIncomeCategories = [];
let customExpenseCategories = [];
let monthlyBudgets = {};
let savingsGoals = {};
let monthlyIncomeExpenseChart = null;
let savingsScenarioChart = null;
const { calculateTotals, calculateCategoryTotals } = window.BudgetCalculations;
const { validateField } = window.BudgetValidators;
const { getMonthEntries, getMonthRange, createCsv } = window.BudgetMonthlyService;
const { getMonthlySummary, getMonthlyTrend, getMonthlyComparison, getSavingsScenarios } = window.BudgetReportingService;
const cloudService = window.BudgetCloudService;
const todayIsoDate = () => {
    const now = new Date();
    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
};
let selectedMonth = todayIsoDate().slice(0, 7);

const formatMoney = value => new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 0
}).format(Math.round(value || 0)) + " ₺";

const escapeHtml = value => String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const cloneProfile = profile => JSON.parse(JSON.stringify(profile));

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function showAppNotice(message, type = "danger") {
    const notice = document.getElementById("appNotice");
    if (!notice) return;
    notice.textContent = message;
    notice.className = message ? `alert alert-${type} mb-4` : "alert d-none mb-4";
}

function showCloudStatus(message, isError = false) {
    const status = document.getElementById("cloudStatus");
    status.textContent = message;
    status.className = `small mt-3 mb-0 ${isError ? "text-danger" : "text-muted"}`;
}

function setCloudSession(session) {
    const signedIn = Boolean(session && session.user);
    document.getElementById("cloudAuthForm").classList.toggle("d-none", signedIn);
    document.getElementById("cloudSignedInPanel").classList.toggle("d-none", !signedIn);
    document.getElementById("cloudAccountBadge").textContent = signedIn ? "Hesap bağlı" : "Yerel kullanım";
    document.getElementById("cloudUserEmail").textContent =
        signedIn ? session.user.email || "E-posta hesabı" : "";
    if (!signedIn) document.getElementById("cloudPasswordInput").value = "";
}

function getCloudBudgetSnapshot() {
    return {
        schemaVersion: 2,
        activeProfile,
        incomeItems,
        expenseItems,
        incomeCategories: customIncomeCategories,
        expenseCategories: customExpenseCategories,
        monthlyBudgets,
        savingsGoals
    };
}

function applyCloudBudgetSnapshot(data) {
    window.BudgetStorage.save(data);
    const saved = window.BudgetStorage.load();
    incomeItems = saved.incomeItems;
    expenseItems = saved.expenseItems;
    customIncomeCategories = saved.incomeCategories;
    customExpenseCategories = saved.expenseCategories;
    monthlyBudgets = saved.monthlyBudgets;
    savingsGoals = saved.savingsGoals;
    activeProfile = profiles[saved.activeProfile] ? saved.activeProfile : null;
    lastDeletedItem = null;
    storageWritable = true;
    renderUndoNotice();
    syncBudgetInputs();
    renderRows();
    updateAll();
    document.querySelectorAll(".profile-btn").forEach(button => {
        button.classList.toggle("active", button.dataset.profile === activeProfile);
    });
    showAppNotice("");
}

function initializeCloudAuth() {
    if (!cloudService || !cloudService.isConfigured) {
        document.querySelectorAll("#cloudAuthForm input, #cloudAuthForm button").forEach(control => {
            control.disabled = true;
        });
        showCloudStatus("Bulut hesabı başlatılamadı; yerel kullanım devam ediyor.", true);
        return;
    }

    cloudService.onAuthStateChange(setCloudSession);
    cloudService.getSession()
        .then(setCloudSession)
        .catch(error => showCloudStatus(error.message, true));
}

async function signUpCloudAccount() {
    const form = document.getElementById("cloudAuthForm");
    if (!form.reportValidity()) return;

    try {
        const result = await cloudService.signUp(
            document.getElementById("cloudEmailInput").value.trim(),
            document.getElementById("cloudPasswordInput").value
        );
        document.getElementById("cloudPasswordInput").value = "";
        if (result.session) {
            setCloudSession(result.session);
            showCloudStatus("Hesap oluşturuldu. Bütçeniz siz yedekleme seçeneğini kullanana kadar yerel kalır.");
        } else {
            showCloudStatus("Kayıt isteği alındı. E-posta doğrulaması istenirse gelen kutunuzu kontrol edin.");
        }
    } catch (error) {
        showCloudStatus(error.message, true);
    }
}

async function signInCloudAccount() {
    try {
        const result = await cloudService.signIn(
            document.getElementById("cloudEmailInput").value.trim(),
            document.getElementById("cloudPasswordInput").value
        );
        document.getElementById("cloudPasswordInput").value = "";
        setCloudSession(result.session);
        showCloudStatus("Giriş yapıldı. Bulut yedeği yerel verilerinizi otomatik olarak değiştirmez.");
    } catch (error) {
        showCloudStatus(error.message, true);
    }
}

async function signOutCloudAccount() {
    try {
        await cloudService.signOut();
        setCloudSession(null);
        showCloudStatus("Oturum kapatıldı. Bu tarayıcıdaki yerel bütçe verileri korundu.");
    } catch (error) {
        showCloudStatus(error.message, true);
    }
}

async function backupBudgetToCloud() {
    if (!storageWritable) {
        showCloudStatus("Kayıtlı yerel veri okunamadığı için yedek oluşturulmadı.", true);
        return;
    }

    try {
        await cloudService.saveBackup(getCloudBudgetSnapshot());
        showCloudStatus("Bulut yedeği oluşturuldu veya güncellendi.");
    } catch (error) {
        showCloudStatus(error.message, true);
    }
}

async function restoreBudgetFromCloud() {
    try {
        const backup = await cloudService.loadBackup();
        if (!backup) {
            showCloudStatus("Bu hesap için bulut yedeği bulunamadı.");
            return;
        }
        if (!window.confirm("Bulut yedeği bu tarayıcıdaki gelir, gider ve bütçe ayarlarının yerine geçecek. Devam edilsin mi?")) {
            return;
        }

        applyCloudBudgetSnapshot(backup.data);
        showCloudStatus("Bulut yedeği bu tarayıcıya geri yüklendi.");
    } catch (error) {
        showCloudStatus(error.message, true);
    }
}

async function deleteCloudBudgetBackup() {
    if (!window.confirm("Bu hesaba ait bulut yedeği kalıcı olarak silinsin mi? Bu tarayıcıdaki yerel kayıtlar korunur.")) {
        return;
    }

    try {
        await cloudService.deleteBackup();
        showCloudStatus("Bulut yedeği silindi. Bu tarayıcıdaki yerel kayıtlar korundu.");
    } catch (error) {
        showCloudStatus(error.message, true);
    }
}

function persistCurrentState() {
    if (!storageWritable) {
        showAppNotice("Kayıtlı veri okunamadığı için yeni değişiklikler kaydedilmedi. Verileri sıfırlamak isterseniz ilgili düğmeyi kullanın.");
        return false;
    }

    try {
        window.BudgetStorage.save({
            activeProfile,
            incomeItems,
            expenseItems,
            incomeCategories: customIncomeCategories,
            expenseCategories: customExpenseCategories,
            monthlyBudgets,
            savingsGoals
        });
        showAppNotice("");
        return true;
    } catch (error) {
        showAppNotice(error.message);
        return false;
    }
}

function getIncomeCategories() {
    return [...incomeCategories, ...customIncomeCategories];
}

function getExpenseCategories() {
    return [...expenseCategories, ...customExpenseCategories];
}

function getCurrentIncomeEntries() {
    return getMonthEntries(incomeItems, selectedMonth);
}

function getCurrentExpenseEntries() {
    return getMonthEntries(expenseItems, selectedMonth);
}

function getCurrentMonthDate() {
    const today = todayIsoDate();
    return selectedMonth === today.slice(0, 7) ? today : `${selectedMonth}-01`;
}

function categoryOptions(categories, selected) {
    return categories.map(category =>
        `<option value="${escapeHtml(category)}"${category === selected ? " selected" : ""}>${escapeHtml(category)}</option>`
    ).join("");
}

function renderRows() {
    const incomeBody = document.getElementById("incomeBody");
    const expenseBody = document.getElementById("expenseBody");

    incomeBody.innerHTML = getCurrentIncomeEntries().map(({ item, index, displayDate }) => `
        <tr>
            <td><input class="income-name" data-index="${index}" data-field="name" value="${escapeHtml(item.name)}" aria-label="Gelir kalem adı" required></td>
            <td><select class="income-category" data-index="${index}" data-field="category" aria-label="Gelir kategorisi" required>${categoryOptions(getIncomeCategories(), item.category)}</select></td>
            <td><input class="amount-input income-amount" data-index="${index}" data-field="amount" type="number" min="0" step="100" value="${Number(item.amount) || 0}" aria-label="Gelir tutarı" required></td>
            <td><input class="income-date" data-index="${index}" data-field="date" type="date" value="${escapeHtml(displayDate)}" aria-label="Gelir tarihi" required></td>
            <td><button class="btn btn-sm btn-outline-danger remove-income" data-index="${index}" aria-label="${escapeHtml(item.name)} gelirini sil"><i class="bi bi-trash"></i></button></td>
        </tr>
    `).join("");

    expenseBody.innerHTML = getCurrentExpenseEntries().map(({ item, index, displayDate, isRecurringProjection }) => `
        <tr>
            <td><input class="expense-name" data-index="${index}" data-field="name" value="${escapeHtml(item.name)}" aria-label="Gider kalem adı" required></td>
            <td><select class="expense-category" data-index="${index}" data-field="category" aria-label="Gider kategorisi" required>${categoryOptions(getExpenseCategories(), item.category)}</select></td>
            <td><input class="amount-input expense-amount" data-index="${index}" data-field="amount" type="number" min="0" step="100" value="${Number(item.amount) || 0}" aria-label="Gider tutarı" required></td>
            <td><input class="expense-date" data-index="${index}" data-field="date" type="date" value="${escapeHtml(displayDate)}" aria-label="Gider tarihi" ${isRecurringProjection ? "disabled" : "required"}></td>
            <td><input class="form-check-input" data-index="${index}" data-field="recurring" type="checkbox" ${item.recurring ? "checked" : ""} aria-label="${escapeHtml(item.name)} giderini her ay tekrarla"></td>
            <td><button class="btn btn-sm btn-outline-danger remove-expense" data-index="${index}" aria-label="${escapeHtml(item.name)} giderini sil"><i class="bi bi-trash"></i></button></td>
        </tr>
    `).join("");
}

function renderSummary() {
    const income = getCurrentIncomeEntries().map(entry => entry.item);
    const expenses = getCurrentExpenseEntries().map(entry => entry.item);
    const totals = calculateTotals(income, expenses);
    setText("totalIncome", formatMoney(totals.income));
    setText("totalExpense", formatMoney(totals.expense));

    const netElement = document.getElementById("netSaving");
    netElement.textContent = formatMoney(totals.net);
    netElement.classList.toggle("net-positive", totals.net >= 0);
    netElement.classList.toggle("net-negative", totals.net < 0);

    setText("savingStatus", totals.net >= 0 ? "Tasarruf" : "Açık");
    setText("savingRate", "%" + totals.rate.toFixed(1));

    setText("monthlySavingProjection", formatMoney(totals.net));
    setText("yearlyProjection", formatMoney(totals.net * 12));

    const bar = document.getElementById("projectionBar");
    const positiveRatio = totals.income > 0 ? Math.max(0, totals.rate) : 0;
    bar.style.width = Math.min(100, positiveRatio) + "%";
    bar.classList.toggle("bg-success", totals.net >= 0);
    bar.classList.toggle("bg-danger", totals.net < 0);
}

function renderCategoryShares() {
    const container = document.getElementById("categoryShares");
    const expenses = getCurrentExpenseEntries().map(entry => entry.item);
    const totals = calculateTotals([], expenses);
    if (totals.expense <= 0) {
        container.innerHTML = '<p class="text-muted mb-0">Gider girildiğinde kategori payları burada gösterilir.</p>';
        return;
    }

    const shares = calculateCategoryTotals(expenses);

    container.innerHTML = Object.entries(shares)
        .sort((a, b) => b[1] - a[1])
        .map(([category, amount]) => {
            const percentage = (amount / totals.expense) * 100;
            return `<div class="category-share-row">
                <span class="label" title="${escapeHtml(category)}">${escapeHtml(category)}</span>
                <div class="bar-container"><div class="bar-fill${percentage >= 15 ? " high" : ""}" style="width:${percentage}%"></div></div>
                <span class="pct">${percentage.toFixed(1)}%</span>
            </div>`;
        }).join("");
}

function renderComparison() {
    const container = document.getElementById("tuikComparison");
    const expenses = getCurrentExpenseEntries().map(entry => entry.item);
    const shares = calculateCategoryTotals(expenses);
    const totalExpense = calculateTotals([], expenses).expense;

    container.innerHTML = getExpenseCategories().map(category => {
        const userPct = totalExpense > 0 ? ((shares[category] || 0) / totalExpense) * 100 : 0;
        const tuikPct = tuikWeights[category] || 0;
        const refPct = istanbulSingleRef[category] || 0;
        const diff = userPct - refPct;
        const diffClass = diff >= 0 ? "diff-positive" : "diff-negative";
        return `<div class="comparison-row">
            <span class="cat-label" title="${escapeHtml(category)}">${escapeHtml(category)}</span>
            <div class="bar-group">
                <div class="bar-user" title="Sizin oranınız"><div class="fill" style="width:${Math.min(userPct, 100)}%"></div></div>
                <div class="bar-ref" title="İstanbul referansı"><div class="fill" style="width:${Math.min(refPct, 100)}%"></div></div>
            </div>
            <span class="diff-badge ${diffClass}">${diff >= 0 ? "+" : ""}${diff.toFixed(1)}%</span>
        </div>`;
    }).join("") + `<small class="text-muted d-block mt-2">Koyu bar sizin oranınız; kırmızı bar İstanbul bekâr referansıdır. TÜİK ağırlığı: ${tuikWeights ? "temsilî" : "tanımlı değil"}.</small>`;
}

function getSelectedBudget() {
    return monthlyBudgets[selectedMonth] || { totalLimit: null, categoryLimits: Object.create(null) };
}

function refreshCategoryControls() {
    const limitCategorySelect = document.getElementById("categoryLimitCategory");
    if (!limitCategorySelect) return;

    limitCategorySelect.innerHTML = categoryOptions(getExpenseCategories(), getExpenseCategories()[0]);
}

function renderCategoryLimits() {
    const container = document.getElementById("categoryLimitsList");
    const categoryLimits = getSelectedBudget().categoryLimits;
    const limits = Object.entries(categoryLimits);

    if (!limits.length) {
    container.innerHTML = '<p class="text-muted small mb-0">Bu ay için kategori limiti belirlenmedi.</p>';
    return;
    }

    container.innerHTML = limits.map(([category, limit]) => `
    <div class="d-flex justify-content-between align-items-center border-bottom py-2">
        <span>${escapeHtml(category)}: <strong>${formatMoney(limit)}</strong></span>
        <button type="button" class="btn btn-sm btn-outline-danger" data-remove-limit="${escapeHtml(category)}" aria-label="${escapeHtml(category)} limitini kaldır">Kaldır</button>
    </div>
    `).join("");
}

function syncBudgetInputs() {
    const budget = getSelectedBudget();
    document.getElementById("monthFilter").value = selectedMonth;
    document.getElementById("monthlyBudgetInput").value =
    budget.totalLimit === null ? "" : budget.totalLimit;
    document.getElementById("savingsGoalInput").value =
    Object.prototype.hasOwnProperty.call(savingsGoals, selectedMonth) ? savingsGoals[selectedMonth] : "";
    refreshCategoryControls();
    renderCategoryLimits();
}

function renderBudgetStatus() {
    const budget = getSelectedBudget();
    const expenses = getCurrentExpenseEntries().map(entry => entry.item);
    const expenseTotals = calculateCategoryTotals(expenses);
    const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
    const warnings = [];

    if (budget.totalLimit !== null && totalExpense > budget.totalLimit) {
    warnings.push(`Toplam gider bütçesi ${formatMoney(totalExpense - budget.totalLimit)} aşıldı.`);
    }
    Object.entries(budget.categoryLimits).forEach(([category, limit]) => {
    const amount = expenseTotals[category] || 0;
    if (amount > limit) warnings.push(`${category} limiti ${formatMoney(amount - limit)} aşıldı.`);
    });

    const warningContainer = document.getElementById("budgetWarnings");
    if (warnings.length) {
    warningContainer.className = "alert alert-warning mb-3";
    warningContainer.textContent = warnings.join(" ");
    } else {
    warningContainer.className = "alert alert-success mb-3";
    warningContainer.textContent = "Bu ay belirlenen bütçe limitleri aşılmadı.";
    }

    const goalStatus = document.getElementById("savingsGoalStatus");
    if (!Object.prototype.hasOwnProperty.call(savingsGoals, selectedMonth)) {
    goalStatus.textContent = "Bu ay için tasarruf hedefi belirlenmedi.";
    return;
    }

    const net = calculateTotals(
    getCurrentIncomeEntries().map(entry => entry.item),
    expenses
    ).net;
    const goal = savingsGoals[selectedMonth];
    goalStatus.textContent = net >= goal
    ? `Tasarruf hedefinize ulaştınız (${formatMoney(net)} / ${formatMoney(goal)}).`
    : `Hedefe ${formatMoney(goal - net)} kaldı (${formatMoney(net)} / ${formatMoney(goal)}).`;
}

function formatMonth(month) {
    const [year, monthNumber] = month.split("-").map(Number);
    return new Intl.DateTimeFormat("tr-TR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC"
    }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
}

function renderMonthlyHistory() {
    const body = document.getElementById("monthlyHistoryBody");
    const months = getMonthRange(incomeItems, expenseItems, selectedMonth).reverse();
    body.innerHTML = months.map(month => {
    const income = getMonthEntries(incomeItems, month).map(entry => entry.item);
    const expenses = getMonthEntries(expenseItems, month).map(entry => entry.item);
    const totals = calculateTotals(income, expenses);
    return `<tr${month === selectedMonth ? ' class="table-active"' : ""}>
        <td>${escapeHtml(formatMonth(month))}</td>
        <td>${formatMoney(totals.income)}</td>
        <td>${formatMoney(totals.expense)}</td>
        <td class="${totals.net >= 0 ? "text-success" : "text-danger"} fw-bold">${formatMoney(totals.net)}</td>
        <td>%${totals.rate.toFixed(1)}</td>
    </tr>`;
    }).join("");
}

function formatMonthChange(change) {
    const amount = `${change.amount > 0 ? "+" : ""}${formatMoney(change.amount)}`;
    if (change.percentage === null) return `${amount} (${change.amount > 0 ? "yeni" : "oran hesaplanamaz"})`;
    const percentage = `${change.percentage > 0 ? "+" : ""}${change.percentage.toFixed(1)}%`;
    return `${amount} (${percentage})`;
}

function renderMonthlyHighlights() {
    const summary = getMonthlySummary(incomeItems, expenseItems, selectedMonth);
    const topCategoryName = document.getElementById("topExpenseCategoryName");
    const topCategoryAmount = document.getElementById("topExpenseCategoryAmount");

    if (summary.topCategory) {
        topCategoryName.textContent = summary.topCategory.category;
        topCategoryAmount.textContent = formatMoney(summary.topCategory.amount);
    } else {
        topCategoryName.textContent = "Bu ay gider kaydı yok";
        topCategoryAmount.textContent = "";
    }

    const comparison = getMonthlyComparison(incomeItems, expenseItems, selectedMonth);
    setText("monthlyComparisonPeriod", `${formatMonth(comparison.previous.month)} → ${formatMonth(selectedMonth)}`);
    setText("monthlyIncomeChange", formatMonthChange(comparison.incomeChange));
    setText("monthlyExpenseChange", formatMonthChange(comparison.expenseChange));
    setText("monthlyNetChange", formatMonthChange(comparison.netChange));
}

function renderReportChart(chartInstance, canvasId, fallbackId, config) {
    const fallback = document.getElementById(fallbackId);
    const canvas = document.getElementById(canvasId);
    if (!window.Chart) {
        canvas.parentElement.classList.add("d-none");
        fallback.classList.remove("d-none");
        return chartInstance;
    }

    canvas.parentElement.classList.remove("d-none");
    fallback.classList.add("d-none");
    if (chartInstance) {
        chartInstance.data = config.data;
        chartInstance.update();
        return chartInstance;
    }

    return new window.Chart(canvas, config);
}

function renderMonthlyTrendChart() {
    const trend = getMonthlyTrend(incomeItems, expenseItems, selectedMonth);
    monthlyIncomeExpenseChart = renderReportChart(
        monthlyIncomeExpenseChart,
        "monthlyIncomeExpenseChart",
        "monthlyChartFallback",
        {
            type: "bar",
            data: {
                labels: trend.map(item => formatMonth(item.month)),
                datasets: [
                    {
                        label: "Gelir",
                        data: trend.map(item => item.income),
                        backgroundColor: "rgba(25, 135, 84, 0.75)"
                    },
                    {
                        label: "Gider",
                        data: trend.map(item => item.expense),
                        backgroundColor: "rgba(200, 30, 30, 0.75)"
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: "index", intersect: false },
                plugins: {
                    legend: { position: "bottom" },
                    tooltip: {
                        callbacks: {
                            label: context => `${context.dataset.label}: ${formatMoney(context.parsed.y)}`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { callback: value => formatMoney(value) }
                    }
                }
            }
        }
    );
}

function renderSavingsScenarioChart() {
    const projection = getSavingsScenarios(incomeItems, expenseItems, selectedMonth);
    const colors = ["#111111", "#198754", "#c81e1e"];
    savingsScenarioChart = renderReportChart(
        savingsScenarioChart,
        "savingsScenarioChart",
        "savingsChartFallback",
        {
            type: "line",
            data: {
                labels: projection.months.map(formatMonth),
                datasets: projection.scenarios.map((scenario, index) => ({
                    label: scenario.label,
                    data: scenario.values,
                    borderColor: colors[index],
                    backgroundColor: colors[index],
                    tension: 0.25,
                    pointRadius: 2
                }))
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: "index", intersect: false },
                plugins: {
                    legend: { position: "bottom" },
                    tooltip: {
                        callbacks: {
                            label: context => `${context.dataset.label}: ${formatMoney(context.parsed.y)}`
                        }
                    }
                },
                scales: {
                    y: { ticks: { callback: value => formatMoney(value) } }
                }
            }
        }
    );
}

function downloadMonthlyCsv() {
    const csv = createCsv(getCurrentIncomeEntries(), getCurrentExpenseEntries());
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `istanbul-butce-${selectedMonth}.csv`;
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderScenarios() {
    const labels = {
        standart: "Bekâr Standart",
        yenimezun: "Yeni Mezun",
        kidemli: "Kıdemli Uzman",
        kisinti: "Kira/Yemek Kısıntısı"
    };
    const body = document.getElementById("scenarioComparisonBody");
    body.innerHTML = Object.entries(profiles).map(([key, profile]) => {
        const totals = calculateTotals(profile.income, profile.expenses);
        return `<tr>
            <td class="fw-bold">${labels[key]}</td>
            <td>${formatMoney(totals.income)}</td>
            <td>${formatMoney(totals.expense)}</td>
            <td class="${totals.net >= 0 ? "text-success" : "text-danger"} fw-bold">${formatMoney(totals.net)}</td>
            <td>%${totals.rate.toFixed(1)}</td>
        </tr>`;
    }).join("");
}

function renderBlogs(filter = "all") {
    const container = document.getElementById("blogCards");
    const posts = filter === "all" ? blogPosts : blogPosts.filter(post => post.category === filter);
    container.innerHTML = posts.map((post, index) => `
        <div class="col-md-6 col-lg-3">
            <div class="card blog-card h-100" data-post-index="${blogPosts.indexOf(post)}" role="button" tabindex="0">
                <div class="card-body">
                    <h5 class="fw-bold">${escapeHtml(post.title)}</h5>
                    <p class="text-muted small mb-0">${escapeHtml(post.summary)}</p>
                </div>
            </div>
        </div>
    `).join("");
}

function openBlog(postIndex) {
    const post = blogPosts[postIndex];
    if (!post) return;
    setText("blogModalTitle", post.title);
    document.getElementById("blogModalBody").innerHTML = post.body;
    if (window.bootstrap && bootstrap.Modal) {
        bootstrap.Modal.getOrCreateInstance(document.getElementById("blogModal")).show();
    }
}

function updateAll() {
    renderSummary();
    renderCategoryShares();
    renderComparison();
    renderBudgetStatus();
    renderMonthlyHistory();
    renderMonthlyHighlights();
    renderMonthlyTrendChart();
    renderSavingsScenarioChart();
}

function loadProfile(profileName, options = {}) {
    const profile = profiles[profileName];
    if (!profile) return;
    if (profileName === activeProfile) return;
    const hasCurrentItems = incomeItems.length > 0 || expenseItems.length > 0;
    if (options.confirm !== false && hasCurrentItems &&
        !window.confirm("Profil değişikliği mevcut gelir ve gider kayıtlarınızın yerine geçecek. Devam edilsin mi?")) {
        return;
    }

    const date = todayIsoDate();
    selectedMonth = date.slice(0, 7);
    incomeItems = cloneProfile(profile.income).map(item => ({ ...item, date }));
    expenseItems = cloneProfile(profile.expenses).map(item => ({ ...item, date }));
    activeProfile = profileName;
    lastDeletedItem = null;
    renderUndoNotice();
    syncBudgetInputs();
    renderRows();
    updateAll();
    document.querySelectorAll(".profile-btn").forEach(button => {
        button.classList.toggle("active", button.dataset.profile === profileName);
    });
    if (options.persist !== false) persistCurrentState();
}

function renderUndoNotice() {
    const notice = document.getElementById("undoNotice");
    if (!lastDeletedItem) {
        notice.classList.add("d-none");
        return;
    }

    notice.classList.remove("d-none");
    setText("undoMessage", `"${lastDeletedItem.item.name}" kaydı silindi.`);
}

function handleFieldEdit(items, event) {
    const input = event.target.closest("[data-field][data-index]");
    if (!input) return;

    const index = Number(input.dataset.index);
    const item = items[index];
    if (!item) return;

    const field = input.dataset.field;
    const result = validateField(field, input.value);
    if (!result.valid) {
        showAppNotice(result.message);
        if (event.type === "change") input.value = item[field];
        return;
    }

    item[field] = result.value;
    showAppNotice("");
    updateAll();
    persistCurrentState();
}

function bindTransactionTable(body, kind) {
    body.addEventListener("input", event => {
        const field = event.target.dataset.field;
        if (field === "name" || field === "amount") {
            handleFieldEdit(kind === "income" ? incomeItems : expenseItems, event);
        }
    });

    body.addEventListener("change", event => {
        const field = event.target.dataset.field;
        if (field === "recurring" && kind === "expense") {
            const item = expenseItems[Number(event.target.dataset.index)];
            if (!item) return;
            item.recurring = event.target.checked;
            showAppNotice("");
            renderRows();
            updateAll();
            persistCurrentState();
            return;
        }
        if (field === "category" || field === "date" || field === "name" || field === "amount") {
            handleFieldEdit(kind === "income" ? incomeItems : expenseItems, event);
        }
    });

    body.addEventListener("click", event => {
        const button = event.target.closest(`.remove-${kind}`);
        if (!button) return;

        const items = kind === "income" ? incomeItems : expenseItems;
        const index = Number(button.dataset.index);
        const item = items[index];
        if (!item || !window.confirm(`"${item.name}" kaydı silinsin mi?`)) return;

        lastDeletedItem = { kind, index, item: { ...item } };
        items.splice(index, 1);
        renderUndoNotice();
        renderRows();
        updateAll();
        persistCurrentState();
    });
}

function restoreDeletedItem() {
    if (!lastDeletedItem) return;

    const items = lastDeletedItem.kind === "income" ? incomeItems : expenseItems;
    items.splice(lastDeletedItem.index, 0, lastDeletedItem.item);
    lastDeletedItem = null;
    renderUndoNotice();
    renderRows();
    updateAll();
    persistCurrentState();
}

function initializeBudget() {
    try {
        const saved = window.BudgetStorage.load();
        if (!saved) {
            syncBudgetInputs();
            loadProfile("standart", { confirm: false, persist: false });
            return;
        }

        incomeItems = saved.incomeItems;
        expenseItems = saved.expenseItems;
        customIncomeCategories = saved.incomeCategories || [];
        customExpenseCategories = saved.expenseCategories || [];
        monthlyBudgets = saved.monthlyBudgets || {};
        savingsGoals = saved.savingsGoals || {};
        activeProfile = profiles[saved.activeProfile] ? saved.activeProfile : null;
        syncBudgetInputs();
        renderRows();
        updateAll();
        if (saved.needsMigration) persistCurrentState();
        document.querySelectorAll(".profile-btn").forEach(button => {
            button.classList.toggle("active", button.dataset.profile === activeProfile);
        });
    } catch (error) {
        storageWritable = false;
        showAppNotice(`${error.message} Kayıt korunuyor; üzerine yazılmadı.`, "warning");
        syncBudgetInputs();
        loadProfile("standart", { confirm: false, persist: false });
    }
}

function bindEvents() {
    document.getElementById("cloudAuthForm").addEventListener("submit", event => {
        event.preventDefault();
        signInCloudAccount();
    });
    document.getElementById("cloudSignUpBtn").addEventListener("click", signUpCloudAccount);
    document.getElementById("cloudSignOutBtn").addEventListener("click", signOutCloudAccount);
    document.getElementById("cloudBackupBtn").addEventListener("click", backupBudgetToCloud);
    document.getElementById("cloudRestoreBtn").addEventListener("click", restoreBudgetFromCloud);
    document.getElementById("cloudDeleteBtn").addEventListener("click", deleteCloudBudgetBackup);

    document.getElementById("addIncomeBtn").addEventListener("click", () => {
        incomeItems.push({ name: "Yeni Gelir", category: getIncomeCategories()[0], amount: 0, date: getCurrentMonthDate() });
        renderRows();
        updateAll();
        persistCurrentState();
    });

    document.getElementById("addExpenseBtn").addEventListener("click", () => {
        expenseItems.push({ name: "Yeni Gider", category: getExpenseCategories()[0], amount: 0, date: getCurrentMonthDate(), recurring: false });
        renderRows();
        updateAll();
        persistCurrentState();
    });

    document.getElementById("resetAllBtn").addEventListener("click", () => {
        if (!window.confirm("Tüm gelir ve gider kayıtları silinip bütçe sıfırlansın mı?")) return;
        try {
            window.BudgetStorage.clear();
        } catch (error) {
            showAppNotice(error.message);
            return;
        }
        storageWritable = true;
        incomeItems = [];
        expenseItems = [];
        customIncomeCategories = [];
        customExpenseCategories = [];
        monthlyBudgets = {};
        savingsGoals = {};
        activeProfile = null;
        lastDeletedItem = null;
        selectedMonth = todayIsoDate().slice(0, 7);
        renderUndoNotice();
        syncBudgetInputs();
        renderRows();
        updateAll();
        document.querySelectorAll(".profile-btn").forEach(button => button.classList.remove("active"));
        persistCurrentState();
    });

    document.getElementById("monthFilter").addEventListener("change", event => {
        const month = event.target.value;
        if (!validateField("date", `${month}-01`).valid) {
            showAppNotice("Geçerli bir ay seçin.");
            event.target.value = selectedMonth;
            return;
        }

        selectedMonth = month;
        showAppNotice("");
        document.getElementById("categoryLimitAmount").value = "";
        syncBudgetInputs();
        renderRows();
        updateAll();
    });

    document.getElementById("saveMonthlyBudgetBtn").addEventListener("click", () => {
        const value = document.getElementById("monthlyBudgetInput").value;
        const budget = getSelectedBudget();
        if (value === "") {
            budget.totalLimit = null;
        } else {
            const result = validateField("amount", value);
            if (!result.valid) {
                showAppNotice(result.message);
                return;
            }
            budget.totalLimit = result.value;
        }

        monthlyBudgets[selectedMonth] = budget;
        if (persistCurrentState()) showAppNotice("Aylık bütçe kaydedildi.", "success");
        updateAll();
    });

    document.getElementById("saveSavingsGoalBtn").addEventListener("click", () => {
        const value = document.getElementById("savingsGoalInput").value;
        if (value === "") {
            delete savingsGoals[selectedMonth];
            if (persistCurrentState()) showAppNotice("Tasarruf hedefi kaldırıldı.", "success");
            updateAll();
            return;
        }

        const result = validateField("amount", value);
        if (!result.valid) {
            showAppNotice(result.message);
            return;
        }
        savingsGoals[selectedMonth] = result.value;
        if (persistCurrentState()) showAppNotice("Tasarruf hedefi kaydedildi.", "success");
        updateAll();
    });

    document.getElementById("addCategoryLimitBtn").addEventListener("click", () => {
        const category = document.getElementById("categoryLimitCategory").value;
        const amountResult = validateField("amount", document.getElementById("categoryLimitAmount").value);
        if (!amountResult.valid) {
            showAppNotice(amountResult.message);
            return;
        }

        const budget = getSelectedBudget();
        budget.categoryLimits[category] = amountResult.value;
        monthlyBudgets[selectedMonth] = budget;
        document.getElementById("categoryLimitAmount").value = "";
        renderCategoryLimits();
        if (persistCurrentState()) showAppNotice("Kategori limiti kaydedildi.", "success");
        updateAll();
    });

    document.getElementById("categoryLimitsList").addEventListener("click", event => {
        const button = event.target.closest("[data-remove-limit]");
        if (!button) return;
        const budget = getSelectedBudget();
        delete budget.categoryLimits[button.dataset.removeLimit];
        monthlyBudgets[selectedMonth] = budget;
        renderCategoryLimits();
        if (persistCurrentState()) showAppNotice("Kategori limiti kaldırıldı.", "success");
        updateAll();
    });

    document.getElementById("addCustomCategoryBtn").addEventListener("click", () => {
        const type = document.getElementById("newCategoryType").value;
        const input = document.getElementById("newCategoryName");
        const result = validateField("category", input.value);
        if (!result.valid) {
            showAppNotice("Kategori adı boş bırakılamaz.");
            return;
        }

        const categories = type === "income" ? getIncomeCategories() : getExpenseCategories();
        if (categories.some(category => category.toLocaleLowerCase("tr-TR") === result.value.toLocaleLowerCase("tr-TR"))) {
            showAppNotice("Bu kategori zaten mevcut.");
            return;
        }

        if (type === "income") customIncomeCategories.push(result.value);
        else customExpenseCategories.push(result.value);
        input.value = "";
        refreshCategoryControls();
        renderRows();
        const saved = persistCurrentState();
        if (saved) showAppNotice("Kategori eklendi.", "success");
    });

    document.getElementById("exportCsvBtn").addEventListener("click", downloadMonthlyCsv);
    document.getElementById("categoryManagerForm").addEventListener("submit", event => {
        event.preventDefault();
        document.getElementById("addCustomCategoryBtn").click();
    });

    document.getElementById("undoDeleteBtn").addEventListener("click", restoreDeletedItem);
    document.querySelectorAll(".profile-btn").forEach(button => {
        button.addEventListener("click", () => loadProfile(button.dataset.profile));
    });

    bindTransactionTable(document.getElementById("incomeBody"), "income");
    bindTransactionTable(document.getElementById("expenseBody"), "expense");

    document.getElementById("blogFilters").addEventListener("click", event => {
        const button = event.target.closest("[data-category]");
        if (!button) return;
        document.querySelectorAll("#blogFilters [data-category]").forEach(item => item.classList.remove("active", "btn-dark"));
        button.classList.add("active", "btn-dark");
        renderBlogs(button.dataset.category);
    });
    document.getElementById("blogCards").addEventListener("click", event => {
        const card = event.target.closest("[data-post-index]");
        if (card) openBlog(Number(card.dataset.postIndex));
    });
    document.getElementById("blogCards").addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        const card = event.target.closest("[data-post-index]");
        if (card) openBlog(Number(card.dataset.postIndex));
    });
}

document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    initializeBudget();
    renderScenarios();
    renderBlogs();
    initializeCloudAuth();
});
