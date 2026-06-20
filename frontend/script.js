const app = document.getElementById('app');
const API_URL = localStorage.getItem('apiUrl') || 'http://localhost:5000/api';

let currentPage = 'Dashboard';
let state = {
  token: localStorage.getItem('token') || '',
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  dashboard: null,
  transactions: [],
  budgets: [],
  search: '',
};

function money(value) {
  return `$${Number(value || 0).toFixed(0)}`;
}

function initials(name = 'RA') {
  return name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase() || 'RA';
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString().slice(0, 10);
}

function showMessage(text, type = 'info') {
  const box = document.querySelector('.message-box');
  if (box) {
    box.textContent = text;
    box.className = `message-box ${type}`;
  } else {
    alert(text);
  }
}

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

function saveAuth(token, user) {
  state.token = token;
  state.user = user;
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  state = { token: '', user: null, dashboard: null, transactions: [], budgets: [], search: '' };
  loginScreen();
}

function loginScreen(mode = 'login') {
  const isRegister = mode === 'register';
  app.innerHTML = `
    <section class="login-screen">
      <form class="login-card" id="authForm">
        <h1>Finance Tracker</h1>
        <p class="login-subtitle">${isRegister ? 'Create your account to start tracking.' : 'Welcome Back! Please login to your account.'}</p>
        <div class="message-box"></div>
        ${isRegister ? `
        <div class="form-group">
          <label>Full Name</label>
          <input name="name" type="text" placeholder="Enter your name" required>
        </div>
        <div class="form-group">
          <label>Phone</label>
          <input name="phone" type="text" placeholder="Enter your phone number">
        </div>` : ''}
        <div class="form-group">
          <label>Email</label>
          <input name="email" type="email" placeholder="Enter your email" required>
        </div>
        <div class="form-group">
          <label>Password</label>
          <input name="password" type="password" placeholder="Enter your password" required minlength="6">
        </div>
        <button class="primary-btn login-btn" type="submit">${isRegister ? 'Register' : 'Login'}</button>
        <p class="register-text">
          ${isRegister ? 'Already have an account?' : 'Don’t have an account?'}
          <a href="#" id="switchAuth">${isRegister ? 'Login' : 'Register'}</a>
        </p>
      </form>
    </section>`;

  document.getElementById('switchAuth').addEventListener('click', (e) => {
    e.preventDefault();
    loginScreen(isRegister ? 'login' : 'register');
  });

  document.getElementById('authForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const body = Object.fromEntries(form.entries());
    try {
      showMessage('Please wait...');
      const result = await api(isRegister ? '/auth/register' : '/auth/login', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      saveAuth(result.token, result.user);
      await renderApp('Dashboard');
    } catch (error) {
      showMessage(error.message, 'error');
    }
  });
}

async function loadDashboard() {
  state.dashboard = await api('/dashboard/summary');
}

async function loadTransactions(search = '') {
  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  const result = await api(`/transactions${query}`);
  state.transactions = result.transactions || [];
}

async function loadBudgets() {
  const result = await api('/budgets');
  state.budgets = result.budgets || [];
}

function layout(content) {
  const pages = ['Dashboard', 'Transactions', 'Reports', 'Budgets', 'Settings'];
  const name = state.user?.name || 'Rezwan Ahmed';
  app.innerHTML = `
    <section class="app-shell">
      <aside class="sidebar">
        <h1 class="brand">Finance Tracker</h1>
        <nav class="nav">
          ${pages.map(page => `<button class="nav-item ${currentPage === page ? 'active' : ''}" data-page="${page}">${page}</button>`).join('')}
        </nav>
      </aside>
      <section class="main-area">
        <div class="topbar">
          <input class="search-box" id="globalSearch" placeholder="Search transactions..." value="${state.search || ''}" />
          <div class="avatar">${initials(name)}</div>
        </div>
        ${content}
      </section>
    </section>`;

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => renderApp(btn.dataset.page));
  });

  const searchBox = document.getElementById('globalSearch');
  searchBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      state.search = searchBox.value.trim();
      renderApp('Transactions');
    }
  });

  bindPageEvents();
}

function pageHeader(title, desc) {
  return `<h2 class="page-title">${title}</h2><p class="page-desc">${desc}</p><div class="message-box"></div>`;
}

function stats(cards, tall = false) {
  return `<div class="stats-grid">${cards.map(card => `
    <div class="stat-card ${tall ? 'tall' : ''}">
      <label>${card.label}</label>
      <strong>${card.value}</strong>
    </div>`).join('')}</div>`;
}

function barChart(monthly = []) {
  const rows = monthly.length ? monthly : [{ month: 'Jan', income: 0, expense: 0 }];
  const max = Math.max(1, ...rows.map(row => Math.max(Number(row.income || 0), Number(row.expense || 0))));
  return `<div class="chart-card">
    <h3>Income vs Expense</h3>
    <div class="bar-chart">
      ${rows.map(row => `<div class="bar-group">
        <div class="bar income-bar" style="height:${(Number(row.income || 0) / max) * 190}px"></div>
        <div class="bar expense-bar" style="height:${(Number(row.expense || 0) / max) * 190}px"></div>
        <span>${row.month}</span>
      </div>`).join('')}
    </div>
    <div class="legend"><span class="income">income</span> &nbsp; <span class="expense">expense</span></div>
  </div>`;
}

function pieChart(categoryExpense = []) {
  const total = categoryExpense.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const labels = categoryExpense.length ? categoryExpense : [{ category: 'No expense', amount: 1 }];
  const colors = ['#2f63e7', '#16a34a', '#ea2525', '#f59e0b', '#8b5cf6', '#0ea5e9'];
  let start = 0;
  const stops = labels.map((item, i) => {
    const percent = total ? (Number(item.amount || 0) / total) * 100 : 100;
    const value = `${colors[i % colors.length]} ${start}% ${start + percent}%`;
    start += percent;
    return value;
  }).join(', ');

  return `<div class="chart-card">
    <h3>Category-wise Expense</h3>
    <div class="pie-wrap">
      <div class="pie" style="background:conic-gradient(${stops})"></div>
      <div class="pie-labels">
        ${labels.map((item, i) => `<span style="color:${colors[i % colors.length]}">${item.category} ${total ? Math.round((Number(item.amount) / total) * 100) : 0}%</span>`).join('')}
      </div>
    </div>
  </div>`;
}

function transactionTable() {
  return `<div class="table-card">
    <table class="transaction-table">
      <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th><th>Type</th><th>Actions</th></tr></thead>
      <tbody>
        ${state.transactions.length ? state.transactions.map(t => {
          const sign = t.type === 'income' ? '+' : '-';
          return `<tr>
            <td>${formatDate(t.transaction_date)}</td><td>${t.category}</td><td>${t.description || ''}</td>
            <td class="${t.type === 'income' ? 'amount-income' : 'amount-expense'}">${sign}${money(t.amount)}</td>
            <td>${t.type}</td>
            <td>
              <button class="edit-btn" data-edit="${t.id}">Edit</button>
              <button class="delete-btn" data-delete="${t.id}">Delete</button>
            </td>
          </tr>`;
        }).join('') : `<tr><td colspan="6">No transactions yet. Add your first transaction above.</td></tr>`}
      </tbody>
    </table>
  </div>`;
}

function dashboard() {
  const d = state.dashboard || { totals: {}, monthly: [], categoryExpense: [] };
  return `${pageHeader('Dashboard', 'Overview of your financial activity')}
    ${stats([
      {label:'Total Income', value: money(d.totals.totalIncome)},
      {label:'Total Expense', value: money(d.totals.totalExpense)},
      {label:'Balance', value: money(d.totals.balance)}
    ])}
    <section class="dashboard-content">${barChart(d.monthly)}${pieChart(d.categoryExpense)}</section>`;
}

function transactionsPage() {
  return `${pageHeader('Transactions', 'Manage your income and expenses')}
    <form class="add-form" id="transactionForm">
      <input name="transaction_date" type="date" required>
      <input name="category" placeholder="Category" required>
      <input name="description" placeholder="Description">
      <input name="amount" type="number" step="0.01" placeholder="Amount" required>
      <select name="type"><option value="expense">expense</option><option value="income">income</option></select>
      <button class="primary-btn" type="submit">+ Add Transaction</button>
    </form>
    <div class="filters">
      <button class="primary-btn small-btn" id="clearSearch">Clear Search</button>
    </div>
    ${transactionTable()}`;
}

function reportsPage() {
  const d = state.dashboard || { totals: {}, monthly: [], categoryExpense: [] };
  const thisMonth = (d.monthly || []).at(-1) || { income: 0, expense: 0 };
  const avgIncome = d.monthly?.length ? d.monthly.reduce((s, r) => s + Number(r.income || 0), 0) / d.monthly.length : 0;
  const avgExpense = d.monthly?.length ? d.monthly.reduce((s, r) => s + Number(r.expense || 0), 0) / d.monthly.length : 0;
  return `${pageHeader('Reports', 'Analytics and insights about your finances')}
    ${stats([{label:'This Month', value: money(Number(thisMonth.income || 0) - Number(thisMonth.expense || 0))}, {label:'Average Income', value: money(avgIncome)}, {label:'Average expense', value: money(avgExpense)}], true)}
    <section class="report-content">${barChart(d.monthly)}${pieChart(d.categoryExpense)}</section>`;
}

function budgetsPage() {
  return `${pageHeader('Budgets', 'Manage your budgets and spending limit')}
    <form class="budget-form" id="budgetForm">
      <input name="category" placeholder="Category" required>
      <input name="amount" type="number" step="0.01" placeholder="Budget amount" required>
      <input name="month" type="month" value="${new Date().toISOString().slice(0, 7)}">
      <button class="primary-btn" type="submit">Save</button>
    </form>
    <div class="table-card">
      <h3>Budget Update</h3>
      <table class="budget-table">
        <thead><tr><th>Category</th><th>Budget</th><th>Spent</th><th>Remaining</th><th>Progress</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          ${state.budgets.length ? state.budgets.map(row => {
            const percent = Math.min(100, Math.max(0, Number(row.percentage || 0)));
            return `<tr><td>${row.category}</td><td>${money(row.budget)}</td><td>${money(row.spent)}</td><td>${money(row.remaining)}</td><td><div class="progress"><span style="width:${percent}%"></span></div></td><td class="${row.status === 'Healthy' ? 'status-healthy' : 'status-neutral'}">${row.status}</td><td><button class="delete-btn" data-delete-budget="${row.id}">Delete</button></td></tr>`;
          }).join('') : `<tr><td colspan="7">No budgets yet. Add a budget above.</td></tr>`}
        </tbody>
      </table>
    </div>`;
}

function settingsPage() {
  const user = state.user || {};
  return `${pageHeader('Settings', 'Manage your account and preferences')}
    <section class="settings-grid">
      <div>
        <form class="panel" id="profileForm">
          <h3>Profile Information</h3>
          <div class="profile-grid">
            <label>Full Name<input name="name" value="${user.name || ''}" required></label>
            <label>Email<input value="${user.email || ''}" disabled></label>
            <label>Phone<input name="phone" value="${user.phone || ''}"></label>
          </div>
          <button class="primary-btn" type="submit">Save Changes</button>
        </form>
        <form class="panel" id="passwordForm" style="margin-top:24px">
          <h3>Security</h3>
          <div class="profile-grid">
            <label>Current Password<input name="currentPassword" placeholder="Current Password" type="password" required></label>
            <label>New Password<input name="newPassword" placeholder="New Password" type="password" required minlength="6"></label>
          </div>
          <button class="primary-btn" type="submit">Save</button>
        </form>
      </div>
      <div>
        <div class="account-card">
          <h3>Account</h3>
          <div class="big-avatar">${initials(user.name)}</div>
          <strong>${user.name || ''}</strong><br>
          <span>${user.email || ''}</span>
        </div>
        <div class="account-card preferences">
          <h3>Preferences</h3>
          <p>Themes</p><p>Notifications</p><p>Privacy & Security</p>
        </div>
        <button class="primary-btn logout-btn" id="logoutBtn">Log Out</button>
      </div>
    </section>`;
}

async function renderApp(page) {
  if (!state.token) return loginScreen();
  currentPage = page;
  try {
    if (page === 'Dashboard' || page === 'Reports') await loadDashboard();
    if (page === 'Transactions') await loadTransactions(state.search);
    if (page === 'Budgets') await loadBudgets();

    const pages = { Dashboard: dashboard, Transactions: transactionsPage, Reports: reportsPage, Budgets: budgetsPage, Settings: settingsPage };
    layout(pages[page]());
  } catch (error) {
    if (error.message.toLowerCase().includes('token')) return logout();
    app.innerHTML = `<div class="error-page"><h2>Connection problem</h2><p>${error.message}</p><p>Make sure the backend is running on http://localhost:5000</p><button class="primary-btn" onclick="location.reload()">Retry</button></div>`;
  }
}

function bindPageEvents() {
  const transactionForm = document.getElementById('transactionForm');
  if (transactionForm) {
    transactionForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const body = Object.fromEntries(new FormData(e.target).entries());
        await api('/transactions', { method: 'POST', body: JSON.stringify(body) });
        showMessage('Transaction added successfully', 'success');
        await renderApp('Transactions');
      } catch (error) { showMessage(error.message, 'error'); }
    });
  }

  document.querySelectorAll('[data-delete]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this transaction?')) return;
      await api(`/transactions/${btn.dataset.delete}`, { method: 'DELETE' });
      await renderApp('Transactions');
    });
  });

  document.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const item = state.transactions.find(t => String(t.id) === String(btn.dataset.edit));
      if (!item) return;
      const amount = prompt('Enter new amount', item.amount);
      if (!amount) return;
      await api(`/transactions/${item.id}`, { method: 'PUT', body: JSON.stringify({ amount }) });
      await renderApp('Transactions');
    });
  });

  const clearSearch = document.getElementById('clearSearch');
  if (clearSearch) clearSearch.addEventListener('click', () => { state.search = ''; renderApp('Transactions'); });

  const budgetForm = document.getElementById('budgetForm');
  if (budgetForm) {
    budgetForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const body = Object.fromEntries(new FormData(e.target).entries());
        await api('/budgets', { method: 'POST', body: JSON.stringify(body) });
        showMessage('Budget saved successfully', 'success');
        await renderApp('Budgets');
      } catch (error) { showMessage(error.message, 'error'); }
    });
  }

  document.querySelectorAll('[data-delete-budget]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this budget?')) return;
      await api(`/budgets/${btn.dataset.deleteBudget}`, { method: 'DELETE' });
      await renderApp('Budgets');
    });
  });

  const profileForm = document.getElementById('profileForm');
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const body = Object.fromEntries(new FormData(e.target).entries());
        const result = await api('/users/profile', { method: 'PUT', body: JSON.stringify(body) });
        state.user = result.user;
        localStorage.setItem('user', JSON.stringify(result.user));
        showMessage('Profile updated successfully', 'success');
        await renderApp('Settings');
      } catch (error) { showMessage(error.message, 'error'); }
    });
  }

  const passwordForm = document.getElementById('passwordForm');
  if (passwordForm) {
    passwordForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const body = Object.fromEntries(new FormData(e.target).entries());
        await api('/users/password', { method: 'PUT', body: JSON.stringify(body) });
        showMessage('Password changed successfully', 'success');
        e.target.reset();
      } catch (error) { showMessage(error.message, 'error'); }
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
}

if (state.token) renderApp('Dashboard');
else loginScreen();
