import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IonButton, IonIcon } from '@ionic/angular/standalone';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-indicator',
  standalone: true,
  templateUrl: './admin-indicator.component.html',
  styleUrls: ['./admin-indicator.component.scss'],
  imports: [CommonModule, IonButton, IonIcon, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminIndicatorComponent {
  isAdmin = false;
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  constructor(private auth: AuthService) {
    this.auth.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async user => {
        if (!user?.uid) {
          this.isAdmin = false;
          this.cdr.markForCheck();
          return;
        }
        this.isAdmin = await this.auth.isAdmin();
        this.cdr.markForCheck();
      });
  }
}
