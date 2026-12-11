import {EXACT_MATCH_FALSE, EXACT_MATCH_TRUE} from '../../../utils/st-const';
import {Component, Input, inject, ChangeDetectionStrategy} from '@angular/core';
import {LayoutService} from '../../layout/service/layout.service';
import {Router, RouterLink} from '@angular/router';
import {NavContainerComponent} from '../../nav/nav-container/nav-container.component';
import {NavItemComponent} from '../../nav/nav-item/nav-item.component';

@Component({
    selector: 'st-menu-main',
    templateUrl: './menu-main.component.html',
    styleUrls: ['./menu-main.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NavContainerComponent, NavItemComponent, RouterLink]
})
export class MenuMainComponent {
    private readonly _layoutService = inject(LayoutService);
    private readonly _router = inject(Router);

    private _align!: string;

    get align(): string {
        return this._align;
    }

    @Input()
    set align(value: string) {
        this._align = value;
    }

    get isMobile(): boolean {
        return this._layoutService.isMobile();
    }

    get isDiscoverActive(): boolean {
        return this._router.isActive('', EXACT_MATCH_TRUE) ||
               this._router.isActive('/seeds', EXACT_MATCH_FALSE) ||
               this._router.isActive('/trail', EXACT_MATCH_FALSE) ||
               this._router.isActive('/gardens', EXACT_MATCH_FALSE);
    }

    public onDiscoverClick(): void {
        void this._router.navigate(['']);
    }
}
