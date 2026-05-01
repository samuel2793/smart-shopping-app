import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent, IonHeader, IonTitle, IonToolbar,
  IonItem, IonLabel, IonInput, IonButton, IonIcon, IonButtons, IonBackButton
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  imports: [
    AdminIndicatorComponent,
    CommonModule, FormsModule,
    IonContent, IonHeader, IonTitle, IonToolbar,
    IonItem, IonLabel, IonInput, IonButton, IonIcon, IonButtons, IonBackButton,
    RouterLink,
    TranslateModule,
  ]
})
export class RegisterPage {
  email = '';
  password = '';
  showPassword = false;
  error = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    public cart: CartService,
    private translate: TranslateService,
  ) {}

  private isValidEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  async submit() {
    this.error = '';
    try {
      const email = this.email.trim();
      const password = this.password;

      if (!email) {
        this.error = this.translate.instant('REGISTER.ERROR_EMAIL_REQUIRED');
        return;
      }
      if (!this.isValidEmail(email)) {
        this.error = this.translate.instant('REGISTER.ERROR_EMAIL_INVALID');
        return;
      }
      if (!password) {
        this.error = this.translate.instant('REGISTER.ERROR_PASSWORD_REQUIRED');
        return;
      }

      await this.auth.register(email, password);
      this.router.navigate(['/tabs/home']);
    } catch (e: any) {
      this.error = e?.message ?? this.translate.instant('REGISTER.ERROR_DEFAULT');
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }
}
