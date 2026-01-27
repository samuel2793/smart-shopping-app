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
} from '@ionic/angular/standalone';
import { Router, RouterLink } from '@angular/router';

import { CartService, CartItem } from '../../services/cart.service';
import { TicketService, Ticket } from '../../services/ticket.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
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
    RouterLink,
  ],
})
export class CheckoutPage {
  constructor(
    public cart: CartService,
    private ticketService: TicketService,
    private router: Router,
  ) {}

  confirmarCompra() {
    const items: CartItem[] = this.cart.getItems();
    if (!items || items.length === 0) return;

    const total = this.cart.getTotal();
    const id = this.ticketService.generateId();
    const createdAt = new Date().toISOString();

    // Payload QR (simple y verificable en demo)
    const qrPayloadObj = {
      ticketId: id,
      createdAt,
      total,
      items: items.map((i: CartItem) => ({
        barcode: i.barcode,
        q: i.quantity,
      })),
    };
    const qrPayload = JSON.stringify(qrPayloadObj);

    const ticket: Ticket = {
      id,
      createdAt,
      total,
      items,
      qrPayload,
    };

    this.ticketService.setLastTicket(ticket);
    this.cart.clearCart();

    this.router.navigate(['/ticket']);
  }
}
