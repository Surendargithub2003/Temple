import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryManagerComponent } from '../category-manager/category-manager.component';
import { ExportService } from '../../services/export.service';
import { BudgetService } from '../../services/budget.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, CategoryManagerComponent, LucideAngularModule, FormsModule],
  template: `
    <div class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h1 class="text-3xl font-bold text-white mb-2">Settings</h1>
        <p class="text-slate-400">Manage your preferences and data</p>
      </header>

      <div class="grid gap-6 md:grid-cols-2">
        <!-- Categories Section -->
        <div class="glass-card p-6 rounded-xl md:row-span-2">
          <h2 class="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <lucide-icon name="tag" class="w-5 h-5 text-blue-400"></lucide-icon>
            Categories
          </h2>
          <app-category-manager mode="inline"></app-category-manager>
        </div>

        <!-- Profile Section -->
        <div class="glass-card p-6 rounded-xl h-fit">
          <h2 class="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <lucide-icon name="user" class="w-5 h-5 text-blue-400"></lucide-icon>
            Profile
          </h2>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-400 mb-1">Display Name</label>
              <div class="flex gap-2">
                <input type="text" [(ngModel)]="username" 
                  class="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-primary transition-colors">
                <button (click)="updateProfile()" 
                  class="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium text-sm transition-colors">
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Data Management -->
        <div class="glass-card p-6 rounded-xl h-fit">
          <h2 class="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <lucide-icon name="database" class="w-5 h-5 text-blue-400"></lucide-icon>
            Data Management
          </h2>
          
          <div class="space-y-4">
            <!-- Export -->
            <div class="p-4 rounded-lg bg-slate-900/30 border border-white/5 space-y-3">
              <h3 class="text-white font-medium">Export Data</h3>
              <p class="text-xs text-slate-400">Download your transaction history.</p>
              <div class="flex gap-2">
                <button (click)="exportPdf()" class="flex-1 flex items-center justify-center gap-2 py-2 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 rounded-lg transition-colors border border-rose-500/20">
                  <lucide-icon name="file-text" class="w-4 h-4"></lucide-icon>
                  PDF
                </button>
                <button (click)="exportExcel()" class="flex-1 flex items-center justify-center gap-2 py-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-lg transition-colors border border-emerald-500/20">
                  <lucide-icon name="sheet" class="w-4 h-4"></lucide-icon>
                  Excel
                </button>
              </div>
            </div>

            <!-- Danger Zone -->
            <div class="p-4 rounded-lg bg-rose-950/20 border border-rose-500/20 space-y-3">
              <h3 class="text-rose-400 font-medium">Danger Zone</h3>
              <p class="text-xs text-rose-300/60">Permanently delete all your data.</p>
              <button (click)="clearAllData()" class="w-full py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg transition-colors font-medium">
                Reset Application
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SettingsComponent {
  exportService = inject(ExportService);
  budgetService = inject(BudgetService);
  authService = inject(AuthService);
  toastService = inject(ToastService);

  username: string = '';

  constructor() {
    this.username = this.authService.currentUser() || '';
  }

  updateProfile() {
    if (this.username.trim()) {
      localStorage.setItem('user', this.username.trim());
      this.authService.currentUser.set(this.username.trim());
      this.toastService.success('Profile updated successfully!');
    } else {
      this.toastService.error('Username cannot be empty.');
    }
  }

  exportPdf() {
    this.exportService.exportToPdf(
      this.budgetService.transactions(),
      this.budgetService.categories()
    );
    this.toastService.success('PDF exported successfully!');
  }

  exportExcel() {
    this.exportService.exportToExcel(
      this.budgetService.transactions(),
      this.budgetService.categories()
    );
    this.toastService.success('Excel exported successfully!');
  }

  clearAllData() {
    if (confirm('Are you sure you want to delete ALL data? This cannot be undone.')) {
      localStorage.clear();
      window.location.reload();
    }
  }
}
