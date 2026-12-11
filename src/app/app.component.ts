import {EXACT_MATCH_TRUE} from './utils/st-const';
import {AfterViewInit, Component, HostListener, OnDestroy, inject, ChangeDetectionStrategy} from '@angular/core';
import {LayoutService} from './ui/layout/service/layout.service';
import {MapService} from './map/service/map.service';
import {MatIconRegistry} from '@angular/material/icon';
import {NavigationEnd, Router, RouterOutlet} from '@angular/router';
import {SearchService} from './search/service/search.service';
import {Subscription, BehaviorSubject} from 'rxjs';
import {UpdateService} from './worker/service/update.service';
import {environment} from '../environments/environment';
import {filter} from 'rxjs/operators';
import {MenuTopComponent} from './ui/menu/menu-top/menu-top.component';
import {MapComponent} from './map/map/map.component';
import {MenuSubComponent} from './ui/menu/menu-sub/menu-sub.component';
import {MenuMobileComponent} from './ui/menu/menu-mobile/menu-mobile.component';
import {MenuFabComponent} from './ui/menu/menu-fab/menu-fab.component';

@Component({
    selector: 'st-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MenuTopComponent, MapComponent, MenuSubComponent, MenuMobileComponent, RouterOutlet, MenuFabComponent]
})
export class AppComponent implements AfterViewInit, OnDestroy {
    private readonly _updateService = inject(UpdateService);

    private readonly _router = inject(Router);
    private readonly _matIconRegistry = inject(MatIconRegistry);
    private readonly _layoutService = inject(LayoutService);
    private readonly _searchService = inject(SearchService);
    private readonly _mapService = inject(MapService);
    private _mapNavigation = false;
    private _mapNavigationSubject!: BehaviorSubject<boolean>;
    private _viewportWidth = 0;

    private _routerEventSubscription!: Subscription;
    private _mapNavigationSubscription!: Subscription;

    constructor() {
        this._matIconRegistry.registerFontClassAlias('fa');
        this._fixMapHeight();
    }

    get isProduction(): boolean {
        return environment.production;
    }

    get mapNavigation(): boolean {
        return this._mapNavigation;
    }

    get isMobile(): boolean {
        return this._layoutService.isMobile();
    }

    get isHomeActive(): boolean {
        return this._router.isActive('', EXACT_MATCH_TRUE) ||
               this._router.isActive('/seeds', EXACT_MATCH_TRUE) ||
               this._router.isActive('/gardens', EXACT_MATCH_TRUE);
    }

    ngAfterViewInit(): void {
        this._routerEventSubscription = this._router
            .events
            .pipe(filter(event => event instanceof NavigationEnd))
            .subscribe(
                () => {
                    window.scrollTo(0, 0);
                    this._mapNavigation = false;
                }
            );

        this._mapNavigationSubject = this._mapService.mapNavigationSubject;
        this._mapNavigationSubscription = this._mapNavigationSubject
            .subscribe(
                (mapNavigates) => {
                    if (this._layoutService.isMobile()) {
                        this._mapNavigation = mapNavigates;
                    }
                }
            );
    }

    ngOnDestroy(): void {
        this._routerEventSubscription.unsubscribe();
        this._mapNavigationSubscription.unsubscribe();
    }

    public contentClass(routerState: RouterOutlet): string {
        let stContent = 'st-content';
        if (this._layoutService.isMobile()) {
            if (routerState.activatedRouteData['nomap']) {
                stContent = 'st-content-no-map';
            }
        } else if (this.hasSubmenu(routerState)) {
            stContent = 'st-content-sub';
        }

        return stContent;
    }

    public showSubmenu(routerState: RouterOutlet): boolean {
        return !!routerState.activatedRouteData['submenu'] &&
               !routerState.activatedRouteData['decentralized'];
    }

    private hasSubmenu(routerState: RouterOutlet): boolean {
        return !!routerState.activatedRouteData['submenu'];
    }

    @HostListener('window:scroll', [])
    private _onWindowScroll(): void {
        const offset = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
        if (offset <= 0) {
            this._mapNavigationSubject.next(false);
        }
    }

    @HostListener('window:resize', [])
    private _onWindowResize(): void {
        // Ignore height-only changes caused by the mobile browser's toolbars showing or hiding while scrolling.
        if (window.innerWidth !== this._viewportWidth) {
            this._fixMapHeight();
        }
    }

    private _fixMapHeight(): void {
        this._viewportWidth = window.innerWidth;
        document.documentElement.style.setProperty(
            '--st-map-height',
            `${Math.round(window.innerHeight * .5)}px`
        );
    }

    @HostListener('window:keydown', ['$event'])
    private _onKeyDown(event: KeyboardEvent): void {
        if (event.key === 'Escape') {
            this._searchService.setSearchFocus(false);
        } else if (!this._layoutService.isMobile() &&
                   !event.altKey &&
                   !event.ctrlKey &&
                   !event.metaKey &&
                   !event.shiftKey &&
                   (event.target as Element).nodeName !== 'INPUT' &&
                   (event.target as Element).nodeName !== 'TEXTAREA' &&
                   event.key.trim().length === 1) {

            this._searchService.setSearchFocus(true);
        }
    }
}
