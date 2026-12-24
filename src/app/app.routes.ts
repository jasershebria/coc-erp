import { Routes } from '@angular/router';
import { MainLayout } from './core/layout/main-layout';
import { Placeholder } from './shared/components/placeholder';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login').then((m) => m.Login) },
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./features/home/home').then((m) => m.Home) },
      { path: 'accounting', loadChildren: () => import('./features/accounting/routes').then((m) => m.ACCOUNTING_ROUTES) },
      { path: 'payables', loadChildren: () => import('./features/payables/routes').then((m) => m.PAYABLES_ROUTES) },
      { path: 'revenues', loadChildren: () => import('./features/revenues/routes').then((m) => m.REVENUES_ROUTES) },
      { path: 'messaging', loadChildren: () => import('./features/messaging/routes').then((m) => m.MESSAGING_ROUTES) },
      { path: 'deposits', loadChildren: () => import('./features/deposits/routes').then((m) => m.DEPOSITS_ROUTES) },
      { path: 'inventory', loadChildren: () => import('./features/inventory/routes').then((m) => m.INVENTORY_ROUTES) },
      { path: 'assets', loadChildren: () => import('./features/assets/routes').then((m) => m.ASSETS_ROUTES) },
      { path: 'hr', loadChildren: () => import('./features/hr/routes').then((m) => m.HR_ROUTES) },
      { path: 'analytics', loadChildren: () => import('./features/analytics/routes').then((m) => m.ANALYTICS_ROUTES) },
      { path: 'settings', loadChildren: () => import('./features/settings/routes').then((m) => m.SETTINGS_ROUTES) },
      { path: '**', component: Placeholder },
    ],
  },
];
