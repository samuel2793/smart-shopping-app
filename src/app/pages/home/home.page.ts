import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonIcon,
} from '@ionic/angular/standalone';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    RouterLink,
  ],
})
export class HomePage {
  constructor(
    public auth: AuthService,
    public cart: CartService,
    private router: Router,
  ) {}

  get hasSession(): boolean {
    return !!this.auth.uid || this.auth.isGuestSession;
  }

  async continueAsGuest(): Promise<void> {
    await this.auth.continueAsGuest();
    this.router.navigate(['/tabs/home']);
  }

  async logout(): Promise<void> {
    await this.auth.logout();
    this.router.navigate(['/tabs/home']);
  }
}
