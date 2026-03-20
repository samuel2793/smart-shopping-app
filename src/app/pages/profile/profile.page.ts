import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonToggle,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular/standalone';
import { Router, RouterLink } from '@angular/router';
import { User } from '@angular/fire/auth';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { ThemeService } from '../../services/theme.service';
import { LanguageService } from '../../services/language.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [
    AdminIndicatorComponent,
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonToggle,
    IonSelect,
    IonSelectOption,
    RouterLink,
    TranslateModule,
  ],
})
export class ProfilePage {
  user: User | null = null;
  authReady = false;
  isAdmin = false;
  isDark = false;
  languageSheetOptions = {
    cssClass: 'language-sheet',
  };
  private destroyRef = inject(DestroyRef);

  constructor(
    public auth: AuthService,
    public cart: CartService,
    private router: Router,
    private theme: ThemeService,
    public language: LanguageService,
    private translate: TranslateService,
  ) {
    this.auth.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async user => {
        this.user = user;
        this.authReady = true;
        this.isAdmin = await this.auth.isAdmin();
      });

    this.theme.isDark$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(isDark => {
        this.isDark = isDark;
      });
  }

  get hasSession(): boolean {
    return !!this.user?.uid || this.auth.isGuestSession;
  }

  get sessionLabel(): string {
    if (this.user?.uid) return this.translate.instant('PROFILE.SESSION_LABEL_USER');
    if (this.auth.isGuestSession) return this.translate.instant('PROFILE.SESSION_LABEL_GUEST');
    return this.translate.instant('PROFILE.SESSION_LABEL_NONE');
  }

  get headline(): string {
    if (this.user?.displayName) return this.user.displayName;
    if (this.user?.email) return this.user.email;
    if (this.auth.isGuestSession) return this.translate.instant('PROFILE.HEADLINE_GUEST');
    return this.translate.instant('PROFILE.HEADLINE_DEFAULT');
  }

  get subtitle(): string {
    if (this.user?.uid) return this.translate.instant('PROFILE.SUBTITLE_USER');
    if (this.auth.isGuestSession) return this.translate.instant('PROFILE.SUBTITLE_GUEST');
    return this.translate.instant('PROFILE.SUBTITLE_NONE');
  }

  async continueAsGuest(): Promise<void> {
    await this.auth.continueAsGuest();
    this.router.navigate(['/tabs/profile']);
  }

  async logout(): Promise<void> {
    if (this.auth.isGuestSession) {
      this.auth.clearGuestSession();
    } else {
      await this.auth.logout();
    }
    this.router.navigate(['/tabs/home']);
  }

  onThemeToggle(event: CustomEvent): void {
    const enabled = !!event.detail?.checked;
    this.theme.toggleDark(enabled);
  }

  onLanguageChange(event: CustomEvent): void {
    const value = String(event.detail?.value || '').trim();
    if (!value) return;
    this.language.setLanguage(value);
  }
}
