import { Routes } from '@angular/router';

import { NotFound } from './pages/not-found/not-found';

export const routes: Routes = [
  {
    path: 'c/:id',
    title: 'Pagamento | SyncForge',
    loadComponent: () => import('./pages/checkout/checkout-page').then((m) => m.CheckoutPage),
  },
  { path: '**', title: 'Pagamento | SyncForge', component: NotFound },
];
