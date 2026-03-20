import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonList,
  IonItem,
  IonButton,
  IonIcon,
  IonButtons,
  IonFooter,
  IonAlert,
  IonLabel,
} from '@ionic/angular/standalone';
import { NavController } from '@ionic/angular';
import { RouterLink } from '@angular/router';
import { CartItem, CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { ProductService } from '../../services/product.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AdminIndicatorComponent } from '../../components/admin-indicator/admin-indicator.component';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: true,
  imports: [
    AdminIndicatorComponent,
    IonLabel,
    IonFooter,
    IonButtons,
    IonIcon,
    IonButton,
    IonItem,
    IonList,
    IonAlert,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    RouterLink,
    TranslateModule,
  ],
})
export class CartPage {
  items: CartItem[] = [];
  total = 0;
  confirmVisible = false;
  confirmMessageKey = '';
  confirmButtons: Array<{ text: string; role: string; handler: () => void }> = [];
  private pendingBarcode: string | null = null;
  private destroyRef = inject(DestroyRef);

  constructor(
    public cart: CartService,
    public auth: AuthService,
    private products: ProductService,
    private navCtrl: NavController,
    private translate: TranslateService,
  ) {
    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.refreshConfirmButtons());
  }

  async ionViewWillEnter(): Promise<void> {
    this.refresh();
    await this.enrichMissingImages();
    this.refreshConfirmButtons();
  }

  trackByBarcode(_index: number, item: CartItem): string {
    return item.barcode;
  }

  increment(barcode: string): void {
    this.cart.increment(barcode);
    this.refresh();
  }

  decrement(barcode: string): void {
    const item = this.items.find((i) => i.barcode === barcode);
    if (item && item.quantity <= 1) {
      this.askConfirm(barcode, 'CART.CONFIRM_REMOVE_LAST');
      return;
    }
    this.cart.decrement(barcode);
    this.refresh();
  }

  remove(barcode: string): void {
    this.askConfirm(barcode, 'CART.CONFIRM_REMOVE');
  }

  clear(): void {
    this.cart.clearCart();
    this.refresh();
  }

  private refresh(): void {
    this.items = this.cart.getItems();
    this.total = this.cart.getTotal();
  }

  private askConfirm(barcode: string, messageKey: string): void {
    this.pendingBarcode = barcode;
    this.confirmMessageKey = messageKey;
    this.confirmVisible = true;
  }

  confirmRemove(): void {
    if (!this.pendingBarcode) return;
    this.cart.removeItem(this.pendingBarcode);
    this.pendingBarcode = null;
    this.refresh();
  }

  cancelConfirm(): void {
    this.pendingBarcode = null;
    this.confirmVisible = false;
  }

  private refreshConfirmButtons(): void {
    this.confirmButtons = [
      {
        text: this.translate.instant('COMMON.CANCEL'),
        role: 'cancel',
        handler: () => this.cancelConfirm(),
      },
      {
        text: this.translate.instant('COMMON.DELETE'),
        role: 'destructive',
        handler: () => this.confirmRemove(),
      },
    ];
  }

  goToCheckout(): void {
    setTimeout(() => {
      this.navCtrl.navigateForward('/tabs/checkout', { animated: false });
    }, 0);
  }

  onImgError(event: Event): void {
    const target = event.target as HTMLImageElement | null;
    if (!target) return;
    target.src = 'assets/icon/favicon.png';
  }

  private async enrichMissingImages(): Promise<void> {
    const current = this.cart.getItems();
    const pending = current.filter((item) => !item.imageUrl);

    for (const item of pending) {
      const product = await this.products.getByBarcode(item.barcode);
      if (product?.imageUrl || product?.category) {
        this.cart.updateItemMeta(item.barcode, {
          imageUrl: product?.imageUrl,
          category: product?.category,
        });
      }
    }

    this.refresh();
  }
}
