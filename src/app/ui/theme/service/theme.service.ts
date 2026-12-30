import {BehaviorSubject, Observable} from 'rxjs';
import {BreakpointObserver} from '@angular/cdk/layout';
import {DOCUMENT, Injectable, inject} from '@angular/core';
import {ThemeType} from '../model/theme-type.enum';

/**
 * Applies the theme chosen by the user: dark, light or auto, which follows the system. Dark is the default, whatever
 * the system prefers.
 */
@Injectable({providedIn: 'root'})
export class ThemeService {
    private readonly _breakpointObserver = inject(BreakpointObserver);
    private readonly _document = inject(DOCUMENT);

    private static readonly SYSTEM_DARK = '(prefers-color-scheme: dark)';
    private static readonly STORAGE_KEY = 'st-theme';
    private static readonly DEFAULT = ThemeType.DARK;
    private static readonly DARK_CLASS = 'st-dark';
    private static readonly LIGHT_CLASS = 'st-light';

    private readonly _isDarkSubject = new BehaviorSubject<boolean>(true);
    private _isSystemDark = false;
    private _theme = this._load();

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

    get theme(): ThemeType {
        return this._theme;
    }

    set theme(value: ThemeType) {
        this._theme = value;
        this.save();
        this.apply();
    }

    get isDarkObservable(): Observable<boolean> {
        return this._isDarkSubject.asObservable();
    }

    /**
     * Stores the choice of the user. Has to be called after the storage was cleared.
     */
    public save(): void {
        if (this._theme === ThemeService.DEFAULT) {
            localStorage.removeItem(ThemeService.STORAGE_KEY);
        } else {
            localStorage.setItem(ThemeService.STORAGE_KEY, this._theme);
        }
    }

    /**
     * Applies the current theme and notifies everything that can't follow by CSS.
     */
    public apply(): void {
        const isDark = this._theme === ThemeType.AUTO ? this._isSystemDark : this._theme === ThemeType.DARK;
        const classList = this._document.documentElement.classList;
        classList.toggle(ThemeService.DARK_CLASS, isDark);
        classList.toggle(ThemeService.LIGHT_CLASS, !isDark);
        this._document
            .querySelector('meta[name="theme-color"]')
            ?.setAttribute('content', getComputedStyle(this._document.body).backgroundColor);
        this._isDarkSubject.next(isDark);
    }

    private _load(): ThemeType {
        const stored = localStorage.getItem(ThemeService.STORAGE_KEY);

        return Object.values(ThemeType).find((theme) => theme === stored) ?? ThemeService.DEFAULT;
    }
}
