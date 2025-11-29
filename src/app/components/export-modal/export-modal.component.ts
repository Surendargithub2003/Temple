import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { ExportService } from '../../services/export.service';
import { BudgetService } from '../../services/budget.service';
import { TransactionType } from '../../models/core.model';

@Component({
    selector: 'app-export-modal',
    standalone: true,
    imports: [CommonModule, LucideAngularModule],
    template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div class="glass-card w-full max-w-md p-6 relative animate-in fade-in zoom-in duration-200">
        <button (click)="close.emit()" class="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors">
          <lucide-icon name="x" class="w-6 h-6"></lucide-icon>
        </button>

        <h2 class="text-2xl font-bold text-white mb-6">Export Transactions</h2>

        <div class="space-y-6">
          <!-- Format Selection -->
          <div>
            <label class="block text-sm font-medium text-slate-400 mb-3">Format</label>
            <div class="grid grid-cols-2 gap-4">
              <button (click)="format.set('pdf')"
                [class]="'flex items-center justify-center gap-2 py-3 rounded-xl border transition-all ' + (format() === 'pdf' ? 'bg-primary/20 border-primary text-primary' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600')">
                <span class="font-bold">PDF</span>
              </button>
              <button (click)="format.set('excel')"
                [class]="'flex items-center justify-center gap-2 py-3 rounded-xl border transition-all ' + (format() === 'excel' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600')">
                <span class="font-bold">Excel</span>
              </button>
            </div>
          </div>

          <!-- Filter Selection -->
          <div>
            <label class="block text-sm font-medium text-slate-400 mb-3">Filter Data</label>
            <div class="flex flex-col gap-2">
              <button (click)="filter.set('all')"
                [class]="'flex items-center justify-between px-4 py-3 rounded-xl border transition-all ' + (filter() === 'all' ? 'bg-slate-800 border-slate-600 text-white' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600')">
                <span>All Transactions</span>
                @if (filter() === 'all') { <div class="w-2 h-2 rounded-full bg-primary"></div> }
              </button>
              <button (click)="filter.set('income')"
                [class]="'flex items-center justify-between px-4 py-3 rounded-xl border transition-all ' + (filter() === 'income' ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600')">
                <span>Income Only</span>
                @if (filter() === 'income') { <div class="w-2 h-2 rounded-full bg-emerald-500"></div> }
              </button>
              <button (click)="filter.set('expense')"
                [class]="'flex items-center justify-between px-4 py-3 rounded-xl border transition-all ' + (filter() === 'expense' ? 'bg-rose-500/10 border-rose-500/50 text-rose-400' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600')">
                <span>Expense Only</span>
                @if (filter() === 'expense') { <div class="w-2 h-2 rounded-full bg-rose-500"></div> }
              </button>
            </div>
          </div>

          <button (click)="onExport()"
            class="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity shadow-lg shadow-primary/20 mt-2">
            Download Report
          </button>
        </div>
      </div>
    </div>
  `,
    styles: []
})
export class ExportModalComponent {
    @Output() close = new EventEmitter<void>();

    exportService = inject(ExportService);
    budgetService = inject(BudgetService);

    format = signal<'pdf' | 'excel'>('pdf');
    filter = signal<'all' | 'income' | 'expense'>('all');

    onExport() {
        let transactions = this.budgetService.transactions();
        const currentFilter = this.filter();

        if (currentFilter !== 'all') {
            transactions = transactions.filter(t => t.type === currentFilter);
        }

        if (this.format() === 'pdf') {
            const title = `Transaction Report - ${currentFilter.toUpperCase()}`;
            this.exportService.exportToPdf(transactions, this.budgetService.categories(), title);
        } else {
            this.exportService.exportToExcel(transactions, this.budgetService.categories());
        }

        this.close.emit();
    }
}
