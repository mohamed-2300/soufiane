<div id="modals-root">
    <!-- Savings & Budget Summary (moved here so buttons can call Livewire methods directly) -->
    <div class="space-y-6">
        <section class="mt-6">
            <div class="bg-slate-800 p-4 rounded-lg border border-slate-700">
                <h2 class="flex items-center gap-2 text-lg font-semibold mb-3">
                    <img src="/img/icons/savings-goal.png" class="w-5 h-5"> Savings Goals Tracker
                </h2>
                <div id="savingsGoals" class="min-h-[120px] flex items-center justify-center text-slate-400">
                    <div class="text-center">
                        <p>No savings goals set yet. Click "Add Savings Goal" to start!</p>
                        <button class="mt-3 px-4 py-2 rounded bg-indigo-600 text-white" wire:click="openSavingsModal">
                            <img src="/img/icons/savings-goal.png" class="inline w-4 h-4 mr-2"> Add Savings Goal
                        </button>
                    </div>
                </div>
            </div>
        </section>

        <section class="mt-6">
            <div class="bg-slate-800 p-4 rounded-lg border border-slate-700">
                <h2 class="flex items-center gap-2 text-lg font-semibold mb-3">
                    <img src="/img/icons/budget-goals.png" class="w-5 h-5"> Budget Goals & Spending Alerts
                </h2>
                <div id="budgetGoals" class="min-h-[120px] flex items-center justify-center text-slate-400">
                    <div class="text-center">
                        <p>No budget goals set yet. Click "Set Budget Goals" to start!</p>
                        <button class="mt-3 px-4 py-2 rounded bg-indigo-600 text-white" wire:click="openBudgetModal">
                            <img src="/img/icons/budget-goals.png" class="inline w-4 h-4 mr-2"> Set Up Budget Goals
                        </button>
                    </div>
                </div>
            </div>
        </section>

        <!-- Budget Modal (always in DOM; visibility controlled by browser events) -->
        <div id="budgetModal" class="hidden fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <div class="bg-white text-slate-900 rounded-xl p-6 w-full max-w-lg">
                <h2 class="text-lg font-semibold mb-4 flex items-center gap-2">
                    <img src="/img/icons/budget-goals.png" class="w-5 h-5"> Set Monthly Budget Goals
                </h2>

                <form wire:submit.prevent="saveBudgetGoals">
                    <div class="space-y-3">
                        @foreach(($budgetGoals ?? []) as $category => $value)
                            <div class="flex items-center gap-3">
                                <label class="flex-1 font-medium">{{ ucfirst($category) }}</label>
                                <input type="number" wire:model.defer="budgetGoals.{{ $category }}" class="w-36 p-2 rounded border" step="0.01">
                            </div>
                        @endforeach
                    </div>
                    <div class="mt-4 flex gap-3 justify-end">
                        <button type="submit" class="px-4 py-2 rounded bg-green-600 text-white">Save Budget Goals</button>
                        <button type="button" onclick="document.getElementById('budgetModal').classList.add('hidden')" wire:click="closeBudgetModal" class="px-4 py-2 rounded bg-red-500 text-white">Cancel</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Savings Modal (always in DOM; visibility controlled by browser events) -->
        <div id="savingsModal" class="hidden fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <div class="bg-white text-slate-900 rounded-xl p-6 w-full max-w-md">
                <h2 class="text-lg font-semibold mb-4 flex items-center gap-2">
                    <img src="/img/icons/savings-goal.png" class="w-5 h-5"> Add Savings Goal
                </h2>

                <div class="space-y-3">
                    <div>
                        <label class="block text-sm font-medium">Goal Name</label>
                        <input type="text" wire:model.defer="newSavingsName" class="mt-1 p-2 w-full rounded border border-slate-300">
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <input type="number" wire:model.defer="newSavingsTarget" placeholder="Target" class="p-2 rounded border border-slate-300">
                        <input type="number" wire:model.defer="newSavingsCurrent" placeholder="Current" class="p-2 rounded border border-slate-300">
                    </div>
                    <div>
                        <label class="block text-sm font-medium">Monthly Contribution (Optional)</label>
                        <input type="number" wire:model.defer="newSavingsMonthly" class="mt-1 p-2 w-full rounded border border-slate-300">
                    </div>
                </div>

                <div class="mt-4 flex gap-3">
                    <button wire:click="addSavingsGoal(null)" onclick="document.getElementById('savingsModal').classList.add('hidden')" class="px-4 py-2 rounded bg-green-600 text-white">Save Goal</button>
                    <button onclick="document.getElementById('savingsModal').classList.add('hidden')" wire:click="closeSavingsModal" class="px-4 py-2 rounded bg-red-500 text-white">Cancel</button>
                </div>
            </div>
        </div>

        <!-- Celebration Modal (kept client-side behavior for now) -->
        <div id="celebrationModal" class="hidden fixed inset-0 z-50 items-center justify-center">
            <div class="bg-transparent p-4 rounded-lg">
                <div class="bg-white text-slate-900 rounded-xl p-6 text-center">
                    <h2 class="text-xl font-bold flex items-center justify-center gap-2">
                        <img src="/img/icons/celebration.png" class="w-6 h-6"> Congratulations!
                    </h2>
                    <p id="celebrationMessage" class="mt-2">You've reached your savings goal!</p>
                    <div class="mt-4">
                        <button class="px-4 py-2 rounded bg-green-600 text-white" onclick="closeCelebration()">Awesome!</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
