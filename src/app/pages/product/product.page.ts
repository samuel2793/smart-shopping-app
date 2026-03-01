import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonIcon,
} from '@ionic/angular/standalone';
import { Product, ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  selector: 'app-product',
  templateUrl: './product.page.html',
  styleUrls: ['./product.page.scss'],
  imports: [
    IonIcon,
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
  loading = false;
  notFound = false;
  added = false;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    public cart: CartService,
    public auth: AuthService,
  ) {
    this.route.queryParams.subscribe((params) => {
      const code = String(params['code'] || '').trim();
      this.loadProduct(code);
    });
  }

  async loadProduct(code: string): Promise<void> {
    this.product = null;
    this.notFound = false;
    this.added = false;

    if (!code) {
      this.notFound = true;
      return;
    }

    this.loading = true;
    try {
      const found = await this.productService.getByBarcode(code);
      this.product = found;
      this.notFound = !found;
    } finally {
      this.loading = false;
    }
  }

  addToCart(): void {
    if (!this.product) return;
    this.cart.add(this.product, 1);
    this.added = true;
  }
}
