import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { LucideAngularModule } from 'lucide-angular';
import { BudgetService } from '../../services/budget.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, BaseChartDirective, LucideAngularModule],
    template: `
    <div class="space-y-6">
      <!-- Header -->
      <div>
        <h2 class="text-3xl font-bold text-white">Dashboard</h2>
        <p class="text-slate-400 mt-1">Overview of your financial health</p>
      </div>

      <!-- Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Balance Card -->
        <div class="glass-card p-6 relative overflow-hidden group">
          <div class="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <lucide-icon name="dollar-sign" class="w-24 h-24 text-blue-500"></lucide-icon>
          </div>
          <div class="relative z-10">
            <p class="text-slate-400 font-medium mb-2">Total Balance</p>
            <h3 class="text-3xl font-bold text-white">{{ budgetService.totalBalance() | currency:'INR' }}</h3>
            <div class="mt-4 flex items-center gap-2 text-sm text-emerald-400 bg-emerald-400/10 w-fit px-2 py-1 rounded-lg">
              <lucide-icon name="trending-up" class="w-4 h-4"></lucide-icon>
              <span>+2.5% vs last month</span>
            </div>
          </div>
        </div>

        <!-- Income Card -->
        <div class="glass-card p-6 relative overflow-hidden">
          <div class="flex justify-between items-start mb-4">
            <div class="p-3 rounded-xl bg-emerald-500/20 text-emerald-400">
              <lucide-icon name="arrow-up-right" class="w-6 h-6"></lucide-icon>
            </div>
            <span class="text-xs font-medium text-slate-400 bg-slate-800/50 px-2 py-1 rounded-full">This Month</span>
          </div>
          <p class="text-slate-400 font-medium mb-1">Total Income</p>
          <h3 class="text-2xl font-bold text-white">{{ budgetService.totalIncome() | currency:'INR' }}</h3>
        </div>

        <!-- Expense Card -->
        <div class="glass-card p-6 relative overflow-hidden">
          <div class="flex justify-between items-start mb-4">
            <div class="p-3 rounded-xl bg-rose-500/20 text-rose-400">
              <lucide-icon name="arrow-down-right" class="w-6 h-6"></lucide-icon>
            </div>
            <span class="text-xs font-medium text-slate-400 bg-slate-800/50 px-2 py-1 rounded-full">This Month</span>
          </div>
          <p class="text-slate-400 font-medium mb-1">Total Expense</p>
          <h3 class="text-2xl font-bold text-white">{{ budgetService.totalExpense() | currency:'INR' }}</h3>
        </div>
      </div>

      <!-- Charts Row 1: Income vs Expense -->
      <div class="glass-card p-6">
        <h3 class="text-lg font-bold text-white mb-6">Income vs Expense</h3>
        <div class="h-[300px]">
          <canvas baseChart
            [data]="barChartData()"
            [options]="barChartOptions"
            [type]="barChartType">
          </canvas>
        </div>
      </div>

      <!-- Charts Row 2: Breakdown & Recent -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Pie Chart -->
        <div class="glass-card p-6">
          <h3 class="text-lg font-bold text-white mb-6">Expense Breakdown</h3>
          <div class="h-[300px] flex items-center justify-center">
            <canvas baseChart
              [data]="pieChartData()"
              [options]="pieChartOptions"
              [type]="pieChartType">
            </canvas>
          </div>
        </div>

        <!-- Recent Transactions -->
        <div class="glass-card p-6 lg:col-span-2">
          <h3 class="text-lg font-bold text-white mb-6">Recent Transactions</h3>
          <div class="space-y-4">
            @for (t of budgetService.recentTransactions(); track t.id) {
              <div class="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                <div class="flex items-center gap-3">
                  <div [class]="'w-10 h-10 rounded-full flex items-center justify-center ' + (t.type === 'income' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400')">
                    <lucide-icon [name]="t.type === 'income' ? 'arrow-up-right' : 'arrow-down-right'" class="w-5 h-5"></lucide-icon>
                  </div>
                  <div>
                    <p class="font-medium text-white">{{ t.note || 'Transaction' }}</p>
                    <p class="text-xs text-slate-400">{{ t.date | date }}</p>
                  </div>
                </div>
                <span [class]="'font-bold ' + (t.type === 'income' ? 'text-emerald-400' : 'text-rose-400')">
                  {{ t.type === 'income' ? '+' : '-' }}{{ t.amount | currency:'INR' }}
                </span>
              </div>
            } @empty {
              <div class="text-center py-8 text-slate-500">
                No recent transactions
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
    styles: []
})
export class DashboardComponent {
    budgetService = inject(BudgetService);

    // Bar Chart Config
    public barChartOptions: ChartConfiguration['options'] = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: true, labels: { color: '#94a3b8' } } // Slate 400
        },
        scales: {
            x: {
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
                ticks: {
                    color: '#94a3b8',
                    autoSkip: false,
                    maxRotation: 0,
                    minRotation: 0
                }
            },
            y: {
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
                ticks: { color: '#94a3b8' }
            }
        }
    };
    public barChartType: ChartType = 'bar';

    // Pie Chart Config
    public pieChartOptions: ChartConfiguration['options'] = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'right', labels: { color: '#94a3b8' } }
        }
    };
    public pieChartType: ChartType = 'doughnut';

    // Computed Bar Chart Data
    public barChartData = computed(() => {
        const transactions = this.budgetService.transactions();
        const months: string[] = [];
        const incomeData: number[] = [];
        const expenseData: number[] = [];

        const today = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthName = d.toLocaleString('default', { month: 'short' });
            months.push(monthName);

            const monthTransactions = transactions.filter(t => {
                const tDate = new Date(t.date);
                return tDate.getMonth() === d.getMonth() && tDate.getFullYear() === d.getFullYear();
            });

            const income = monthTransactions
                .filter(t => t.type === 'income')
                .reduce((acc, t) => acc + t.amount, 0);

            const expense = monthTransactions
                .filter(t => t.type === 'expense')
                .reduce((acc, t) => acc + t.amount, 0);

            incomeData.push(income);
            expenseData.push(expense);
        }

        return {
            labels: months,
            datasets: [
                { data: incomeData, label: 'Income', backgroundColor: '#10b981', borderRadius: 4 }, // Emerald 500
                { data: expenseData, label: 'Expense', backgroundColor: '#f43f5e', borderRadius: 4 } // Rose 500
            ]
        } as ChartData<'bar'>;
    });

    // Computed Pie Chart Data
    public pieChartData = computed(() => {
        const transactions = this.budgetService.transactions();
        const categories = this.budgetService.categories();

        // Filter for expenses only
        const expenses = transactions.filter(t => t.type === 'expense');

        // Group by category
        const categoryTotals = new Map<string, number>();
        expenses.forEach(t => {
            const current = categoryTotals.get(t.categoryId) || 0;
            categoryTotals.set(t.categoryId, current + t.amount);
        });

        const labels: string[] = [];
        const data: number[] = [];
        const backgroundColors: string[] = [
            '#f43f5e', '#ec4899', '#d946ef', '#a855f7', '#8b5cf6', '#6366f1', '#3b82f6'
        ];

        categoryTotals.forEach((amount, catId) => {
            const cat = categories.find(c => c.id === catId);
            labels.push(cat ? cat.name : 'Unknown');
            data.push(amount);
        });

        return {
            labels,
            datasets: [{
                data,
                backgroundColor: backgroundColors,
                borderWidth: 0
            }]
        } as ChartData<'doughnut'>;
    });
}
