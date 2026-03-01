import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonList,
  IonItem,
  IonLabel,
  IonButton,
  IonIcon,
} from '@ionic/angular/standalone';
import { ActivatedRoute, RouterLink } from '@angular/router';
// @ts-ignore: no type declarations for 'qrcode'
import QRCode from 'qrcode';

import { TicketRepository } from '../../services/ticket.repository';
import { AuthService } from '../../services/auth.service';
import { Ticket, TicketService } from '../../services/ticket.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  templateUrl: './ticket-detail.page.html',
  styleUrls: ['./ticket-detail.page.scss'],
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonList,
    IonItem,
    IonLabel,
    IonButton,
    IonIcon,
    RouterLink,
  ],
})
export class TicketDetailPage {
  loading = true;
  error = '';
  ticket: Ticket | null = null;
  qrDataUrl: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private repo: TicketRepository,
    public auth: AuthService,
    private ticketService: TicketService,
    public cart: CartService,
  ) {}

  async ionViewWillEnter() {
    this.loading = true;
    this.error = '';
    this.ticket = null;
    this.qrDataUrl = null;

    const id = this.route.snapshot.paramMap.get('id') ?? '';
    if (!id) {
      this.error = 'Ticket invalido';
      this.loading = false;
      return;
    }

    try {
      const uid = this.auth.uid;
      const ticket = uid ? await this.repo.getById(id) : this.ticketService.getGuestTicketById(id);

      if (!ticket) {
        this.error = 'Ticket no encontrado';
      } else if (uid && ticket.userId !== uid) {
        this.error = 'No tienes permiso para ver este ticket';
      } else {
        this.ticket = ticket;
        this.qrDataUrl = await QRCode.toDataURL(ticket.qrPayload, { margin: 1, width: 260 });
      }
    } catch (e: any) {
      this.error = e?.message ?? 'Error cargando ticket';
    } finally {
      this.loading = false;
    }
  }

  formatDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString('es-ES');
  }
}
