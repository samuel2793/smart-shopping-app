import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  query,
  where,
  limit,
  getDocs,
  doc,
  getDoc,
} from '@angular/fire/firestore';

export interface Product {
  id?: string;
  barcode: string;
  name: string;
  price: number;
  category?: string;
  imageUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private firestore: Firestore) {}

  private normalizeProduct(data: Product): Product {
    return {
      ...data,
      category: data.category?.trim() || 'Sin categoria',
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

    if (snap.empty) return null;

    const found = snap.docs[0];
    const data = found.data() as Omit<Product, 'id'>;
    return this.normalizeProduct({ id: found.id, ...data });
  }
}
