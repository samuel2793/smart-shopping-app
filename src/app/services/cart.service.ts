import { Injectable } from '@angular/core';
import type { Product } from './product.service';
import { AllergenService, AllergenId } from './allergen.service';
import {
  ProductDiscount,
  normalizeDiscount,
  resolveProductPrice,
  roundCurrency,
} from './pricing.utils';

export interface CartItem {
  barcode: string;
  name: string;
  price: number;
  basePrice: number;
  discountAmount: number;
  discount?: ProductDiscount | null;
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
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) {
        this.items = [];
        return;
      }

      this.items = parsed
        .map((item) => this.normalizeStoredItem(item))
        .filter((item): item is CartItem => item !== null);
    } catch {
      this.items = [];
    }
  }

  add(product: Product, quantity: number = 1): void {
    const q = Math.max(1, Math.floor(quantity));
    const existing = this.items.find((i) => i.barcode === product.barcode);
    const pricing = resolveProductPrice(product.price, product.discount);
    const allergenIds = this.allergens.extractAllergenIdsFromOpenFoodFacts(product.openFoodFacts);

    if (existing) {
      existing.name = product.name;
      existing.price = pricing.finalPrice;
      existing.basePrice = pricing.basePrice;
      existing.discountAmount = pricing.unitDiscount;
      existing.discount = pricing.discount;
      existing.imageUrl = product.imageUrl || existing.imageUrl;
      existing.category = product.category || existing.category;
      existing.allergens = allergenIds.length > 0 ? allergenIds : existing.allergens;
      existing.quantity += q;
      this.save();
      return;
    }

    this.items.push({
      barcode: product.barcode,
      name: product.name,
      price: pricing.finalPrice,
      basePrice: pricing.basePrice,
      discountAmount: pricing.unitDiscount,
      discount: pricing.discount,
      quantity: q,
      imageUrl: product.imageUrl,
      category: product.category,
      allergens: allergenIds,
    });
    this.save();
  }

  getItems(): CartItem[] {
    return this.items.map((item) => ({ ...item }));
  }

  getTotal(): number {
    const total = this.items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    return roundCurrency(total);
  }

  getSubtotal(): number {
    const subtotal = this.items.reduce((acc, i) => acc + i.basePrice * i.quantity, 0);
    return roundCurrency(subtotal);
  }

  getDiscountTotal(): number {
    const discount = this.items.reduce((acc, i) => acc + i.discountAmount * i.quantity, 0);
    return roundCurrency(discount);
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

    if (meta.name !== undefined) {
      item.name = String(meta.name).trim() || item.name;
    }

    if (meta.price !== undefined) {
      item.price = roundCurrency(Math.max(0, Number(meta.price) || 0));
    }

    if (meta.basePrice !== undefined) {
      item.basePrice = roundCurrency(Math.max(0, Number(meta.basePrice) || 0));
    }

    if (meta.discount !== undefined) {
      item.discount = normalizeDiscount(meta.discount ?? null);
    }

    if (meta.imageUrl !== undefined) {
      item.imageUrl = meta.imageUrl || undefined;
    }

    if (meta.category !== undefined) {
      item.category = meta.category || undefined;
    }

    if (meta.allergens !== undefined) {
      item.allergens = meta.allergens;
    }

    if (item.basePrice < item.price) {
      item.basePrice = item.price;
    }
    item.discountAmount = roundCurrency(Math.max(0, item.basePrice - item.price));

    this.save();
  }

  clearCart(): void {
    this.items = [];
    this.save();
  }

  private normalizeStoredItem(input: unknown): CartItem | null {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return null;

    const raw = input as Record<string, unknown>;
    const barcode = typeof raw['barcode'] === 'string' ? raw['barcode'].trim() : '';
    const name = typeof raw['name'] === 'string' ? raw['name'].trim() : '';
    if (!barcode || !name) return null;

    const price = roundCurrency(Math.max(0, Number(raw['price']) || 0));
    const baseCandidate = Number(raw['basePrice']);
    const basePrice = roundCurrency(
      Math.max(price, Number.isFinite(baseCandidate) ? baseCandidate : price),
    );
    const quantity = Math.max(1, Math.floor(Number(raw['quantity']) || 1));
    const discount = normalizeDiscount(raw['discount'] ?? null);
    const discountAmount = roundCurrency(Math.max(0, basePrice - price));

    const imageUrl =
      typeof raw['imageUrl'] === 'string' && raw['imageUrl'].trim().length > 0
        ? raw['imageUrl'].trim()
        : undefined;
    const category =
      typeof raw['category'] === 'string' && raw['category'].trim().length > 0
        ? raw['category'].trim()
        : undefined;
    const allergens =
      Array.isArray(raw['allergens']) && raw['allergens'].length > 0
        ? raw['allergens'].filter((item): item is AllergenId => typeof item === 'string') as AllergenId[]
        : undefined;

    return {
      barcode,
      name,
      price,
      basePrice,
      discountAmount,
      discount,
      quantity,
      imageUrl,
      category,
      allergens,
    };
  }
}
