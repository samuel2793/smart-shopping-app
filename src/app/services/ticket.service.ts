import { Injectable } from '@angular/core';
import { ProductDiscount } from './pricing.utils';

export interface TicketItem {
  barcode: string;
  name: string;
  price: number;
  basePrice: number;
  discountAmount: number;
  discount?: ProductDiscount | null;
  quantity: number;
}

export interface Ticket {
  id: string;
  userId: string;
  createdAt: string;
  subtotal: number;
  discountTotal: number;
  total: number;
  items: TicketItem[];
  qrPayload: string;
}

@Injectable({ providedIn: 'root' })
export class TicketService {
  private readonly lastTicketKey = 'tfg_last_ticket_v1';
  private readonly guestTicketsKey = 'tfg_guest_tickets_v1';

  private lastTicket: Ticket | null = null;
  private guestTickets: Ticket[] = [];

  constructor() {
    this.lastTicket = this.loadTicket(this.lastTicketKey);
    this.guestTickets = this.loadTicketList(this.guestTicketsKey);
  }

  private loadTicket(key: string): Ticket | null {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as Ticket) : null;
    } catch {
      return null;
    }
  }

  private loadTicketList(key: string): Ticket[] {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as Ticket[]) : [];
    } catch {
      return [];
    }
  }

  private persistTicket(key: string, ticket: Ticket | null): void {
    try {
      if (!ticket) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(ticket));
      }
    } catch {
      // Ignorar cuando no haya acceso a localStorage.
    }
  }

  private persistTicketList(key: string, tickets: Ticket[]): void {
    try {
      localStorage.setItem(key, JSON.stringify(tickets));
    } catch {
      // Ignorar cuando no haya acceso a localStorage.
    }
  }

  setLastTicket(ticket: Ticket): void {
    this.lastTicket = ticket;
    this.persistTicket(this.lastTicketKey, ticket);
  }

  getLastTicket(): Ticket | null {
    return this.lastTicket;
  }

  addGuestTicket(ticket: Ticket): void {
    const deduped = this.guestTickets.filter((t) => t.id !== ticket.id);
    this.guestTickets = [ticket, ...deduped].slice(0, 50);
    this.persistTicketList(this.guestTicketsKey, this.guestTickets);
  }

  getGuestTickets(): Ticket[] {
    return [...this.guestTickets];
  }

  getGuestTicketById(id: string): Ticket | null {
    return this.guestTickets.find((ticket) => ticket.id === id) ?? null;
  }

  clear(): void {
    this.lastTicket = null;
    this.persistTicket(this.lastTicketKey, null);
  }

  generateId(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return crypto.randomUUID();
    }

    return `tfg-${Math.random().toString(16).slice(2)}-${Date.now().toString(16)}`;
  }
}
