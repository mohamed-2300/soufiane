// Theme Toggle Functionality
document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            document.body.classList.toggle('light-mode');
            
            // Save theme preference
            const isLightMode = document.body.classList.contains('light-mode');
            localStorage.setItem('theme', isLightMode ? 'light' : 'dark');
        });
    }
});

// Load saved theme
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
}

// Listen for Livewire browser events to trigger UI updates
document.addEventListener('dashboard-refresh', function() {
    try { if (typeof updateDashboard === 'function') updateDashboard(); } catch(e) { console.error(e); }
});

document.addEventListener('notify', function(e) {
    try {
        const detail = e.detail || {};
        if (detail.message) {
            // Simple alert for now — can be replaced with toast UI
            console.log('NOTIFY', detail.type, detail.message);
        }
    } catch(err) { console.error(err); }
});

// ===== DATA PERSISTENCE FIXES =====
// Safeguard: Check if data exists before overwriting
let transactions = JSON.parse(localStorage.getItem('budgetData')) || {
    income: [],
    expenses: []
};

let budgetGoals = JSON.parse(localStorage.getItem('budgetGoals')) || {
    housing: 0,
    food: 0,
    transport: 0,
    utilities: 0,
    entertainment: 0,
    shopping: 0,
    healthcare: 0,
    education: 0,
    other: 0
};

let savingsGoals = JSON.parse(localStorage.getItem('savingsGoals')) || [];

let currentView = 'monthly';
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const categoryNames = {
    housing: 'Housing',
    food: 'Food & Dining',
    transport: 'Transportation',
    utilities: 'Utilities',
    entertainment: 'Entertainment',
    shopping: 'Shopping',
    healthcare: 'Healthcare',
    education: 'Education',
    other: 'Other Expenses'
};

// ===== NOTIFICATION SYSTEM =====
let notifications = JSON.parse(localStorage.getItem('budgetNotifications')) || [];

function initNotificationSystem() {
    // Only run on index.html
    if (!window.location.pathname.includes('index.html') && window.location.pathname !== '/') {
        return;
    }
    
    updateNotificationBadge();
    renderNotifications();
    
    // Setup notification bell click
    const notificationBell = document.getElementById('notificationBell');
    const notificationDropdown = document.getElementById('notificationDropdown');
    
    if (notificationBell && notificationDropdown) {
        notificationBell.addEventListener('click', function(e) {
            e.stopPropagation();
            notificationDropdown.style.display = 
                notificationDropdown.style.display === 'block' ? 'none' : 'block';
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function() {
            notificationDropdown.style.display = 'none';
        });
        
        // Prevent dropdown from closing when clicking inside
        notificationDropdown.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    }
    
    // Monitor the alert banner for changes
    const alertBanner = document.getElementById('budgetAlert');
    if (alertBanner) {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                    const displayStyle = alertBanner.style.display;
                    if (displayStyle === 'flex' || displayStyle === 'block') {
                        // Alert is showing, add to notifications
                        const title = document.getElementById('alertTitle')?.textContent || 'Budget Alert';
                        const message = document.getElementById('alertMessage')?.textContent || '';
                        const alertType = alertBanner.className.includes('danger') ? 'danger' : 'warning';
                        
                        addNotification(title, message, alertType);
                        
                        // Hide the banner after capturing
                        setTimeout(() => {
                            alertBanner.style.display = 'none';
                        }, 100);
                    }
                }
            });
        });
        
        observer.observe(alertBanner, { attributes: true, attributeFilter: ['style'] });
    }
    
    // Hook into celebration modal
    const celebrationModal = document.getElementById('celebrationModal');
    if (celebrationModal) {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                    const displayStyle = celebrationModal.style.display;
                    if (displayStyle === 'flex' || displayStyle === 'block') {
                        const message = document.getElementById('celebrationMessage')?.textContent || 'You\'ve reached your savings goal!';
                        
                        addNotification('🎉 Congratulations!', message, 'celebration');
                        
                        // Hide the modal after capturing
                        setTimeout(() => {
                            celebrationModal.style.display = 'none';
                        }, 100);
                    }
                }
            });
        });
        
        observer.observe(celebrationModal, { attributes: true, attributeFilter: ['style'] });
    }
}

// Add notification to list
function addNotification(title, message, type = 'info') {
    const newNotification = {
        id: Date.now(),
        title: title,
        message: message,
        type: type,
        timestamp: new Date().toISOString(),
        read: false
    };
    
    notifications.unshift(newNotification);
    
    // Keep only last 50 notifications
    if (notifications.length > 50) {
        notifications = notifications.slice(0, 50);
    }
    
    saveNotifications();
    updateNotificationBadge();
    renderNotifications();
}

// Save notifications to localStorage
function saveNotifications() {
    localStorage.setItem('budgetNotifications', JSON.stringify(notifications));
}

// Update notification badge count
function updateNotificationBadge() {
    const badge = document.getElementById('notificationBadge');
    const unreadCount = notifications.filter(n => !n.read).length;
    
    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }
}

// Render notifications in dropdown
function renderNotifications() {
    const notificationList = document.getElementById('notificationList');
    if (!notificationList) return;
    
    if (notifications.length === 0) {
        notificationList.innerHTML = '<div class="empty-notifications">No notifications yet</div>';
        return;
    }
    
    notificationList.innerHTML = notifications.map(notification => {
        const timeAgo = getTimeAgo(notification.timestamp);
        const typeClass = notification.type || 'info';
        
        return `
            <div class="notification-item ${typeClass}" onclick="markNotificationAsRead(${notification.id})">
                <div class="notification-title">${notification.title}</div>
                <div class="notification-message">${notification.message}</div>
                <div class="notification-time">${timeAgo}</div>
            </div>
        `;
    }).join('');
}

// Mark notification as read
function markNotificationAsRead(id) {
    const notification = notifications.find(n => n.id === id);
    if (notification) {
        notification.read = true;
        saveNotifications();
        updateNotificationBadge();
        renderNotifications();
    }
}

// Clear all notifications
function clearNotifications() {
    if (notifications.length === 0) return;
    
    if (confirm('Clear all notifications?')) {
        notifications = [];
        saveNotifications();
        updateNotificationBadge();
        renderNotifications();
    }
}

// Helper: Calculate time ago
function getTimeAgo(timestamp) {
    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return past.toLocaleDateString();
}

// ===== MAIN APPLICATION FUNCTIONS =====
function init() {
    // Safely load data (already loaded at top)
    
    // Set today's date for inputs
    const today = new Date();
    const incomeDate = document.getElementById('incomeDate');
    const expenseDate = document.getElementById('expenseDate');
    
    if (incomeDate) incomeDate.valueAsDate = today;
    if (expenseDate) expenseDate.valueAsDate = today;
    
    // Initialize notification system
    initNotificationSystem();
    
    // Update dashboard
    updateDashboard();
    
    // Update category dropdowns
    updateCategoryDropdowns();
}

function saveData() {
    // Only save if we have data
    if (transactions || budgetGoals || savingsGoals) {
        localStorage.setItem('budgetData', JSON.stringify(transactions));
        localStorage.setItem('budgetGoals', JSON.stringify(budgetGoals));
        localStorage.setItem('savingsGoals', JSON.stringify(savingsGoals));
    }
}

// Removed duplicate loadData() since we load at top

function getCurrency() {
    // First check localStorage for saved currency
    const savedCurrency = localStorage.getItem('selectedCurrency');
    if (savedCurrency) {
        return savedCurrency;
    }
    
    // Fallback to default
    return 'د.م.';
}

function formatAmount(amount) {
    return getCurrency() + Math.abs(Number(amount)).toFixed(2);
}

function addIncome() {
    const desc = document.getElementById('incomeDesc').value;
    const amount = document.getElementById('incomeAmount').value;
    const date = document.getElementById('incomeDate').value;
    const category = document.getElementById('incomeCategory').value;

    if (!desc || !amount || !date) {
        alert('Please fill all fields');
        return;
    }

    transactions.income.push({
        id: Date.now(),
        description: desc,
        amount: parseFloat(amount),
        date: date,
        category: category,
        month: new Date(date).getMonth()
    });

    document.getElementById('incomeDesc').value = '';
    document.getElementById('incomeAmount').value = '';
    
    saveData();
    updateDashboard();
}

function addExpense() {
    const desc = document.getElementById('expenseDesc').value;
    const amount = document.getElementById('expenseAmount').value;
    const date = document.getElementById('expenseDate').value;
    const category = document.getElementById('expenseCategory').value;

    if (!desc || !amount || !date) {
        alert('Please fill all fields');
        return;
    }

    transactions.expenses.push({
        id: Date.now(),
        description: desc,
        amount: parseFloat(amount),
        date: date,
        category: category,
        month: new Date(date).getMonth()
    });

    document.getElementById('expenseDesc').value = '';
    document.getElementById('expenseAmount').value = '';
    
    saveData();
    updateDashboard();
}

function deleteIncome(id) {
    transactions.income = transactions.income.filter(t => t.id !== id);
    saveData();
    updateDashboard();
}

function deleteExpense(id) {
    transactions.expenses = transactions.expenses.filter(t => t.id !== id);
    saveData();
    updateDashboard();
}

function getFilteredTransactions() {
    const filter = document.getElementById('monthFilter').value;
    if (filter === 'all') {
        return transactions;
    }
    
    const monthNum = parseInt(filter);
    return {
        income: transactions.income.filter(t => t.month === monthNum),
        expenses: transactions.expenses.filter(t => t.month === monthNum)
    };
}

function calculateCategorySpending(monthFilter = null) {
    const spending = {
        housing: 0,
        food: 0,
        transport: 0,
        utilities: 0,
        entertainment: 0,
        shopping: 0,
        healthcare: 0,
        education: 0,
        other: 0
    };

    let expensesToCalculate = transactions.expenses;
    
    if (monthFilter !== null && monthFilter !== 'all') {
        const monthNum = parseInt(monthFilter);
        expensesToCalculate = transactions.expenses.filter(t => t.month === monthNum);
    }

    expensesToCalculate.forEach(expense => {
        if (spending.hasOwnProperty(expense.category)) {
            spending[expense.category] += expense.amount;
        }
    });

    return spending;
}

function updateDashboard() {
    const filtered = getFilteredTransactions();
    
    const totalIncome = filtered.income.reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = filtered.expenses.reduce((sum, t) => sum + t.amount, 0);
    const netBalance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? ((netBalance / totalIncome) * 100).toFixed(1) : 0;

    const totalIncomeEl = document.getElementById('totalIncome');
    const totalExpenseEl = document.getElementById('totalExpense');
    const netBalanceEl = document.getElementById('netBalance');
    const savingsRateEl = document.getElementById('savingsRate');
    
    if (totalIncomeEl) totalIncomeEl.textContent = formatAmount(totalIncome);
    if (totalExpenseEl) totalExpenseEl.textContent = formatAmount(totalExpense);
    if (netBalanceEl) netBalanceEl.textContent = formatAmount(netBalance);
    if (savingsRateEl) savingsRateEl.textContent = savingsRate + '%';

    updateTransactionLists();
    updateBudgetGoals();
    updateSavingsGoals();
    updateChart();
    checkBudgetAlerts();
}

function updateBudgetGoals() {
    const budgetGoalsContainer = document.getElementById('budgetGoals');
    if (!budgetGoalsContainer) return;
    
    const monthFilter = document.getElementById('monthFilter')?.value || 'all';
    
    const categorySpending = calculateCategorySpending(monthFilter);
    
    let hasActiveBudgets = false;
    let budgetHTML = '';

    Object.keys(budgetGoals).forEach(category => {
        const budget = budgetGoals[category];
        const spent = categorySpending[category];
        
        if (budget > 0) {
            hasActiveBudgets = true;
            const percentage = (spent / budget) * 100;
            const remaining = budget - spent;
            
            let progressClass = 'safe';
            let statusClass = '';
            
            if (percentage >= 100) {
                progressClass = 'danger';
                statusClass = 'over-budget';
            } else if (percentage >= 80) {
                progressClass = 'warning';
                statusClass = 'near-limit';
            }
            
            budgetHTML += `
                <div class="budget-category ${statusClass}">
                    <div class="budget-header">
                        <div class="budget-name">${categoryNames[category]}</div>
                        <div class="budget-amount">${formatAmount(budget)}</div>
                    </div>
                    <div style="font-size: 0.8em; color: #94a3b8; margin-bottom: 10px; text-align: center;">
                        ${monthFilter === 'all' ? 'All Time' : `${months[parseInt(monthFilter)]} Only`}
                    </div>
                    <div class="budget-progress">
                        <div class="budget-progress-bar ${progressClass}" style="width: ${Math.min(percentage, 100)}%"></div>
                    </div>
                    <div class="budget-stats">
                        <div class="budget-spent">Spent: ${formatAmount(spent)}</div>
                        <div class="budget-remaining ${remaining >= 0 ? 'positive' : 'negative'}">
                            ${remaining >= 0 ? 'Left: ' : 'Over: '}${formatAmount(Math.abs(remaining))}
                        </div>
                    </div>
                </div>
            `;
        }
    });

    if (hasActiveBudgets) {
        budgetGoalsContainer.innerHTML = budgetHTML;
    } else {
        budgetGoalsContainer.innerHTML = `
            <div class="empty-state">
                <p>No budget goals set yet. Click "Set Budget Goals" to start!</p>
                <button class="btn btn-primary" onclick="showBudgetSetup()">🎯 Set Up Budget Goals</button>
            </div>
        `;
    }
}

function updateSavingsGoals() {
    const savingsGoalsContainer = document.getElementById('savingsGoals');
    if (!savingsGoalsContainer) return;
    
    if (savingsGoals.length === 0) {
        savingsGoalsContainer.innerHTML = `
            <div class="empty-state">
                <p>No savings goals set yet. Click "Add Savings Goal" to start!</p>
                <button class="btn btn-primary" onclick="showSavingsModal()">
                    <img class="action-icon" src="assets/img/icons/budget-goals.png"> Add Savings Goal
                </button>
            </div>
        `;
        return;
    }

    let savingsHTML = '';
    
    savingsGoals.forEach((goal, index) => {
        const percentage = (goal.current / goal.target) * 100;
        const remaining = goal.target - goal.current;
        const isCompleted = percentage >= 100;
        
        savingsHTML += `
            <div class="savings-goal ${isCompleted ? 'completed' : ''}">
                <div class="savings-header">
                    <div class="savings-name">${goal.name}</div>
                    <div class="savings-target">${formatAmount(goal.target)}</div>
                </div>
                
                <div class="thermometer">
                    <div class="thermometer-fill" style="height: ${Math.min(percentage, 100)}%"></div>
                    <div class="thermometer-markers">
                        <div class="thermometer-marker"></div>
                        <div class="thermometer-marker"></div>
                        <div class="thermometer-marker"></div>
                        <div class="thermometer-marker"></div>
                        <div class="thermometer-marker"></div>
                    </div>
                </div>
                
                <div class="savings-progress">
                    <div class="savings-progress-bar" style="width: ${Math.min(percentage, 100)}%"></div>
                    <div class="savings-progress-text">${percentage.toFixed(1)}%</div>
                </div>
                
                <div class="savings-stats">
                    <div class="savings-saved">Saved: ${formatAmount(goal.current)}</div>
                    <div class="savings-remaining ${remaining >= 0 ? 'positive' : 'negative'}">
                        ${remaining >= 0 ? 'Left: ' : 'Over: '}${formatAmount(Math.abs(remaining))}
                    </div>
                </div>
                
                <div class="savings-actions">
                    <button class="btn btn-success" onclick="addToSavings(${index})">
                        <img class="icon-img" src="assets/img/icons/add.png" > Add Funds
                    </button>

                    <button class="btn btn-warning" onclick="editSavingsGoal(${index})">
                        <img class="icon-img" src="assets/img/icons/edit.png"> Edit
                    </button>

                    <button class="btn btn-danger" onclick="deleteSavingsGoal(${index})">
                        <img class="icon-img" src="assets/img/icons/delete.png"> Delete
                    </button>
                </div>
            </div>
        `;
    });

    savingsGoalsContainer.innerHTML = savingsHTML;
}


function showSavingsModal() {
    const modal = document.getElementById('savingsModal');
    if (!modal) return;
    
    const currency = getCurrency();
    
    const savingsCurrency = document.getElementById('savingsCurrency');
    const savingsCurrency2 = document.getElementById('savingsCurrency2');
    const savingsCurrency3 = document.getElementById('savingsCurrency3');
    
    if (savingsCurrency) savingsCurrency.textContent = currency;
    if (savingsCurrency2) savingsCurrency2.textContent = currency;
    if (savingsCurrency3) savingsCurrency3.textContent = currency;
    
    modal.style.display = 'flex';
}

function closeSavingsModal() {
    const modal = document.getElementById('savingsModal');
    if (!modal) return;
    
    modal.style.display = 'none';
    document.getElementById('savingsName').value = '';
    document.getElementById('savingsTarget').value = '';
    document.getElementById('savingsCurrent').value = '';
    document.getElementById('savingsMonthly').value = '';
}

function saveSavingsGoal() {
    const name = document.getElementById('savingsName').value;
    const target = parseFloat(document.getElementById('savingsTarget').value);
    const current = parseFloat(document.getElementById('savingsCurrent').value) || 0;
    const monthly = parseFloat(document.getElementById('savingsMonthly').value) || 0;

    if (!name || !target) {
        alert('Please fill in at least the goal name and target amount');
        return;
    }

    savingsGoals.push({
        id: Date.now(),
        name: name,
        target: target,
        current: current,
        monthly: monthly
    });

    saveData();
    updateDashboard();
    closeSavingsModal();
    
    if (current >= target) {
        // This will now trigger notification via MutationObserver
        showCelebration(name);
    }
}

function addToSavings(index) {
    const amount = prompt(`How much would you like to add to "${savingsGoals[index].name}"?`, "0.00");
    
    if (amount && !isNaN(parseFloat(amount))) {
        savingsGoals[index].current += parseFloat(amount);
        saveData();
        updateDashboard();
        
        if (savingsGoals[index].current >= savingsGoals[index].target) {
            // This will now trigger notification via MutationObserver
            showCelebration(savingsGoals[index].name);
        }
    }
}

function editSavingsGoal(index) {
    const goal = savingsGoals[index];
    
    document.getElementById('savingsName').value = goal.name;
    document.getElementById('savingsTarget').value = goal.target;
    document.getElementById('savingsCurrent').value = goal.current;
    document.getElementById('savingsMonthly').value = goal.monthly;
    
    savingsGoals.splice(index, 1);
    
    showSavingsModal();
}

function deleteSavingsGoal(index) {
    if (confirm(`Are you sure you want to delete the "${savingsGoals[index].name}" savings goal?`)) {
        savingsGoals.splice(index, 1);
        saveData();
        updateDashboard();
    }
}

function showCelebration(goalName) {
    const celebrationMessage = document.getElementById('celebrationMessage');
    const celebrationModal = document.getElementById('celebrationModal');
    
    if (celebrationMessage) celebrationMessage.textContent = `You've reached your "${goalName}" savings goal!`;
    if (celebrationModal) celebrationModal.style.display = 'flex';
}

function closeCelebration() {
    const celebrationModal = document.getElementById('celebrationModal');
    if (celebrationModal) celebrationModal.style.display = 'none';
}

function checkBudgetAlerts() {
    const monthFilter = document.getElementById('monthFilter')?.value || 'all';
    const categorySpending = calculateCategorySpending(monthFilter);
    
    let alertTitle = '';
    let alertMessage = '';
    let alertType = 'warning';
    let showAlert = false;
    
    const monthName = monthFilter === 'all' ? 'all time' : months[parseInt(monthFilter)];

    Object.keys(budgetGoals).forEach(category => {
        const budget = budgetGoals[category];
        const spent = categorySpending[category];
        
        if (budget > 0) {
            const percentage = (spent / budget) * 100;
            
            if (percentage >= 100) {
                alertTitle = '🚨 Over Budget Alert!';
                alertMessage = `You've exceeded your ${categoryNames[category]} budget for ${monthName} by ${formatAmount(spent - budget)}`;
                alertType = 'danger';
                showAlert = true;
            } else if (percentage >= 80 && !showAlert) {
                alertTitle = '⚠️ Budget Warning';
                alertMessage = `You've used ${Math.round(percentage)}% of your ${categoryNames[category]} budget for ${monthName}`;
                alertType = 'warning';
                showAlert = true;
            }
        }
    });

    if (showAlert) {
        const alertBanner = document.getElementById('budgetAlert');
        if (alertBanner) {
            const alertTitleEl = alertBanner.querySelector('#alertTitle');
            const alertMessageEl = alertBanner.querySelector('#alertMessage');
            
            if (alertTitleEl) alertTitleEl.textContent = alertTitle;
            if (alertMessageEl) alertMessageEl.textContent = alertMessage;
            
            alertBanner.className = `alert-banner ${alertType}`;
            alertBanner.style.display = 'flex';
            
            // Also add to notifications directly
            addNotification(alertTitle, alertMessage, alertType);
        }
    } else {
        closeAlert();
    }
}

function closeAlert() {
    const alertBanner = document.getElementById('budgetAlert');
    if (alertBanner) {
        alertBanner.style.display = 'none';
    }
}

function showBudgetSetup() {
    const modal = document.getElementById('budgetModal');
    const form = document.getElementById('budgetForm');
    
    if (!modal || !form) return;
    
    let formHTML = '<p style="margin-bottom: 20px; color: #6c757d;">Set monthly spending limits for each category:</p>';
    
    Object.keys(categoryNames).forEach(category => {
        const currentBudget = budgetGoals[category] || 0;
        formHTML += `
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #495057;">
                    ${categoryNames[category]}
                </label>
                <div style="display: flex; gap: 10px;">
                    <input type="number" 
                           id="budget_${category}" 
                           value="${currentBudget}" 
                           placeholder="0.00" 
                           step="0.01"
                           style="flex: 1; padding: 10px; border: 2px solid #dee2e6; border-radius: 8px;">
                    <span style="padding: 10px; color: #667eea; font-weight: 600;">${getCurrency()}</span>
                </div>
            </div>
        `;
    });
    
    form.innerHTML = formHTML;
    modal.style.display = 'flex';
}

function closeBudgetModal() {
    const modal = document.getElementById('budgetModal');
    if (modal) modal.style.display = 'none';
}

function saveBudgetGoals() {
    Object.keys(categoryNames).forEach(category => {
        const input = document.getElementById(`budget_${category}`);
        if (input) {
            budgetGoals[category] = parseFloat(input.value) || 0;
        }
    });
    
    saveData();
    updateDashboard();
    closeBudgetModal();
    
    addNotification('🎯 Budget Goals Updated', 'Your budget goals have been saved successfully!', 'info');
}

function updateTransactionLists() {
    const incomeMonthFilter = document.getElementById('incomeMonthFilter')?.value || 'all';
    const expenseMonthFilter = document.getElementById('expenseMonthFilter')?.value || 'all';
    
    const incomeList = document.getElementById('incomeList');
    const expenseList = document.getElementById('expenseList');

    let filteredIncome = transactions.income;
    if (incomeMonthFilter !== 'all') {
        filteredIncome = transactions.income.filter(t => t.month === parseInt(incomeMonthFilter));
    }

    if (incomeList) {
        if (filteredIncome.length === 0) {
            incomeList.innerHTML = '<div class="empty-state"><p>No income entries for selected month. Start adding your income!</p></div>';
        } else {
            incomeList.innerHTML = filteredIncome
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map(t => `
                    <div class="transaction">
                        <div class="transaction-info">
                            <div class="transaction-desc">${t.description}</div>
                            <div class="transaction-date">${months[t.month]} - ${new Date(t.date).toLocaleDateString()}</div>
                        </div>
                        <div class="transaction-amount income-amount">${formatAmount(t.amount)}</div>
                        <button class="delete-btn" onclick="deleteIncome(${t.id})">
                            <img class="icon-img" src="assets/img/icons/delete.png" alt="Delete">
                        </button>
                    </div>
                `).join('');
        }
    }

    let filteredExpenses = transactions.expenses;
    if (expenseMonthFilter !== 'all') {
        filteredExpenses = transactions.expenses.filter(t => t.month === parseInt(expenseMonthFilter));
    }

    if (expenseList) {
        if (filteredExpenses.length === 0) {
            expenseList.innerHTML = '<div class="empty-state"><p>No expense entries for selected month. Start tracking your expenses!</p></div>';
        } else {
            expenseList.innerHTML = filteredExpenses
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map(t => `
                    <div class="transaction">
                        <div class="transaction-info">
                            <div class="transaction-desc">${t.description}</div>
                            <div class="transaction-date">${months[t.month]} - ${new Date(t.date).toLocaleDateString()}</div>
                        </div>
                        <div class="transaction-amount expense-amount">${formatAmount(t.amount)}</div>
                        <button class="delete-btn" onclick="deleteExpense(${t.id})">
                            <img class="icon-img" src="assets/img/icons/delete.png" alt="Delete">
                        </button>
                    </div>
                `).join('');
        }
    }
}


 

function changeView(view) {
    currentView = view;

    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    const titles = {
        monthly: `<img class="title-icon" src="assets/img/icons/calendar.png"> Monthly Overview - Income vs Expenses`,
        daily: `<img class="title-icon" src="assets/img/icons/calendar-day.png"> Daily Spending - Last 30 Days`,
        weekly: `<img class="title-icon" src="assets/img/icons/calendar-week.png"> Weekly Overview - Income vs Expenses`
    };

    const chartTitle = document.getElementById('chartTitle');
    if (chartTitle) chartTitle.innerHTML = titles[view];

    const monthlyChart = document.getElementById('monthlyChart');
    const dailyChart = document.getElementById('dailyChart');
    const weeklyChart = document.getElementById('weeklyChart');

    if (monthlyChart) monthlyChart.style.display = view === 'monthly' ? 'flex' : 'none';
    if (dailyChart) dailyChart.style.display = view === 'daily' ? 'flex' : 'none';
    if (weeklyChart) weeklyChart.style.display = view === 'weekly' ? 'flex' : 'none';

    updateChart();
}



function updateChart() {
    if (currentView === 'monthly') {
        updateMonthlyChart();
    } else if (currentView === 'daily') {
        updateDailyChart();
    } else if (currentView === 'weekly') {
        updateWeeklyChart();
    }
}

function updateMonthlyChart() {
    const monthlyChart = document.getElementById('monthlyChart');
    if (!monthlyChart) return;
    
    const monthlyData = Array(12).fill(0).map((_, i) => ({
        month: i,
        income: 0,
        expense: 0
    }));

    transactions.income.forEach(t => {
        monthlyData[t.month].income += t.amount;
    });

    transactions.expenses.forEach(t => {
        monthlyData[t.month].expense += t.amount;
    });

    const maxValue = Math.max(
        ...monthlyData.map(d => Math.max(d.income, d.expense)),
        100
    );

    monthlyChart.innerHTML = monthlyData.map((data, i) => {
        const incomeHeight = (data.income / maxValue) * 100;
        const expenseHeight = (data.expense / maxValue) * 100;
        
        return `
            <div class="bar-group">
                <div class="bars">
                    <div class="bar bar-income" style="height: ${incomeHeight}%" title="Income: ${formatAmount(data.income)}"></div>
                    <div class="bar bar-expense" style="height: ${expenseHeight}%" title="Expense: ${formatAmount(data.expense)}"></div>
                </div>
                <div class="month-label">${months[i]}</div>
            </div>
        `;
    }).join('');
}

function updateDailyChart() {
    const dailyChart = document.getElementById('dailyChart');
    if (!dailyChart) return;
    
    const dailyData = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(today.getDate() - i);
        dailyData.push({
            date: date.toISOString().split('T')[0],
            income: 0,
            expense: 0
        });
    }

    transactions.income.forEach(t => {
        const transactionDate = t.date;
        const dayData = dailyData.find(d => d.date === transactionDate);
        if (dayData) {
            dayData.income += t.amount;
        }
    });

    transactions.expenses.forEach(t => {
        const transactionDate = t.date;
        const dayData = dailyData.find(d => d.date === transactionDate);
        if (dayData) {
            dayData.expense += t.amount;
        }
    });

    const maxValue = Math.max(
        ...dailyData.map(d => Math.max(d.income, d.expense)),
        100
    );

    dailyChart.innerHTML = dailyData.map((data, i) => {
        const incomeHeight = (data.income / maxValue) * 100;
        const expenseHeight = (data.expense / maxValue) * 100;
        const dayLabel = new Date(data.date).getDate();
        
        return `
            <div class="daily-bar-group">
                <div class="bars">
                    <div class="daily-bar bar-income" style="height: ${incomeHeight}%" title="${data.date}\nIncome: ${formatAmount(data.income)}\nExpense: ${formatAmount(data.expense)}"></div>
                    <div class="daily-bar bar-expense" style="height: ${expenseHeight}%" title="${data.date}\nIncome: ${formatAmount(data.income)}\nExpense: ${formatAmount(data.expense)}"></div>
                </div>
                <div class="day-label">${dayLabel}</div>
            </div>
        `;
    }).join('');
}

function updateWeeklyChart() {
    const weeklyChart = document.getElementById('weeklyChart');
    if (!weeklyChart) return;
    
    const weeklyData = Array(4).fill(0).map((_, i) => ({
        week: i,
        income: 0,
        expense: 0
    }));

    transactions.income.forEach(t => {
        const transactionDate = new Date(t.date);
        const week = Math.floor(transactionDate.getDate() / 7);
        if (week < 4) {
            weeklyData[week].income += t.amount;
        }
    });

    transactions.expenses.forEach(t => {
        const transactionDate = new Date(t.date);
        const week = Math.floor(transactionDate.getDate() / 7);
        if (week < 4) {
            weeklyData[week].expense += t.amount;
        }
    });

    const maxValue = Math.max(
        ...weeklyData.map(d => Math.max(d.income, d.expense)),
        100
    );

    weeklyChart.innerHTML = weeklyData.map((data, i) => {
        const incomeHeight = (data.income / maxValue) * 100;
        const expenseHeight = (data.expense / maxValue) * 100;
        
        return `
            <div class="bar-group">
                <div class="bars">
                    <div class="bar bar-income" style="height: ${incomeHeight}%" title="Week ${i+1}\nIncome: ${formatAmount(data.income)}"></div>
                    <div class="bar bar-expense" style="height: ${expenseHeight}%" title="Week ${i+1}\nExpense: ${formatAmount(data.expense)}"></div>
                </div>
                <div class="month-label">Week ${i+1}</div>
            </div>
        `;
    }).join('');
}

function exportToCSV() {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    csvContent += "Type,Description,Amount,Date,Category\n";
    
    transactions.income.forEach(t => {
        csvContent += `Income,"${t.description}",${t.amount},${t.date},${t.category}\n`;
    });
    
    transactions.expenses.forEach(t => {
        csvContent += `Expense,"${t.description}",${t.amount},${t.date},${t.category}\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "budget_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function clearAllData() {
    if (confirm('Are you sure you want to delete all data? This cannot be undone!')) {
        transactions = { income: [], expenses: [] };
        budgetGoals = {
            housing: 0, food: 0, transport: 0, utilities: 0,
            entertainment: 0, shopping: 0, healthcare: 0, education: 0, other: 0
        };
        savingsGoals = [];
        notifications = [];
        localStorage.removeItem('budgetData');
        localStorage.removeItem('budgetGoals');
        localStorage.removeItem('savingsGoals');
        localStorage.removeItem('budgetNotifications');
        updateDashboard();
        updateNotificationBadge();
        renderNotifications();
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Initialize only on index.html
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        init();
        
        const currencySelect = document.getElementById('currency');
        const monthFilter = document.getElementById('monthFilter');
        
        if (currencySelect) {
            currencySelect.addEventListener('change', updateDashboard);
        }
        
        if (monthFilter) {
            monthFilter.addEventListener('change', updateDashboard);
        }
    }
    
    // Update notification badge on all pages
    updateNotificationBadge();
});

// ===== SETTINGS PAGE FUNCTIONS =====
function exportDataJSON() {
    const data = {
        transactions: JSON.parse(localStorage.getItem('budgetData') || '{"income":[],"expenses":[]}'),
        budgetGoals: JSON.parse(localStorage.getItem('budgetGoals') || '{}'),
        savingsGoals: JSON.parse(localStorage.getItem('savingsGoals') || '[]'),
        customIncomeCategories: JSON.parse(localStorage.getItem('customIncomeCategories') || '[]'),
        customExpenseCategories: JSON.parse(localStorage.getItem('customExpenseCategories') || '[]'),
        notifications: JSON.parse(localStorage.getItem('budgetNotifications') || '[]'),
        settings: {
            currency: localStorage.getItem('selectedCurrency') || 'د.م.',
            theme: localStorage.getItem('theme') || 'dark'
        },
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `budget-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    // Show success message if on settings page
    if (window.location.pathname.includes('settings.html')) {
        alert('✅ Data exported successfully!');
    }
}

function downloadBackup() {
    exportDataJSON();
}

function importData() {
    const fileInput = document.getElementById('importFile');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Please select a file to import');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            // Validate the data structure
            if (!data.transactions || !data.budgetGoals || !data.savingsGoals) {
                throw new Error('Invalid backup file format');
            }
            
            // Ask for confirmation
            if (!confirm('This will overwrite all your current data. Are you sure?')) {
                return;
            }
            
            // Save imported data
            localStorage.setItem('budgetData', JSON.stringify(data.transactions));
            localStorage.setItem('budgetGoals', JSON.stringify(data.budgetGoals));
            localStorage.setItem('savingsGoals', JSON.stringify(data.savingsGoals));
            
            // Save custom categories if they exist
            if (data.customIncomeCategories) {
                localStorage.setItem('customIncomeCategories', JSON.stringify(data.customIncomeCategories));
            }
            if (data.customExpenseCategories) {
                localStorage.setItem('customExpenseCategories', JSON.stringify(data.customExpenseCategories));
            }
            
            // Save notifications if they exist
            if (data.notifications) {
                localStorage.setItem('budgetNotifications', JSON.stringify(data.notifications));
            }
            
            // Save settings if they exist
            if (data.settings) {
                if (data.settings.currency) {
                    localStorage.setItem('selectedCurrency', data.settings.currency);
                }
                if (data.settings.theme) {
                    localStorage.setItem('theme', data.settings.theme);
                }
            }
            
            if (window.location.pathname.includes('settings.html')) {
                closeImportModal();
                alert('✅ Data imported successfully!');
                
                // Reload settings
                setTimeout(() => {
                    if (typeof loadSettings === 'function') loadSettings();
                    if (typeof loadCategories === 'function') loadCategories();
                }, 1000);
            } else {
                alert('✅ Data imported successfully! Page will reload.');
                window.location.reload();
            }
            
        } catch (error) {
            console.error('Import error:', error);
            alert('❌ Invalid backup file format');
        }
    };
    reader.readAsText(file);
}

function closeImportModal() {
    const modal = document.getElementById('importModal');
    if (modal) modal.style.display = 'none';
    const importFile = document.getElementById('importFile');
    if (importFile) importFile.value = '';
}

function showImportModal() {
    const modal = document.getElementById('importModal');
    if (modal) modal.style.display = 'flex';
}

// ===== CATEGORY MANAGEMENT =====
function updateCategoryDropdowns() {
    // Update income category dropdown
    const incomeCategorySelect = document.getElementById('incomeCategory');
    if (incomeCategorySelect) {
        // Keep default categories
        const defaultIncomeCategories = [
            { value: 'salary', text: 'Salary' },
            { value: 'freelance', text: 'Freelance' },
            { value: 'investment', text: 'Investment' },
            { value: 'gift', text: 'Gift' },
            { value: 'other', text: 'Other Income' }
        ];
        
        // Get custom categories
        const customIncomeCategories = JSON.parse(localStorage.getItem('customIncomeCategories') || '[]');
        
        // Clear and rebuild dropdown
        incomeCategorySelect.innerHTML = '';
        
        // Add default categories
        defaultIncomeCategories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.value;
            option.textContent = cat.text;
            incomeCategorySelect.appendChild(option);
        });
        
        // Add custom categories
        customIncomeCategories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.toLowerCase().replace(/\s+/g, '_');
            option.textContent = category;
            incomeCategorySelect.appendChild(option);
        });
    }
    
    // Update expense category dropdown
    const expenseCategorySelect = document.getElementById('expenseCategory');
    if (expenseCategorySelect) {
        const defaultExpenseCategories = [
            { value: 'housing', text: 'Housing (Rent/Mortgage)' },
            { value: 'food', text: 'Food & Dining' },
            { value: 'transport', text: 'Transportation' },
            { value: 'utilities', text: 'Utilities' },
            { value: 'entertainment', text: 'Entertainment' },
            { value: 'shopping', text: 'Shopping' },
            { value: 'healthcare', text: 'Healthcare' },
            { value: 'education', text: 'Education' },
            { value: 'other', text: 'Other Expenses' }
        ];
        
        const customExpenseCategories = JSON.parse(localStorage.getItem('customExpenseCategories') || '[]');
        
        expenseCategorySelect.innerHTML = '';
        
        defaultExpenseCategories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.value;
            option.textContent = cat.text;
            expenseCategorySelect.appendChild(option);
        });
        
        customExpenseCategories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.toLowerCase().replace(/\s+/g, '_');
            option.textContent = category;
            expenseCategorySelect.appendChild(option);
        });
    }
}

// ===== PERCENTAGE CHANGE CALCULATIONS =====
let previousPeriodData = JSON.parse(localStorage.getItem('previousPeriodData')) || {
    totalIncome: 0,
    totalExpense: 0,
    netBalance: 0,
    savingsRate: 0,
    lastUpdate: null
};

function calculatePercentageChange(currentValue, previousValue) {
    if (previousValue === 0) {
        return currentValue === 0 ? 0 : 100; // If no previous data, return 0 or 100% if we have current data
    }
    return ((currentValue - previousValue) / Math.abs(previousValue)) * 100;
}

function getPreviousPeriodTotals(currentMonthFilter) {
    // If filter is 'all', compare current totals with last month's totals
    // If filter is specific month, compare with previous month
    let previousTotals = {
        totalIncome: 0,
        totalExpense: 0
    };
    
    if (currentMonthFilter === 'all') {
        // For 'all' view, compare with data from last month
        const currentMonth = new Date().getMonth();
        const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        
        previousTotals.totalIncome = transactions.income
            .filter(t => t.month === previousMonth)
            .reduce((sum, t) => sum + t.amount, 0);
            
        previousTotals.totalExpense = transactions.expenses
            .filter(t => t.month === previousMonth)
            .reduce((sum, t) => sum + t.amount, 0);
    } else {
        // For specific month view, compare with previous month
        const currentMonthNum = parseInt(currentMonthFilter);
        const previousMonthNum = currentMonthNum === 0 ? 11 : currentMonthNum - 1;
        
        previousTotals.totalIncome = transactions.income
            .filter(t => t.month === previousMonthNum)
            .reduce((sum, t) => sum + t.amount, 0);
            
        previousTotals.totalExpense = transactions.expenses
            .filter(t => t.month === previousMonthNum)
            .reduce((sum, t) => sum + t.amount, 0);
    }
    
    return previousTotals;
}

function updateDashboard() {
    const filtered = getFilteredTransactions();
    const currentMonthFilter = document.getElementById('monthFilter')?.value || 'all';
    
    const totalIncome = filtered.income.reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = filtered.expenses.reduce((sum, t) => sum + t.amount, 0);
    const netBalance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? ((netBalance / totalIncome) * 100).toFixed(1) : 0;

    // Get previous period totals for comparison
    const previousTotals = getPreviousPeriodTotals(currentMonthFilter);
    
    // Calculate percentage changes
    const incomeChange = calculatePercentageChange(totalIncome, previousTotals.totalIncome);
    const expenseChange = calculatePercentageChange(totalExpense, previousTotals.totalExpense);
    const netBalanceChange = calculatePercentageChange(netBalance, previousTotals.totalIncome - previousTotals.totalExpense);
    
    // For savings rate, we need to get previous savings rate
    const previousTotalIncome = previousTotals.totalIncome;
    const previousTotalExpense = previousTotals.totalExpense;
    const previousNetBalance = previousTotalIncome - previousTotalExpense;
    const previousSavingsRate = previousTotalIncome > 0 ? ((previousNetBalance / previousTotalIncome) * 100) : 0;
    const savingsRateChange = calculatePercentageChange(parseFloat(savingsRate), previousSavingsRate);

    // Update the display elements
    const totalIncomeEl = document.getElementById('totalIncome');
    const totalExpenseEl = document.getElementById('totalExpense');
    const netBalanceEl = document.getElementById('netBalance');
    const savingsRateEl = document.getElementById('savingsRate');
    
    if (totalIncomeEl) totalIncomeEl.textContent = formatAmount(totalIncome);
    if (totalExpenseEl) totalExpenseEl.textContent = formatAmount(totalExpense);
    if (netBalanceEl) netBalanceEl.textContent = formatAmount(netBalance);
    if (savingsRateEl) savingsRateEl.textContent = savingsRate + '%';

    // Update percentage change indicators
    updatePercentageIndicators(incomeChange, expenseChange, netBalanceChange, savingsRateChange);

    updateTransactionLists();
    updateBudgetGoals();
    updateSavingsGoals();
    updateChart();
    checkBudgetAlerts();
    
    // Save current data as previous for next time (if we're viewing current month)
    if (currentMonthFilter === 'all' || parseInt(currentMonthFilter) === new Date().getMonth()) {
        saveCurrentPeriodData(totalIncome, totalExpense, parseFloat(savingsRate));
    }
}

function updatePercentageIndicators(incomeChange, expenseChange, netBalanceChange, savingsRateChange) {
    // Find all stat-change elements in each card
    const statCards = document.querySelectorAll('.stat-card');
    
    statCards.forEach((card, index) => {
        const changeElement = card.querySelector('.stat-change');
        const iconElement = card.querySelector('.stat-icon');
        
        if (changeElement && iconElement) {
            let changeValue = 0;
            let isPositive = true;
            
            switch(index) {
                case 0: // Income card
                    changeValue = incomeChange;
                    isPositive = incomeChange >= 0;
                    break;
                case 1: // Expense card
                    changeValue = expenseChange;
                    isPositive = expenseChange >= 0; // For expenses, positive might not be good
                    break;
                case 2: // Net Balance card
                    changeValue = netBalanceChange;
                    isPositive = netBalanceChange >= 0;
                    break;
                case 3: // Savings Rate card
                    changeValue = savingsRateChange;
                    isPositive = savingsRateChange >= 0;
                    break;
            }
            
            // Format the percentage
            const formattedChange = Math.abs(changeValue).toFixed(1);
            
            // Update the text and color
            changeElement.textContent = `${changeValue >= 0 ? '+' : '-'}${formattedChange}%`;
            
            if (changeValue >= 0) {
                changeElement.className = 'stat-change positive';
                // Use trend-up icon for positive changes
                iconElement.src = 'assets/img/icons/trend-up.png';
                iconElement.alt = 'Trend Up';
            } else {
                changeElement.className = 'stat-change negative';
                // Use trend-down icon for negative changes
                iconElement.src = 'assets/img/icons/trend-down.png';
                iconElement.alt = 'Trend Down';
            }
        }
    });
}

function saveCurrentPeriodData(totalIncome, totalExpense, savingsRate) {
    const currentPeriodData = {
        totalIncome: totalIncome,
        totalExpense: totalExpense,
        netBalance: totalIncome - totalExpense,
        savingsRate: savingsRate,
        lastUpdate: new Date().toISOString()
    };
    
    localStorage.setItem('previousPeriodData', JSON.stringify(currentPeriodData));
}

// Add this to your init function to initialize previous period data if not exists
function init() {
    // Safely load data (already loaded at top)
    
    // Set today's date for inputs
    const today = new Date();
    const incomeDate = document.getElementById('incomeDate');
    const expenseDate = document.getElementById('expenseDate');
    
    if (incomeDate) incomeDate.valueAsDate = today;
    if (expenseDate) expenseDate.valueAsDate = today;
    
    // Initialize notification system
    initNotificationSystem();
    
    // Initialize previous period data if not exists
    if (!localStorage.getItem('previousPeriodData')) {
        saveCurrentPeriodData(0, 0, 0);
    }
    
    // Update dashboard
    updateDashboard();
    
    // Update category dropdowns
    updateCategoryDropdowns();
}

// Make functions available globally
window.markNotificationAsRead = markNotificationAsRead;
window.clearNotifications = clearNotifications;