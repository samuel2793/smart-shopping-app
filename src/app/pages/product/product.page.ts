import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton, IonCard } from '@ionic/angular/standalone';
import { Product, ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';

@Component({
  standalone: true,
  selector: 'app-product',
  templateUrl: './product.page.html',
  styleUrls: ['./product.page.scss'],
  imports: [IonCard,
    CommonModule,
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
  ],
})
export class ProductPage {
  product: Product | null = null;
  notFound = false;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cart: CartService,
  ) {
    this.route.queryParams.subscribe(async (p) => {
      const code = String(p['code'] || '').trim();
      if (!code) return;

      const prod = await this.productService.getByBarcode(code);
      this.product = prod;
      this.notFound = !prod;
    });
  }

  addToCart() {
    if (!this.product) return;
    this.cart.add(this.product, 1);
  }
}
