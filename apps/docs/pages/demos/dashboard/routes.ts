import { Routes } from '@angular/router';
import { DashboardShell } from './dashboard-shell.component';

export default [
    {
        path: '',
        component: DashboardShell,
        children: [
            { path: '', title: 'Overview - Dashboard demo - ExhaustiveUI', loadComponent: () => import('./overview/overview.page').then((m) => m.OverviewPage) },
            { path: 'orders', title: 'Orders - Dashboard demo - ExhaustiveUI', loadComponent: () => import('./orders/orders.page').then((m) => m.OrdersPage) },
            { path: 'returns', title: 'Returns - Dashboard demo - ExhaustiveUI', loadComponent: () => import('./returns/returns.page').then((m) => m.ReturnsPage) },
            { path: 'assistant', title: 'AI assistant - Dashboard demo - ExhaustiveUI', loadComponent: () => import('./assistant/assistant.page').then((m) => m.AssistantPage) },
            { path: 'inventory', title: 'Inventory - Dashboard demo - ExhaustiveUI', loadComponent: () => import('./inventory/inventory.page').then((m) => m.InventoryPage) },
            { path: 'suppliers', title: 'Suppliers - Dashboard demo - ExhaustiveUI', loadComponent: () => import('./suppliers/suppliers.page').then((m) => m.SuppliersPage) },
            { path: 'planning', title: 'Planning - Dashboard demo - ExhaustiveUI', loadComponent: () => import('./planning/planning.page').then((m) => m.PlanningPage) },
            { path: 'customers', title: 'Customers - Dashboard demo - ExhaustiveUI', loadComponent: () => import('./customers/customers.page').then((m) => m.CustomersPage) },
            { path: 'inbox', title: 'Inbox - Dashboard demo - ExhaustiveUI', loadComponent: () => import('./inbox/inbox.page').then((m) => m.InboxPage) },
            { path: 'reports', title: 'Reports - Dashboard demo - ExhaustiveUI', loadComponent: () => import('./reports/reports.page').then((m) => m.ReportsPage) },
            { path: 'files', title: 'Files - Dashboard demo - ExhaustiveUI', loadComponent: () => import('./files/files.page').then((m) => m.FilesPage) },
            { path: 'settings', title: 'Settings - Dashboard demo - ExhaustiveUI', loadComponent: () => import('./settings/settings.page').then((m) => m.SettingsPage) },
            { path: '**', redirectTo: '' }
        ]
    }
] satisfies Routes;
