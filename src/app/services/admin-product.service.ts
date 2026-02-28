import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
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
    const data: any = { ...p };
    if (data.imageUrl === undefined) delete data.imageUrl;

    const col = collection(this.firestore, 'products');
    await addDoc(col, data);
  }

  async update(id: string, p: Partial<Product>): Promise<void> {
    const ref = doc(this.firestore, `products/${id}`);
    await updateDoc(ref, p as any);
  }

  async remove(id: string): Promise<void> {
    const ref = doc(this.firestore, `products/${id}`);
    await deleteDoc(ref);
  }
}
