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
} from '@ionic/angular/standalone';
import { Product, ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  selector: 'app-product',
  templateUrl: './product.page.html',
  styleUrls: ['./product.page.scss'],
  imports: [
    IonIcon,
    CommonModule,
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
  ],
})
export class ProductPage {
  product: Product | null = null;
  loading = false;
  notFound = false;
  added = false;
  allergens: Array<{ label: string; icon: string }> = [];
  nutritionRows: Array<{ label: string; value: string }> = [];
  nutritionNote = '';

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    public cart: CartService,
    public auth: AuthService,
  ) {
    this.route.queryParams.subscribe((params) => {
      const code = String(params['code'] || '').trim();
      this.loadProduct(code);
    });
  }

  async loadProduct(code: string): Promise<void> {
    this.product = null;
    this.notFound = false;
    this.added = false;
    this.allergens = [];
    this.nutritionRows = [];
    this.nutritionNote = '';

    if (!code) {
      this.notFound = true;
      return;
    }

    this.loading = true;
    try {
      const found = await this.productService.getByBarcode(code);
      this.product = found;
      this.buildDerivedInfo(found);
      this.notFound = !found;
    } finally {
      this.loading = false;
    }
  }

  addToCart(): void {
    if (!this.product) return;
    this.cart.add(this.product, 1);
    this.added = true;
  }

  private buildDerivedInfo(product: Product | null): void {
    this.allergens = [];
    this.nutritionRows = [];
    this.nutritionNote = '';
    if (!product?.openFoodFacts) return;

    const off = product.openFoodFacts as Record<string, unknown>;
    const labels = this.extractAllergens(off);
    this.allergens = this.mapAllergenIcons(labels);
    const nutrition = this.extractNutrition(off);
    this.nutritionRows = nutrition.rows;
    this.nutritionNote = nutrition.note;
  }

  private extractAllergens(off: Record<string, unknown>): string[] {
    const fromText = this.pickString(off, [
      'allergens',
      'allergens_text',
      'allergens_imported',
    ]);
    const listFromText = fromText
      ? fromText
          .split(/[,;]+/g)
          .map((item) => this.normalizeTag(item))
          .filter(Boolean)
      : [];

    if (listFromText.length > 0) {
      return this.unique(listFromText);
    }

    const tags = this.pickStringArray(off, ['allergens_tags', 'allergens_hierarchy']);
    const listFromTags = tags
      .map((item) => this.normalizeTag(item))
      .filter(Boolean);
    return this.unique(listFromTags);
  }

  private mapAllergenIcons(labels: string[]): Array<{ label: string; icon: string }> {
    const mapped: Array<{ label: string; icon: string }> = [];
    for (const label of labels) {
      const key = label.toLowerCase();
      const icon = this.matchAllergenIcon(key);
      if (!icon) continue;
      mapped.push({ label, icon });
    }
    return mapped;
  }

  private matchAllergenIcon(key: string): string | null {
    const contains = (needle: string) => key.includes(needle);

    if (contains('gluten') || contains('wheat') || contains('trigo') || contains('rye') || contains('centeno') || contains('barley') || contains('cebada') || contains('oat') || contains('avena') || contains('spelt') || contains('kamut')) {
      return 'assets/allergens/circle-gluten.svg';
    }
    if (contains('milk') || contains('leche') || contains('lactose') || contains('lactosa')) {
      return 'assets/allergens/circle-milk.svg';
    }
    if (contains('egg') || contains('huevo')) {
      return 'assets/allergens/circle-eggs.svg';
    }
    if (contains('fish') || contains('pescado')) {
      return 'assets/allergens/circle-fish.svg';
    }
    if (contains('crustacean') || contains('crustaceo') || contains('crustaceos')) {
      return 'assets/allergens/circle-crustaceans.svg';
    }
    if (contains('mollusc') || contains('molusco') || contains('moluscos')) {
      return 'assets/allergens/circle-molluscs.svg';
    }
    if (contains('mustard') || contains('mostaza')) {
      return 'assets/allergens/circle-mustard.svg';
    }
    if (contains('celery') || contains('apio')) {
      return 'assets/allergens/circle-celery.svg';
    }
    if (contains('sesame') || contains('sesamo') || contains('ajonjoli')) {
      return 'assets/allergens/circle-sesame.svg';
    }
    if (contains('peanut') || contains('cacahuete') || contains('cacahuetes') || contains('mani')) {
      return 'assets/allergens/circle-peanuts.svg';
    }
    if (contains('nut') || contains('nuts') || contains('frutos secos') || contains('nueces') || contains('almendra') || contains('avellana') || contains('pistacho') || contains('anacardo')) {
      return 'assets/allergens/circle-nuts.svg';
    }
    if (contains('soya') || contains('soy') || contains('soja')) {
      return 'assets/allergens/circle-soya.svg';
    }
    if (contains('lupin') || contains('altramuz') || contains('altramuces')) {
      return 'assets/allergens/circle-lupin.svg';
    }
    if (contains('sulphite') || contains('sulfite') || contains('sulphur') || contains('sulfur') || contains('dioxido de azufre')) {
      return 'assets/allergens/circle-so2.svg';
    }

    return null;
  }

  private extractNutrition(off: Record<string, unknown>): {
    rows: Array<{ label: string; value: string }>;
    note: string;
  } {
    const rows: Array<{ label: string; value: string }> = [];
    const nutriments = off['nutriments'] as Record<string, unknown> | undefined;
    if (!nutriments) {
      return { rows, note: '' };
    }

    const addRow = (label: string, key: string, unitKey?: string, fallbackUnit?: string) => {
      const value = this.readNutriment(nutriments, key);
      if (value === null) return;
      const unit =
        (unitKey ? this.readUnit(nutriments, unitKey) : null) ||
        fallbackUnit ||
        '';
      rows.push({ label, value: `${value}${unit ? ` ${unit}` : ''}` });
    };

    const energyKcal = this.readNutriment(nutriments, 'energy-kcal_100g');
    if (energyKcal !== null) {
      rows.push({ label: 'Energia', value: `${energyKcal} kcal` });
    } else {
      addRow('Energia', 'energy_100g', 'energy_unit', 'kJ');
    }

    addRow('Grasas', 'fat_100g', 'fat_unit', 'g');
    addRow('Grasas saturadas', 'saturated-fat_100g', 'saturated-fat_unit', 'g');
    addRow('Hidratos de carbono', 'carbohydrates_100g', 'carbohydrates_unit', 'g');
    addRow('Azucares', 'sugars_100g', 'sugars_unit', 'g');
    addRow('Fibra', 'fiber_100g', 'fiber_unit', 'g');
    addRow('Proteinas', 'proteins_100g', 'proteins_unit', 'g');

    const salt = this.readNutriment(nutriments, 'salt_100g');
    if (salt !== null) {
      rows.push({ label: 'Sal', value: `${salt} g` });
    } else {
      addRow('Sodio', 'sodium_100g', 'sodium_unit', 'g');
    }

    const per = String(off['nutrition_data_per'] || '').toLowerCase();
    const serving = this.pickString(off, ['serving_size']);
    let note = '';
    if (rows.length > 0) {
      if (per.includes('serving')) {
        note = serving ? `Valores por racion (${serving}).` : 'Valores por racion.';
      } else {
        note = 'Valores por 100 g.';
      }
    }

    return { rows, note };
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
