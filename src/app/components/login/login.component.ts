import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div class="glass-card w-full max-w-md p-8 animate-in fade-in zoom-in duration-300">
        <div class="text-center mb-8">
          <div class="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <lucide-icon name="wallet" class="w-8 h-8 text-primary"></lucide-icon>
          </div>
          <h1 class="text-3xl font-bold text-white">Welcome Back</h1>
          <p class="text-slate-400 mt-2">Sign in to manage your budget</p>
        </div>

        <form (ngSubmit)="onSubmit()" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-slate-400 mb-1">Username</label>
            <div class="relative">
              <lucide-icon name="user" class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500"></lucide-icon>
              <input type="text" [(ngModel)]="username" name="username"
                class="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary transition-colors"
                placeholder="Enter username">
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-400 mb-1">Password</label>
            <div class="relative">
              <lucide-icon name="lock" class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500"></lucide-icon>
              <input type="password" [(ngModel)]="password" name="password"
                class="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary transition-colors"
                placeholder="Enter password">
            </div>
          </div>

          @if (error()) {
            <div class="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-sm text-center">
              {{ error() }}
            </div>
          }

          <button type="submit"
            class="w-full py-3 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold transition-colors shadow-lg shadow-primary/20">
            Sign In
          </button>
        </form>
      </div>
    </div>
  `
})
export class LoginComponent {
  authService = inject(AuthService);

  username = '';
  password = '';
  error = signal('');

  onSubmit() {
    if (!this.username || !this.password) {
      this.error.set('Please enter both username and password');
      return;
    }

    this.authService.login(this.username, this.password).subscribe(success => {
      if (!success) {
        this.error.set('Invalid credentials');
      }
    });
  }
}
