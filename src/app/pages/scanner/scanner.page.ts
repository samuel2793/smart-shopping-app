import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonButton, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { TranslateModule } from '@ngx-translate/core';

import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';

@Component({
  selector: 'app-scanner',
  templateUrl: './scanner.page.html',
  styleUrls: ['./scanner.page.scss'],
  standalone: true,
  imports: [AdminIndicatorComponent, IonButton, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar, CommonModule, RouterLink, TranslateModule]
})
export class ScannerPage {
  constructor(public cart: CartService) {}
}
