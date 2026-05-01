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
  IonThumbnail,
} from '@ionic/angular/standalone';
import { ActivatedRoute, RouterLink } from '@angular/router';
// @ts-ignore: no type declarations for 'qrcode'
import QRCode from 'qrcode';

import { TicketRepository } from '../../services/ticket.repository';
import { AuthService } from '../../services/auth.service';
import { Ticket, TicketItem, TicketService } from '../../services/ticket.service';
import { CartService } from '../../services/cart.service';
import { LanguageService } from '../../services/language.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { roundCurrency } from '../../services/pricing.utils';
import { ProductService } from '../../services/product.service';

import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  templateUrl: './ticket-detail.page.html',
  styleUrls: ['./ticket-detail.page.scss'],
  imports: [
    AdminIndicatorComponent,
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
    IonThumbnail,
    RouterLink,
    TranslateModule,
  ],
})
export class TicketDetailPage {
  loading = true;
  error = '';
  ticket: Ticket | null = null;
  items: Array<TicketItem & { imageUrl?: string }> = [];
  qrDataUrl: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private repo: TicketRepository,
    public auth: AuthService,
    private ticketService: TicketService,
    public cart: CartService,
    private products: ProductService,
    private language: LanguageService,
    private translate: TranslateService,
  ) {}

  async ionViewWillEnter() {
    this.loading = true;
    this.error = '';
    this.ticket = null;
    this.qrDataUrl = null;

    const id = this.route.snapshot.paramMap.get('id') ?? '';
    if (!id) {
      this.error = this.translate.instant('TICKET_DETAIL.ERROR_INVALID');
      this.loading = false;
      return;
    }

    try {
      const uid = this.auth.uid;
      const ticket = uid ? await this.repo.getById(id) : this.ticketService.getGuestTicketById(id);

      if (!ticket) {
        this.error = this.translate.instant('TICKET_DETAIL.ERROR_NOT_FOUND');
      } else if (uid && ticket.userId !== uid) {
        this.error = this.translate.instant('TICKET_DETAIL.ERROR_FORBIDDEN');
      } else {
        this.ticket = ticket;
        this.items = await this.attachImages(ticket.items);
        this.qrDataUrl = await QRCode.toDataURL(ticket.qrPayload, { margin: 1, width: 260 });
      }
    } catch (e: any) {
      this.error = e?.message ?? this.translate.instant('TICKET_DETAIL.ERROR_DEFAULT');
    } finally {
      this.loading = false;
    }
  }

  private async attachImages(items: TicketItem[]): Promise<Array<TicketItem & { imageUrl?: string }>> {
    const enriched: Array<TicketItem & { imageUrl?: string }> = items.map((item) => ({ ...item }));

    const uniqueBarcodes = [...new Set(items.map((item) => item.barcode).filter(Boolean))];
    const results = await Promise.all(
      uniqueBarcodes.map(async (barcode) => {
        try {
          return await this.products.getByBarcode(barcode);
        } catch {
          return null;
        }
      }),
    );

    const byBarcode = new Map<string, string>();
    for (const product of results) {
      if (!product?.barcode) continue;
      if (product.imageUrl) {
        byBarcode.set(product.barcode, product.imageUrl);
      }
    }

    for (const item of enriched) {
      const imageUrl = byBarcode.get(item.barcode);
      if (imageUrl) item.imageUrl = imageUrl;
    }

    return enriched;
  }

  formatDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString(this.language.locale);
  }

  getSubtotal(ticket: Ticket): number {
    if (Number.isFinite(ticket.subtotal) && ticket.subtotal >= ticket.total) {
      return roundCurrency(ticket.subtotal);
    }

    const subtotal = ticket.items.reduce(
      (acc, item) => acc + (Number(item.basePrice ?? item.price) || 0) * item.quantity,
      0,
    );
    return roundCurrency(subtotal);
  }

  getDiscountTotal(ticket: Ticket): number {
    if (Number.isFinite(ticket.discountTotal) && ticket.discountTotal >= 0) {
      return roundCurrency(ticket.discountTotal);
    }

    return roundCurrency(Math.max(0, this.getSubtotal(ticket) - ticket.total));
  }
}
