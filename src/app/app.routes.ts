import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },

  {
    path: 'home',
    loadComponent: () =>
      import('./pages/home/home.page').then((m) => m.HomePage),
  },

  {
    path: 'scan',
    loadComponent: () =>
      import('./pages/scan/scan.page').then((m) => m.ScanPage),
  },

  {
    path: 'product',
    loadComponent: () =>
      import('./pages/product/product.page').then((m) => m.ProductPage),
  },

  {
    path: 'cart',
    loadComponent: () =>
      import('./pages/cart/cart.page').then((m) => m.CartPage),
  },

  {
    path: 'checkout',
    loadComponent: () =>
      import('./pages/checkout/checkout.page').then((m) => m.CheckoutPage),
  },

  {
    path: 'ticket',
    loadComponent: () =>
      import('./pages/ticket/ticket.page').then((m) => m.TicketPage),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'history',
    loadComponent: () =>
      import('./pages/history/history.page').then((m) => m.HistoryPage),
  },
  {
    path: 'ticket/:id',
    loadComponent: () =>
      import('./pages/ticket-detail/ticket-detail.page').then(
        (m) => m.TicketDetailPage,
      ),
  },
  {
    path: 'admin/products',
    loadComponent: () =>
      import('./pages/admin-products/admin-products.page').then(
        (m) => m.AdminProductsPage,
      ),
    canActivate: [adminGuard],
  },
];
