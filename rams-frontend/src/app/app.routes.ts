import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layouts/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'RAMS - Dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard)
      },
      {
        path: 'employees',
        title: 'RAMS - Employees',
        loadComponent: () => import('./features/employees/employees').then((m) => m.Employees)
      },
      {
        path: 'employees/:id',
        title: 'RAMS - Employee Detail',
        loadComponent: () => import('./features/employees/employee-detail').then((m) => m.EmployeeDetail)
      },
      {
        path: 'projects',
        title: 'RAMS - Projects',
        loadComponent: () => import('./features/projects/projects').then((m) => m.Projects)
      },
      {
        path: 'projects/:id',
        title: 'RAMS - Project Detail',
        loadComponent: () => import('./features/projects/project-detail').then((m) => m.ProjectDetail)
      },
      {
        path: 'allocations',
        title: 'RAMS - Allocations',
        loadComponent: () => import('./features/allocations/allocations').then((m) => m.Allocations)
      },
      {
        path: 'allocations/new',
        title: 'RAMS - Create Allocation',
        loadComponent: () => import('./features/allocations/allocation-form').then((m) => m.AllocationForm)
      },
      {
        path: 'allocations/:id/edit',
        title: 'RAMS - Edit Allocation',
        loadComponent: () => import('./features/allocations/allocation-form').then((m) => m.AllocationForm)
      },
      {
        path: 'reports',
        title: 'RAMS - Reports',
        loadComponent: () => import('./features/reports/reports').then((m) => m.Reports)
      },
      {
        path: 'ai',
        title: 'RAMS - AI Insights',
        loadComponent: () => import('./features/ai/ai-insights').then((m) => m.AiInsights)
      }
    ]
  },
  {
    path: '**',
    title: 'RAMS - Not Found',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound)
  }
];
