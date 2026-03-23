import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonTextarea,
  IonChip,
} from '@ionic/angular/standalone';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';
import { TicketRepository } from '../../services/ticket.repository';
import { Ticket } from '../../services/ticket.service';
import {
  CapacitorBarcodeScanner,
  CapacitorBarcodeScannerTypeHint,
  CapacitorBarcodeScannerCameraDirection,
  CapacitorBarcodeScannerAndroidScanningLibrary,
} from '@capacitor/barcode-scanner';

@Component({
  selector: 'app-admin-qr',
  standalone: true,
  templateUrl: './admin-qr.page.html',
  styleUrls: ['./admin-qr.page.scss'],
  imports: [
    AdminIndicatorComponent,
    CommonModule,
    FormsModule,
    IonButton,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTextarea,
    IonChip,
    TranslateModule,
  ],
})
export class AdminQrPage {
  status: 'idle' | 'scanning' | 'valid' | 'invalid' | 'error' = 'idle';
  lastPayload = '';
  ticket: Ticket | null = null;
  error = '';
  manualPayload = '';
  decodedPayload: Record<string, unknown> | null = null;
  scanHistory: Array<{ id: string; at: string; status: string; ticketId?: string }> = [];
  private readonly historyKey = 'tfg_admin_qr_history_v1';

  constructor(
    private repo: TicketRepository,
    private translate: TranslateService,
  ) {}

  async scanQr(): Promise<void> {
    if (this.status === 'scanning') return;
    this.error = '';
    this.status = 'scanning';
    this.ticket = null;
    this.lastPayload = '';

    try {
      const result = await CapacitorBarcodeScanner.scanBarcode({
        hint: CapacitorBarcodeScannerTypeHint.ALL,
        scanInstructions: this.translate.instant('SCAN.INSTRUCTIONS'),
        cameraDirection: CapacitorBarcodeScannerCameraDirection.BACK,
        android: {
          scanningLibrary: CapacitorBarcodeScannerAndroidScanningLibrary.ZXING,
        },
      });

      const raw = String(result?.ScanResult || '').trim();
      await this.validatePayload(raw);
    } catch (e: any) {
      this.error = e?.message ?? this.translate.instant('ADMIN_QR.ERROR');
      this.status = 'error';
    }
  }

  async validateManual(): Promise<void> {
    if (!this.manualPayload.trim()) return;
    await this.validatePayload(this.manualPayload.trim());
  }

  async pasteFromClipboard(): Promise<void> {
    try {
      const text = await navigator.clipboard.readText();
      this.manualPayload = text;
    } catch {
      // ignore
    }
  }

  clearManual(): void {
    this.manualPayload = '';
  }

  private async validatePayload(raw: string): Promise<void> {
    this.error = '';
    this.ticket = null;
    this.decodedPayload = null;
    this.lastPayload = raw;

    if (!raw) {
      this.status = 'invalid';
      this.pushHistory('invalid');
      return;
    }

    let payload: any = null;
    try {
      payload = JSON.parse(raw);
    } catch {
      this.status = 'invalid';
      this.pushHistory('invalid');
      return;
    }

    this.decodedPayload = payload as Record<string, unknown>;
    const ticketId = String(payload?.ticketId || '').trim();
    if (!ticketId) {
      this.status = 'invalid';
      this.pushHistory('invalid');
      return;
    }

    const ticket = await this.repo.getById(ticketId);
    if (!ticket) {
      this.status = 'invalid';
      this.pushHistory('invalid', ticketId);
      return;
    }

    this.ticket = ticket;
    this.status = 'valid';
    this.pushHistory('valid', ticketId);
  }

  private pushHistory(status: 'valid' | 'invalid', ticketId?: string): void {
    const record = {
      id: `scan-${Date.now()}`,
      at: new Date().toISOString(),
      status,
      ticketId,
    };
    this.scanHistory = [record, ...this.scanHistory].slice(0, 10);
    try {
      localStorage.setItem(this.historyKey, JSON.stringify(this.scanHistory));
    } catch {
      // ignore
    }
  }

  ionViewWillEnter(): void {
    try {
      const raw = localStorage.getItem(this.historyKey);
      this.scanHistory = raw ? JSON.parse(raw) : [];
    } catch {
      this.scanHistory = [];
    }
  }

  formatDate(value: string): string {
    try {
      return new Date(value).toLocaleString();
    } catch {
      return value;
    }
  }

  get statusLabelKey(): string {
    switch (this.status) {
      case 'scanning':
        return 'ADMIN_QR.STATUS_SCANNING';
      case 'valid':
        return 'ADMIN_QR.STATUS_VALID';
      case 'invalid':
        return 'ADMIN_QR.STATUS_INVALID';
      case 'error':
        return 'ADMIN_QR.STATUS_ERROR';
      default:
        return 'ADMIN_QR.STATUS_IDLE';
    }
  }
}
