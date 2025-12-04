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
  }
];
