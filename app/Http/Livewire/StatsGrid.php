<?php

namespace App\Http\Livewire;

use Livewire\Component;

class StatsGrid extends Component
{
    public $totalIncome = 0;
    public $totalExpense = 0;
    public $netBalance = 0;
    public $savingsRate = 0;

    // No Livewire cross-component emits; rely on browser-dispatched events and page reloads

    public function mount()
    {
        $this->recalculate();
    }

    public function recalculate()
    {
        $data = session('budgetData', json_encode(['income' => [], 'expenses' => []]));
        if (is_string($data)) $data = json_decode($data, true) ?: ['income' => [], 'expenses' => []];

        $income = $data['income'] ?? [];
        $expenses = $data['expenses'] ?? [];

        $this->totalIncome = array_reduce($income, fn($c,$i) => $c + ($i['amount'] ?? 0), 0);
        $this->totalExpense = array_reduce($expenses, fn($c,$i) => $c + ($i['amount'] ?? 0), 0);
        $this->netBalance = $this->totalIncome - $this->totalExpense;
        $this->savingsRate = $this->totalIncome > 0 ? round(($this->netBalance / $this->totalIncome) * 100, 1) : 0;
        // Notify front-end to run any client-side updates (charts, lists)
        $this->dispatchBrowserEvent('dashboard-refresh');
    }
    public function render()
    {
        return view('livewire.stats-grid', [
            'totalIncome' => $this->totalIncome,
            'totalExpense' => $this->totalExpense,
            'netBalance' => $this->netBalance,
            'savingsRate' => $this->savingsRate,
        ]);
    }
}
