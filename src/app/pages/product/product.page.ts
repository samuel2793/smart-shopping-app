import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonIcon,
  IonAlert,
} from '@ionic/angular/standalone';
import { Product, ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AllergenService } from '../../services/allergen.service';
import { PriceBreakdown, resolveProductPrice } from '../../services/pricing.utils';
import { LastScannedProductService } from '../../services/last-scanned-product.service';
import { Router } from '@angular/router';

import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';

@Component({
  standalone: true,
  selector: 'app-product',
  templateUrl: './product.page.html',
  styleUrls: ['./product.page.scss'],
  imports: [
    AdminIndicatorComponent,
    IonIcon,
    CommonModule,
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonAlert,
    TranslateModule,
  ],
})
export class ProductPage {
  product: Product | null = null;
  pricing: PriceBreakdown = resolveProductPrice(0, null);
  loading = false;
  notFound = false;
  error = '';
  isAdminUser = false;
  notFoundAdminOpen = false;
  missingBarcode = '';
  notFoundAdminButtons: Array<any> = [];
  added = false;
  allergens: Array<{ label: string; icon: string }> = [];
  nutritionRows: Array<{ labelKey: string; value: string }> = [];
  nutritionNoteKey = '';
  nutritionNoteParams: Record<string, string> = {};
  allergenAlertOpen = false;
  allergenAlertMessage = '';

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private router: Router,
    public cart: CartService,
    public auth: AuthService,
    private allergensService: AllergenService,
    private translate: TranslateService,
    private lastScanned: LastScannedProductService,
  ) {
    this.notFoundAdminButtons = [
      { text: this.translate.instant('COMMON.CANCEL'), role: 'cancel' },
      {
        text: this.translate.instant('PRODUCT.NOT_FOUND_ADMIN_ADD'),
        handler: () => {
          this.goToAdminCreate();
          return true;
        },
      },
    ];
    this.route.queryParams.subscribe((params) => {
      const code = String(params['code'] || '').trim();
      this.loadProduct(code);
    });
  }

  async loadProduct(code: string): Promise<void> {
    this.product = null;
    this.pricing = resolveProductPrice(0, null);
    this.notFound = false;
    this.error = '';
    this.notFoundAdminOpen = false;
    this.missingBarcode = '';
    this.added = false;
    this.allergens = [];
    this.nutritionRows = [];
    this.nutritionNoteKey = '';
    this.nutritionNoteParams = {};
    this.allergenAlertOpen = false;
    this.allergenAlertMessage = '';

    if (!code) {
      this.notFound = true;
      return;
    }

    this.loading = true;
    try {
      try {
        this.isAdminUser = await this.auth.isAdmin();
      } catch {
        this.isAdminUser = false;
      }

      let found: Product | null = null;
      try {
        found = this.isAdminUser
          ? await this.productService.getByBarcodeFromCatalog(code)
          : await this.productService.getByBarcode(code);
      } catch (e: any) {
        const errCode = String(e?.code || '');
        if (errCode.includes('permission-denied') || errCode.includes('PERMISSION_DENIED')) {
          if (this.isAdminUser) {
            this.error = this.translate.instant('PRODUCT.ERROR_PERMISSIONS');
          } else {
            this.notFound = true;
          }
        } else {
          this.error = e?.message ?? this.translate.instant('PRODUCT.ERROR_DEFAULT');
        }
        return;
      }
      this.product = found;
      this.pricing = resolveProductPrice(found?.price ?? 0, found?.discount ?? null);
      this.buildDerivedInfo(found);
      if (found) {
        this.lastScanned.set(found);
      }
      this.notFound = !found;
      if (!found && this.isAdminUser) {
        this.missingBarcode = code;
        this.notFoundAdminOpen = true;
      }
    } finally {
      this.loading = false;
    }
  }

  goToAdminCreate(): void {
    if (!this.missingBarcode) return;
    this.notFoundAdminOpen = false;
    this.router.navigate(['/admin/products'], { queryParams: { barcode: this.missingBarcode, create: 1 } });
  }

  addToCart(): void {
    if (!this.product) return;
    this.cart.add(this.product, 1);
    this.added = true;
  }

  get hasDiscount(): boolean {
    return this.pricing.hasDiscount;
  }

  private buildDerivedInfo(product: Product | null): void {
    this.allergens = [];
    this.nutritionRows = [];
    this.nutritionNoteKey = '';
    this.nutritionNoteParams = {};
    if (!product?.openFoodFacts) return;

    const off = product.openFoodFacts as Record<string, unknown>;
    const ids = this.allergensService.extractAllergenIdsFromOpenFoodFacts(off);
    this.allergens = this.allergensService.mapIds(ids).map((item) => ({
      label: this.translate.instant(item.labelKey),
      icon: item.icon,
    }));
    const nutrition = this.extractNutrition(off);
    this.nutritionRows = nutrition.rows;
    this.nutritionNoteKey = nutrition.noteKey;
    this.nutritionNoteParams = nutrition.noteParams;

    const selected = this.allergensService.getSelected();
    const dangerous = ids.filter((id) => selected.includes(id));
    if (dangerous.length > 0) {
      const labels = this.allergensService
        .mapIds(dangerous)
        .map((item) => this.translate.instant(item.labelKey));
      this.allergenAlertMessage = this.translate.instant('ALLERGEN.ALERT_MESSAGE', {
        list: labels.join(', '),
      });
      this.allergenAlertOpen = true;
    }
  }

  private extractNutrition(off: Record<string, unknown>): {
    rows: Array<{ labelKey: string; value: string }>;
    noteKey: string;
    noteParams: Record<string, string>;
  } {
    const rows: Array<{ labelKey: string; value: string }> = [];
    const nutriments = off['nutriments'] as Record<string, unknown> | undefined;
    if (!nutriments) {
      return { rows, noteKey: '', noteParams: {} };
    }

    const addRow = (labelKey: string, key: string, unitKey?: string, fallbackUnit?: string) => {
      const value = this.readNutriment(nutriments, key);
      if (value === null) return;
      const unit =
        (unitKey ? this.readUnit(nutriments, unitKey) : null) ||
        fallbackUnit ||
        '';
      rows.push({ labelKey, value: `${value}${unit ? ` ${unit}` : ''}` });
    };

    const energyKcal = this.readNutriment(nutriments, 'energy-kcal_100g');
    if (energyKcal !== null) {
      rows.push({ labelKey: 'PRODUCT.NUTRI_ENERGY', value: `${energyKcal} kcal` });
    } else {
      addRow('PRODUCT.NUTRI_ENERGY', 'energy_100g', 'energy_unit', 'kJ');
    }

    addRow('PRODUCT.NUTRI_FAT', 'fat_100g', 'fat_unit', 'g');
    addRow('PRODUCT.NUTRI_SATURATED_FAT', 'saturated-fat_100g', 'saturated-fat_unit', 'g');
    addRow('PRODUCT.NUTRI_CARBS', 'carbohydrates_100g', 'carbohydrates_unit', 'g');
    addRow('PRODUCT.NUTRI_SUGARS', 'sugars_100g', 'sugars_unit', 'g');
    addRow('PRODUCT.NUTRI_FIBER', 'fiber_100g', 'fiber_unit', 'g');
    addRow('PRODUCT.NUTRI_PROTEIN', 'proteins_100g', 'proteins_unit', 'g');

    const salt = this.readNutriment(nutriments, 'salt_100g');
    if (salt !== null) {
      rows.push({ labelKey: 'PRODUCT.NUTRI_SALT', value: `${salt} g` });
    } else {
      addRow('PRODUCT.NUTRI_SODIUM', 'sodium_100g', 'sodium_unit', 'g');
    }

    const per = String(off['nutrition_data_per'] || '').toLowerCase();
    const serving = this.pickString(off, ['serving_size']);
    let noteKey = '';
    let noteParams: Record<string, string> = {};
    if (rows.length > 0) {
      if (per.includes('serving')) {
        if (serving) {
          noteKey = 'PRODUCT.NUTRI_PER_SERVING';
          noteParams = { serving };
        } else {
          noteKey = 'PRODUCT.NUTRI_PER_SERVING_SHORT';
        }
      } else {
        noteKey = 'PRODUCT.NUTRI_PER_100G';
      }
    }

    return { rows, noteKey, noteParams };
  }

  private pickString(source: Record<string, unknown>, keys: string[]): string | null {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === 'string' && value.trim()) {
        return value.trim();
      }
    }
    return null;
  }

  private pickStringArray(source: Record<string, unknown>, keys: string[]): string[] {
    for (const key of keys) {
      const value = source[key];
      if (Array.isArray(value)) {
        return value.filter((item) => typeof item === 'string') as string[];
      }
    }
    return [];
  }

  private normalizeTag(input: string): string {
    const trimmed = input.trim();
    if (!trimmed) return '';
    const noPrefix = trimmed.includes(':') ? trimmed.split(':')[1] : trimmed;
    const clean = noPrefix.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return '';
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }

  private unique(values: string[]): string[] {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const value of values) {
      const key = value.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(value);
    }
    return out;
  }

  private readNutriment(nutriments: Record<string, unknown>, key: string): string | null {
    const raw = nutriments[key];
    if (raw === null || raw === undefined) return null;
    if (typeof raw === 'number') {
      const rounded = Math.round(raw * 100) / 100;
      return Number.isInteger(rounded) ? String(rounded) : String(rounded);
    }
    if (typeof raw === 'string' && raw.trim()) return raw.trim();
    return null;
  }

  private readUnit(nutriments: Record<string, unknown>, key: string): string | null {
    const raw = nutriments[key];
    if (typeof raw === 'string' && raw.trim()) return raw.trim();
    return null;
  }
}
