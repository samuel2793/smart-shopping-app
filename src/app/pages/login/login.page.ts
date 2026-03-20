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
    RouterLink,
    TranslateModule,
  ],
})
export class LoginPage {
  email = '';
  password = '';
  error = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    public cart: CartService,
    private translate: TranslateService,
  ) {}

  async submit() {
    this.error = '';
    try {
      await this.auth.login(this.email.trim(), this.password);
      this.router.navigate(['/tabs/home']);
    } catch (e: any) {
      this.error = e?.message ?? this.translate.instant('LOGIN.ERROR_DEFAULT');
    }
  }

  async continueAsGuest(): Promise<void> {
    this.error = '';
    await this.auth.continueAsGuest();
    this.router.navigate(['/tabs/home']);
  }
}
