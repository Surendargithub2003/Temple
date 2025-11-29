import { Component, EventEmitter, Output, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { BudgetService } from '../../services/budget.service';
import { ToastService } from '../../services/toast.service';
import { TransactionType, Transaction } from '../../models/core.model';

@Component({
  selector: 'app-transaction-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
      <div class="glass-card w-full max-w-md p-6 relative animate-in fade-in zoom-in duration-200 flex flex-col my-auto max-h-[90vh] overflow-y-auto">
        <button (click)="close.emit()" class="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors">
          <lucide-icon name="x" class="w-6 h-6"></lucide-icon>
        </button>

        <div class="flex items-center gap-3 mb-6">
          <div [class]="'p-2 rounded-lg ' + (type === 'income' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400')">
            <lucide-icon [name]="type === 'income' ? 'trending-up' : 'trending-down'" class="w-6 h-6"></lucide-icon>
          </div>
          <h2 class="text-2xl font-bold text-white">{{ transaction ? 'Edit' : 'Add' }} Transaction</h2>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
          <!-- Type Selector -->
          <div class="grid grid-cols-2 gap-4 p-1 bg-slate-900/50 rounded-xl border border-white/10">
            <button type="button"
              (click)="setType('income')"
              [class]="'py-2 rounded-lg font-medium transition-all ' + (type === 'income' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:text-white')">
              Income
            </button>
            <button type="button"
              (click)="setType('expense')"
              [class]="'py-2 rounded-lg font-medium transition-all ' + (type === 'expense' ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'text-slate-400 hover:text-white')">
              Expense
            </button>
          </div>

          <!-- Amount -->
          <div>
            <label class="block text-sm font-medium text-slate-400 mb-1">Amount</label>
            <div class="relative">
              <span [class]="'absolute left-3 top-1/2 -translate-y-1/2 ' + (type === 'income' ? 'text-emerald-400' : 'text-rose-400')">₹</span>
              <input type="number" formControlName="amount"
                [class]="'w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 pl-8 pr-4 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors font-bold ' + (type === 'income' ? 'text-emerald-400' : 'text-rose-400')"
                placeholder="0.00">
            </div>
          </div>

          <!-- Dynamic Fields -->
          @if (type === 'income') {
            <!-- Dealer -->
            <div>
              <label class="block text-sm font-medium text-slate-400 mb-1">Party Name</label>
              <input type="text" formControlName="dealer"
                class="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary transition-colors"
                placeholder="Who paid you?">
            </div>
          } @else {
            <!-- Product Name -->
            <div>
              <label class="block text-sm font-medium text-slate-400 mb-1">Details (Product)</label>
              <input type="text" formControlName="productName"
                class="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary transition-colors"
                placeholder="What did you buy?">
            </div>
            <!-- Purchaser -->
            <div>
              <label class="block text-sm font-medium text-slate-400 mb-1">Admin Name</label>
              <input type="text" formControlName="purchaser"
                class="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary transition-colors"
                placeholder="Who bought this?">
            </div>
          }

          <!-- Payment Method -->
          <div>
            <label class="block text-sm font-medium text-slate-400 mb-2">Payment Method</label>
            <div class="flex gap-4">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" formControlName="paymentMethod" value="cash" class="text-primary focus:ring-primary">
                <span class="text-white">Cash</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" formControlName="paymentMethod" value="gpay" class="text-primary focus:ring-primary">
                <span class="text-white">GPay / UPI</span>
              </label>
            </div>
          </div>

          <!-- Date -->
          <div>
            <label class="block text-sm font-medium text-slate-400 mb-1">Date</label>
            <input type="date" formControlName="date"
              class="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors">
          </div>

          <!-- Proof Image -->
          @if (form.get('paymentMethod')?.value === 'gpay') {
            <div>
              <label class="block text-sm font-medium text-slate-400 mb-1">Proof (Bill/Screenshot)</label>
              <input type="file" (change)="onFileSelected($event)" accept="image/*"
                class="w-full bg-slate-900/50 border border-white/10 rounded-xl py-2 px-4 text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 transition-colors">
              @if (previewImage) {
                <div class="mt-2 relative w-full h-32 rounded-lg overflow-hidden border border-white/10">
                  <img [src]="previewImage" class="w-full h-full object-cover">
                  <button type="button" (click)="removeImage()" class="absolute top-1 right-1 bg-black/50 p-1 rounded-full text-white hover:bg-rose-500 transition-colors">
                    <lucide-icon name="x" class="w-4 h-4"></lucide-icon>
                  </button>
                </div>
              }
            </div>
          }

          <!-- Note -->
          <div>
            <label class="block text-sm font-medium text-slate-400 mb-1">Details (Note)</label>
            <input type="text" formControlName="note"
              class="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              placeholder="Additional details...">
          </div>

          <button type="submit" [disabled]="form.invalid"
            [class]="'w-full py-3 rounded-xl font-bold text-white hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed mt-6 shadow-lg ' + (type === 'income' ? 'bg-emerald-500 shadow-emerald-500/20' : 'bg-rose-500 shadow-rose-500/20')">
            {{ transaction ? 'Update' : 'Add' }} {{ type === 'income' ? 'Income' : 'Expense' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: []
})
export class TransactionFormComponent implements OnInit {
  @Input() transaction: Transaction | null = null;
  @Output() close = new EventEmitter<void>();

  budgetService = inject(BudgetService);
  fb = inject(FormBuilder);
  toastService = inject(ToastService);

  type: TransactionType = 'expense';
  previewImage: string | null = null;

  form = this.fb.group({
    amount: [0, [Validators.required, Validators.min(1)]],
    categoryId: [''], // Optional now, auto-assigned if empty
    date: [new Date().toISOString().split('T')[0], Validators.required],
    note: [''],
    paymentMethod: ['cash', Validators.required],
    dealer: [''],
    productName: [''],
    purchaser: ['']
  });

  ngOnInit() {
    if (this.transaction) {
      this.type = this.transaction.type;
      this.previewImage = this.transaction.proofImage || null;
      this.form.patchValue({
        amount: this.transaction.amount,
        categoryId: this.transaction.categoryId,
        date: new Date(this.transaction.date).toISOString().split('T')[0],
        note: this.transaction.note,
        paymentMethod: this.transaction.paymentMethod,
        dealer: this.transaction.dealer,
        productName: this.transaction.productName,
        purchaser: this.transaction.purchaser
      });
    }
  }

  setType(type: TransactionType) {
    this.type = type;
    // Reset category when type changes
    this.form.patchValue({ categoryId: '' });
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.previewImage = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage() {
    this.previewImage = null;
  }

  onSubmit() {
    if (this.form.valid) {
      const val = this.form.value;
      const dateStr = val.date!;
      const dateObj = new Date(dateStr + 'T12:00:00');

      // Auto-assign first available category for the type
      const defaultCategory = this.budgetService.categories()
        .find(c => c.type === this.type);

      const categoryId = val.categoryId || defaultCategory?.id || '1'; // Fallback to '1' if nothing found

      const transactionData: any = {
        amount: val.amount!,
        categoryId: categoryId,
        date: dateObj,
        note: val.note || '',
        type: this.type,
        paymentMethod: val.paymentMethod as 'cash' | 'gpay',
        proofImage: this.previewImage || undefined,
        dealer: this.type === 'income' ? val.dealer || '' : undefined,
        productName: this.type === 'expense' ? val.productName || '' : undefined,
        purchaser: this.type === 'expense' ? val.purchaser || '' : undefined
      };

      if (this.transaction) {
        this.budgetService.updateTransaction({ ...transactionData, id: this.transaction.id });
      } else {
        this.budgetService.addTransaction(transactionData);
      }
      this.close.emit();
    } else {
      this.toastService.error('Please fill in all required fields.');
      this.form.markAllAsTouched();
    }
  }
}
