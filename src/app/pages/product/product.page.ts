import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
} from '@ionic/angular/standalone';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-product',
  templateUrl: './product.page.html',
  styleUrls: ['./product.page.scss'],
  standalone: true,
  imports: [
    IonCardContent,
    IonCardTitle,
    IonCardHeader,
    IonCard,
    IonButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    RouterLink,
  ],
})
export class ProductPage {
  product: any = null;

  // Base de datos local simulada
  mockProducts = [
    {
      barcode: '8423456789123',
      name: 'Leche Semidesnatada 1L',
      price: 0.85,
      image: 'https://cdn-icons-png.flaticon.com/512/2376/2376351.png',
    },
    {
      barcode: '1234567890123',
      name: 'Pan de molde 500g',
      price: 1.25,
      image: 'https://cdn-icons-png.flaticon.com/512/7093/7093198.png',
    },
  ];

  constructor(
    private route: ActivatedRoute,
    private cartService: CartService
  ) {}

  ngOnInit() {
    const code = this.route.snapshot.queryParamMap.get('code');
    if (code) {
      this.product = this.mockProducts.find((p) => p.barcode === code);
    }
  }

  addToCart() {
    if (this.product) {
      this.cartService.addItem(this.product);
    }
  }
}
