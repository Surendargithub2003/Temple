import { Component, EventEmitter, Output, inject, signal, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { BudgetService } from '../../services/budget.service';
import { TransactionType } from '../../models/core.model';

@Component({
  selector: 'app-category-manager',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div [class]="mode === 'modal' ? 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm' : ''">
      <div [class]="'w-full p-6 flex flex-col ' + (mode === 'modal' ? 'glass-card max-w-md relative animate-in fade-in zoom-in duration-200 max-h-[80vh]' : 'bg-transparent')">
        @if (mode === 'modal') {
          <button (click)="close.emit()" class="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors">
            <lucide-icon name="x" class="w-6 h-6"></lucide-icon>
          </button>
        }

        <h2 [class]="'text-2xl font-bold text-white mb-6 ' + (mode === 'inline' ? 'hidden' : '')">Manage Categories</h2>

        <!-- Add New -->
        <div class="mb-6 p-4 bg-slate-900/50 rounded-xl border border-white/5">
          <h3 class="text-sm font-medium text-slate-400 mb-3">Add New Category</h3>
          <div class="flex gap-2 mb-3">
            <button (click)="newType.set('income')"
              [class]="'flex-1 py-2 rounded-lg text-sm font-medium transition-all ' + (newType() === 'income' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400 hover:text-white')">
              Income
            </button>
            <button (click)="newType.set('expense')"
              [class]="'flex-1 py-2 rounded-lg text-sm font-medium transition-all ' + (newType() === 'expense' ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-400 hover:text-white')">
              Expense
            </button>
          </div>
          <div class="flex gap-2">
            <input type="text" [(ngModel)]="newName" placeholder="Category Name"
              class="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-primary transition-colors">
            <button (click)="addCategory()" [disabled]="!newName"
              class="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium text-sm transition-colors disabled:opacity-50">
              Add
            </button>
          </div>
        </div>

        <!-- List -->
        <div class="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar" [style.max-height]="mode === 'inline' ? 'none' : ''">
          @for (cat of budgetService.categories(); track cat.id) {
            <div class="flex items-center justify-between p-3 rounded-xl bg-slate-900/30 border border-white/5 group hover:border-white/10 transition-colors">
              <div class="flex items-center gap-3">
                <div [class]="'w-2 h-2 rounded-full ' + (cat.type === 'income' ? 'bg-emerald-500' : 'bg-rose-500')"></div>
                <span class="text-white font-medium">{{ cat.name }}</span>
              </div>
              <button (click)="deleteCategory(cat.id)"
                class="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                <lucide-icon name="trash-2" class="w-4 h-4"></lucide-icon>
              </button>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class CategoryManagerComponent {
  @Input() mode: 'modal' | 'inline' = 'modal';
  @Output() close = new EventEmitter<void>();
  budgetService = inject(BudgetService);

  newType = signal<TransactionType>('expense');
  newName = '';

  addCategory() {
    if (this.newName.trim()) {
      this.budgetService.addCategory({
        name: this.newName.trim(),
        type: this.newType(),
        icon: 'tag',
        color: this.newType() === 'income' ? '#4ade80' : '#f87171'
      });
      this.newName = '';
    }
  }

  deleteCategory(id: string) {
    if (confirm('Delete this category?')) {
      this.budgetService.deleteCategory(id);
    }
  }
}
