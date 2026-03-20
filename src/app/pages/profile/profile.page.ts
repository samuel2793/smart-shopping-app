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
} from '@ionic/angular/standalone';
import { Router, RouterLink } from '@angular/router';
import { User } from '@angular/fire/auth';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [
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
    RouterLink,
  ],
})
export class ProfilePage {
  user: User | null = null;
  authReady = false;
  isAdmin = false;
  isDark = false;
  private destroyRef = inject(DestroyRef);

  constructor(
    public auth: AuthService,
    public cart: CartService,
    private router: Router,
    private theme: ThemeService,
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
    if (this.user?.uid) return 'Cuenta iniciada';
    if (this.auth.isGuestSession) return 'Invitado';
    return 'Sin sesion';
  }

  get headline(): string {
    if (this.user?.displayName) return this.user.displayName;
    if (this.user?.email) return this.user.email;
    if (this.auth.isGuestSession) return 'Perfil invitado';
    return 'Tu perfil';
  }

  get subtitle(): string {
    if (this.user?.uid) return 'Gestiona tu cuenta y accesos rapidos.';
    if (this.auth.isGuestSession) return 'Sesion local activa en este dispositivo.';
    return 'Inicia sesion o continua como invitado.';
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
}
