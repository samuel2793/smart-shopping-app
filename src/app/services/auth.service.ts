import { EnvironmentInjector, Injectable, inject, runInInjectionContext } from '@angular/core';
import {
  Auth,
  authState,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  User,
} from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private injector = inject(EnvironmentInjector);
  private readonly guestKey = 'tfg_guest_uid_v1';
  private guestUid: string | null = this.readGuestUid();

  user$: Observable<User | null> = authState(this.auth);

  private readGuestUid(): string | null {
    try {
      const value = localStorage.getItem(this.guestKey);
      return value && value.trim().length > 0 ? value : null;
    } catch {
      return null;
    }
  }

  private writeGuestUid(uid: string | null): void {
    this.guestUid = uid;
    try {
      if (!uid) {
        localStorage.removeItem(this.guestKey);
      } else {
        localStorage.setItem(this.guestKey, uid);
      }
    } catch {
      // Ignorar fallos de almacenamiento local en entornos restringidos.
    }
  }

  private createGuestUid(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return `guest-${crypto.randomUUID()}`;
    }
    return `guest-${Math.random().toString(16).slice(2)}-${Date.now().toString(16)}`;
  }

  async register(email: string, password: string) {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    this.writeGuestUid(null);
    return cred.user;
  }

  async login(email: string, password: string) {
    const cred = await signInWithEmailAndPassword(this.auth, email, password);
    this.writeGuestUid(null);
    return cred.user;
  }

  async continueAsGuest(): Promise<string> {
    const currentUid = this.uid;
    if (currentUid) return currentUid;

    if (!this.guestUid) {
      this.writeGuestUid(this.createGuestUid());
    }

    return this.guestUid as string;
  }

  clearGuestSession(): void {
    this.writeGuestUid(null);
  }

  async logout() {
    await signOut(this.auth);
    this.writeGuestUid(null);
  }

  async requestPasswordReset(email: string): Promise<void> {
    const clean = email.trim();
    if (!clean) return;
    await sendPasswordResetEmail(this.auth, clean);
  }

  get uid(): string | null {
    return this.auth.currentUser?.uid ?? null;
  }

  get guestId(): string | null {
    return this.uid ? null : this.guestUid;
  }

  get isGuestSession(): boolean {
    return !this.uid && !!this.guestUid;
  }

  async isAdmin(): Promise<boolean> {
    const uid = this.uid;
    if (!uid) return false;
    try {
      const ref = doc(this.firestore, `admins/${uid}`);
      const snap = await runInInjectionContext(this.injector, () => getDoc(ref));
      return snap.exists();
    } catch {
      return false;
    }
  }
}
