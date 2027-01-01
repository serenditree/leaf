import {Component, OnDestroy, OnInit, ViewEncapsulation, inject, ChangeDetectionStrategy} from '@angular/core';
import {FenceService} from '../../../fence/service/fence.service';
import {LayoutService} from '../../layout/service/layout.service';
import {Router, RouterLink, RouterLinkActive} from '@angular/router';
import {SearchService} from '../../../search/service/search.service';
import {Subscription} from 'rxjs/internal/Subscription';
import {MenuService} from '../service/menu.service';
import {MenuComponent} from '../menu/menu.component';
import {NavContainerComponent} from '../../nav/nav-container/nav-container.component';
import {NavItemComponent} from '../../nav/nav-item/nav-item.component';
import {MatIcon} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {MenuMainComponent} from '../menu-main/menu-main.component';
import {SearchComponent} from '../../../search/search/search.component';
import {ThemeService} from '../../theme/service/theme.service';

@Component(
    {
        selector: 'st-menu-top',
        templateUrl: './menu-top.component.html',
        styleUrls: ['./menu-top.component.scss'],
        encapsulation: ViewEncapsulation.None,
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [
            MenuComponent,
            RouterLink,
            RouterLinkActive,
            NavContainerComponent,
            NavItemComponent,
            MatIcon,
            MatTooltip,
            MenuMainComponent,
            SearchComponent
        ]
    }
)
export class MenuTopComponent implements OnInit, OnDestroy {
    private readonly _fenceService = inject(FenceService);
    private readonly _searchService = inject(SearchService);
    private readonly _layoutService = inject(LayoutService);
    private readonly _menuService = inject(MenuService);
    private readonly _themeService = inject(ThemeService);
    private readonly _router = inject(Router);

    private _showSearch = false;
    private _isSearchFocusedSubscription!: Subscription;

    get username(): string {
        return this._fenceService.getUsername() || '';
    }

    get showSearch(): boolean {
        return !this._layoutService.isMobile() && this._showSearch;
    }

    get showShadow(): boolean {
        return !this._menuService.isMenuMobileActive;
    }

    get fenceService(): FenceService {
        return this._fenceService;
    }

    get themeService(): ThemeService {
        return this._themeService;
    }

    ngOnInit(): void {
        this._isSearchFocusedSubscription = this._searchService
            .isFocusedObservable
            .subscribe(
                (focused) => {
                    this._showSearch = focused;
                }
            );
    }

    ngOnDestroy(): void {
        this._isSearchFocusedSubscription.unsubscribe();
    }

    public toggleSearch(event: Event): void {
        if (event) {
            event.stopPropagation();
        }
        this._showSearch = !this._showSearch;
        this._searchService.setSearchFocus(this._showSearch);
    }
}
