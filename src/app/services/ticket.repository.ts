import { Injectable } from '@angular/core';
import { Firestore, collection, doc, setDoc } from '@angular/fire/firestore';
import { Ticket } from './ticket.service';

@Injectable({ providedIn: 'root' })
export class TicketRepository {
  constructor(private firestore: Firestore) {}

  async save(ticket: Ticket): Promise<void> {
    const col = collection(this.firestore, 'tickets');
    const ref = doc(col, ticket.id);
    await setDoc(ref, ticket);
  }
}
