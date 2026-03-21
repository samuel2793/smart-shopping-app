import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { NavigationStart, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { ThemeService } from './services/theme.service';
import { LanguageService } from './services/language.service';
import { TextSizeService } from './services/text-size.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor(
    private router: Router,
    private theme: ThemeService,
    private language: LanguageService,
    private textSize: TextSizeService,
  ) {
    this.theme.init();
    this.language.init();
    this.textSize.init();
    this.router.events
      .pipe(filter((event) => event instanceof NavigationStart))
      .subscribe(() => {
        const active = document.activeElement as HTMLElement | null;
        active?.blur?.();
      });
  }
}
