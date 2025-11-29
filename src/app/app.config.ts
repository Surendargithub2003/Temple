import { ApplicationConfig, provideZoneChangeDetection, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { LucideAngularModule, LayoutDashboard, Receipt, PieChart, Settings, Wallet, TrendingUp, TrendingDown, DollarSign, ArrowUpRight, ArrowDownRight, Plus, Search, Filter, Trash2, X, Image, Banknote, Smartphone, Tag, User, Lock, LogOut, Menu, Pencil, BarChart2, Database, FileText, Sheet, CheckCircle, AlertCircle, Info } from 'lucide-angular';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(),
    provideCharts(withDefaultRegisterables()),
    importProvidersFrom(LucideAngularModule.pick({
      LayoutDashboard, Receipt, PieChart, Settings, Wallet,
      TrendingUp, TrendingDown, DollarSign, ArrowUpRight, ArrowDownRight,
      Plus, Search, Filter, Trash2, X, Image, Banknote, Smartphone, Tag, User, Lock, LogOut, Menu, Pencil,
      BarChart2, Database, FileText, Sheet,
      CheckCircle, AlertCircle, Info
    }))
  ]
};
