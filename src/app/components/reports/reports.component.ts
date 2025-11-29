import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { LucideAngularModule } from 'lucide-angular';
import { BudgetService } from '../../services/budget.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, BaseChartDirective, LucideAngularModule, FormsModule],
  template: `
    <div class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <!-- Header & Controls -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold text-white">Reports</h1>
          <p class="text-slate-400">Detailed analytics of your finances</p>
        </div>
        
        <div class="flex items-center gap-3 bg-slate-900/50 p-1 rounded-xl border border-white/10">
          <button (click)="viewMode.set('month')" 
            [class]="'px-4 py-2 rounded-lg text-sm font-medium transition-all ' + (viewMode() === 'month' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-white')">
            Monthly
          </button>
          <button (click)="viewMode.set('year')" 
            [class]="'px-4 py-2 rounded-lg text-sm font-medium transition-all ' + (viewMode() === 'year' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-white')">
            Yearly
          </button>
        </div>
      </div>

      <!-- Summary Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="glass-card p-4">
          <p class="text-slate-400 text-sm mb-1">Total Income</p>
          <p class="text-xl font-bold text-emerald-400">{{ stats().income | currency:'INR' }}</p>
        </div>
        <div class="glass-card p-4">
          <p class="text-slate-400 text-sm mb-1">Total Expense</p>
          <p class="text-xl font-bold text-rose-400">{{ stats().expense | currency:'INR' }}</p>
        </div>
        <div class="glass-card p-4">
          <p class="text-slate-400 text-sm mb-1">Net Savings</p>
          <p class="text-xl font-bold text-white">{{ stats().savings | currency:'INR' }}</p>
        </div>
        <div class="glass-card p-4">
          <p class="text-slate-400 text-sm mb-1">Savings Rate</p>
          <p class="text-xl font-bold text-blue-400">{{ stats().rate }}%</p>
        </div>
      </div>

      <!-- Main Chart -->
      <div class="glass-card p-6">
        <h3 class="text-lg font-bold text-white mb-6">Income vs Expense Trend</h3>
        <div class="h-[350px]">
          <canvas baseChart
            [data]="trendChartData()"
            [options]="chartOptions"
            [type]="'bar'">
          </canvas>
        </div>
      </div>

      <!-- Category Breakdown -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Expense by Category -->
        <div class="glass-card p-6">
          <h3 class="text-lg font-bold text-white mb-6">Expense by Category</h3>
          <div class="h-[300px] flex items-center justify-center">
            <canvas baseChart
              [data]="expenseChartData()"
              [options]="pieOptions"
              [type]="'doughnut'">
            </canvas>
          </div>
        </div>

        <!-- Income by Category -->
        <div class="glass-card p-6">
          <h3 class="text-lg font-bold text-white mb-6">Income by Category</h3>
          <div class="h-[300px] flex items-center justify-center">
            <canvas baseChart
              [data]="incomeChartData()"
              [options]="pieOptions"
              [type]="'doughnut'">
            </canvas>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ReportsComponent {
  budgetService = inject(BudgetService);
  viewMode = signal<'month' | 'year'>('month');

  // Chart Options
  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#94a3b8' } } },
    scales: {
      x: { grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#94a3b8' } },
      y: { grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#94a3b8' } }
    }
  };

  pieOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'right', labels: { color: '#94a3b8' } } }
  };

  // Stats Calculation
  stats = computed(() => {
    const transactions = this.budgetService.transactions();
    const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const savings = income - expense;
    const rate = income > 0 ? ((savings / income) * 100).toFixed(1) : '0.0';

    return { income, expense, savings, rate };
  });

  // Trend Chart Data
  trendChartData = computed(() => {
    const transactions = this.budgetService.transactions();
    const isYearly = this.viewMode() === 'year';
    const labels: string[] = [];
    const incomeData: number[] = [];
    const expenseData: number[] = [];

    const today = new Date();
    const count = isYearly ? 5 : 12; // 5 years or 12 months

    for (let i = count - 1; i >= 0; i--) {
      const d = new Date();
      if (isYearly) {
        d.setFullYear(today.getFullYear() - i);
        labels.push(d.getFullYear().toString());
      } else {
        d.setMonth(today.getMonth() - i);
        labels.push(d.toLocaleString('default', { month: 'short' }));
      }

      const periodTransactions = transactions.filter(t => {
        const tDate = new Date(t.date);
        if (isYearly) return tDate.getFullYear() === d.getFullYear();
        return tDate.getMonth() === d.getMonth() && tDate.getFullYear() === d.getFullYear();
      });

      incomeData.push(periodTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0));
      expenseData.push(periodTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0));
    }

    return {
      labels,
      datasets: [
        { data: incomeData, label: 'Income', backgroundColor: '#10b981', borderRadius: 4 },
        { data: expenseData, label: 'Expense', backgroundColor: '#f43f5e', borderRadius: 4 }
      ]
    } as ChartData<'bar'>;
  });

  // Category Chart Data
  expenseChartData = computed(() => {
    const transactions = this.budgetService.transactions().filter(t => t.type === 'expense');
    return this.getChartData(transactions);
  });

  incomeChartData = computed(() => {
    const transactions = this.budgetService.transactions().filter(t => t.type === 'income');
    return this.getChartData(transactions);
  });

  private getChartData(transactions: any[]) {
    const categories = this.budgetService.categories();
    const totals = new Map<string, number>();

    transactions.forEach(t => {
      const current = totals.get(t.categoryId) || 0;
      totals.set(t.categoryId, current + t.amount);
    });

    const labels: string[] = [];
    const data: number[] = [];
    const colors = [
      '#3b82f6', '#10b981', '#f43f5e', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4'
    ];

    totals.forEach((amount, catId) => {
      const cat = categories.find(c => c.id === catId);
      labels.push(cat ? cat.name : 'Unknown');
      data.push(amount);
    });

    return {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderWidth: 0
      }]
    } as ChartData<'doughnut'>;
  }
}
