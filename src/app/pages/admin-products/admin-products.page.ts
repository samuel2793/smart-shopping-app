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
  IonIcon,
  IonButtons,
  IonBackButton,
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AdminProductService } from '../../services/admin-product.service';
import { Product } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  templateUrl: './admin-products.page.html',
  styleUrls: ['./admin-products.page.scss'],
  imports: [
    AdminIndicatorComponent,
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
    IonIcon,
    IonButtons,
    IonBackButton,
    RouterLink,
    TranslateModule,
  ],
})
export class AdminProductsPage {
  loading = true;
  error = '';

  products: (Product & { id: string })[] = [];

  barcode = '';
  name = '';
  price: number | null = null;
  category = '';
  imageUrl = '';

  constructor(
    private admin: AdminProductService,
    public auth: AuthService,
    public cart: CartService,
    private translate: TranslateService,
  ) {}

  async ionViewWillEnter() {
    await this.reload();
  }

  async reload() {
    this.loading = true;
    this.error = '';

    try {
      this.products = await this.admin.list();
    } catch (e: any) {
      this.error = e?.message ?? this.translate.instant('ADMIN.ERROR_LOAD');
    } finally {
      this.loading = false;
    }
  }

  async create() {
    this.error = '';
    if (!this.barcode.trim() || !this.name.trim() || this.price === null) {
      this.error = this.translate.instant('ADMIN.ERROR_REQUIRED');
      return;
    }

    const product: Product = {
      barcode: this.barcode.trim(),
      name: this.name.trim(),
      price: Number(this.price),
      category: this.category.trim() || undefined,
      imageUrl: this.imageUrl.trim() || undefined,
    };

    try {
      await this.admin.create(product);
      this.barcode = '';
      this.name = '';
      this.price = null;
      this.category = '';
      this.imageUrl = '';
      await this.reload();
    } catch (e: any) {
      this.error = e?.message ?? this.translate.instant('ADMIN.ERROR_CREATE');
    }
  }

  async remove(id: string) {
    try {
      await this.admin.remove(id);
      await this.reload();
    } catch (e: any) {
      this.error = e?.message ?? this.translate.instant('ADMIN.ERROR_DELETE');
    }
  }
}
