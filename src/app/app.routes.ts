import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home.page';
import { ScannerPage } from './pages/scanner/scanner.page';
import { ProductPage } from './pages/product/product.page';
import { CartPage } from './pages/cart/cart.page';

export const routes: Routes = [
  {
    path: '',
    component: HomePage
  },
  {
    path: 'scanner',
    component: ScannerPage
  },
  {
    path: 'product/:id',
    component: ProductPage
  },
  {
    path: 'cart',
    component: CartPage
  },
  {
    path: 'scan',
    loadComponent: () => import('./pages/scan/scan.page').then( m => m.ScanPage)
  },
  {
    path: 'checkout',
    loadComponent: () => import('./pages/checkout/checkout.page').then( m => m.CheckoutPage)
  },
  {
    path: 'ticket',
    loadComponent: () => import('./pages/ticket/ticket.page').then( m => m.TicketPage)
  }
];
