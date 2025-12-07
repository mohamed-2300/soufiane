    @extends('layouts.app')

    @section('content')
        @livewire('sidebar')

        <div class="ml-28">
            @livewire('header-bar')

            <main class="p-6">
                <div class="container mx-auto">
                    <div class="space-y-6">
                        <section>
                            @livewire('stats-grid')
                        </section>

                        {{-- Render savings & budget summaries from the Modals Livewire component (no JS onclicks or $emit) --}}
                        <section class="mt-6">
                            @livewire('modals')
                        </section>

                        <section class="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div class="bg-slate-800 p-4 rounded-lg border border-slate-700">
                                @livewire('transactions', ['type' => 'income'])
                            </div>
                            <div class="bg-slate-800 p-4 rounded-lg border border-slate-700">
                                @livewire('transactions', ['type' => 'expense'])
                            </div>
                        </section>
                    </div>
                </div>
            </main>
        </div>

    @endsection
            @if (Route::has('login'))
                <div class="h-14.5 hidden lg:block"></div>
            @endif
        </body>
    </html>
