import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButton } from '@ionic/angular/standalone';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-scan',
  templateUrl: './scan.page.html',
  styleUrls: ['./scan.page.scss'],
  standalone: true,
  imports: [IonButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, RouterLink]
})
export class ScanPage {

  // temporalmente, simulación de código escaneado
  constructor(private router: Router) {}

  async fakeScan() {
    const fakeBarcode = '8423456789123'; // Simulación un EAN13 correcto
    this.router.navigate(['/product'], { queryParams: { code: fakeBarcode } });
  }

}
