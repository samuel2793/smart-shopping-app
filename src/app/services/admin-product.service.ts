import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  getDocs,
  query,
  orderBy,
} from '@angular/fire/firestore';
import { Product } from './product.service';
import { ProductDiscount, normalizeDiscount, roundCurrency } from './pricing.utils';

@Injectable({ providedIn: 'root' })
export class AdminProductService {
  constructor(private firestore: Firestore) {}

  async list(): Promise<(Product & { id: string })[]> {
    const col = collection(this.firestore, 'products');
    const q = query(col, orderBy('name'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Product) }));
  }

  async create(p: Product): Promise<void> {
    const data: Record<string, unknown> = {
      barcode: p.barcode.trim(),
      name: p.name.trim(),
      price: roundCurrency(Math.max(0, Number(p.price) || 0)),
    };

    if (p.imageUrl && p.imageUrl.trim().length > 0) {
      data['imageUrl'] = p.imageUrl.trim();
    }

    if (p.category && p.category.trim().length > 0) {
      data['category'] = p.category.trim();
    }

    const normalizedDiscount = normalizeDiscount(p.discount ?? null);
    if (normalizedDiscount) {
      data['discount'] = normalizedDiscount;
    }

    if (p.openFoodFacts) {
      data['openFoodFacts'] = p.openFoodFacts;
    }

    const id = p.barcode.trim();
    const ref = doc(this.firestore, `products/${id}`);
    await setDoc(ref, { ...data, barcode: id }, { merge: false });
  }

  async update(id: string, p: Partial<Product>): Promise<void> {
    const data: Record<string, unknown> = { ...p };
    if (data['imageUrl'] === undefined) delete data['imageUrl'];
    if (data['category'] === undefined) delete data['category'];
    if (data['discount'] === undefined) delete data['discount'];

    const ref = doc(this.firestore, `products/${id}`);
    await updateDoc(ref, data);
  }

  async applyDiscount(id: string, discount: ProductDiscount): Promise<void> {
    const normalized = normalizeDiscount(discount);
    if (!normalized) {
      throw new Error('Invalid discount');
    }
    const ref = doc(this.firestore, `products/${id}`);
    await updateDoc(ref, { discount: normalized });
  }

  async clearDiscount(id: string): Promise<void> {
    const ref = doc(this.firestore, `products/${id}`);
    await updateDoc(ref, { discount: deleteField() });
  }

  async remove(id: string): Promise<void> {
    const ref = doc(this.firestore, `products/${id}`);
    await deleteDoc(ref);
  }
}
