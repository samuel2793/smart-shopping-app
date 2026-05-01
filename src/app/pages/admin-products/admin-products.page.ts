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
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonChip,
  IonModal,
  IonThumbnail,
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AdminProductService } from '../../services/admin-product.service';
import { Product, ProductService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  CapacitorBarcodeScanner,
  CapacitorBarcodeScannerTypeHint,
  CapacitorBarcodeScannerCameraDirection,
  CapacitorBarcodeScannerAndroidScanningLibrary,
} from '@capacitor/barcode-scanner';
import { ProductDiscount, normalizeDiscount, resolveProductPrice } from '../../services/pricing.utils';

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
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    IonChip,
    IonModal,
    IonThumbnail,
    TranslateModule,
  ],
})
export class AdminProductsPage {
  loading = true;
  error = '';

  products: (Product & { id: string })[] = [];
  private openFoodFacts: Record<string, unknown> | undefined;

  barcode = '';
  name = '';
  price: number | null = null;
  category = '';
  imageUrl = '';

  filterText = '';
  categoryFilter = 'all';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  sortBy: 'name' | 'price' | 'category' | 'recent' = 'recent';
  isCreateOpen = false;
  isFilterOpen = false;
  isDiscountOpen = false;
  discountError = '';
  discountTarget: (Product & { id: string }) | null = null;
  discountPercentage: number | null = null;
  discountLabel = '';
  discountEndsAt = '';
  isCreating = false;

  constructor(
    private admin: AdminProductService,
    public auth: AuthService,
    public cart: CartService,
    private translate: TranslateService,
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  async ionViewWillEnter() {
    await this.reload();
    await this.handleCreatePrefillFromQuery();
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

  get categories(): string[] {
    const set = new Set(
      this.products
        .map(p => (p.category || '').trim())
        .filter(value => value.length > 0),
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  get totalProducts(): number {
    return this.products.length;
  }

  get categoryCount(): number {
    return this.categories.length;
  }

  get discountedCount(): number {
    return this.products.filter((product) => this.hasActiveDiscount(product)).length;
  }

  get avgPrice(): string {
    if (!this.products.length) return '0.00';
    const sum = this.products.reduce((acc, p) => acc + Number(p.price || 0), 0);
    return (sum / this.products.length).toFixed(2);
  }

  get filteredProducts(): (Product & { id: string })[] {
    const query = this.filterText.trim().toLowerCase();
    const min = this.minPrice != null ? Number(this.minPrice) : null;
    const max = this.maxPrice != null ? Number(this.maxPrice) : null;

    let list = this.products.filter(p => {
      if (query) {
        const haystack = `${p.name} ${p.barcode} ${p.category || ''}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (this.categoryFilter !== 'all' && (p.category || '') !== this.categoryFilter) {
        return false;
      }
      const price = Number(p.price || 0);
      if (min != null && price < min) return false;
      if (max != null && price > max) return false;
      return true;
    });

    switch (this.sortBy) {
      case 'name':
        list = list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'price':
        list = list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
        break;
      case 'category':
        list = list.sort((a, b) => (a.category || '').localeCompare(b.category || ''));
        break;
      default:
        list = list.sort((a, b) => (b.id || '').localeCompare(a.id || ''));
    }

    return list;
  }

  resetFilters(): void {
    this.filterText = '';
    this.categoryFilter = 'all';
    this.minPrice = null;
    this.maxPrice = null;
    this.sortBy = 'recent';
  }

  openCreate(): void {
    this.error = '';
    this.isCreateOpen = true;
  }

  closeCreate(): void {
    if (this.isCreating) return;
    this.isCreateOpen = false;
    this.resetCreateForm();
  }

  openFilters(): void {
    this.isFilterOpen = true;
  }

  closeFilters(): void {
    this.isFilterOpen = false;
  }

  trackById(_: number, item: Product & { id: string }) {
    return item.id;
  }

  hasActiveDiscount(product: Product): boolean {
    return resolveProductPrice(product.price, product.discount ?? null).hasDiscount;
  }

  getFinalPrice(product: Product): number {
    return resolveProductPrice(product.price, product.discount ?? null).finalPrice;
  }

  getDiscountPercent(product: Product): number | null {
    const pricing = resolveProductPrice(product.price, product.discount ?? null);
    return pricing.discount?.percentage ?? null;
  }

  async create() {
    if (this.isCreating) return false;
    this.error = '';
    if (!this.barcode.trim() || !this.name.trim() || this.price === null) {
      this.error = this.translate.instant('ADMIN.ERROR_REQUIRED');
      return false;
    }

    const product: Product = {
      barcode: this.barcode.trim(),
      name: this.name.trim(),
      price: Number(this.price),
      category: this.category.trim() || undefined,
      imageUrl: this.imageUrl.trim() || undefined,
      openFoodFacts: this.openFoodFacts,
    };

    try {
      this.isCreating = true;
      await this.admin.create(product);

      const createdId = product.barcode.trim();
      const createdProduct: Product & { id: string } = {
        id: createdId,
        ...product,
        barcode: createdId,
      };

      this.products = [
        createdProduct,
        ...this.products.filter((existing) => existing.id !== createdId),
      ];

      this.isCreateOpen = false;
      this.resetCreateForm();
      this.isCreating = false;
      void this.reload();
      return true;
    } catch (e: any) {
      this.error = e?.message ?? this.translate.instant('ADMIN.ERROR_CREATE');
      return false;
    } finally {
      if (this.isCreateOpen) {
        this.isCreating = false;
      }
    }
  }

  private async handleCreatePrefillFromQuery(): Promise<void> {
    const barcode = String(this.route.snapshot.queryParamMap.get('barcode') ?? '').trim();
    const create = this.route.snapshot.queryParamMap.get('create') === '1';
    if (!create) return;

    this.resetCreateForm();
    if (barcode) {
      this.barcode = barcode;
      try {
        const preview = await this.productService.previewFromOpenFoodFacts(barcode);
        if (preview) {
          this.name = preview.name || '';
          this.category = preview.category || '';
          this.imageUrl = preview.imageUrl || '';
          this.openFoodFacts = preview.openFoodFacts;
        }
      } catch {
      }
    }

    await this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
    this.openCreate();
  }

  private resetCreateForm(): void {
    this.barcode = '';
    this.name = '';
    this.price = null;
    this.category = '';
    this.imageUrl = '';
    this.openFoodFacts = undefined;
    this.error = '';
  }

  openDiscount(product: Product & { id: string }): void {
    const normalized = normalizeDiscount(product.discount ?? null);
    this.discountTarget = product;
    this.discountPercentage = normalized?.percentage ?? null;
    this.discountLabel = normalized?.label ?? '';
    this.discountEndsAt = this.toLocalDateTime(normalized?.endsAt);
    this.discountError = '';
    this.isDiscountOpen = true;
  }

  closeDiscount(): void {
    this.isDiscountOpen = false;
    this.discountError = '';
    this.discountTarget = null;
    this.discountPercentage = null;
    this.discountLabel = '';
    this.discountEndsAt = '';
  }

  async saveDiscount(): Promise<void> {
    if (!this.discountTarget) return;
    this.discountError = '';

    const percentage = Number(this.discountPercentage);
    if (!Number.isFinite(percentage) || percentage < 1 || percentage > 95) {
      this.discountError = this.translate.instant('ADMIN.ERROR_DISCOUNT_REQUIRED');
      return;
    }

    const endsAt = this.fromLocalDateTime(this.discountEndsAt);
    if (this.discountEndsAt && !endsAt) {
      this.discountError = this.translate.instant('ADMIN.ERROR_DISCOUNT_DATE');
      return;
    }

    if (endsAt && new Date(endsAt).getTime() <= Date.now()) {
      this.discountError = this.translate.instant('ADMIN.ERROR_DISCOUNT_DATE_PAST');
      return;
    }

    const discount: ProductDiscount = {
      percentage,
      label: this.discountLabel.trim() || undefined,
      endsAt,
    };

    try {
      await this.admin.applyDiscount(this.discountTarget.id, discount);
      await this.reload();
      this.closeDiscount();
    } catch (e: any) {
      this.discountError = e?.message ?? this.translate.instant('ADMIN.ERROR_DISCOUNT_SAVE');
    }
  }

  async removeDiscount(): Promise<void> {
    if (!this.discountTarget) return;
    this.discountError = '';

    try {
      await this.admin.clearDiscount(this.discountTarget.id);
      await this.reload();
      this.closeDiscount();
    } catch (e: any) {
      this.discountError = e?.message ?? this.translate.instant('ADMIN.ERROR_DISCOUNT_DELETE');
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

  async scanSearch() {
    if (this.loading) return;
    this.error = '';
    try {
      const result = await CapacitorBarcodeScanner.scanBarcode({
        hint: CapacitorBarcodeScannerTypeHint.ALL,
        scanInstructions: this.translate.instant('SCAN.INSTRUCTIONS'),
        cameraDirection: CapacitorBarcodeScannerCameraDirection.BACK,
        android: {
          scanningLibrary: CapacitorBarcodeScannerAndroidScanningLibrary.ZXING,
        },
      });

      const code = (result?.ScanResult || '').trim();
      if (code) {
        this.filterText = code;
      }
    } catch (e: any) {
      this.error = e?.message ?? this.translate.instant('SCAN.ERROR_OPEN');
    }
  }

  private toLocalDateTime(iso?: string): string {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  private fromLocalDateTime(value: string): string | undefined {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) return undefined;
    return parsed.toISOString();
  }
}
