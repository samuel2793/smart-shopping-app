import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Product } from './product.service';

export interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly storageKey = 'cart_items';
  private itemsSubject = new BehaviorSubject<CartItem[]>(this.load());
  items$ = this.itemsSubject.asObservable();

  get items(): CartItem[] {
    return this.itemsSubject.value;
  }

  add(product: Product, quantity = 1) {
    const items = [...this.items];
    const idx = items.findIndex((i) => i.product.barcode === product.barcode);

    if (idx >= 0)
      items[idx] = { ...items[idx], quantity: items[idx].quantity + quantity };
    else items.push({ product, quantity });

    this.save(items);
  }

  remove(barcode: string) {
    const items = this.items.filter((i) => i.product.barcode !== barcode);
    this.save(items);
  }

  changeQuantity(barcode: string, quantity: number) {
    const items = this.items.map((i) =>
      i.product.barcode === barcode ? { ...i, quantity } : i,
    );
    this.save(items);
  }

  clear() {
    this.save([]);
  }

  total(): number {
    return this.items.reduce((acc, i) => acc + i.product.price * i.quantity, 0);
  }

  private save(items: CartItem[]) {
    localStorage.setItem(this.storageKey, JSON.stringify(items));
    this.itemsSubject.next(items);
  }

  private load(): CartItem[] {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey) || '[]');
    } catch {
      return [];
    }
  }
}
