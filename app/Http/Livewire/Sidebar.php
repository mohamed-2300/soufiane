<?php

namespace App\Http\Livewire;

use Livewire\Component;

class Sidebar extends Component
{
    public function openBudgetModal()
    {
        $this->dispatchBrowserEvent('openBudgetModal');
    }

    public function openSavingsModal()
    {
        $this->dispatchBrowserEvent('openSavingsModal');
    }
    public function render()
    {
        return view('livewire.sidebar');
    }
}
