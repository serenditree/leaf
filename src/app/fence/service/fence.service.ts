import {EXACT_MATCH_FALSE, HTTP_HEADERS, HTTP_STATUS, X_HTTP_HEADERS} from '../../utils/st-const';
import {ActivatedRoute, Router} from '@angular/router';
import {FenceType} from '../model/fence-type.enum';
import {HttpClient, HttpErrorResponse, HttpHeaders} from '@angular/common/http';
import {Injectable, inject} from '@angular/core';
import {MessageService} from '../../ui/message/service/message.service';
import {Observable, Subscriber} from 'rxjs';
import {Principal} from '../model/principal';
import {StGreetingPipe} from '../../utils/pipes/st-greeting.pipe';
import {StMaple} from '../../utils/st-maple';
import {StDraft} from '../../utils/st-draft';
import {StOak} from '../../utils/st-oak';
import {ThemeService} from '../../ui/theme/service/theme.service';
import {UiResponse} from '../../ui/model/ui-response';
import {CompletedVerification, PendingVerification, Verification, VerificationProvider} from '../model/verification';
import {VerificationPurpose} from '../model/verification-purpose.enum';
import {environment} from '../../../environments/environment';

@Injectable({providedIn: 'root'})
export class FenceService {
    private readonly _http = inject(HttpClient);
    private readonly _router = inject(Router);
    private readonly _route = inject(ActivatedRoute);
    private readonly _messageService = inject(MessageService);
    private readonly _themeService = inject(ThemeService);

    public static readonly ID_KEY = X_HTTP_HEADERS.ID;
    public static readonly USERNAME_KEY = X_HTTP_HEADERS.USERNAME;
    public static readonly EMAIL_KEY = X_HTTP_HEADERS.EMAIL;
    public static readonly PASSWORD_KEY = X_HTTP_HEADERS.PASSWORD;
    public static readonly VERIFIED_KEY = X_HTTP_HEADERS.VERIFIED;
    public static readonly AUTHENTICATE_KEY = HTTP_HEADERS.WWW_AUTHENTICATE;

    private static readonly BASE_URL_USER = environment.API_BASE_URL_USER;
    private static readonly BASE_URL_USER_AUTH = StMaple.joinUrl(environment.API_BASE_URL_USER, 'auth');
    private static readonly BASE_URL_SEED_AUTH = StMaple.joinUrl(environment.API_BASE_URL_SEED, 'auth');
    private static readonly BASE_URL_POLL_AUTH = StMaple.joinUrl(environment.API_BASE_URL_POLL, 'auth');
    private static readonly USER_GARDEN_LANDING_PATH = '/user/garden';
    private static readonly VERIFICATION_PATH = '/user/settings';
    private static readonly PENDING_VERIFICATION_KEY = 'st-verification';

    private static readonly GREETING = new StGreetingPipe();

    private _principal: Principal | null = null;

    private static _getEndpoint(fence: FenceType): string {
        let baseUrl;
        switch (fence) {
            case FenceType.USER:
                baseUrl = FenceService.BASE_URL_USER_AUTH;
                break;
            case FenceType.SEED:
                baseUrl = FenceService.BASE_URL_SEED_AUTH;
                break;
            case FenceType.POLL:
                baseUrl = FenceService.BASE_URL_POLL_AUTH;
                break;
        }

        return baseUrl;
    }

    private static _handleFenceError(observer: Subscriber<UiResponse>, error: HttpErrorResponse): void {
        if (error.error instanceof ErrorEvent) {
            console.error(`Client or transport error: ${error.error.message}`);
            observer.error(new UiResponse(1, error.error.message));
        } else if (error.status === HTTP_STATUS.TOO_MANY_REQUESTS) {
            observer.error(new UiResponse(error.status, 'Too many attempts. Please try again later.'));
        } else {
            if (error.status !== HTTP_STATUS.UNAUTHORIZED &&
                error.status !== HTTP_STATUS.CONFLICT) {
                console.warn(error);
            }
            observer.error(new UiResponse(error.status, error.error?.message ?? 'Sorry, something went wrong'));
        }
    }

    private static _createAuthHeaders(user: Principal): HttpHeaders {
        const authInfo: Record<string, string> = {};
        authInfo[FenceService.USERNAME_KEY] = user.username;
        authInfo[FenceService.PASSWORD_KEY] = user.password!;
        if (user.email) {
            authInfo[FenceService.EMAIL_KEY] = user.email;
        }

        return new HttpHeaders(authInfo);
    }

    private static _randomString(): string {
        return FenceService._base64Url(crypto.getRandomValues(new Uint8Array(32)));
    }

    private static async _codeChallenge(codeVerifier: string): Promise<string> {
        const digest = await crypto.subtle.digest(
            'SHA-256',
            new TextEncoder().encode(codeVerifier)
        );

        return FenceService._base64Url(new Uint8Array(digest));
    }

    private static _base64Url(bytes: Uint8Array): string {
        return btoa(String.fromCharCode(...bytes))
            .replaceAll('+', '-')
            .replaceAll('/', '_')
            .replace(/=+$/, '');
    }

    /**
     * Returns the verification this tab started and forgets it, so it can only be completed once.
     */
    private static _takePendingVerification(): PendingVerification | null {
        let pendingVerification: PendingVerification | null = null;
        const item = sessionStorage.getItem(FenceService.PENDING_VERIFICATION_KEY);
        sessionStorage.removeItem(FenceService.PENDING_VERIFICATION_KEY);
        if (item !== null) {
            try {
                pendingVerification = JSON.parse(item) as PendingVerification;
            } catch (error) {
                console.error(error);
            }
        }

        return pendingVerification;
    }

    public signUp(principal: Principal): Observable<UiResponse> {

        return this._authenticate(
            StMaple.joinUrl(FenceService.BASE_URL_USER, 'sign-up'),
            FenceService.USER_GARDEN_LANDING_PATH,
            FenceService._createAuthHeaders(principal)
        );
    }

    /**
     * Sign in for registered users
     * @param principal with minimal authentication data.
     */
    public signIn(principal: Principal): Observable<UiResponse> {

        return this._authenticate(
            StMaple.joinUrl(FenceService.BASE_URL_USER, 'sign-in'),
            this._route.snapshot.queryParams['redirect'],
            FenceService._createAuthHeaders(principal)
        );
    }

    public signInRedirect(): void {
        if (!this._router.isActive('/sign-in', EXACT_MATCH_FALSE)) {
            this._signInRedirect();
        }
    }

    public signOut(expired = false): void {
        if (this._principal) {
            try {
                const username = this._principal!.username;

                // Removes all auth information. Only the server can delete the HttpOnly session cookie.
                this._principal = null;
                localStorage.clear();
                this._themeService.save();
                this._http
                    .post<void>(StMaple.joinUrl(FenceService.BASE_URL_USER, 'sign-out'), null)
                    .subscribe(
                        {
                            error: (error: HttpErrorResponse) => console.warn(
                                'Session cookie not deleted.',
                                error
                            )
                        }
                    );
                if (!expired) {
                    // Drafts are kept across an expired session, but must not outlive a deliberate sign-out.
                    StDraft.clearAll();
                }

                // Redirect from fenced routes if not expired.
                if (!expired &&
                    this._route.root.children.length &&
                    (this._route.root.children[0].snapshot.routeConfig?.canActivate ||
                     this._route.root.children[0].snapshot.routeConfig?.canActivateChild)) {
                    this._signInRedirect();
                }

                if (expired) {
                    this._messageService.error('Your session expired. Please sign in again!');
                } else {
                    this._messageService.info(`Goodbye ${username}!`);
                }
            } catch (error) {
                this._messageService.error('Sorry, error during sign out!');
                console.error(error);
            }
        } else {
            console.warn('Already signed out!');
        }
    }

    public retrieveVerificationProviders(): Observable<VerificationProvider[]> {
        return this._http.get<VerificationProvider[]>(
            StMaple.joinUrl(FenceService.BASE_URL_USER, 'verify', 'providers')
        );
    }

    /**
     * Starts the OIDC authorization code flow with PKCE at the ID provider of a country. State, nonce and code
     * verifier stay in the session storage of this tab. Only this tab can complete the verification, and the
     * authorization code is useless without the code verifier.
     * @param provider ID provider of the selected country.
     * @param purpose Verification of the account, or deletion of a verified account, which frees its ID.
     * @param includeContributions Deletion only: whether the contributions of the user are deleted, too.
     */
    public async requestVerification(
        provider: VerificationProvider,
        purpose = VerificationPurpose.VERIFY,
        includeContributions = false
    ): Promise<void> {
        try {
            const pendingVerification: PendingVerification = {
                purpose: purpose,
                includeContributions: includeContributions,
                country: provider.country,
                state: FenceService._randomString(),
                nonce: FenceService._randomString(),
                codeVerifier: FenceService._randomString(),
                redirectUri: window.location.origin + FenceService.VERIFICATION_PATH
            };
            const authorizationUrl = new URL(provider.authorizationEndpoint);
            authorizationUrl.searchParams.set('response_type', 'code');
            authorizationUrl.searchParams.set('client_id', provider.clientId);
            authorizationUrl.searchParams.set('redirect_uri', pendingVerification.redirectUri);
            authorizationUrl.searchParams.set('scope', provider.scope);
            authorizationUrl.searchParams.set('state', pendingVerification.state);
            authorizationUrl.searchParams.set('nonce', pendingVerification.nonce);
            authorizationUrl.searchParams.set(
                'code_challenge',
                await FenceService._codeChallenge(pendingVerification.codeVerifier)
            );
            authorizationUrl.searchParams.set('code_challenge_method', 'S256');

            sessionStorage.setItem(FenceService.PENDING_VERIFICATION_KEY, JSON.stringify(pendingVerification));
            window.location.assign(authorizationUrl.toString());
        } catch (error) {
            this._messageService.error('Verification failed.');
            console.error(error);
        }
    }

    /**
     * Completes the authorization code flow with the code from the ID provider. Codes for flows this tab did not start
     * are ignored.
     * @param code Authorization code.
     * @param state State from the authorization request.
     * @return Verification for the purpose the flow was started for, or null if this tab did not start it.
     */
    public completeVerification(code: string, state: string): CompletedVerification | null {
        const pendingVerification = FenceService._takePendingVerification();
        let completedVerification: CompletedVerification | null = null;

        if (pendingVerification?.state !== state) {
            this._messageService.error('Verification failed.');
            console.warn('Verification was not started in this tab.');
        } else {
            completedVerification = {
                purpose: pendingVerification.purpose,
                includeContributions: pendingVerification.includeContributions,
                verification: {
                    country: pendingVerification.country,
                    code: code,
                    codeVerifier: pendingVerification.codeVerifier,
                    redirectUri: pendingVerification.redirectUri,
                    nonce: pendingVerification.nonce
                }
            };
        }

        return completedVerification;
    }

    /**
     * Verifies the account with a completed authorization code flow.
     * @param verification Authorization code, code verifier, nonce and redirect URI.
     */
    public verify(verification: Verification): void {
        this._http
            .put<void>(
                StMaple.joinUrl(FenceService.BASE_URL_USER, 'verify'),
                verification,
                {observe: 'response'}
            )
            .subscribe(
                {
                    next: (response) => {
                        if (response.ok) {
                            this._messageService.info('Verified!');
                            // The new token comes in the session cookie.
                            const verified = response.headers.get(FenceService.VERIFIED_KEY);
                            localStorage.setItem(FenceService.VERIFIED_KEY, verified ?? '');
                        }
                    },
                    error: (error: HttpErrorResponse) => {
                        this._messageService.error(
                            error.status === HTTP_STATUS.CONFLICT
                                ? 'This ID has already been used for a verification.'
                                : 'Verification failed.'
                        );
                        console.error(error);
                    }
                }
            );
    }

    /**
     * Ends an incomplete verification at the ID provider.
     * @param error Error code from the ID provider.
     */
    public cancelVerification(error: string): void {
        const pendingVerification = FenceService._takePendingVerification();
        this._messageService.error(
            pendingVerification?.purpose === VerificationPurpose.DELETE
                ? 'Deletion cancelled.'
                : 'Verification cancelled.'
        );
        console.warn(`Verification ended by the ID provider: ${error}`);
    }

    public verified(): boolean {
        const verified = localStorage.getItem(FenceService.VERIFIED_KEY);
        return StOak.isNotBlank(verified) && verified === 'true';
    }

    public getUsername(): string | null {
        return this._principal === null ? null : this._principal.username.slice();
    }

    public getUserId(): number | null {
        return this._principal === null ? null : this._principal.id;
    }

    public isAuthenticated(): boolean {
        if (this._principal === null) {
            const id = localStorage.getItem(FenceService.ID_KEY);
            const username = localStorage.getItem(FenceService.USERNAME_KEY);
            if (StOak.isNotBlank(id) && StOak.isNotBlank(username)) {
                this._principal = new Principal(+id!, username!);
            }
        }

        return this._principal !== null;
    }

    public isAuthorized(fence: FenceType, entityId: number | string, action: string): Observable<UiResponse> {

        let authorizedObservable: Observable<UiResponse>;

        if (this.isAuthenticated()) {

            authorizedObservable = new Observable((observer) => {
                this._http.get<void>(
                    StMaple.joinUrl(FenceService._getEndpoint(fence), entityId, action),
                    {observe: 'response'}
                ).subscribe(
                    {
                        next: () => {
                            observer.next(new UiResponse(HTTP_STATUS.OK, 'ok'));
                            observer.complete();
                        },
                        error: (error) => {
                            FenceService._handleFenceError(observer, error);
                        }
                    }
                );
            });
        } else {
            authorizedObservable = new Observable(
                (observer) => {
                    observer.error(new UiResponse(HTTP_STATUS.UNAUTHORIZED, 'Authentication required.'));
                }
            );
        }

        return authorizedObservable;
    }

    private _signInRedirect(): void {
        void this._router.navigate(['/sign-in'], {queryParams: {redirect: this._router.url}});
    }

    private _authenticate(url: string, redirect: string, authHeaders: HttpHeaders): Observable<UiResponse> {

        return new Observable(
            (observer) => {

                this._http.post<void>(
                    url,
                    null,
                    {
                        headers: authHeaders,
                        observe: 'response'
                    }
                ).subscribe(
                    {
                        next: (response) => {
                            const id = response.headers.get(FenceService.ID_KEY);
                            const username = response.headers.get(FenceService.USERNAME_KEY);
                            const verified = response.headers.get(FenceService.VERIFIED_KEY);

                            localStorage.setItem(FenceService.ID_KEY, id ?? '');
                            localStorage.setItem(FenceService.USERNAME_KEY, username ?? '');
                            localStorage.setItem(FenceService.VERIFIED_KEY, verified ?? '');

                            this._principal = new Principal(+id!, username!);

                            if (redirect !== FenceService.USER_GARDEN_LANDING_PATH) {
                                // Landing page already greets...
                                this._messageService.info(FenceService.GREETING.transform(username ?? ''));
                            }
                            observer.complete();
                            void this._router.navigate([redirect ?? '/']);
                        },
                        error: (error) => {
                            FenceService._handleFenceError(observer, error);
                        }
                    }
                );
            }
        );
    }
}
