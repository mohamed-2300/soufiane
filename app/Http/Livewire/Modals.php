<?php

namespace App\Http\Livewire;

use Livewire\Component;

class Modals extends Component
{
    public $showBudgetModal = false;
    public $showSavingsModal = false;

    public $budgetGoals = [];
    public $savingsGoals = [];
    // New savings form fields
    public $newSavingsName = '';
    public $newSavingsTarget = 0;
    public $newSavingsCurrent = 0;
    public $newSavingsMonthly = 0;

    protected $listeners = [
        'transactionsUpdated' => 'loadData',
    ];

    public function mount()
    {
        $this->loadData();
    }

    public function loadData()
    {
        $bg = session('budgetGoals', json_encode([
            'housing'=>0,'food'=>0,'transport'=>0,'utilities'=>0,'entertainment'=>0,'shopping'=>0,'healthcare'=>0,'education'=>0,'other'=>0
        ]));
        $this->budgetGoals = is_string($bg) ? json_decode($bg,true) : $bg;

        $sg = session('savingsGoals', json_encode([]));
        $this->savingsGoals = is_string($sg) ? json_decode($sg,true) : $sg;
    }

    public function openBudgetModal()
    {
        $this->showBudgetModal = true;
    }

    public function closeBudgetModal()
    {
        $this->showBudgetModal = false;
    }

    public function saveBudgetGoals($payload = null)
    {
        // Expect payload as associative array; if null, read from public properties
        if (is_array($payload)) {
            $this->budgetGoals = $payload;
        }

        session(['budgetGoals' => json_encode($this->budgetGoals)]);
        $this->dispatchBrowserEvent('notify', ['type' => 'success', 'message' => 'Budget goals saved']);
        $this->dispatchBrowserEvent('dashboard-refresh');
        $this->closeBudgetModal();
    }

    // Savings operations
    public function openSavingsModal()
    {
        $this->showSavingsModal = true;
    }

    public function closeSavingsModal()
    {
        $this->showSavingsModal = false;
    }

    public function addSavingsGoal($data)
    {
        // Backwards-compatible: if $data provided, use it; otherwise use component properties
        if (is_array($data)) {
            $name = $data['name'] ?? 'Goal';
            $target = floatval($data['target'] ?? 0);
            $current = floatval($data['current'] ?? 0);
            $monthly = floatval($data['monthly'] ?? 0);
        } else {
            $name = $this->newSavingsName ?: 'Goal';
            $target = floatval($this->newSavingsTarget ?: 0);
            $current = floatval($this->newSavingsCurrent ?: 0);
            $monthly = floatval($this->newSavingsMonthly ?: 0);
        }

        $goal = [
            'id' => now()->timestamp * 1000 + rand(0,999),
            'name' => $name,
            'target' => $target,
            'current' => $current,
            'monthly' => $monthly
        ];

        $this->savingsGoals[] = $goal;
        session(['savingsGoals' => json_encode($this->savingsGoals)]);
        $this->dispatchBrowserEvent('dashboard-refresh');
        $this->dispatchBrowserEvent('notify', ['type' => 'success', 'message' => 'Savings goal added']);
        // reset form
        $this->newSavingsName = '';
        $this->newSavingsTarget = 0;
        $this->newSavingsCurrent = 0;
        $this->newSavingsMonthly = 0;
        $this->closeSavingsModal();
    }

    public function deleteSavingsGoal($id)
    {
        $this->savingsGoals = array_values(array_filter($this->savingsGoals, fn($g)=> $g['id'] !== $id));
        session(['savingsGoals' => json_encode($this->savingsGoals)]);
        $this->dispatchBrowserEvent('dashboard-refresh');
        $this->dispatchBrowserEvent('notify', ['type' => 'success', 'message' => 'Savings goal deleted']);
    }

    public function addToSavings($id, $amount)
    {
        foreach ($this->savingsGoals as &$g) {
            if ($g['id'] == $id) {
                $g['current'] += floatval($amount);
                break;
            }
        }
        session(['savingsGoals' => json_encode($this->savingsGoals)]);
        $this->dispatchBrowserEvent('dashboard-refresh');
    }

    public function render()
    {
        return view('livewire.modals', [
            'budgetGoals' => $this->budgetGoals,
            'savingsGoals' => $this->savingsGoals,
            'showBudgetModal' => $this->showBudgetModal,
            'showSavingsModal' => $this->showSavingsModal,
        ]);
    }
}
