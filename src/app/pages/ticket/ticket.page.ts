import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
} from '@ionic/angular/standalone';
import { RouterLink } from '@angular/router';

import { TicketService, Ticket } from '../../services/ticket.service';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
// @ts-ignore: no type declarations for 'qrcode'
import QRCode from 'qrcode';

@Component({
  selector: 'app-ticket',
  standalone: true,
  templateUrl: './ticket.page.html',
  styleUrls: ['./ticket.page.scss'],
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
    RouterLink,
  ],
})
export class TicketPage {
  ticket: Ticket | null = null;
  qrDataUrl: string | null = null;
  showExitMode = false;

  constructor(
    private ticketService: TicketService,
    public auth: AuthService,
    public cart: CartService,
  ) {}

  async ionViewWillEnter() {
    await this.loadTicket();
  }

  async loadTicket(): Promise<void> {
    this.ticket = this.ticketService.getLastTicket();
    this.qrDataUrl = null;
    this.showExitMode = false;

    if (!this.ticket) return;

    this.qrDataUrl = await QRCode.toDataURL(this.ticket.qrPayload, {
      margin: 1,
      width: 280,
    });
  }

  formatDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  toggleExitMode(): void {
    this.showExitMode = !this.showExitMode;
  }
}
