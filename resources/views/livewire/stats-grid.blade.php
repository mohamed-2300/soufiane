<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="p-4 bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl border border-slate-700">
        <div class="flex justify-between items-center mb-3">
            <span class="text-sm text-green-400 font-semibold">+0.0%</span>
            <img src="/img/icons/trend-up.png" alt="trend" class="w-5 h-5">
        </div>
        <div class="text-2xl font-bold" id="totalIncome">{{ isset($totalIncome) ? number_format($totalIncome,2) : '$0.00' }}</div>
        <h3 class="text-sm text-slate-300 mt-2">Total Income</h3>
    </div>

    <div class="p-4 bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl border border-slate-700">
        <div class="flex justify-between items-center mb-3">
            <span class="text-sm text-red-400 font-semibold">+0.0%</span>
            <img src="/img/icons/trend-up.png" alt="trend" class="w-5 h-5">
        </div>
        <div class="text-2xl font-bold" id="totalExpense">{{ isset($totalExpense) ? number_format($totalExpense,2) : '$0.00' }}</div>
        <h3 class="text-sm text-slate-300 mt-2">Total Expenses</h3>
    </div>

    <div class="p-4 bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl border border-slate-700">
        <div class="flex justify-between items-center mb-3">
            <span class="text-sm text-green-400 font-semibold">+0.0%</span>
            <img src="/img/icons/trend-up.png" alt="trend" class="w-5 h-5">
        </div>
        <div class="text-2xl font-bold" id="netBalance">{{ isset($netBalance) ? number_format($netBalance,2) : '$0.00' }}</div>
        <h3 class="text-sm text-slate-300 mt-2">Net Balance</h3>
    </div>

    <div class="p-4 bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl border border-slate-700">
        <div class="flex justify-between items-center mb-3">
            <span class="text-sm text-green-400 font-semibold">+0.0%</span>
            <img src="/img/icons/trend-up.png" alt="trend" class="w-5 h-5">
        </div>
        <div class="text-2xl font-bold" id="savingsRate">{{ isset($savingsRate) ? $savingsRate . '%' : '0%' }}</div>
        <h3 class="text-sm text-slate-300 mt-2">Savings Rate</h3>
    </div>
</div>
