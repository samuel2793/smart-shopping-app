import { Injectable } from '@angular/core';
import { Firestore, collection, doc, setDoc } from '@angular/fire/firestore';
import { Ticket } from './ticket.service';
import { query, where, orderBy, limit, getDocs } from '@angular/fire/firestore';
import { getDoc } from '@angular/fire/firestore';

@Injectable({ providedIn: 'root' })
export class TicketRepository {
  constructor(private firestore: Firestore) {}

  async save(ticket: Ticket): Promise<void> {
    const { doc, setDoc } = await import('@angular/fire/firestore');
    const col = collection(this.firestore, 'tickets');
    const ref = doc(col, ticket.id);
    await setDoc(ref, ticket);
  }

  async listByUser(userId: string): Promise<Ticket[]> {
    const col = collection(this.firestore, 'tickets');
    const q = query(
      col,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(50),
    );

    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Ticket);
  }

  async getById(id: string): Promise<Ticket | null> {
    const ref = doc(this.firestore, `tickets/${id}`);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return snap.data() as Ticket;
  }
}
