@php $type = $type ?? 'income'; @endphp

<div class="space-y-4">
    <h2 class="flex items-center gap-2 text-lg font-semibold">
        <img src="/img/icons/{{ $type == 'income' ? 'income' : 'expense' }}.png" alt="icon" class="w-5 h-5">
        {{ $type == 'income' ? 'Add Income' : 'Add Expense' }}
    </h2>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" wire:model.defer="description" placeholder="Description" class="p-3 rounded-md bg-slate-800 border border-slate-700">
        <input type="number" wire:model.defer="amount" placeholder="Amount" step="0.01" class="p-3 rounded-md bg-slate-800 border border-slate-700">
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="date" wire:model="date" class="p-3 rounded-md bg-slate-800 border border-slate-700">
        <select wire:model="category" class="p-3 rounded-md bg-slate-800 border border-slate-700">
            @if($type == 'income')
                <option value="salary">Salary</option>
                <option value="freelance">Freelance</option>
                <option value="investment">Investment</option>
                <option value="gift">Gift</option>
                <option value="other">Other Income</option>
            @else
                <option value="housing">Housing</option>
                <option value="food">Food & Dining</option>
                <option value="transport">Transport</option>
                <option value="utilities">Utilities</option>
                <option value="entertainment">Entertainment</option>
                <option value="shopping">Shopping</option>
                <option value="healthcare">Healthcare</option>
                <option value="education">Education</option>
                <option value="other">Other Expenses</option>
            @endif
        </select>
    </div>

    <div class="flex items-center justify-between mt-2">
        <div>
            <button wire:click="add" class="px-4 py-2 rounded-md bg-green-500 text-white">
                <img src="/img/icons/add.png" alt="Add" class="inline w-4 h-4 mr-2">{{ $type == 'income' ? 'Add Income' : 'Add Expense' }}
            </button>
        </div>
        <div class="flex items-center gap-3">
            <label class="text-sm text-slate-300">Filter by Month:</label>
            <select id="{{ $type }}MonthFilter" onchange="updateTransactionLists()" class="p-2 rounded-md bg-slate-800 border border-slate-700">
                <option value="all">All Months</option>
                @for($m=0;$m<12;$m++)
                    <option value="{{ $m }}">{{ \DateTime::createFromFormat('!m', $m+1)->format('F') }}</option>
                @endfor
            </select>
        </div>
    </div>

    <div id="{{ $type }}List" class="mt-3 space-y-2">
        @php
            $list = $transactions[$type === 'income' ? 'income' : 'expenses'] ?? [];
            usort($list, function($a,$b){ return strtotime($b['date']) <=> strtotime($a['date']); });
        @endphp

        @if(count($list)===0)
            <div class="empty-state"><p class="text-slate-400">No {{ $type }} entries yet.</p></div>
        @else
            @foreach($list as $t)
                <div class="transaction flex justify-between items-center bg-slate-800 p-3 rounded">
                    <div>
                        <div class="transaction-desc font-medium">{{ $t['description'] }}</div>
                        <div class="transaction-date text-sm text-slate-400">{{ \Carbon\Carbon::parse($t['date'])->format('M d, Y') }}</div>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="transaction-amount {{ $type==='income' ? 'text-green-400' : 'text-rose-400' }}">{{ $t['amount'] }}</div>
                        <button wire:click="delete({{ $t['id'] }}, '{{ $type==='income' ? 'income' : 'expense' }}')" class="px-2 py-1 rounded bg-rose-600 text-white">Delete</button>
                    </div>
                </div>
            @endforeach
        @endif
    </div>
</div>
