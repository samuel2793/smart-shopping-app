import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  query,
  where,
  limit,
  getDocs,
} from '@angular/fire/firestore';

export interface Product {
  id?: string;
  name: string;
  price: number;
  barcode: string;
  imageUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private firestore: Firestore) {}

  async getByBarcode(barcode: string): Promise<Product | null> {
    const col = collection(this.firestore, 'products');
    const q = query(col, where('barcode', '==', barcode), limit(1));
    const snap = await getDocs(q);

    if (snap.empty) return null;

    const doc = snap.docs[0];
    return { id: doc.id, ...(doc.data() as Omit<Product, 'id'>) };
  }
}
