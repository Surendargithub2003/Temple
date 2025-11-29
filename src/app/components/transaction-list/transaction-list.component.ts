import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { BudgetService } from '../../services/budget.service';
import { TransactionFormComponent } from '../transaction-form/transaction-form.component';
import { ExportModalComponent } from '../export-modal/export-modal.component';
import { CategoryManagerComponent } from '../category-manager/category-manager.component';

@Component({
    selector: 'app-transaction-list',
    standalone: true,
    imports: [CommonModule, LucideAngularModule, TransactionFormComponent, ExportModalComponent, CategoryManagerComponent],
    template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-3xl font-bold text-white">Transactions</h2>
          <p class="text-slate-400 mt-1">Manage your income and expenses</p>
        </div>
        <div class="flex gap-3">
          <button (click)="showExport.set(true)"
            class="flex items-center gap-2 px-4 py-3 bg-slate-800/50 hover:bg-slate-700/50 text-slate-300 rounded-xl font-medium transition-colors border border-white/10">
            <lucide-icon name="arrow-down-right" class="w-5 h-5"></lucide-icon>
            Export
          </button>

          <button (click)="showForm.set(true)"
            class="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl font-medium transition-colors shadow-lg shadow-primary/20">
            <lucide-icon name="plus" class="w-5 h-5"></lucide-icon>
            Add Transaction
          </button>
        </div>
      </div>

      <!-- Controls & Filters -->
      <div class="flex flex-col md:flex-row gap-4 justify-between items-center">
        <!-- Tabs -->
        <div class="flex p-1 bg-slate-900/50 rounded-xl border border-white/10">
          <button (click)="currentTab.set('all')"
            [class]="'px-6 py-2 rounded-lg font-medium text-sm transition-all ' + (currentTab() === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white')">
            All
          </button>
          <button (click)="currentTab.set('income')"
            [class]="'px-6 py-2 rounded-lg font-medium text-sm transition-all ' + (currentTab() === 'income' ? 'bg-emerald-500/20 text-emerald-400 shadow-sm' : 'text-slate-400 hover:text-white')">
            Income
          </button>
          <button (click)="currentTab.set('expense')"
            [class]="'px-6 py-2 rounded-lg font-medium text-sm transition-all ' + (currentTab() === 'expense' ? 'bg-rose-500/20 text-rose-400 shadow-sm' : 'text-slate-400 hover:text-white')">
            Expense
          </button>
        </div>

        <div class="flex gap-3 w-full md:w-auto flex-wrap md:flex-nowrap">
           <!-- Date Filters -->
           <input type="date" (change)="onDateChange('start', $event)" 
             class="bg-slate-900/50 border border-white/10 rounded-xl py-2 px-3 text-white text-sm focus:outline-none focus:border-primary transition-colors"
             placeholder="Start Date">
           <input type="date" (change)="onDateChange('end', $event)" 
             class="bg-slate-900/50 border border-white/10 rounded-xl py-2 px-3 text-white text-sm focus:outline-none focus:border-primary transition-colors"
             placeholder="End Date">

           <!-- Category Manager Button -->
           <button (click)="showCategories.set(true)"
            class="flex items-center justify-center w-10 h-10 bg-slate-900/50 border border-white/10 rounded-xl text-slate-400 hover:text-white hover:border-white/20 transition-colors"
            title="Manage Categories">
            <lucide-icon name="settings" class="w-5 h-5"></lucide-icon>
          </button>

          <!-- Search -->
          <div class="relative flex-1 md:min-w-[200px]">
            <lucide-icon name="search" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5"></lucide-icon>
            <input type="text" placeholder="Search..."
              (input)="onSearch($event)"
              class="w-full bg-slate-900/50 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-primary transition-colors">
          </div>
        </div>
      </div>

      <!-- List -->
      <div class="glass-card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="border-b border-white/5 text-slate-400 text-sm">
                <th class="p-4 font-medium">Date</th>
                <th class="p-4 font-medium">Admin</th>
                <th class="p-4 font-medium">Party</th>
                <th class="p-4 font-medium">Details</th>
                <th class="p-4 font-medium">Mode</th>
                <th class="p-4 font-medium text-right">Amount</th>
                <th class="p-4 font-medium text-center">Proof</th>
                <th class="p-4 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/5">
              @for (t of filteredTransactions(); track t.id) {
                <tr class="hover:bg-white/5 transition-colors group">
                  <td class="p-4 text-slate-300">{{ t.date | date: 'mediumDate' }}</td>
                  
                  <!-- Admin (Who did it) -->
                  <td class="p-4 text-slate-300 font-medium max-w-[150px] truncate" [title]="t.type === 'expense' ? t.purchaser : 'Self'">
                    {{ t.type === 'expense' ? t.purchaser : 'Self' }}
                  </td>

                  <!-- Party (Other side) -->
                  <td class="p-4 text-slate-300 font-medium max-w-[150px] truncate" [title]="t.type === 'income' ? t.dealer : '-'">
                    {{ t.type === 'income' ? t.dealer : '-' }}
                  </td>

                  <!-- Details (What) -->
                  <td class="p-4 max-w-xs">
                    <span class="text-slate-400 text-sm truncate block" [title]="t.type === 'expense' ? t.productName : (t.note || '-')">
                      {{ t.type === 'expense' ? t.productName : (t.note || '-') }}
                    </span>
                  </td>
                  <td class="p-4 text-slate-300 capitalize">
                    <div class="flex items-center gap-2">
                      <lucide-icon [name]="t.paymentMethod === 'gpay' ? 'smartphone' : 'banknote'" class="w-4 h-4 text-slate-500"></lucide-icon>
                      {{ t.paymentMethod === 'gpay' ? 'GPay' : 'Cash' }}
                    </div>
                  </td>
                  <td [class]="'p-4 text-right font-bold ' + (t.type === 'income' ? 'text-emerald-400' : 'text-rose-400')">
                    {{ t.type === 'income' ? '+' : '-' }}{{ t.amount | currency:'INR' }}
                  </td>
                  <td class="p-4 text-center">
                    @if (t.proofImage) {
                      <button (click)="viewProof(t.proofImage)" class="flex items-center gap-1 text-primary hover:text-primary/80 transition-colors text-sm font-medium" title="View Proof">
                        <lucide-icon name="image" class="w-4 h-4"></lucide-icon>
                        View
                      </button>
                    } @else {
                      <span class="text-slate-600">-</span>
                    }
                  </td>
                  <td class="p-4 text-center">
                    <div class="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button (click)="editTransaction(t)"
                        class="p-2 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors" title="Edit">
                        <lucide-icon name="pencil" class="w-4 h-4"></lucide-icon>
                      </button>
                      <button (click)="deleteTransaction(t.id)"
                        class="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors" title="Delete">
                        <lucide-icon name="trash-2" class="w-4 h-4"></lucide-icon>
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="8" class="p-8 text-center text-slate-500">
                    No transactions found.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Modals -->
      @if (showForm()) {
        <app-transaction-form [transaction]="editingTransaction()" (close)="closeForm()"></app-transaction-form>
      }

      @if (showExport()) {
        <app-export-modal (close)="showExport.set(false)"></app-export-modal>
      }

      @if (showCategories()) {
        <app-category-manager (close)="showCategories.set(false)"></app-category-manager>
      }
      
      <!-- Image Preview Modal -->
      @if (selectedImage()) {
        <div class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" (click)="selectedImage.set(null)">
          <div class="relative max-w-3xl max-h-[90vh]">
            <img [src]="selectedImage()" class="max-w-full max-h-full rounded-lg shadow-2xl">
            <button class="absolute -top-10 right-0 text-white hover:text-slate-300">Close</button>
          </div>
        </div>
      }
    </div>
  `,
    styles: []
})
export class TransactionListComponent {
    budgetService = inject(BudgetService);

    showForm = signal(false);
    showExport = signal(false);
    showCategories = signal(false);
    selectedImage = signal<string | null>(null);
    editingTransaction = signal<any>(null);

    searchQuery = signal('');
    currentTab = signal<'all' | 'income' | 'expense'>('all');
    startDate = signal<string>('');
    endDate = signal<string>('');

    // Computed filtered transactions
    filteredTransactions = computed(() => {
        const query = this.searchQuery().toLowerCase();
        const tab = this.currentTab();
        const start = this.startDate();
        const end = this.endDate();
        let transactions = this.budgetService.transactions();

        // Filter by Tab
        if (tab !== 'all') {
            transactions = transactions.filter(t => t.type === tab);
        }

        // Filter by Date Range
        if (start) {
            transactions = transactions.filter(t => new Date(t.date) >= new Date(start));
        }
        if (end) {
            // Set end date to end of day
            const endObj = new Date(end);
            endObj.setHours(23, 59, 59, 999);
            transactions = transactions.filter(t => new Date(t.date) <= endObj);
        }

        // Filter by Search
        if (!query) return transactions;

        return transactions.filter(t => {
            const category = this.getCategory(t.categoryId);
            const categoryName = category ? category.name.toLowerCase() : '';
            const note = (t.note || '').toLowerCase();
            const dealer = (t.dealer || '').toLowerCase();
            const product = (t.productName || '').toLowerCase();
            const amount = t.amount.toString();

            return categoryName.includes(query) ||
                note.includes(query) ||
                dealer.includes(query) ||
                product.includes(query) ||
                amount.includes(query);
        });
    });

    getCategory(id: string) {
        return this.budgetService.getCategory(id);
    }

    editTransaction(t: any) {
        this.editingTransaction.set(t);
        this.showForm.set(true);
    }

    deleteTransaction(id: string) {
        if (confirm('Are you sure you want to delete this transaction?')) {
            this.budgetService.deleteTransaction(id);
        }
    }

    onSearch(event: Event) {
        const input = event.target as HTMLInputElement;
        this.searchQuery.set(input.value);
    }

    onDateChange(type: 'start' | 'end', event: Event) {
        const val = (event.target as HTMLInputElement).value;
        if (type === 'start') this.startDate.set(val);
        else this.endDate.set(val);
    }

    viewProof(image: string) {
        this.selectedImage.set(image);
    }

    closeForm() {
        this.showForm.set(false);
        this.editingTransaction.set(null);
    }
}
