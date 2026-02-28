import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AdminProductService } from '../../services/admin-product.service';
import { Product } from '../../services/product.service';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  templateUrl: './admin-products.page.html',
  styleUrls: ['./admin-products.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    RouterLink,
  ],
})
export class AdminProductsPage {
  loading = true;
  error = '';

  products: (Product & { id: string })[] = [];

  // Formulario simple
  barcode = '';
  name = '';
  price: number | null = null;
  imageUrl = '';

  constructor(private admin: AdminProductService) {}

  async ionViewWillEnter() {
    await this.reload();
  }

  async reload() {
    this.loading = true;
    this.error = '';
    try {
      this.products = await this.admin.list();
    } catch (e: any) {
      this.error = e?.message ?? 'Error cargando productos';
    } finally {
      this.loading = false;
    }
  }

  async create() {
    this.error = '';
    if (!this.barcode.trim() || !this.name.trim() || this.price === null) {
      this.error = 'Completa barcode, nombre y precio';
      return;
    }

    const p: Product = {
      barcode: this.barcode.trim(),
      name: this.name.trim(),
      price: Number(this.price),
      imageUrl: this.imageUrl.trim() || undefined,
    };

    try {
      const img = this.imageUrl.trim();

      const p: any = {
        barcode: this.barcode.trim(),
        name: this.name.trim(),
        price: Number(this.price),
      };

      if (img.length > 0) {
        p.imageUrl = img;
      }

      await this.admin.create(p);
      this.barcode = '';
      this.name = '';
      this.price = null;
      this.imageUrl = '';
      await this.reload();
    } catch (e: any) {
      this.error = e?.message ?? 'Error creando producto';
    }
  }

  async remove(id: string) {
    try {
      await this.admin.remove(id);
      await this.reload();
    } catch (e: any) {
      this.error = e?.message ?? 'Error eliminando producto';
    }
  }
}
