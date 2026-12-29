import {FenceService} from '../../fence/service/fence.service';
import {HTTP_STATUS} from '../../utils/st-const';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {IndicatorService} from '../../ui/indicator/service/indicator.service';
import {Injectable, inject} from '@angular/core';
import {MessageService} from '../../ui/message/service/message.service';
import {Observable} from 'rxjs';
import {Router} from '@angular/router';
import {StMaple} from '../../utils/st-maple';
import {User} from '../model/user';
import {Verification} from '../../fence/model/verification';
import {environment} from '../../../environments/environment';

@Injectable({providedIn: 'root'})
export class UserService {
    public static readonly EXPORT_COUNT = "twice a week";

    private readonly _http = inject(HttpClient);
    private readonly _fenceService = inject(FenceService);
    private readonly _router = inject(Router);
    private readonly _messageService = inject(MessageService);
    private readonly _indicatorService = inject(IndicatorService);

    private readonly BASE_URL_USER = environment.API_BASE_URL_USER;

    public retrieveByUsername(username: string): Observable<User> {
        return new Observable((observer) => {
            this._http
                .get<User>(StMaple.joinUrl(this.BASE_URL_USER, encodeURIComponent(username)))
                .subscribe({
                    next: (response) => {
                        observer.next(response);
                        observer.complete();
                    },
                    error: (error) => {
                        console.error(error);
                        observer.next(null as unknown as User);
                        observer.complete();
                    }
                });
        });
    }

    public retrieveBySubstring(substring: string): Observable<User[]> {
        return new Observable((observer) => {
            this._http
                .get<User[]>(StMaple.joinUrl(this.BASE_URL_USER, 'retrieve', encodeURIComponent(substring)))
                .subscribe({
                    next: (response) => {
                        observer.next(response);
                        observer.complete();
                    },
                    error: (error) => {
                        console.error(error);
                        observer.error(error);
                    }
                });
        });
    }

    public delete(includeContributions: boolean, verification?: Verification): void {
        const id = this._fenceService.getUserId();

        this._http
            .delete<void>(
                this.BASE_URL_USER,
                {params: {includeContributions}, body: verification, observe: 'response'}
            )
            .subscribe({
                next: () => {
                    console.log(`Successfully deleted user ${id}`);
                    this._fenceService.signOut();
                    this._router.navigate(['']).then(
                        () => this._messageService.info('Successfully deleted')
                    );

                },
                error: (error: HttpErrorResponse) => {
                    this._messageService.error(
                        error.status === HTTP_STATUS.FORBIDDEN
                            ? 'This ID has not been used for a verification.'
                            : 'Could not delete your account.'
                    );
                    console.error(`Could not delete user ${id}`, error);
                }
            });
    }

    public exportData(): void {
        const id = this._fenceService.getUserId();
        this._indicatorService.progressStart();

        this._http
            .get(StMaple.joinUrl(this.BASE_URL_USER, 'export', 'zip'), {responseType: 'blob'})
            .subscribe({
                next: (archive) => {
                    this._indicatorService.progressEnd();
                    this.save(archive, `serenditree-${this._fenceService.getUsername()}.zip`);
                },
                error: (error: HttpErrorResponse) => {
                    this._indicatorService.progressEnd();
                    console.error(`Could not export the data of user ${id}`, error);
                    if (error.status === HTTP_STATUS.FORBIDDEN) {
                        this._messageService.error(`You can download your data ${UserService.EXPORT_COUNT}.`);
                    } else {
                        this._messageService.error('Could not download your data. Please try again later.');
                    }
                }
            });
    }

    private save(file: Blob, filename: string): void {
        const url = URL.createObjectURL(file);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        anchor.click();
        URL.revokeObjectURL(url);
    }
}
