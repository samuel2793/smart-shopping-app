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
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import {
  CapacitorBarcodeScanner,
  CapacitorBarcodeScannerTypeHint,
  CapacitorBarcodeScannerCameraDirection,
  CapacitorBarcodeScannerAndroidScanningLibrary,
} from '@capacitor/barcode-scanner';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';

@Component({
  selector: 'app-scan',
  standalone: true,
  templateUrl: './scan.page.html',
  styleUrls: ['./scan.page.scss'],
  imports: [
    AdminIndicatorComponent,
    IonIcon,
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    RouterLink,
    TranslateModule,
  ],
})
export class ScanPage {
  isScanning = false;
  lastDetectedCode = '';
  flashRequested = false;
  statusKey = 'SCAN.STATUS_READY';
  statusParams: Record<string, string> = {};
  error = '';

  constructor(
    private router: Router,
    public cart: CartService,
    public auth: AuthService,
    private translate: TranslateService,
  ) {}

  async startScan() {
    if (this.isScanning) return;

    this.error = '';
    this.statusKey = 'SCAN.STATUS_SCANNING';
    this.statusParams = {};
    this.isScanning = true;

    try {
      const result = await CapacitorBarcodeScanner.scanBarcode({
        hint: CapacitorBarcodeScannerTypeHint.ALL,
        scanInstructions: this.translate.instant('SCAN.INSTRUCTIONS'),
        cameraDirection: CapacitorBarcodeScannerCameraDirection.BACK,
        android: {
          scanningLibrary: CapacitorBarcodeScannerAndroidScanningLibrary.ZXING,
        },
      });

      const code = (result?.ScanResult || '').trim();
      if (!code) {
        this.statusKey = 'SCAN.STATUS_NO_CODE';
        this.statusParams = {};
        return;
      }

      this.lastDetectedCode = code;
      this.statusKey = 'SCAN.STATUS_DETECTED';
      this.statusParams = { code };
      this.router.navigate(['/tabs/product'], { queryParams: { code } });
    } catch (e: any) {
      this.error = e?.message ?? this.translate.instant('SCAN.ERROR_OPEN');
      this.statusKey = 'SCAN.STATUS_ERROR';
      this.statusParams = {};
    } finally {
      this.isScanning = false;
    }
  }

  toggleFlash() {
    this.flashRequested = !this.flashRequested;
    this.statusKey = this.flashRequested ? 'SCAN.STATUS_FLASH_ON' : 'SCAN.STATUS_FLASH_OFF';
    this.statusParams = {};
  }

  fakeScan() {
    const code = '8423456789123';
    this.lastDetectedCode = code;
    this.statusKey = 'SCAN.STATUS_DETECTED';
    this.statusParams = { code };
    this.router.navigate(['/tabs/product'], {
      queryParams: { code },
    });
  }
}
