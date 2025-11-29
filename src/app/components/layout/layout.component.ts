import { Component, inject, signal } from '@angular/core';
import { BudgetService } from '../../services/budget.service';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { LucideAngularModule, LayoutDashboard, Receipt, PieChart, Settings, Wallet, LogOut, Menu, X, BarChart2 } from 'lucide-angular';
import { ToastComponent } from '../toast/toast.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideAngularModule,
    ToastComponent
  ],
  template: `
    <div class="flex h-screen bg-transparent text-white overflow-hidden relative">
      <!-- Background Gradients -->
      <div class="absolute top-0 left-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
      <div class="absolute bottom-0 right-0 w-96 h-96 bg-secondary/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none"></div>

      <!-- Mobile Header -->
      <div class="md:hidden fixed top-0 left-0 right-0 z-50 glass border-b border-white/10 p-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
            <lucide-icon name="wallet" class="text-white w-5 h-5"></lucide-icon>
          </div>
          <h1 class="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            FinTrack
          </h1>
        </div>
        <button (click)="isSidebarOpen.set(!isSidebarOpen())" class="p-2 text-slate-300 hover:text-white transition-colors">
          <lucide-icon [name]="isSidebarOpen() ? 'x' : 'menu'" class="w-6 h-6"></lucide-icon>
        </button>
      </div>

      <!-- Sidebar Overlay -->
      <div *ngIf="isSidebarOpen()" (click)="isSidebarOpen.set(false)" 
           class="md:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-40 transition-opacity"></div>

      <!-- Sidebar -->
      <aside [class]="'fixed md:relative inset-y-0 left-0 z-50 w-64 glass flex flex-col border-r border-white/10 transition-transform duration-300 md:translate-x-0 ' + (isSidebarOpen() ? 'translate-x-0' : '-translate-x-full')">
        <div class="p-6 flex items-center gap-3 hidden md:flex">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
            <lucide-icon name="wallet" class="text-white w-6 h-6"></lucide-icon>
          </div>
          <h1 class="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            FinTrack
          </h1>
        </div>

        <!-- Mobile Menu Header -->
        <div class="p-6 md:hidden">
            <p class="text-xs font-bold text-slate-500 uppercase tracking-wider">Menu</p>
        </div>

        <nav class="flex-1 px-4 py-2 space-y-2">
          <a routerLink="/dashboard" routerLinkActive="bg-white/10 text-white shadow-lg shadow-primary/5 border-white/10" 
             (click)="isSidebarOpen.set(false)"
             class="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-all duration-300 border border-transparent">
            <lucide-icon name="layout-dashboard" class="w-5 h-5"></lucide-icon>
            <span class="font-medium">Dashboard</span>
          </a>
          
          <a routerLink="/transactions" routerLinkActive="bg-white/10 text-white shadow-lg shadow-primary/5 border-white/10"
             (click)="isSidebarOpen.set(false)"
             class="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-all duration-300 border border-transparent">
            <lucide-icon name="receipt" class="w-5 h-5"></lucide-icon>
            <span class="font-medium">Transactions</span>
          </a>

          <a routerLink="/reports" routerLinkActive="bg-white/10 text-white shadow-lg shadow-primary/5 border-white/10"
             (click)="isSidebarOpen.set(false)"
             class="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-all duration-300 border border-transparent">
            <lucide-icon name="bar-chart-2" class="w-5 h-5"></lucide-icon>
            <span class="font-medium">Reports</span>
          </a>

          <a routerLink="/settings" routerLinkActive="bg-white/10 text-white shadow-lg shadow-primary/5 border-white/10"
             (click)="isSidebarOpen.set(false)"
             class="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-all duration-300 border border-transparent">
            <lucide-icon name="settings" class="w-5 h-5"></lucide-icon>
            <span class="font-medium">Settings</span>
          </a>
        </nav>

        <div class="p-4 space-y-4">
          <div class="glass-card p-4 rounded-xl">
            <p class="text-xs text-slate-400 mb-1">Total Balance</p>
            <p class="text-lg font-bold text-white">{{ budgetService.totalBalance() | currency:'INR' }}</p>
          </div>

          <div class="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-slate-800/50 border border-white/5">
            <div class="flex items-center gap-3 overflow-hidden">
              <div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                {{ authService.currentUser()?.charAt(0)?.toUpperCase() }}
              </div>
              <span class="text-sm font-medium text-slate-300 truncate">{{ authService.currentUser() }}</span>
            </div>
            <button (click)="authService.logout()" class="text-rose-400 hover:text-rose-300 transition-colors p-1" title="Logout">
              <lucide-icon name="log-out" class="w-5 h-5"></lucide-icon>
            </button>
          </div>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 overflow-y-auto relative z-0 pt-20 md:pt-0">
        <div class="p-4 md:p-8 max-w-7xl mx-auto">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
    <app-toast></app-toast>
  `,
  styles: []
})
export class LayoutComponent {
  budgetService = inject(BudgetService);
  authService = inject(AuthService);
  isSidebarOpen = signal(false);

  readonly LayoutDashboard = LayoutDashboard;
  readonly Receipt = Receipt;
  readonly PieChart = PieChart;
  readonly Settings = Settings;
  readonly Wallet = Wallet;
  readonly LogOut = LogOut;
  readonly Menu = Menu;
  readonly X = X;
  readonly BarChart2 = BarChart2;
}
