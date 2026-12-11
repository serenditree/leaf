import {ApplicationConfig, provideZoneChangeDetection} from '@angular/core';
import {HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {FenceInterceptor} from './fence/feature/fence.interceptor';
import {environment} from '../environments/environment';
import {provideRouter} from '@angular/router';
import {provideServiceWorker} from '@angular/service-worker';
import {routes} from './app.routes';

export const appConfig: ApplicationConfig = {
    providers: [
        provideZoneChangeDetection(),
        provideRouter(routes),
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        {
            provide: HTTP_INTERCEPTORS,
            useClass: FenceInterceptor,
            multi: true
        },
        provideServiceWorker(
            'ngsw-worker.js',
            {
                enabled: environment.production,
                registrationStrategy: 'registerImmediately'
            }
        )
    ]
};
