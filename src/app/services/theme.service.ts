import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

const THEME_KEY = 'ci_theme';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private initialized = false;
  private readonly isDarkSubject = new BehaviorSubject<boolean>(false);
  readonly isDark$ = this.isDarkSubject.asObservable();

  init(): void {
    if (this.initialized) return;
    this.initialized = true;

    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') {
      this.setDark(stored === 'dark', false);
      return;
    }

    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const prefersDark = media?.matches ?? false;
    this.setDark(prefersDark, false);

    if (media) {
      const handler = (event: MediaQueryListEvent) => {
        if (localStorage.getItem(THEME_KEY)) return;
        this.setDark(event.matches, false);
      };
      if (media.addEventListener) {
        media.addEventListener('change', handler);
      } else {
        media.addListener(handler);
      }
    }
  }

  get isDark(): boolean {
    return this.isDarkSubject.value;
  }

  toggleDark(enabled: boolean): void {
    this.setDark(enabled, true);
  }

  private setDark(enabled: boolean, persist: boolean): void {
    this.isDarkSubject.next(enabled);
    document.body.classList.toggle('dark', enabled);
    if (persist) {
      localStorage.setItem(THEME_KEY, enabled ? 'dark' : 'light');
    }
  }
}
