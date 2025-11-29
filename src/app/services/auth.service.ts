import { Injectable, signal, inject } from '@angular/core';
import { ToastService } from './toast.service';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { tap, map, catchError, of } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private toastService = inject(ToastService);
    private apiUrl = '/api/auth';

    currentUser = signal<string | null>(localStorage.getItem('user'));

    login(username: string, password: string) {
        return this.http.post<any>(`${this.apiUrl}/login`, { username, password }).pipe(
            tap(response => {
                if (response.success) {
                    this.currentUser.set(response.user.username);
                    localStorage.setItem('user', response.user.username);
                    this.toastService.success(`Welcome back, ${response.user.username}!`);
                    this.router.navigate(['/dashboard']);
                }
            }),
            map(response => response.success),
            catchError(() => {
                this.toastService.error('Login failed. Please check your credentials.');
                return of(false);
            })
        );
    }

    logout() {
        this.currentUser.set(null);
        localStorage.removeItem('user');
        this.toastService.info('Logged out successfully.');
        this.router.navigate(['/login']);
    }

    isLoggedIn() {
        return this.currentUser() !== null;
    }
}
