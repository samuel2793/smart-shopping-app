import { Injectable } from '@angular/core';
import type { Product } from './product.service';
import { AllergenService, AllergenId } from './allergen.service';

export interface CartItem {
  barcode: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  category?: string;
  allergens?: AllergenId[];
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private items: CartItem[] = [];
  private readonly key = 'tfg_cart_v1';

  constructor(private allergens: AllergenService) {
    this.load();
  }

  private save(): void {
    localStorage.setItem(this.key, JSON.stringify(this.items));
  }

  private load(): void {
    try {
      const raw = localStorage.getItem(this.key);
      this.items = raw ? JSON.parse(raw) : [];
    } catch {
      this.items = [];
    }
  }

  add(product: Product, quantity: number = 1): void {
    const q = Math.max(1, Math.floor(quantity));
    const existing = this.items.find((i) => i.barcode === product.barcode);

    if (existing) {
      existing.quantity += q;
      this.save();
      return;
    }

    this.items.push({
      barcode: product.barcode,
      name: product.name,
      price: product.price,
      quantity: q,
      imageUrl: product.imageUrl,
      category: product.category,
      allergens: this.allergens.extractAllergenIdsFromOpenFoodFacts(product.openFoodFacts),
    });
    this.save();
  }

  getItems(): CartItem[] {
    return this.items.map((item) => ({ ...item }));
  }

  getTotal(): number {
    const total = this.items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    return Math.round(total * 100) / 100;
  }

  getUnitsCount(): number {
    return this.items.reduce((acc, i) => acc + i.quantity, 0);
  }

  setQuantity(barcode: string, quantity: number): void {
    const item = this.items.find((i) => i.barcode === barcode);
    if (!item) return;

    const q = Math.floor(quantity);
    if (q <= 0) {
      this.removeItem(barcode);
      return;
    }

    item.quantity = q;
    this.save();
  }

  increment(barcode: string): void {
    const item = this.items.find((i) => i.barcode === barcode);
    if (!item) return;
    item.quantity += 1;
    this.save();
  }

  decrement(barcode: string): void {
    const item = this.items.find((i) => i.barcode === barcode);
    if (!item) return;
    if (item.quantity <= 1) {
      this.removeItem(barcode);
      return;
    }
    item.quantity -= 1;
    this.save();
  }

  removeItem(barcode: string): void {
    this.items = this.items.filter((i) => i.barcode !== barcode);
    this.save();
  }

  updateItemMeta(barcode: string, meta: Partial<CartItem>): void {
    const item = this.items.find((i) => i.barcode === barcode);
    if (!item) return;
    Object.assign(item, meta);
    this.save();
  }

  clearCart(): void {
    this.items = [];
    this.save();
  }
}
