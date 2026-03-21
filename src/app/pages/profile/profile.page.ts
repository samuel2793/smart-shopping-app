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
  IonChip,
} from '@ionic/angular/standalone';
import { Router, RouterLink } from '@angular/router';
import { User } from '@angular/fire/auth';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { ThemeService } from '../../services/theme.service';
import { LanguageService } from '../../services/language.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AllergenService, AllergenOption } from '../../services/allergen.service';
import { TextSizeService, TextSize } from '../../services/text-size.service';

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
    IonChip,
    RouterLink,
    TranslateModule,
  ],
})
export class ProfilePage {
  user: User | null = null;
  authReady = false;
  isDark = false;
  allergenOptions: AllergenOption[] = [];
  languageSheetOptions = {
    cssClass: 'text-size-sheet',
  };
  textSizeSheetOptions = {
    cssClass: 'text-size-sheet',
  };
  textSize = 'm';
  readonly textSizeOptions: Array<{ value: TextSize; labelKey: string }> = [
    { value: 'xs', labelKey: 'TEXT_SIZE.XS' },
    { value: 's', labelKey: 'TEXT_SIZE.S' },
    { value: 'm', labelKey: 'TEXT_SIZE.M' },
    { value: 'l', labelKey: 'TEXT_SIZE.L' },
    { value: 'xl', labelKey: 'TEXT_SIZE.XL' },
    { value: 'xxl', labelKey: 'TEXT_SIZE.XXL' },
    { value: 'xxxl', labelKey: 'TEXT_SIZE.XXXL' },
  ];
  private destroyRef = inject(DestroyRef);

  constructor(
    public auth: AuthService,
    public cart: CartService,
    private router: Router,
    private theme: ThemeService,
    public language: LanguageService,
    private translate: TranslateService,
    public allergens: AllergenService,
    public textSizeService: TextSizeService,
  ) {
    this.auth.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async user => {
        this.user = user;
        this.authReady = true;
      });

    this.theme.isDark$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(isDark => {
        this.isDark = isDark;
      });

    this.allergenOptions = this.allergens.options;
    this.textSize = this.textSizeService.current;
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

  onTextSizeChange(event: CustomEvent): void {
    const value = String(event.detail?.value || '').trim() as TextSize;
    if (!value) return;
    this.textSize = value;
    this.textSizeService.setSize(value);
  }

  toggleAllergen(id: AllergenOption['id']): void {
    this.allergens.toggle(id);
  }

  isAllergenSelected(id: AllergenOption['id']): boolean {
    return this.allergens.has(id);
  }
}
