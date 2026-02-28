import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  query,
  where,
  limit,
  getDocs,
} from '@angular/fire/firestore';
import { doc, getDoc } from '@angular/fire/firestore';

export interface Product {
  id?: string;
  barcode: string;
  name: string;
  price: number;
  imageUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private firestore: Firestore) {}

  async getByBarcode(barcode: string): Promise<Product | null> {
    const ref = doc(this.firestore, `products/${barcode}`);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Product, 'id'>) };
  }
}
