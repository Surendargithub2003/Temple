import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';
import { LucideAngularModule } from 'lucide-angular';

@Component({
    selector: 'app-toast',
    standalone: true,
    imports: [CommonModule, LucideAngularModule],
    template: `
    <div class="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      @for (toast of toastService.toasts(); track toast.id) {
        <div 
          class="pointer-events-auto min-w-[300px] max-w-md p-4 rounded-xl shadow-lg backdrop-blur-md border animate-in slide-in-from-right fade-in duration-300 flex items-start gap-3"
          [ngClass]="{
            'bg-emerald-500/10 border-emerald-500/20 text-emerald-100': toast.type === 'success',
            'bg-rose-500/10 border-rose-500/20 text-rose-100': toast.type === 'error',
            'bg-blue-500/10 border-blue-500/20 text-blue-100': toast.type === 'info'
          }"
        >
          <!-- Icon -->
          <div [ngClass]="{
            'text-emerald-400': toast.type === 'success',
            'text-rose-400': toast.type === 'error',
            'text-blue-400': toast.type === 'info'
          }">
            <lucide-icon [name]="getIcon(toast.type)" class="w-5 h-5"></lucide-icon>
          </div>

          <!-- Content -->
          <div class="flex-1 pt-0.5">
            <p class="text-sm font-medium">{{ toast.message }}</p>
          </div>

          <!-- Close Button -->
          <button (click)="toastService.remove(toast.id)" 
            class="text-white/40 hover:text-white transition-colors">
            <lucide-icon name="x" class="w-4 h-4"></lucide-icon>
          </button>
        </div>
      }
    </div>
  `
})
export class ToastComponent {
    toastService = inject(ToastService);

    getIcon(type: string): string {
        switch (type) {
            case 'success': return 'check-circle';
            case 'error': return 'alert-circle';
            default: return 'info';
        }
    }
}
