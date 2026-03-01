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
import { RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { TicketRepository } from '../../services/ticket.repository';
import { Ticket, TicketService } from '../../services/ticket.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-history',
  standalone: true,
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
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
export class HistoryPage {
  loading = true;
  tickets: Ticket[] = [];
  error = '';
  sourceLabel = 'Cuenta';

  constructor(
    public auth: AuthService,
    private repo: TicketRepository,
    private ticketService: TicketService,
    public cart: CartService,
  ) {}

  async ionViewWillEnter() {
    this.loading = true;
    this.error = '';
    this.tickets = [];

    const uid = this.auth.uid;

    try {
      if (uid) {
        this.sourceLabel = 'Cuenta';
        this.tickets = await this.repo.listByUser(uid);
      } else {
        this.sourceLabel = 'Invitado';
        this.tickets = this.ticketService.getGuestTickets();
      }
    } catch (e: any) {
      this.error = e?.message ?? 'Error cargando historial';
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
