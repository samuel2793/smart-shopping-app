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
import { TicketRepository } from '../../services/ticket.repository';
import { AuthService } from '../../services/auth.service';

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
    private ticketRepo: TicketRepository,
    private auth: AuthService,
    private router: Router,
  ) {}

  async confirmarCompra() {
    const uid = this.auth.uid;
    if (!uid) {
      this.router.navigate(['/login']);
      return;
    }

    const items = this.cart.getItems();
    if (!items || items.length === 0) return;

    const total = this.cart.getTotal();
    const id = this.ticketService.generateId();
    const createdAt = new Date().toISOString();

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
      userId: uid,
      createdAt,
      total,
      items,
      qrPayload,
    };

    // Guardar en Firestore
    await this.ticketRepo.save(ticket);

    // Guardar en memoria para mostrarlo en TicketPage
    this.ticketService.setLastTicket(ticket);

    // Vaciar cesta y navegar
    this.cart.clearCart();
    this.router.navigate(['/ticket']);
  }
}
