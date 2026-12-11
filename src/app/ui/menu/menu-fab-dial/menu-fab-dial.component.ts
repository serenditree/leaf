import {Component, OnDestroy, OnInit, ViewEncapsulation, inject, ChangeDetectionStrategy} from '@angular/core';
import {MenuService} from '../service/menu.service';
import {Subscription} from 'rxjs';
import {MatMiniFabButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';

@Component({
    selector: 'st-menu-fab-dial',
    templateUrl: './menu-fab-dial.component.html',
    styleUrls: ['./menu-fab-dial.component.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatMiniFabButton, MatIcon]
})
export class MenuFabDialComponent implements OnInit, OnDestroy {
    private readonly _menuService = inject(MenuService);

    private _fabToggleActive = false;
    private _fabToggleActiveSubscription!: Subscription;

    get fabToggleActive(): boolean {
        return this._fabToggleActive;
    }

    ngOnInit(): void {
        this._fabToggleActiveSubscription = this._menuService.isMenuMobileActiveObservable.subscribe(
            (active) => {
                if (active) {
                    this._hideItems();
                }
            }
        );
    }

    ngOnDestroy(): void {
        this._fabToggleActiveSubscription.unsubscribe();
    }

    public toggleFab(): void {
        if (this._fabToggleActive) {
            this._hideItems();
        } else {
            this._showItems();
        }
    }

    private _showItems(): void {
        this._menuService.closeMenuMobile();
        this._fabToggleActive = true;
    }

    private _hideItems(): void {
        this._fabToggleActive = false;
    }
}
