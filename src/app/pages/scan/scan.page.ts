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

import {
  CapacitorBarcodeScanner,
  CapacitorBarcodeScannerTypeHint,
  CapacitorBarcodeScannerCameraDirection,
  CapacitorBarcodeScannerAndroidScanningLibrary,
} from '@capacitor/barcode-scanner';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-scan',
  standalone: true,
  templateUrl: './scan.page.html',
  styleUrls: ['./scan.page.scss'],
  imports: [
    IonIcon,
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
  isScanning = false;
  lastDetectedCode = '';
  flashRequested = false;
  status = 'Camara lista para escanear';
  error = '';

  constructor(
    private router: Router,
    public cart: CartService,
    public auth: AuthService,
  ) {}

  async startScan() {
    if (this.isScanning) return;

    this.error = '';
    this.status = 'Escaneando codigo...';
    this.isScanning = true;

    try {
      const result = await CapacitorBarcodeScanner.scanBarcode({
        hint: CapacitorBarcodeScannerTypeHint.ALL,
        scanInstructions: 'Enfoca un QR o EAN-13',
        cameraDirection: CapacitorBarcodeScannerCameraDirection.BACK,
        android: {
          scanningLibrary: CapacitorBarcodeScannerAndroidScanningLibrary.ZXING,
        },
      });

      const code = (result?.ScanResult || '').trim();
      if (!code) {
        this.status = 'No se detecto codigo';
        return;
      }

      this.lastDetectedCode = code;
      this.status = `Codigo detectado: ${code}`;
      this.router.navigate(['/tabs/product'], { queryParams: { code } });
    } catch (e: any) {
      this.error = e?.message ?? 'No se pudo abrir el escaner';
      this.status = 'Error al escanear';
    } finally {
      this.isScanning = false;
    }
  }

  toggleFlash() {
    this.flashRequested = !this.flashRequested;
    this.status = this.flashRequested
      ? 'Flash solicitado. Se aplica segun soporte del dispositivo y plugin.'
      : 'Flash desactivado';
  }

  fakeScan() {
    const code = '8423456789123';
    this.lastDetectedCode = code;
    this.status = `Codigo detectado: ${code}`;
    this.router.navigate(['/tabs/product'], {
      queryParams: { code },
    });
  }
}
