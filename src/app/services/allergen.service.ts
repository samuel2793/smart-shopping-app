import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type AllergenId =
  | 'gluten'
  | 'milk'
  | 'eggs'
  | 'fish'
  | 'crustaceans'
  | 'molluscs'
  | 'mustard'
  | 'celery'
  | 'sesame'
  | 'peanuts'
  | 'nuts'
  | 'soya'
  | 'lupin'
  | 'so2';

export interface AllergenOption {
  id: AllergenId;
  labelKey: string;
  icon: string;
  keywords: string[];
}

@Injectable({ providedIn: 'root' })
export class AllergenService {
  private readonly key = 'tfg_allergens_v1';
  private selectedSubject = new BehaviorSubject<AllergenId[]>(this.load());
  readonly selected$ = this.selectedSubject.asObservable();

  readonly options: AllergenOption[] = [
    {
      id: 'gluten',
      labelKey: 'ALLERGEN.GLUTEN',
      icon: 'assets/allergens/circle-gluten.svg',
      keywords: ['gluten', 'wheat', 'trigo', 'rye', 'centeno', 'barley', 'cebada', 'oat', 'avena', 'spelt', 'kamut'],
    },
    {
      id: 'milk',
      labelKey: 'ALLERGEN.MILK',
      icon: 'assets/allergens/circle-milk.svg',
      keywords: ['milk', 'leche', 'lactose', 'lactosa'],
    },
    {
      id: 'eggs',
      labelKey: 'ALLERGEN.EGGS',
      icon: 'assets/allergens/circle-eggs.svg',
      keywords: ['egg', 'huevo'],
    },
    {
      id: 'fish',
      labelKey: 'ALLERGEN.FISH',
      icon: 'assets/allergens/circle-fish.svg',
      keywords: ['fish', 'pescado'],
    },
    {
      id: 'crustaceans',
      labelKey: 'ALLERGEN.CRUSTACEANS',
      icon: 'assets/allergens/circle-crustaceans.svg',
      keywords: ['crustacean', 'crustaceo', 'crustaceos'],
    },
    {
      id: 'molluscs',
      labelKey: 'ALLERGEN.MOLLUSCS',
      icon: 'assets/allergens/circle-molluscs.svg',
      keywords: ['mollusc', 'molusco', 'moluscos'],
    },
    {
      id: 'mustard',
      labelKey: 'ALLERGEN.MUSTARD',
      icon: 'assets/allergens/circle-mustard.svg',
      keywords: ['mustard', 'mostaza'],
    },
    {
      id: 'celery',
      labelKey: 'ALLERGEN.CELERY',
      icon: 'assets/allergens/circle-celery.svg',
      keywords: ['celery', 'apio'],
    },
    {
      id: 'sesame',
      labelKey: 'ALLERGEN.SESAME',
      icon: 'assets/allergens/circle-sesame.svg',
      keywords: ['sesame', 'sesamo', 'ajonjoli'],
    },
    {
      id: 'peanuts',
      labelKey: 'ALLERGEN.PEANUTS',
      icon: 'assets/allergens/circle-peanuts.svg',
      keywords: ['peanut', 'cacahuete', 'cacahuetes', 'mani'],
    },
    {
      id: 'nuts',
      labelKey: 'ALLERGEN.NUTS',
      icon: 'assets/allergens/circle-nuts.svg',
      keywords: ['nut', 'nuts', 'frutos secos', 'nueces', 'almendra', 'avellana', 'pistacho', 'anacardo'],
    },
    {
      id: 'soya',
      labelKey: 'ALLERGEN.SOYA',
      icon: 'assets/allergens/circle-soya.svg',
      keywords: ['soya', 'soy', 'soja'],
    },
    {
      id: 'lupin',
      labelKey: 'ALLERGEN.LUPIN',
      icon: 'assets/allergens/circle-lupin.svg',
      keywords: ['lupin', 'altramuz', 'altramuces'],
    },
    {
      id: 'so2',
      labelKey: 'ALLERGEN.SO2',
      icon: 'assets/allergens/circle-so2.svg',
      keywords: ['sulphite', 'sulfite', 'sulphur', 'sulfur', 'dioxido de azufre'],
    },
  ];

  getSelected(): AllergenId[] {
    return [...this.selectedSubject.value];
  }

  setSelected(ids: AllergenId[]): void {
    const next = Array.from(new Set(ids));
    this.selectedSubject.next(next);
    this.save(next);
  }

  toggle(id: AllergenId): void {
    const current = new Set(this.selectedSubject.value);
    if (current.has(id)) {
      current.delete(id);
    } else {
      current.add(id);
    }
    const next = Array.from(current);
    this.selectedSubject.next(next);
    this.save(next);
  }

  has(id: AllergenId): boolean {
    return this.selectedSubject.value.includes(id);
  }

  mapIds(ids: AllergenId[]): Array<{ id: AllergenId; labelKey: string; icon: string }> {
    const map = new Map(this.options.map((opt) => [opt.id, opt]));
    return ids.map((id) => map.get(id)).filter(Boolean) as Array<{
      id: AllergenId;
      labelKey: string;
      icon: string;
    }>;
  }

  extractAllergenIdsFromOpenFoodFacts(off?: Record<string, unknown> | null): AllergenId[] {
    if (!off) return [];
    const labels = this.extractAllergens(off);
    const found = new Set<AllergenId>();
    for (const label of labels) {
      const key = label.toLowerCase();
      for (const option of this.options) {
        if (option.keywords.some((word) => key.includes(word))) {
          found.add(option.id);
        }
      }
    }
    return Array.from(found);
  }

  private extractAllergens(off: Record<string, unknown>): string[] {
    const fromText = this.pickString(off, ['allergens', 'allergens_text', 'allergens_imported']);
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
    const listFromTags = tags.map((item) => this.normalizeTag(item)).filter(Boolean);
    return this.unique(listFromTags);
  }

  private pickString(source: Record<string, unknown>, keys: string[]): string {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === 'string' && value.trim()) return value;
    }
    return '';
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

  private normalizeTag(raw: string): string {
    return raw
      .replace(/^en:/i, '')
      .replace(/^es:/i, '')
      .replace(/[_-]+/g, ' ')
      .trim()
      .toLowerCase();
  }

  private unique(list: string[]): string[] {
    return Array.from(new Set(list));
  }

  private load(): AllergenId[] {
    try {
      const raw = localStorage.getItem(this.key);
      return raw ? (JSON.parse(raw) as AllergenId[]) : [];
    } catch {
      return [];
    }
  }

  private save(ids: AllergenId[]): void {
    try {
      localStorage.setItem(this.key, JSON.stringify(ids));
    } catch {
      // ignore
    }
  }
}
