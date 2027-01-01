import {Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy} from '@angular/core';
import {FenceService} from '../../../fence/service/fence.service';
import {MenuService} from '../service/menu.service';
import {SearchService} from '../../../search/service/search.service';
import {ThemeService} from '../../theme/service/theme.service';
import {Subscription} from 'rxjs';
import {MenuMainComponent} from '../menu-main/menu-main.component';
import {NavItemComponent} from '../../nav/nav-item/nav-item.component';
import {RouterLink} from '@angular/router';
import {SearchComponent} from '../../../search/search/search.component';
import {FilterComponent} from '../../../search/filter/filter.component';

@Component(
    {
        selector: 'st-menu-mobile',
        templateUrl: './menu-mobile.component.html',
        styleUrls: ['./menu-mobile.component.scss'],
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [MenuMainComponent, NavItemComponent, RouterLink, SearchComponent, FilterComponent]
    }
)
export class MenuMobileComponent implements OnInit, OnDestroy {
    private readonly _fenceService = inject(FenceService);
    private readonly _menuService = inject(MenuService);
    private readonly _searchService = inject(SearchService);
    private readonly _themeService = inject(ThemeService);

    private _isSearchFocused = false;
    private _isSearchFocusedSubscription!: Subscription;

    get fenceService(): FenceService {
        return this._fenceService;
    }

    get menuService(): MenuService {
        return this._menuService;
    }

    get isSearchFocused(): boolean {
        return this._isSearchFocused;
    }

    get themeService(): ThemeService {
        return this._themeService;
    }

    ngOnInit(): void {
        this._isSearchFocusedSubscription = this._searchService
            .isFocusedObservable
            .subscribe(
                (state) => {
                    this._isSearchFocused = state;
                }
            );
    }

    ngOnDestroy(): void {
        this._isSearchFocusedSubscription.unsubscribe();
    }

    public close(event: PointerEvent): void {
        if (this._menuService.isMainActive ||
            !this._isSearchFocused &&
            (event.target as Element).classList.contains('st-menu-mobile')) {
            this._menuService.closeMenuMobile();
        }
    }
}
