import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Transaction, Category, DEFAULT_CATEGORIES } from '../models/core.model';
import { ToastService } from './toast.service';

@Injectable({
    providedIn: 'root'
})
export class BudgetService {
    private http = inject(HttpClient);
    private toastService = inject(ToastService);
    private apiUrl = '/api/transactions';

    // State
    private transactionsSignal = signal<Transaction[]>([]);
    private categoriesSignal = signal<Category[]>(DEFAULT_CATEGORIES);

    // Selectors
    transactions = this.transactionsSignal.asReadonly();
    categories = this.categoriesSignal.asReadonly();

    totalBalance = computed(() => {
        return this.transactionsSignal().reduce((acc, t) => {
            return t.type === 'income' ? acc + t.amount : acc - t.amount;
        }, 0);
    });

    totalIncome = computed(() => {
        return this.transactionsSignal()
            .filter(t => t.type === 'income')
            .reduce((acc, t) => acc + t.amount, 0);
    });

    totalExpense = computed(() => {
        return this.transactionsSignal()
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => acc + t.amount, 0);
    });

    recentTransactions = computed(() => {
        return [...this.transactionsSignal()]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 5);
    });

    constructor() {
        this.loadTransactions();
        // Categories still local for now, or could be moved to backend too.
        // Keeping categories local/default for simplicity in this step.
        const storedCategories = localStorage.getItem('categories');
        if (storedCategories) {
            this.categoriesSignal.set(JSON.parse(storedCategories));
        }
    }

    // Actions
    loadTransactions() {
        this.http.get<Transaction[]>(this.apiUrl).subscribe({
            next: (data) => {
                const hydrated = data.map(t => ({
                    ...t,
                    date: new Date(t.date)
                }));
                this.transactionsSignal.set(hydrated);
            },
            error: (err) => {
                console.error('Failed to load transactions', err);
                this.toastService.error('Failed to load transactions. Please try again.');
            }
        });
    }

    addTransaction(transaction: Omit<Transaction, 'id'>) {
        this.http.post<Transaction>(this.apiUrl, transaction).subscribe({
            next: (newTransaction) => {
                const hydrated = { ...newTransaction, date: new Date(newTransaction.date) };
                this.transactionsSignal.update(ts => [hydrated, ...ts]);
                this.toastService.success('Transaction added successfully!');
            },
            error: (err) => {
                console.error('Failed to add transaction', err);
                this.toastService.error('Failed to add transaction.');
            }
        });
    }

    updateTransaction(transaction: Transaction) {
        this.http.put<Transaction>(`${this.apiUrl}/${transaction.id}`, transaction).subscribe({
            next: (updated) => {
                const hydrated = { ...updated, date: new Date(updated.date) };
                this.transactionsSignal.update(ts => ts.map(t => t.id === hydrated.id ? hydrated : t));
                this.toastService.success('Transaction updated successfully!');
            },
            error: (err) => {
                console.error('Failed to update transaction', err);
                this.toastService.error('Failed to update transaction.');
            }
        });
    }

    deleteTransaction(id: string) {
        this.http.delete(`${this.apiUrl}/${id}`).subscribe({
            next: () => {
                this.transactionsSignal.update(ts => ts.filter(t => t.id !== id));
                this.toastService.success('Transaction deleted successfully!');
            },
            error: (err) => {
                console.error('Failed to delete transaction', err);
                this.toastService.error('Failed to delete transaction.');
            }
        });
    }

    addCategory(category: Omit<Category, 'id'>) {
        const newCategory: Category = {
            ...category,
            id: crypto.randomUUID()
        };
        this.categoriesSignal.update(cs => [...cs, newCategory]);
        localStorage.setItem('categories', JSON.stringify(this.categoriesSignal()));
        this.toastService.success('Category added successfully!');
    }

    deleteCategory(id: string) {
        this.categoriesSignal.update(cs => cs.filter(c => c.id !== id));
        localStorage.setItem('categories', JSON.stringify(this.categoriesSignal()));
        this.toastService.success('Category deleted successfully!');
    }

    getCategory(id: string): Category | undefined {
        return this.categoriesSignal().find(c => c.id === id);
    }
}
