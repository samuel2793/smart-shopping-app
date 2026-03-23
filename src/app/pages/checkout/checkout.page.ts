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
import { Router, RouterLink } from '@angular/router';

import { CartService, CartItem } from '../../services/cart.service';
import { TicketService, Ticket } from '../../services/ticket.service';
import { TicketRepository } from '../../services/ticket.repository';
import { AuthService } from '../../services/auth.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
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
    RouterLink,
    TranslateModule,
  ],
})
export class CheckoutPage {
  selectedPayment = 'tarjeta';
  processing = false;
  error = '';
  items: CartItem[] = [];
  subtotal = 0;
  discountTotal = 0;
  total = 0;

  constructor(
    public cart: CartService,
    private ticketService: TicketService,
    private ticketRepo: TicketRepository,
    public auth: AuthService,
    private router: Router,
    private translate: TranslateService,
  ) {}

  ionViewWillEnter(): void {
    this.items = this.cart.getItems();
    this.subtotal = this.cart.getSubtotal();
    this.discountTotal = this.cart.getDiscountTotal();
    this.total = this.cart.getTotal();
  }


  selectPayment(method: string): void {
    this.selectedPayment = method;
  }

  private async createTicket(items: CartItem[]): Promise<Ticket> {
    const authenticatedUid = this.auth.uid;
    const userId = authenticatedUid ?? (await this.auth.continueAsGuest());

    const subtotal = this.cart.getSubtotal();
    const discountTotal = this.cart.getDiscountTotal();
    const total = this.cart.getTotal();
    const id = this.ticketService.generateId();
    const createdAt = new Date().toISOString();

    const qrPayloadObj = {
      ticketId: id,
      userId,
      payment: this.selectedPayment,
      createdAt,
      subtotal,
      discountTotal,
      total,
      items: items.map((i) => ({
        barcode: i.barcode,
        q: i.quantity,
        p: i.price,
        base: i.basePrice,
        d: i.discount?.percentage ?? 0,
      })),
    };

    return {
      id,
      userId,
      createdAt,
      subtotal,
      discountTotal,
      total,
      items,
      qrPayload: JSON.stringify(qrPayloadObj),
    };
  }

  async confirmarCompra() {
    if (this.processing) return;

    this.error = '';
    const items = this.cart.getItems();
    if (items.length === 0) return;

    this.processing = true;

    try {
      // Pago simulado.
      await new Promise((resolve) => setTimeout(resolve, 900));

      const ticket = await this.createTicket(items);
      const isGuestFlow = !this.auth.uid;

      if (isGuestFlow) {
        this.ticketService.addGuestTicket(ticket);
      } else {
        await this.ticketRepo.save(ticket);
      }

      this.ticketService.setLastTicket(ticket);
      this.cart.clearCart();
      this.router.navigate(['/tabs/ticket']);
    } catch (e: any) {
      this.error = e?.message ?? this.translate.instant('CHECKOUT.ERROR_DEFAULT');
    } finally {
      this.processing = false;
    }
  }
}
