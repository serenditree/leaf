import {BehaviorSubject, Observable} from 'rxjs';
import {BreakpointObserver} from '@angular/cdk/layout';
import {DOCUMENT, Injectable, inject} from '@angular/core';

/**
 * Switches between light and dark mode. Follows the system unless the user has chosen otherwise.
 */
@Injectable({providedIn: 'root'})
export class ThemeService {
    private readonly _breakpointObserver = inject(BreakpointObserver);
    private readonly _document = inject(DOCUMENT);

    private static readonly SYSTEM_DARK = '(prefers-color-scheme: dark)';
    private static readonly STORAGE_KEY = 'st-theme';
    private static readonly DARK = 'dark';
    private static readonly LIGHT = 'light';
    private static readonly DARK_CLASS = 'st-dark';
    private static readonly LIGHT_CLASS = 'st-light';

    private readonly _isDarkSubject = new BehaviorSubject<boolean>(false);
    private _isSystemDark = false;
    private _choice = localStorage.getItem(ThemeService.STORAGE_KEY);

    constructor() {
        this._breakpointObserver
            .observe(ThemeService.SYSTEM_DARK)
            .subscribe(
                (state) => {
                    this._isSystemDark = state.matches;
                    this.apply();
                }
            );
    }

    get isDark(): boolean {
        return this._isDarkSubject.value;
    }

    get isDarkObservable(): Observable<boolean> {
        return this._isDarkSubject.asObservable();
    }

    public toggle(): void {
        const isDark = !this.isDark;
        // Choosing what the system prefers anyway means to follow the system again.
        if (isDark === this._isSystemDark) {
            this._choice = null;
        } else {
            this._choice = isDark ? ThemeService.DARK : ThemeService.LIGHT;
        }
        this.save();
        this.apply();
    }

    /**
     * Stores the choice of the user. Has to be called after the storage was cleared.
     */
    public save(): void {
        if (this._choice) {
            localStorage.setItem(ThemeService.STORAGE_KEY, this._choice);
        } else {
            localStorage.removeItem(ThemeService.STORAGE_KEY);
        }
    }

    /**
     * Applies the current mode and notifies everything that can't follow by CSS.
     */
    public apply(): void {
        const isDark = this._choice ? this._choice === ThemeService.DARK : this._isSystemDark;
        const classList = this._document.documentElement.classList;
        classList.toggle(ThemeService.DARK_CLASS, isDark);
        classList.toggle(ThemeService.LIGHT_CLASS, !isDark);
        this._document
            .querySelector('meta[name="theme-color"]')
            ?.setAttribute('content', getComputedStyle(this._document.body).backgroundColor);
        this._isDarkSubject.next(isDark);
    }
}
