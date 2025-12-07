<header class="flex justify-end items-center p-6 space-x-3">
    <div class="flex items-center gap-3">
        <div>
            <select id="monthFilter" class="w-12 h-12 rounded-full bg-slate-800 text-slate-100 border border-slate-700 focus:outline-none">
                <option value="all">All</option>
                <option value="0">Jan</option>
                <option value="1">Feb</option>
                <option value="2">Mar</option>
                <option value="3">Apr</option>
                <option value="4">May</option>
                <option value="5">Jun</option>
                <option value="6">Jul</option>
                <option value="7">Aug</option>
                <option value="8">Sep</option>
                <option value="9">Oct</option>
                <option value="10">Nov</option>
                <option value="11">Dec</option>
            </select>
        </div>

        <button id="themeToggle" class="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
            <img src="/img/icons/dark-mode.png" alt="Theme" class="w-5 h-5">
        </button>

        <div class="relative">
            <button id="notificationBell" class="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                <img src="/img/icons/bell.png" alt="Bell" class="w-5 h-5">
                <span id="notificationBadge" class="hidden absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">0</span>
            </button>
            <div id="notificationDropdown" class="hidden absolute right-0 mt-3 w-80 bg-slate-800 border border-slate-700 rounded-lg shadow-lg overflow-hidden">
                <div class="p-4 border-b border-slate-700 flex justify-between items-center">
                    <h3 class="font-semibold">Notifications</h3>
                    <button class="text-sm text-slate-400" onclick="clearNotifications()">Clear All</button>
                </div>
                <div id="notificationList" class="p-3 max-h-60 overflow-y-auto text-slate-300">
                    <div class="text-sm text-slate-400">No notifications yet</div>
                </div>
            </div>
        </div>
    </div>
</header>
