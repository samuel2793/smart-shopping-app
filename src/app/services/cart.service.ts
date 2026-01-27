import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  items: any[] = [];

  constructor() {}

  addItem(product: any) {
    const existing = this.items.find((p) => p.barcode === product.barcode);

    if (existing) {
      existing.quantity += 1;
    } else {
      this.items.push({ ...product, quantity: 1 });
    }
  }

  removeItem(barcode: string) {
    this.items = this.items.filter((item) => item.barcode !== barcode);
  }

  clearCart() {
    this.items = [];
  }

  getItems() {
    return this.items;
  }

  getTotal() {
    return this.items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0
    );
  }
}
