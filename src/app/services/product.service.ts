import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  query,
  where,
  getDocs,
} from '@angular/fire/firestore';

export interface Product {
  id?: string;
  name: string;
  price: number;
  barcode: string;
  imageUrl?: string;
  category?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private firestore: Firestore) {}

  async getByBarcode(barcode: string): Promise<Product | null> {
    const ref = collection(this.firestore, 'products');
    const q = query(ref, where('barcode', '==', barcode));
    const snap = await getDocs(q);

    if (snap.empty) return null;

    const d = snap.docs[0];
    return { id: d.id, ...(d.data() as Omit<Product, 'id'>) };
  }
}
