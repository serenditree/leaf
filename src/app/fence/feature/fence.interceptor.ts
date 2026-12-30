import {HTTP_STATUS, X_HTTP_HEADERS} from '../../utils/st-const';
import {FenceService} from '../service/fence.service';
import {HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Injectable, inject} from '@angular/core';
import {Observable, throwError} from 'rxjs';
import {catchError} from 'rxjs/operators';
import {environment} from '../../../environments/environment';

@Injectable({providedIn: 'root'})
export class FenceInterceptor implements HttpInterceptor {
    private static readonly API_BASE_URLS = [
        environment.API_BASE_URL_USER,
        environment.API_BASE_URL_SEED,
        environment.API_BASE_URL_GARDEN,
        environment.API_BASE_URL_POLL
    ];

    private readonly _fenceService = inject(FenceService);

    intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        let fenceReq;

        // The session cookie goes to the API only, and counts there only with this header.
        if (FenceInterceptor.API_BASE_URLS.some((url) => req.url.startsWith(url))) {
            fenceReq = req.clone(
                {
                    withCredentials: true,
                    setHeaders: {[X_HTTP_HEADERS.REQUESTED_WITH]: 'leaf'}
                }
            );
        } else {
            fenceReq = req;
        }

        return next
            .handle(fenceReq)
            .pipe(
                catchError(
                    (httpErrorResponse: HttpErrorResponse) => {
                        if (httpErrorResponse?.status === HTTP_STATUS.UNAUTHORIZED &&
                            httpErrorResponse.headers.has(FenceService.AUTHENTICATE_KEY)) {
                            this._fenceService.signOut(true);
                        }
                        return throwError(() => httpErrorResponse);
                    }
                )
            );
    }
}
