import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent, IonHeader, IonTitle, IonToolbar,
  IonList, IonItem, IonLabel, IonButton
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
// @ts-ignore: no type declarations for 'qrcode'
import QRCode from 'qrcode';

import { TicketRepository } from '../../services/ticket.repository';
import { AuthService } from '../../services/auth.service';
import { Ticket } from '../../services/ticket.service';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  templateUrl: './ticket-detail.page.html',
  styleUrls: ['./ticket-detail.page.scss'],
  imports: [
    CommonModule,
    IonContent, IonHeader, IonTitle, IonToolbar,
    IonList, IonItem, IonLabel, IonButton,
    RouterLink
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
    private auth: AuthService,
    private router: Router
  ) {}

  async ionViewWillEnter() {
    this.loading = true;
    this.error = '';
    this.ticket = null;
    this.qrDataUrl = null;

    const uid = this.auth.uid;
    if (!uid) {
      this.router.navigate(['/login']);
      return;
    }

    const id = this.route.snapshot.paramMap.get('id') ?? '';
    if (!id) {
      this.error = 'Ticket inválido';
      this.loading = false;
      return;
    }

    try {
      const t = await this.repo.getById(id);
      if (!t) {
        this.error = 'Ticket no encontrado';
      } else {
        this.ticket = t;
        this.qrDataUrl = await QRCode.toDataURL(t.qrPayload, { margin: 1, width: 260 });
      }
    } catch (e: any) {
      this.error = e?.message ?? 'Error cargando ticket';
    } finally {
      this.loading = false;
    }
  }
}
