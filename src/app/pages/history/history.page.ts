import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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
  IonSelect,
  IonSelectOption,
} from '@ionic/angular/standalone';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { TicketRepository } from '../../services/ticket.repository';
import { Ticket, TicketService } from '../../services/ticket.service';
import { CartService } from '../../services/cart.service';
import { LanguageService } from '../../services/language.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { roundCurrency } from '../../services/pricing.utils';

import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';

@Component({
  selector: 'app-history',
  standalone: true,
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  imports: [
    AdminIndicatorComponent,
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonList,
    IonItem,
    IonLabel,
    IonButton,
    IonIcon,
    IonSelect,
    IonSelectOption,
    RouterLink,
    TranslateModule,
  ],
})
export class HistoryPage {
  loading = true;
  tickets: Ticket[] = [];
  error = '';
  sourceKey = 'COMMON.ACCOUNT';
  sort: 'date_desc' | 'date_asc' | 'total_desc' | 'total_asc' = 'date_desc';

  constructor(
    public auth: AuthService,
    private repo: TicketRepository,
    private ticketService: TicketService,
    public cart: CartService,
    private language: LanguageService,
    private translate: TranslateService,
  ) {}

  async ionViewWillEnter() {
    this.loading = true;
    this.error = '';
    this.tickets = [];

    const uid = this.auth.uid;

    try {
      if (uid) {
        this.sourceKey = 'COMMON.ACCOUNT';
        this.tickets = await this.repo.listByUser(uid);
      } else {
        this.sourceKey = 'COMMON.GUEST';
        this.tickets = this.ticketService.getGuestTickets();
      }
    } catch (e: any) {
      this.error = e?.message ?? this.translate.instant('HISTORY.ERROR_DEFAULT');
    } finally {
      this.loading = false;
    }
  }

  get sortedTickets(): Ticket[] {
    const copy = [...this.tickets];

    const dateValue = (ticket: Ticket) => {
      const time = new Date(ticket.createdAt).getTime();
      return Number.isNaN(time) ? 0 : time;
    };

    switch (this.sort) {
      case 'date_asc':
        return copy.sort((a, b) => dateValue(a) - dateValue(b));
      case 'date_desc':
        return copy.sort((a, b) => dateValue(b) - dateValue(a));
      case 'total_asc':
        return copy.sort((a, b) => (Number(a.total) || 0) - (Number(b.total) || 0));
      case 'total_desc':
        return copy.sort((a, b) => (Number(b.total) || 0) - (Number(a.total) || 0));
      default:
        return copy;
    }
  }

  formatDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString(this.language.locale);
  }

  getDiscountTotal(ticket: Ticket): number {
    if (Number.isFinite(ticket.discountTotal) && ticket.discountTotal >= 0) {
      return roundCurrency(ticket.discountTotal);
    }

    const subtotal = ticket.items.reduce(
      (acc, item) => acc + (Number(item.basePrice ?? item.price) || 0) * item.quantity,
      0,
    );

    return roundCurrency(Math.max(0, subtotal - ticket.total));
  }
}
