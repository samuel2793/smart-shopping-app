import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'tabs/home', pathMatch: 'full' },

  {
    path: 'tabs',
    loadComponent: () => import('./pages/tabs/tabs.page').then(m => m.TabsPage),
    children: [
      { path: 'home', loadComponent: () => import('./pages/home/home.page').then(m => m.HomePage) },
      { path: 'scan', loadComponent: () => import('./pages/scan/scan.page').then(m => m.ScanPage) },
      { path: 'cart', loadComponent: () => import('./pages/cart/cart.page').then(m => m.CartPage) },
      { path: 'history', loadComponent: () => import('./pages/history/history.page').then(m => m.HistoryPage) },
      { path: 'profile', loadComponent: () => import('./pages/profile/profile.page').then(m => m.ProfilePage) },

      // Detalles fuera del tabbar, pero accesibles:
      { path: 'product', loadComponent: () => import('./pages/product/product.page').then(m => m.ProductPage) },
      { path: 'checkout', loadComponent: () => import('./pages/checkout/checkout.page').then(m => m.CheckoutPage) },
      { path: 'ticket', loadComponent: () => import('./pages/ticket/ticket.page').then(m => m.TicketPage) },
      { path: 'ticket/:id', loadComponent: () => import('./pages/ticket-detail/ticket-detail.page').then(m => m.TicketDetailPage) },

      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },

  // fuera de tabs:
  { path: 'login', loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage) },
  { path: 'register', loadComponent: () => import('./pages/register/register.page').then(m => m.RegisterPage) },

  // admin (si lo tienes):
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin.page').then(m => m.AdminPage),
    canActivate: [adminGuard],
  },
  {
    path: 'admin/qr',
    loadComponent: () => import('./pages/admin-qr/admin-qr.page').then(m => m.AdminQrPage),
    canActivate: [adminGuard],
  },
  {
    path: 'admin/products',
    loadComponent: () => import('./pages/admin-products/admin-products.page').then(m => m.AdminProductsPage),
    canActivate: [adminGuard],
  },
];
