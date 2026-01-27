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
} from '@ionic/angular/standalone';
import { RouterLink } from '@angular/router';

import { TicketService, Ticket } from '../../services/ticket.service';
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
    RouterLink,
  ],
})
export class TicketPage {
  ticket: Ticket | null = null;
  qrDataUrl: string | null = null;

  constructor(private ticketService: TicketService) {}

  async ngOnInit() {
    this.ticket = this.ticketService.getLastTicket();
    if (!this.ticket) return;

    this.qrDataUrl = await QRCode.toDataURL(this.ticket.qrPayload, {
      margin: 1,
      width: 260,
    });
  }
}
