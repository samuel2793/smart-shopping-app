import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent, IonHeader, IonTitle, IonToolbar,
  IonList, IonItem, IonLabel, IonButton
} from '@ionic/angular/standalone';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { TicketRepository } from '../../services/ticket.repository';
import { Ticket } from '../../services/ticket.service';

@Component({
  selector: 'app-history',
  standalone: true,
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  imports: [
    CommonModule,
    IonContent, IonHeader, IonTitle, IonToolbar,
    IonList, IonItem, IonLabel, IonButton,
    RouterLink
  ]
})
export class HistoryPage {
  loading = true;
  tickets: Ticket[] = [];
  error = '';

  constructor(
    private auth: AuthService,
    private repo: TicketRepository,
    private router: Router
  ) {}

  async ionViewWillEnter() {
    this.loading = true;
    this.error = '';
    this.tickets = [];

    const uid = this.auth.uid;
    if (!uid) {
      this.router.navigate(['/login']);
      return;
    }

    try {
      this.tickets = await this.repo.listByUser(uid);
    } catch (e: any) {
      this.error = e?.message ?? 'Error cargando historial';
    } finally {
      this.loading = false;
    }
  }
}
