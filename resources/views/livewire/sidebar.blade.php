<div class="fixed left-4 top-4 h-[calc(100vh-32px)] w-20 bg-slate-800/80 backdrop-blur-md border border-slate-700 rounded-2xl p-4 flex flex-col items-center z-50">
    <button type="button" title="Dashboard" onclick="window.location.href='/'" class="w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center mb-2 hover:translate-y-[-4px] transition">
        <img src="/img/icons/dashboard.png" alt="Dashboard" class="w-6 h-6">
    </button>
    <button type="button" title="Export Data" onclick="exportToCSV()" class="w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center mb-2">
        <img src="/img/icons/export.png" alt="Export" class="w-6 h-6">
    </button>
    <button type="button" title="Set Budget Goals" onclick="window.dispatchEvent(new CustomEvent('openBudgetModal'))" class="w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center mb-2">
        <img src="/img/icons/budget-goals.png" alt="Budget Goals" class="w-6 h-6">
    </button>
    <button type="button" title="Add Savings Goal" onclick="window.dispatchEvent(new CustomEvent('openSavingsModal'))" class="w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center mb-2">
        <img src="/img/icons/savings-goal.png" alt="Savings" class="w-6 h-6">
    </button>
    <div class="my-3 w-9 border-t border-slate-600"></div>
    <button type="button" title="Settings" onclick="window.location.href='/settings'" class="w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center">
        <img src="/img/icons/settings.png" alt="Settings" class="w-6 h-6">
    </button>
</div>
