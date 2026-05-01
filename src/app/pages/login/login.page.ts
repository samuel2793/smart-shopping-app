import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonIcon,
  IonButtons,
  IonBackButton,
  IonAlert,
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    AdminIndicatorComponent,
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonIcon,
    IonButtons,
    IonBackButton,
    IonAlert,
    RouterLink,
    TranslateModule,
  ],
})
export class LoginPage {
  email = '';
  password = '';
  showPassword = false;
  error = '';
  resetOpen = false;
  resetSuccessOpen = false;
  resetSuccessMessage = '';
  resetErrorOpen = false;
  resetErrorMessage = '';
  resetInputs: Array<{ name: string; type: string; value?: string; placeholder?: string }> = [];
  resetButtons: Array<any> = [];

  constructor(
    private auth: AuthService,
    private router: Router,
    public cart: CartService,
    private translate: TranslateService,
  ) {
    this.resetButtons = [
      {
        text: this.translate.instant('COMMON.CANCEL'),
        role: 'cancel',
      },
      {
        text: this.translate.instant('LOGIN.RESET_SEND'),
        handler: (data: any) => {
          this.requestPasswordReset(String(data?.email || ''));
          return true;
        },
      },
    ];
  }

  private isValidEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  async submit() {
    this.error = '';
    try {
      const email = this.email.trim();
      const password = this.password;

      if (!email) {
        this.error = this.translate.instant('LOGIN.ERROR_EMAIL_REQUIRED');
        return;
      }
      if (!this.isValidEmail(email)) {
        this.error = this.translate.instant('LOGIN.ERROR_EMAIL_INVALID');
        return;
      }
      if (!password) {
        this.error = this.translate.instant('LOGIN.ERROR_PASSWORD_REQUIRED');
        return;
      }

      await this.auth.login(email, password);
      this.router.navigate(['/tabs/home']);
    } catch (e: any) {
      const code = String(e?.code || '');
      this.error = this.mapLoginError(code) || (e?.message ?? this.translate.instant('LOGIN.ERROR_DEFAULT'));
    }
  }

  async continueAsGuest(): Promise<void> {
    this.error = '';
    await this.auth.continueAsGuest();
    this.router.navigate(['/tabs/home']);
  }

  openResetPassword(): void {
    this.error = '';
    this.resetInputs = [
      {
        name: 'email',
        type: 'email',
        value: this.email,
        placeholder: this.translate.instant('LOGIN.RESET_EMAIL_PLACEHOLDER'),
      },
    ];
    this.resetOpen = true;
  }

  async requestPasswordReset(email: string): Promise<void> {
    const cleanEmail = email.trim();
    this.resetOpen = false;
    this.error = '';
    this.resetErrorMessage = '';
    try {
      if (!cleanEmail) {
        this.resetErrorMessage = this.translate.instant('LOGIN.RESET_EMAIL_REQUIRED');
        this.resetErrorOpen = true;
        return;
      }

      await this.auth.requestPasswordReset(cleanEmail);
      this.resetSuccessMessage = this.translate.instant('LOGIN.RESET_SENT', { email: cleanEmail });
      this.resetSuccessOpen = true;
    } catch (e: any) {
      const code = String(e?.code || '');
      this.resetErrorMessage = this.mapResetError(code) || (e?.message ?? this.translate.instant('LOGIN.RESET_ERROR'));
      this.resetErrorOpen = true;
    }
  }

  private mapResetError(code: string): string {
    if (!code) return '';
    if (code.includes('auth/invalid-email')) return this.translate.instant('LOGIN.RESET_INVALID_EMAIL');
    if (code.includes('auth/operation-not-allowed')) return this.translate.instant('LOGIN.RESET_NOT_ENABLED');
    if (code.includes('auth/unauthorized-continue-uri') || code.includes('auth/invalid-continue-uri')) {
      return this.translate.instant('LOGIN.RESET_BAD_CONTINUE_URL');
    }
    return '';
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  private mapLoginError(code: string): string {
    if (!code) return '';
    if (code.includes('auth/invalid-credential')) return this.translate.instant('LOGIN.ERROR_INVALID_CREDENTIALS');
    if (code.includes('auth/user-not-found')) return this.translate.instant('LOGIN.ERROR_INVALID_CREDENTIALS');
    if (code.includes('auth/wrong-password')) return this.translate.instant('LOGIN.ERROR_INVALID_CREDENTIALS');
    if (code.includes('auth/too-many-requests')) return this.translate.instant('LOGIN.ERROR_TOO_MANY_REQUESTS');
    return '';
  }
}
