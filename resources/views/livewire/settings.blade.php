    <div class="ml-28 p-6">
        <div class="max-w-5xl mx-auto space-y-6">
        <!-- Messages -->
        <div id="successMessage" class="hidden p-3 rounded bg-green-600 text-white">✅ Settings saved successfully!</div>
        <div id="errorMessage" class="hidden p-3 rounded bg-red-600 text-white">❌ An error occurred. Please try again.</div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Currency -->
            <div class="bg-slate-800 p-6 rounded-lg border border-slate-700">
                <h2 class="text-lg font-semibold mb-3">💰 Currency</h2>
                <div>
                    <label for="settingsCurrency" class="block text-sm mb-2">Default Currency</label>
                    <select id="settingsCurrency" class="w-full rounded-md p-2 bg-slate-900 border border-slate-700 text-slate-100">
                        <option value="د.م.">د.م. MAD - Moroccan Dirham</option>
                        <option value="$">$ USD - US Dollar</option>
                        <option value="€">€ EUR - Euro</option>
                    </select>
                    <p class="text-sm text-slate-400 mt-3">This will be used as the default currency for all transactions.</p>
                </div>
            </div>

            <!-- Theme -->
            <div class="bg-slate-800 p-6 rounded-lg border border-slate-700">
                <h2 class="text-lg font-semibold mb-3">🎨 Theme</h2>
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <span class="text-xl">🌙</span>
                        <span>Dark Mode</span>
                    </div>
                    <div>
                        <label class="inline-flex items-center cursor-pointer">
                            <input id="themeSwitch" type="checkbox" class="hidden">
                            <span id="themeSlider" class="w-12 h-6 bg-slate-700 rounded-full relative inline-block"></span>
                        </label>
                    </div>
                </div>
                <p class="text-sm text-slate-400 mt-3">Choose your preferred theme. Changes apply instantly.</p>
            </div>

            <!-- Categories (span both columns on wide screens) -->
            <div class="md:col-span-2 bg-slate-800 p-6 rounded-lg border border-slate-700">
                <h2 class="text-lg font-semibold mb-4">📋 Categories</h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h3 class="text-sm font-medium text-slate-300 mb-3">Income Categories</h3>
                        <div id="incomeCategoriesList" class="space-y-2 text-slate-300">
                            <div class="text-slate-400">No custom income categories added yet</div>
                        </div>
                        <div class="mt-3 flex gap-3">
                            <input id="newIncomeCategory" type="text" placeholder="New income category (e.g., Bonus)" class="flex-1 p-2 rounded bg-slate-900 border border-slate-700">
                            <button onclick="addIncomeCategory()" class="px-4 py-2 rounded bg-indigo-600 text-white">Add</button>
                        </div>
                    </div>

                    <div>
                        <h3 class="text-sm font-medium text-slate-300 mb-3">Expense Categories</h3>
                        <div id="expenseCategoriesList" class="space-y-2 text-slate-300">
                            <div class="text-slate-400">No custom expense categories added yet</div>
                        </div>
                        <div class="mt-3 flex gap-3">
                            <input id="newExpenseCategory" type="text" placeholder="New expense category (e.g., Subscriptions)" class="flex-1 p-2 rounded bg-slate-900 border border-slate-700">
                            <button onclick="addExpenseCategory()" class="px-4 py-2 rounded bg-indigo-600 text-white">Add</button>
                        </div>
                    </div>
                </div>
                <div class="mt-6 text-center">
                    <button onclick="resetCategories()" class="px-4 py-2 rounded bg-yellow-500 text-slate-900">🔄 Reset to Default Categories</button>
                </div>
            </div>

            <!-- Data Management -->
            <div class="bg-slate-800 p-6 rounded-lg border border-slate-700">
                <h2 class="text-lg font-semibold mb-3">💾 Data Management</h2>
                <h3 class="text-sm text-slate-300 mb-3">Backup & Restore</h3>
                <div class="flex flex-col gap-3">
                    <button onclick="exportDataJSON()" class="px-4 py-2 rounded bg-slate-600 text-white text-left">📥 Export Data (JSON)</button>
                    <button onclick="downloadBackup()" class="px-4 py-2 rounded bg-slate-600 text-white text-left">💾 Download Backup File</button>
                    <button onclick="showImportModal()" class="px-4 py-2 rounded bg-indigo-600 text-white text-left">📤 Import Data</button>
                </div>
                <p class="text-sm text-slate-400 mt-4">Your data includes all transactions, budgets, and savings goals.</p>
            </div>

            <!-- Danger Zone -->
            <div class="md:col-span-2 bg-slate-800 p-6 rounded-lg border border-slate-700">
                <h2 class="text-lg font-semibold mb-3 text-red-400">⚠️ Danger Zone</h2>
                <p class="text-sm text-red-300 mb-4">These actions are irreversible. Please proceed with caution.</p>
                <div class="flex flex-col items-center gap-3">
                    <button onclick="resetAllData()" class="px-4 py-2 rounded bg-red-600 text-white">🗑️ Reset All Data (Delete Everything)</button>
                    <p class="text-sm text-slate-400">This will delete all your transactions, budgets, and savings goals.</p>
                </div>
            </div>

            <div class="md:col-span-2 text-center mt-4">
                <a href="/" class="text-slate-300 hover:underline">← Back to Dashboard</a>
            </div>
        </div>

        <!-- Import Modal -->
        <div id="importModal" class="hidden fixed inset-0 bg-black/50 z-50 items-center justify-center">
            <div class="bg-slate-900 text-slate-100 p-6 rounded-lg max-w-md mx-auto">
                <h3 class="text-lg mb-2">📤 Import Data</h3>
                <p class="text-sm text-slate-400 mb-4">Select a JSON backup file to restore your data.</p>
                <input id="importFile" type="file" accept=".json" class="w-full mb-4">
                <div class="flex gap-3 justify-end">
                    <button onclick="importData()" class="px-4 py-2 rounded bg-green-600 text-white">Import</button>
                    <button onclick="closeImportModal()" class="px-4 py-2 rounded bg-red-600 text-white">Cancel</button>
                </div>
            </div>
        </div>
        </div>
    </div>
