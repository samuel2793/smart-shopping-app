import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonIcon,
  IonItem,
  IonLabel,
  IonThumbnail,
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
import { LastScannedProduct, LastScannedProductService } from '../../services/last-scanned-product.service';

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
    IonItem,
    IonLabel,
    IonThumbnail,
    RouterLink,
    TranslateModule,
  ],
})
export class ScanPage {
  private readonly lastScanKey = 'ci_last_scanned_code_v1';
  isScanning = false;
  lastDetectedCode = '';
  lastProduct: LastScannedProduct | null = null;
  flashRequested = false;
  statusKey = 'SCAN.STATUS_READY';
  statusParams: Record<string, string> = {};
  error = '';

  constructor(
    private router: Router,
    public cart: CartService,
    public auth: AuthService,
    private translate: TranslateService,
    private lastScanned: LastScannedProductService,
  ) {}

  ionViewWillEnter() {
    const stored = (localStorage.getItem(this.lastScanKey) || '').trim();
    if (stored) {
      this.lastDetectedCode = stored;
    }
    this.lastProduct = this.lastScanned.get();
  }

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
      localStorage.setItem(this.lastScanKey, code);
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

  repeatLastProduct() {
    const code = (this.lastProduct?.barcode || this.lastDetectedCode || '').trim();
    if (!code) return;
    this.router.navigate(['/tabs/product'], { queryParams: { code } });
  }

  toggleFlash() {
    this.flashRequested = !this.flashRequested;
    this.statusKey = this.flashRequested ? 'SCAN.STATUS_FLASH_ON' : 'SCAN.STATUS_FLASH_OFF';
    this.statusParams = {};
  }

  fakeScan() {
    const code = '8423456789123';
    this.lastDetectedCode = code;
    localStorage.setItem(this.lastScanKey, code);
    this.statusKey = 'SCAN.STATUS_DETECTED';
    this.statusParams = { code };
    this.router.navigate(['/tabs/product'], {
      queryParams: { code },
    });
  }
}
