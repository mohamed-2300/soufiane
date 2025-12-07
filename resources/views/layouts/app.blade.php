<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Ultimate Budget Planner</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    @livewireStyles
    <style>body{font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;}</style>
    @stack('head')
</head>
<body class="min-h-screen bg-slate-900 text-slate-100">
    @yield('content')

    <script>
        // Listen for server-dispatched browser events and handle minimal UI interactions.
        window.addEventListener('openBudgetModal', function () {
            const el = document.getElementById('budgetModal');
            if (el) el.classList.remove('hidden');
        });

        window.addEventListener('openSavingsModal', function () {
            const el = document.getElementById('savingsModal');
            if (el) el.classList.remove('hidden');
        });

        window.addEventListener('dashboard-refresh', function () {
            // Simple approach: reload page so all Livewire components read latest session data.
            location.reload();
        });

        window.addEventListener('notify', function (e) {
            try {
                const detail = e.detail || {};
                // Minimal notification: use alert for now.
                if (detail && detail.message) {
                    // Use a non-blocking toast in future; alert keeps this simple.
                    console.log('[notify]', detail.type, detail.message);
                }
            } catch (err) { console.error(err); }
        });
    </script>
    @livewireScripts
    @stack('scripts')
</body>
</html>
