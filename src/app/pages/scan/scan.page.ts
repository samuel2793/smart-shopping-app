import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
} from '@ionic/angular/standalone';
import { Router, RouterLink } from '@angular/router';

import {
  CapacitorBarcodeScanner,
  CapacitorBarcodeScannerTypeHint,
  CapacitorBarcodeScannerCameraDirection,
  CapacitorBarcodeScannerAndroidScanningLibrary,
} from '@capacitor/barcode-scanner';

@Component({
  selector: 'app-scan',
  standalone: true,
  templateUrl: './scan.page.html',
  styleUrls: ['./scan.page.scss'],
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    RouterLink,
  ],
})
export class ScanPage {
  constructor(private router: Router) {}

  async startScan() {
    try {
      const result = await CapacitorBarcodeScanner.scanBarcode({
        // Para evitar problemas de compatibilidad, usa ALL de momento.
        // Luego afinamos a EAN_13 cuando confirmemos enums disponibles en tu versión.
        hint: CapacitorBarcodeScannerTypeHint.ALL,
        scanInstructions: 'Enfoca el código de barras',
        cameraDirection: CapacitorBarcodeScannerCameraDirection.BACK,
        android: {
          scanningLibrary: CapacitorBarcodeScannerAndroidScanningLibrary.ZXING,
        },
      });

      const code = (result?.ScanResult || '').trim();
      if (!code) return;

      this.router.navigate(['/product'], { queryParams: { code } });
    } catch (e) {
      console.error(e);
    }
  }

  // Para navegador (demo)
  fakeScan() {
    this.router.navigate(['/product'], {
      queryParams: { code: '8423456789123' },
    });
  }
}
