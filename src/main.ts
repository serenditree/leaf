import {AppComponent} from './app/app.component';
import {appConfig} from './app/app.config';
import {bootstrapApplication} from '@angular/platform-browser';
import {enableProdMode} from '@angular/core';
import {environment} from './environments/environment';

if (environment.production) {
    enableProdMode();
}

void bootstrapApplication(AppComponent, appConfig)
    .then(() => console.log(`Serenditree started using ${environment.id}-environment.`))
    .catch((error) => console.error('Application bootstrap failed:', error));
