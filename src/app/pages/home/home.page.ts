import { Component, DestroyRef, inject } from '@angular/core';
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
import { User } from '@angular/fire/auth';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { TranslateModule } from '@ngx-translate/core';

import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    AdminIndicatorComponent,
    IonIcon,
    IonButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    RouterLink,
    TranslateModule,
  ],
})
export class HomePage {
  user: User | null = null;
  authReady = false;
  private destroyRef = inject(DestroyRef);

  constructor(
    public auth: AuthService,
    public cart: CartService,
    private router: Router,
  ) {
    this.auth.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(user => {
        this.user = user;
        this.authReady = true;
      });
  }

  get hasSession(): boolean {
    return !!this.user?.uid || this.auth.isGuestSession;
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
