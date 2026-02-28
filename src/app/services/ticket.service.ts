import { Injectable } from '@angular/core';

export interface TicketItem {
  barcode: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Ticket {
  id: string;
  userId: string;
  createdAt: string; // ISO
  total: number;
  items: TicketItem[];
  qrPayload: string; // lo que codificamos en el QR
}

@Injectable({ providedIn: 'root' })
export class TicketService {
  private lastTicket: Ticket | null = null;

  setLastTicket(ticket: Ticket) {
    this.lastTicket = ticket;
  }

  getLastTicket(): Ticket | null {
    return this.lastTicket;
  }

  clear() {
    this.lastTicket = null;
  }

  generateId(): string {
    // Navegadores modernos
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return crypto.randomUUID();
    }
    // Fallback simple
    return (
      'tfg-' +
      Math.random().toString(16).slice(2) +
      '-' +
      Date.now().toString(16)
    );
  }
}
