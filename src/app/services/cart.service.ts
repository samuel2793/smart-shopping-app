import { Injectable } from '@angular/core';
import type { Product } from './product.service';

export interface CartItem {
  barcode: string;
  name: string;
  price: number;
  quantity: number;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private items: CartItem[] = [];
  private readonly key = 'tfg_cart_v1';

  constructor() {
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

  /** Añade un producto (si ya existe, incrementa cantidad) */
  add(product: Product, quantity: number = 1): void {
    const q = Math.max(1, quantity);

    const existing = this.items.find((i) => i.barcode === product.barcode);
    if (existing) {
      existing.quantity += q;
      return;
    }

    this.items.push({
      barcode: product.barcode,
      name: product.name,
      price: product.price,
      quantity: q,
    });
    this.save();
  }

  /** Devuelve copia para evitar mutaciones externas */
  getItems(): CartItem[] {
    return [...this.items];
  }

  /** Total redondeado a 2 decimales */
  getTotal(): number {
    const total = this.items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    return Math.round(total * 100) / 100;
  }

  /** Elimina un ítem por código de barras */
  removeItem(barcode: string): void {
    this.items = this.items.filter((i) => i.barcode !== barcode);
    this.save();
  }

  /** Vacía la cesta */
  clearCart(): void {
    this.items = [];
    this.save();
  }
}
