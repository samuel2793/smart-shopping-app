import { Injectable } from '@angular/core';
import { Product } from './product.service';

export type LastScannedProduct = Pick<Product, 'barcode' | 'name' | 'imageUrl'>;

const STORAGE_KEY = 'ci_last_scanned_product_v1';

@Injectable({ providedIn: 'root' })
export class LastScannedProductService {
  get(): LastScannedProduct | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<LastScannedProduct> | null;
      const barcode = String(parsed?.barcode || '').trim();
      if (!barcode) return null;
      const name = String(parsed?.name || '').trim();
      const imageUrl = String(parsed?.imageUrl || '').trim();
      return { barcode, name, imageUrl: imageUrl || undefined };
    } catch {
      return null;
    }
  }

  set(product: Product): void {
    const barcode = String(product?.barcode || '').trim();
    if (!barcode) return;
    const name = String(product?.name || '').trim();
    const imageUrl = String(product?.imageUrl || '').trim();
    const payload: LastScannedProduct = { barcode, name, imageUrl: imageUrl || undefined };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignorar cuando no haya acceso a localStorage.
    }
  }
}

