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

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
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
  ) {}

  async submit() {
    this.error = '';
    try {
      await this.auth.login(this.email.trim(), this.password);
      this.router.navigate(['/tabs/home']);
    } catch (e: any) {
      this.error = e?.message ?? 'Error al iniciar sesion';
    }
  }

  async continueAsGuest(): Promise<void> {
    this.error = '';
    await this.auth.continueAsGuest();
    this.router.navigate(['/tabs/home']);
  }
}
