import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '@angular/fire/auth';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';

export const adminGuard: CanActivateFn = async () => {
  const auth = inject(Auth);
  const router = inject(Router);
  const firestore = inject(Firestore);

  const uid = auth.currentUser?.uid;
  if (!uid) {
    router.navigate(['/login']);
    return false;
  }

  const ref = doc(firestore, `admins/${uid}`);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    router.navigate(['/tabs/home']);
    return false;
  }

  return true;
};
