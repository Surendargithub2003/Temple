import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { LayoutComponent } from './components/layout/layout.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { TransactionListComponent } from './components/transaction-list/transaction-list.component';
import { LoginComponent } from './components/login/login.component';
import { AuthService } from './services/auth.service';

const authGuard = () => {
    const auth = inject(AuthService);
    if (auth.isLoggedIn()) return true;
    auth.logout(); // redirect to login
    return false;
};

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    {
        path: '',
        component: LayoutComponent,
        canActivate: [authGuard],
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: 'dashboard', component: DashboardComponent },
            { path: 'transactions', component: TransactionListComponent },
            { path: 'settings', loadComponent: () => import('./components/settings/settings.component').then(m => m.SettingsComponent) },
            { path: 'reports', loadComponent: () => import('./components/reports/reports.component').then(m => m.ReportsComponent) },
        ]
    }
];
