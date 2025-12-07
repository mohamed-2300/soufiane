<?php

namespace App\Http\Livewire;

use Livewire\Component;

class Transactions extends Component
{
    public $type = 'income'; // or 'expense'

    // Form fields
    public $description;
    public $amount;
    public $date;
    public $category;

    // Transactions loaded from session
    public $transactions = ['income' => [], 'expenses' => []];

    public function mount($type = 'income')
    {
        $this->type = $type;
        $this->loadTransactions();
        $this->date = date('Y-m-d');
    }

    public function loadTransactions()
    {
        $data = session('budgetData', json_encode(['income' => [], 'expenses' => []]));
        if (is_string($data)) {
            $data = json_decode($data, true) ?: ['income' => [], 'expenses' => []];
        }
        $this->transactions = $data;
    }

    public function add()
    {
        if (!$this->description || !$this->amount || !$this->date) {
            $this->dispatchBrowserEvent('notify', ['type' => 'error', 'message' => 'Please fill all fields']);
            return;
        }

        $item = [
            'id' => now()->timestamp * 1000 + rand(0,999),
            'description' => $this->description,
            'amount' => floatval($this->amount),
            'date' => $this->date,
            'category' => $this->category ?? ($this->type === 'income' ? 'salary' : 'other'),
            'month' => intval(date('n', strtotime($this->date))) - 1
        ];

        if ($this->type === 'income') {
            $this->transactions['income'][] = $item;
        } else {
            $this->transactions['expenses'][] = $item;
        }

        session(['budgetData' => json_encode($this->transactions)]);

        // clear form
        $this->description = '';
        $this->amount = '';

        $this->dispatchBrowserEvent('notify', ['type' => 'success', 'message' => ucfirst($this->type).' added']);
        $this->dispatchBrowserEvent('transactions-updated');
        $this->dispatchBrowserEvent('dashboard-refresh');
    }

    public function delete($id, $type)
    {
        if ($type === 'income') {
            $this->transactions['income'] = array_values(array_filter($this->transactions['income'], fn($t) => $t['id'] !== $id));
        } else {
            $this->transactions['expenses'] = array_values(array_filter($this->transactions['expenses'], fn($t) => $t['id'] !== $id));
        }

        session(['budgetData' => json_encode($this->transactions)]);
        $this->dispatchBrowserEvent('transactions-updated');
        $this->dispatchBrowserEvent('dashboard-refresh');
        $this->dispatchBrowserEvent('notify', ['type' => 'success', 'message' => ucfirst($type).' deleted']);
    }

    public function render()
    {
        return view('livewire.transactions', ['transactions' => $this->transactions]);
    }
}
