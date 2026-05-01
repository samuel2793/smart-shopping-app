import { bootstrapApplication } from '@angular/platform-browser';
import { importProvidersFrom } from '@angular/core';
import {
  RouteReuseStrategy,
  provideRouter,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { provideHttpClient, HttpClient } from '@angular/common/http';
import { environment } from './environments/environment';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  addOutline,
  arrowBackOutline,
  cameraOutline,
  cartOutline,
  cardOutline,
  flashOutline,
  helpCircleOutline,
  homeOutline,
  logOutOutline,
  moonOutline,
  notificationsOutline,
  eyeOutline,
  eyeOffOutline,
  refreshOutline,
  pricetagOutline,
  personAddOutline,
  personCircleOutline,
  receiptOutline,
  removeOutline,
  scanOutline,
  settingsOutline,
  trashOutline,
} from 'ionicons/icons';

export function httpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

addIcons({
  'home-outline': homeOutline,
  'scan-outline': scanOutline,
  'cart-outline': cartOutline,
  'receipt-outline': receiptOutline,
  'camera-outline': cameraOutline,
  'trash-outline': trashOutline,
  'add-circle-outline': addCircleOutline,
  'person-circle-outline': personCircleOutline,
  'person-add-outline': personAddOutline,
  'arrow-back-outline': arrowBackOutline,
  'flash-outline': flashOutline,
  'remove-outline': removeOutline,
  'add-outline': addOutline,
  'notifications-outline': notificationsOutline,
  'card-outline': cardOutline,
  'help-circle-outline': helpCircleOutline,
  'log-out-outline': logOutOutline,
  'settings-outline': settingsOutline,
  'moon-outline': moonOutline,
  'eye-outline': eyeOutline,
  'eye-off-outline': eyeOffOutline,
  'refresh-outline': refreshOutline,
  'pricetag-outline': pricetagOutline,
});

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular({ animated: false }),
    provideRouter(routes, withPreloading(PreloadAllModules)),

    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
    provideHttpClient(),
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: 'es',
        loader: {
          provide: TranslateLoader,
          useFactory: httpLoaderFactory,
          deps: [HttpClient],
        },
      }),
    ),
  ],
});
