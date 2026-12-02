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

function getTotals() {
    const totalIncome = incomeItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const totalExpense = expenseItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const net = totalIncome - totalExpense;
    const rate = totalIncome > 0 ? (net / totalIncome) * 100 : 0;
    return { totalIncome, totalExpense, net, rate };
}

function categoryOptions(categories, selected) {
    return categories.map(category =>
        `<option value="${escapeHtml(category)}"${category === selected ? " selected" : ""}>${escapeHtml(category)}</option>`
    ).join("");
}

function renderRows() {
    const incomeBody = document.getElementById("incomeBody");
    const expenseBody = document.getElementById("expenseBody");

    incomeBody.innerHTML = incomeItems.map((item, index) => `
        <tr>
            <td><input class="income-name" data-index="${index}" value="${escapeHtml(item.name)}" aria-label="Gelir kalem adı"></td>
            <td><select class="income-category" data-index="${index}" aria-label="Gelir kategorisi">${categoryOptions(incomeCategories, item.category)}</select></td>
            <td><input class="amount-input income-amount" data-index="${index}" type="number" min="0" step="100" value="${Number(item.amount) || 0}" aria-label="Gelir tutarı"></td>
            <td><button class="btn btn-sm btn-outline-danger remove-income" data-index="${index}" aria-label="${escapeHtml(item.name)} gelirini sil"><i class="bi bi-trash"></i></button></td>
        </tr>
    `).join("");

    expenseBody.innerHTML = expenseItems.map((item, index) => `
        <tr>
            <td><input class="expense-name" data-index="${index}" value="${escapeHtml(item.name)}" aria-label="Gider kalem adı"></td>
            <td><select class="expense-category" data-index="${index}" aria-label="Gider kategorisi">${categoryOptions(expenseCategories, item.category)}</select></td>
            <td><input class="amount-input expense-amount" data-index="${index}" type="number" min="0" step="100" value="${Number(item.amount) || 0}" aria-label="Gider tutarı"></td>
            <td><button class="btn btn-sm btn-outline-danger remove-expense" data-index="${index}" aria-label="${escapeHtml(item.name)} giderini sil"><i class="bi bi-trash"></i></button></td>
        </tr>
    `).join("");
}

function renderSummary() {
    const totals = getTotals();
    setText("totalIncome", formatMoney(totals.totalIncome));
    setText("totalExpense", formatMoney(totals.totalExpense));

    const netElement = document.getElementById("netSaving");
    netElement.textContent = formatMoney(totals.net);
    netElement.classList.toggle("net-positive", totals.net >= 0);
    netElement.classList.toggle("net-negative", totals.net < 0);

    setText("savingStatus", totals.net >= 0 ? "Tasarruf" : "Açık");
    setText("savingRate", "%" + totals.rate.toFixed(1));

    setText("monthlySavingProjection", formatMoney(totals.net));
    setText("yearlyProjection", formatMoney(totals.net * 12));

    const bar = document.getElementById("projectionBar");
    const positiveRatio = totals.totalIncome > 0 ? Math.max(0, totals.rate) : 0;
    bar.style.width = Math.min(100, positiveRatio) + "%";
    bar.classList.toggle("bg-success", totals.net >= 0);
    bar.classList.toggle("bg-danger", totals.net < 0);
}

function renderCategoryShares() {
    const container = document.getElementById("categoryShares");
    const totals = getTotals();
    if (totals.totalExpense <= 0) {
        container.innerHTML = '<p class="text-muted mb-0">Gider girildiğinde kategori payları burada gösterilir.</p>';
        return;
    }

    const shares = {};
    expenseItems.forEach(item => {
        shares[item.category] = (shares[item.category] || 0) + (Number(item.amount) || 0);
    });

    container.innerHTML = Object.entries(shares)
        .sort((a, b) => b[1] - a[1])
        .map(([category, amount]) => {
            const percentage = (amount / totals.totalExpense) * 100;
            return `<div class="category-share-row">
                <span class="label" title="${escapeHtml(category)}">${escapeHtml(category)}</span>
                <div class="bar-container"><div class="bar-fill${percentage >= 15 ? " high" : ""}" style="width:${percentage}%"></div></div>
                <span class="pct">${percentage.toFixed(1)}%</span>
            </div>`;
        }).join("");
}

function renderComparison() {
    const container = document.getElementById("tuikComparison");
    const shares = {};
    expenseItems.forEach(item => {
        shares[item.category] = (shares[item.category] || 0) + (Number(item.amount) || 0);
    });
    const totalExpense = expenseItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    container.innerHTML = expenseCategories.map(category => {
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

function totalsForItems(income, expenses) {
    const incomeTotal = income.reduce((sum, item) => sum + item.amount, 0);
    const expenseTotal = expenses.reduce((sum, item) => sum + item.amount, 0);
    const net = incomeTotal - expenseTotal;
    return { income: incomeTotal, expense: expenseTotal, net, rate: incomeTotal ? (net / incomeTotal) * 100 : 0 };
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
        const totals = totalsForItems(profile.income, profile.expenses);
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
}

function loadProfile(profileName) {
    const profile = profiles[profileName];
    if (!profile) return;
    incomeItems = cloneProfile(profile.income);
    expenseItems = cloneProfile(profile.expenses);
    renderRows();
    updateAll();
    document.querySelectorAll(".profile-btn").forEach(button => {
        button.classList.toggle("active", button.dataset.profile === profileName);
    });
}

function bindEvents() {
    document.getElementById("addIncomeBtn").addEventListener("click", () => {
        incomeItems.push({ name: "Yeni Gelir", category: "Maaş", amount: 0 });
        renderRows();
        updateAll();
    });

    document.getElementById("addExpenseBtn").addEventListener("click", () => {
        expenseItems.push({ name: "Yeni Gider", category: "Diğer", amount: 0 });
        renderRows();
        updateAll();
    });

    document.getElementById("resetAllBtn").addEventListener("click", () => {
        incomeItems = [];
        expenseItems = [];
        renderRows();
        updateAll();
        document.querySelectorAll(".profile-btn").forEach(button => button.classList.remove("active"));
    });

    document.querySelectorAll(".profile-btn").forEach(button => {
        button.addEventListener("click", () => loadProfile(button.dataset.profile));
    });

    document.getElementById("incomeBody").addEventListener("input", event => {
        const index = Number(event.target.dataset.index);
        if (event.target.classList.contains("income-name")) incomeItems[index].name = event.target.value;
        if (event.target.classList.contains("income-amount")) incomeItems[index].amount = Math.max(0, Number(event.target.value) || 0);
        if (event.target.classList.contains("income-name") || event.target.classList.contains("income-amount")) updateAll();
    });
    document.getElementById("incomeBody").addEventListener("change", event => {
        const index = Number(event.target.dataset.index);
        if (event.target.classList.contains("income-category")) {
            incomeItems[index].category = event.target.value;
            updateAll();
        }
    });
    document.getElementById("incomeBody").addEventListener("click", event => {
        const button = event.target.closest(".remove-income");
        if (!button) return;
        incomeItems.splice(Number(button.dataset.index), 1);
        renderRows();
        updateAll();
    });

    document.getElementById("expenseBody").addEventListener("input", event => {
        const index = Number(event.target.dataset.index);
        if (event.target.classList.contains("expense-name")) expenseItems[index].name = event.target.value;
        if (event.target.classList.contains("expense-amount")) expenseItems[index].amount = Math.max(0, Number(event.target.value) || 0);
        if (event.target.classList.contains("expense-name") || event.target.classList.contains("expense-amount")) updateAll();
    });
    document.getElementById("expenseBody").addEventListener("change", event => {
        const index = Number(event.target.dataset.index);
        if (event.target.classList.contains("expense-category")) {
            expenseItems[index].category = event.target.value;
            updateAll();
        }
    });
    document.getElementById("expenseBody").addEventListener("click", event => {
        const button = event.target.closest(".remove-expense");
        if (!button) return;
        expenseItems.splice(Number(button.dataset.index), 1);
        renderRows();
        updateAll();
    });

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
    loadProfile("standart");
    renderScenarios();
    renderBlogs();
});
