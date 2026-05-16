let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let categories = JSON.parse(localStorage.getItem('categories')) || ['Makanan', 'Transportasi', 'Hiburan'];
let myChart;

const form = document.getElementById('transaction-form');
const transactionList = document.getElementById('transaction-list');
const totalBalance = document.getElementById('total-balance');
const catSelect = document.getElementById('category-select');
const themeToggle = document.getElementById('theme-toggle');

// Inisialisasi
function init() {
    renderCategories();
    updateUI();
}

// Render Kategori ke Select
function renderCategories() {
    catSelect.innerHTML = categories.map(c => `<option value="${c}">${c}</option>`).join('');
}

// Tambah Kategori Baru
document.getElementById('add-cat-btn').addEventListener('click', () => {
    const newCat = prompt("Masukkan nama kategori baru:");
    if (newCat && !categories.includes(newCat)) {
        categories.push(newCat);
        localStorage.setItem('categories', JSON.stringify(categories));
        renderCategories();
    }
});

// Tambah Transaksi
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const transaction = {
        id: Date.now(),
        name: document.getElementById('item-name').value,
        amount: parseFloat(document.getElementById('amount').value),
        category: catSelect.value
    };
    transactions.push(transaction);
    updateLocalStorage();
    form.reset();
    updateUI();
});

// Hapus Transaksi
function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateLocalStorage();
    updateUI();
}

function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Update Tampilan (List, Total, Chart)
function updateUI() {
    const sortVal = document.getElementById('sort-select').value;
    let sortedData = [...transactions];

    if(sortVal === 'amount-high') sortedData.sort((a,b) => b.amount - a.amount);
    if(sortVal === 'category') sortedData.sort((a,b) => a.category.localeCompare(b.category));
    if(sortVal === 'newest') sortedData.sort((a,b) => b.id - a.id);

    transactionList.innerHTML = '';
    let total = 0;
    const catTotals = {};

    sortedData.forEach(t => {
        total += t.amount;
        catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;

        const div = document.createElement('div');
        div.className = 'transaction-item';
        div.innerHTML = `
            <div>
                <strong>${t.name}</strong><br>
                <small style="color: #3498db">$${t.amount.toFixed(2)}</small> 
                <span style="font-size: 10px; background:#eee; padding:2px 5px; border-radius:3px; color:#333">${t.category}</span>
            </div>
            <button class="btn-delete" onclick="deleteTransaction(${t.id})">Hapus</button>
        `;
        transactionList.appendChild(div);
    });

    totalBalance.innerText = `$${total.toFixed(2)}`;
    updateChart(catTotals);
}

// Chart.js Logic
function updateChart(catTotals) {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    const data = {
        labels: Object.keys(catTotals),
        datasets: [{
            data: Object.values(catTotals),
            backgroundColor: ['#2ecc71', '#3498db', '#f1c40f', '#e74c3c', '#9b59b6', '#ff9f43']
        }]
    };

    if (myChart) myChart.destroy();
    myChart = new Chart(ctx, {
        type: 'pie',
        data: data,
        options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
}

// Dark Mode Logic
themeToggle.addEventListener('click', () => {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    document.body.setAttribute('data-theme', isDark ? 'light' : 'dark');
    themeToggle.innerText = isDark ? '🌙 Mode Gelap' : '☀️ Mode Terang';
});

document.getElementById('sort-select').addEventListener('change', updateUI);

init();