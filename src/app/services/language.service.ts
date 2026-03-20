import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';

const LANG_STORAGE_KEY = 'ci_lang';
const SUPPORTED_LANGS = ['es', 'en'] as const;
type SupportedLang = typeof SUPPORTED_LANGS[number];

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private translate = inject(TranslateService);
  private currentSubject = new BehaviorSubject<SupportedLang>('es');
  readonly current$ = this.currentSubject.asObservable();

  get current(): SupportedLang {
    return this.currentSubject.value;
  }

  get locale(): string {
    return this.current === 'es' ? 'es-ES' : 'en-US';
  }

  init(): void {
    this.translate.addLangs([...SUPPORTED_LANGS]);
    this.translate.setDefaultLang('es');

    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    const browser = (navigator.language || '').toLowerCase();
    const preferred = this.normalizeLang(stored) ?? (browser.startsWith('es') ? 'es' : 'en');

    this.setLanguage(preferred, false);
  }

  setLanguage(lang: string, persist = true): void {
    const normalized = this.normalizeLang(lang) ?? 'es';
    this.translate.use(normalized);
    this.currentSubject.next(normalized);
    document.documentElement.lang = normalized;
    if (persist) {
      localStorage.setItem(LANG_STORAGE_KEY, normalized);
    }
  }

  private normalizeLang(lang: string | null | undefined): SupportedLang | null {
    if (!lang) return null;
    const trimmed = lang.trim().toLowerCase();
    return (SUPPORTED_LANGS as readonly string[]).includes(trimmed) ? (trimmed as SupportedLang) : null;
  }
}
