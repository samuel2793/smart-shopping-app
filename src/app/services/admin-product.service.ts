import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  orderBy,
} from '@angular/fire/firestore';
import { Product } from './product.service';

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
      price: Number(p.price),
    };

    if (p.imageUrl && p.imageUrl.trim().length > 0) {
      data['imageUrl'] = p.imageUrl.trim();
    }

    if (p.category && p.category.trim().length > 0) {
      data['category'] = p.category.trim();
    }

    const id = p.barcode.trim();
    const ref = doc(this.firestore, `products/${id}`);
    await setDoc(ref, { ...data, barcode: id }, { merge: false });
  }

  async update(id: string, p: Partial<Product>): Promise<void> {
    const data: Record<string, unknown> = { ...p };
    if (data['imageUrl'] === undefined) delete data['imageUrl'];
    if (data['category'] === undefined) delete data['category'];

    const ref = doc(this.firestore, `products/${id}`);
    await updateDoc(ref, data);
  }

  async remove(id: string): Promise<void> {
    const ref = doc(this.firestore, `products/${id}`);
    await deleteDoc(ref);
  }
}
