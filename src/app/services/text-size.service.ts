import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type TextSize = 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl' | 'xxxl';

const TEXT_SIZE_KEY = 'ci_text_size';

@Injectable({
  providedIn: 'root',
})
export class TextSizeService {
  private initialized = false;
  private readonly sizeSubject = new BehaviorSubject<TextSize>('m');
  readonly size$ = this.sizeSubject.asObservable();

  init(): void {
    if (this.initialized) return;
    this.initialized = true;
    const stored = (localStorage.getItem(TEXT_SIZE_KEY) as TextSize | null) ?? null;
    if (stored) {
      this.setSize(stored, false);
    } else {
      this.applyToDocument('m');
    }
  }

  get current(): TextSize {
    return this.sizeSubject.value;
  }

  setSize(size: TextSize, persist: boolean = true): void {
    this.sizeSubject.next(size);
    this.applyToDocument(size);
    if (persist) {
      localStorage.setItem(TEXT_SIZE_KEY, size);
    }
  }

  private applyToDocument(size: TextSize): void {
    const scaleMap: Record<TextSize, string> = {
      xs: '0.88',
      s: '0.94',
      m: '1',
      l: '1.08',
      xl: '1.16',
      xxl: '1.24',
      xxxl: '1.32',
    };
    document.documentElement.style.setProperty('--text-scale', scaleMap[size]);
  }
}
