import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  Firestore,
  collection,
  query,
  where,
  limit,
  getDocs,
  doc,
  getDoc,
  setDoc,
} from '@angular/fire/firestore';
import { firstValueFrom } from 'rxjs';
import { ProductDiscount, normalizeDiscount, roundCurrency } from './pricing.utils';

export interface Product {
  id?: string;
  barcode: string;
  name: string;
  price: number;
  discount?: ProductDiscount | null;
  category?: string;
  imageUrl?: string;
  openFoodFacts?: Record<string, unknown>;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(
    private firestore: Firestore,
    private http: HttpClient,
  ) {}

  private normalizeProduct(data: Product): Product {
    return {
      ...data,
      price: roundCurrency(Math.max(0, Number(data.price) || 0)),
      discount: normalizeDiscount(data.discount ?? null),
      category: data.category?.trim() || '',
    };
  }

  async getByBarcode(barcode: string): Promise<Product | null> {
    const cleanBarcode = barcode.trim();
    if (!cleanBarcode) return null;

    const directRef = doc(this.firestore, `products/${cleanBarcode}`);
    const directSnap = await getDoc(directRef);
    if (directSnap.exists()) {
      const data = directSnap.data() as Omit<Product, 'id'>;
      return this.normalizeProduct({ id: directSnap.id, ...data });
    }

    const ref = collection(this.firestore, 'products');
    const q = query(ref, where('barcode', '==', cleanBarcode), limit(1));
    const snap = await getDocs(q);

    if (!snap.empty) {
      const found = snap.docs[0];
      const data = found.data() as Omit<Product, 'id'>;
      return this.normalizeProduct({ id: found.id, ...data });
    }

    const imported = await this.importFromOpenFoodFacts(cleanBarcode);
    return imported ? this.normalizeProduct(imported) : null;
  }

  async getByBarcodeFromCatalog(barcode: string): Promise<Product | null> {
    const cleanBarcode = barcode.trim();
    if (!cleanBarcode) return null;

    const directRef = doc(this.firestore, `products/${cleanBarcode}`);
    const directSnap = await getDoc(directRef);
    if (directSnap.exists()) {
      const data = directSnap.data() as Omit<Product, 'id'>;
      return this.normalizeProduct({ id: directSnap.id, ...data });
    }

    const ref = collection(this.firestore, 'products');
    const q = query(ref, where('barcode', '==', cleanBarcode), limit(1));
    const snap = await getDocs(q);

    if (!snap.empty) {
      const found = snap.docs[0];
      const data = found.data() as Omit<Product, 'id'>;
      return this.normalizeProduct({ id: found.id, ...data });
    }

    return null;
  }

  async previewFromOpenFoodFacts(
    barcode: string,
  ): Promise<Pick<Product, 'barcode' | 'name' | 'category' | 'imageUrl' | 'openFoodFacts'> | null> {
    const cleanBarcode = barcode.trim();
    if (!cleanBarcode) return null;

    const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(cleanBarcode)}.json`;
    type OffResponse = { status?: number; product?: Record<string, unknown> };

    let response: OffResponse | null = null;
    try {
      response = await firstValueFrom(this.http.get<OffResponse>(url));
    } catch {
      return null;
    }

    if (!response || response.status !== 1 || !response.product) return null;

    const product = response.product;
    const name =
      (product['product_name_es'] as string) ||
      (product['product_name'] as string) ||
      (product['generic_name_es'] as string) ||
      (product['generic_name'] as string) ||
      '';
    const category = this.pickCategory(product);
    const imageUrl =
      (product['image_url'] as string) ||
      (product['image_front_url'] as string) ||
      (product['image_small_url'] as string) ||
      undefined;

    return {
      barcode: cleanBarcode,
      name: name.trim(),
      category,
      imageUrl: imageUrl?.trim() || undefined,
      openFoodFacts: this.sanitizeForFirestore(product),
    };
  }

  private async importFromOpenFoodFacts(barcode: string): Promise<Product | null> {
    const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`;
    type OffResponse = { status?: number; product?: Record<string, unknown> };

    let response: OffResponse | null = null;
    try {
      response = await firstValueFrom(this.http.get<OffResponse>(url));
    } catch {
      return null;
    }

    if (!response || response.status !== 1 || !response.product) return null;

    const product = response.product;
    const name =
      (product['product_name_es'] as string) ||
      (product['product_name'] as string) ||
      (product['generic_name_es'] as string) ||
      (product['generic_name'] as string) ||
      '';
    const category = this.pickCategory(product);
    const imageUrl =
      (product['image_url'] as string) ||
      (product['image_front_url'] as string) ||
      (product['image_small_url'] as string) ||
      undefined;

    const price = this.generatePseudoPrice(category);
    const data: Product = {
      barcode,
      name: name.trim(),
      price,
      category,
      imageUrl,
      openFoodFacts: this.sanitizeForFirestore(product),
    };

    const payload: Record<string, unknown> = {
      barcode: data.barcode,
      name: data.name,
      price: data.price,
      category: data.category,
      openFoodFacts: data.openFoodFacts,
    };
    if (data.imageUrl && data.imageUrl.trim().length > 0) {
      payload['imageUrl'] = data.imageUrl.trim();
    }

    const ref = doc(this.firestore, `products/${barcode}`);
    await setDoc(ref, payload, { merge: false });
    return data;
  }

  private pickCategory(product: Record<string, unknown>): string {
    const tags = (product['categories_tags'] as string[]) || [];
    if (tags.length > 0) {
      const raw = tags[0] || '';
      const label = raw.includes(':') ? raw.split(':')[1] : raw;
      return label.replace(/-/g, ' ').trim() || '';
    }

    const categories = (product['categories'] as string) || '';
    if (categories.trim()) {
      const parts = categories.split(',').map((c) => c.trim()).filter(Boolean);
      return parts[0] || '';
    }

    return '';
  }

  private generatePseudoPrice(category: string): number {
    const key = category.toLowerCase();
    const ranges: Array<[string, number, number]> = [
      ['bebidas', 0.8, 3.5],
      ['agua', 0.3, 1.5],
      ['refresco', 0.9, 2.5],
      ['zumo', 0.9, 3.2],
      ['lacteo', 0.6, 2.4],
      ['leche', 0.7, 1.8],
      ['yogur', 0.4, 1.6],
      ['queso', 1.5, 6.5],
      ['carne', 2.0, 8.5],
      ['pescado', 2.0, 9.5],
      ['pan', 0.5, 2.2],
      ['bolleria', 0.7, 2.8],
      ['snack', 0.7, 3.0],
      ['patata', 1.0, 3.5],
      ['chocolate', 1.0, 4.0],
      ['galleta', 0.8, 3.0],
      ['cereal', 1.5, 4.5],
      ['fruta', 0.6, 3.8],
      ['verdura', 0.6, 3.8],
      ['salsa', 0.9, 4.5],
      ['conserva', 1.0, 4.8],
      ['aceite', 2.5, 9.0],
      ['especia', 0.8, 3.5],
    ];

    for (const [needle, min, max] of ranges) {
      if (key.includes(needle)) {
        return this.randomPrice(min, max);
      }
    }

    return this.randomPrice(0.8, 4.5);
  }

  private randomPrice(min: number, max: number): number {
    const value = min + Math.random() * (max - min);
    return Math.round(value * 100) / 100;
  }

  private sanitizeForFirestore(input: Record<string, unknown>): Record<string, unknown> {
    return this.sanitizeValue(input) as Record<string, unknown>;
  }

  private sanitizeValue(value: unknown): unknown {
    if (value === null) return null;
    if (value === undefined) return undefined;
    const t = typeof value;
    if (t === 'string' || t === 'number' || t === 'boolean') return value;

    if (Array.isArray(value)) {
      return value.map((item) => {
        if (Array.isArray(item)) {
          return JSON.stringify(item);
        }
        return this.sanitizeValue(item);
      });
    }

    if (t === 'object') {
      const obj = value as Record<string, unknown>;
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(obj)) {
        if (v === undefined) continue;
        const cleaned = this.sanitizeValue(v);
        if (cleaned !== undefined) out[k] = cleaned;
      }
      return out;
    }

    return String(value);
  }
}
