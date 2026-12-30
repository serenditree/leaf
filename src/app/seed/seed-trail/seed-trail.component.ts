import {Component, ChangeDetectionStrategy, inject} from '@angular/core';
import {FenceService} from '../../fence/service/fence.service';
import {Seed} from '../model/seed';
import {SeedRelation, seedParentLink} from '../model/seed-parent';
import {MenuSubComponent} from '../../ui/menu/menu-sub/menu-sub.component';
import {NavContainerComponent} from '../../ui/nav/nav-container/nav-container.component';
import {NavItemComponent} from '../../ui/nav/nav-item/nav-item.component';
import {RouterLink} from '@angular/router';
import {SeedListComponent} from '../seed-list/seed-list/seed-list.component';

@Component({
    selector: 'st-seed-trail',
    templateUrl: './seed-trail.component.html',
    styleUrls: ['./seed-trail.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MenuSubComponent, NavContainerComponent, NavItemComponent, RouterLink, SeedListComponent]
})
export class SeedTrailComponent {

    private readonly _fenceService = inject(FenceService);

    private _parent!: Seed;
    private _ownerId: number | null = null;

    get isOwner(): boolean {
        return this._ownerId !== null && this._ownerId === this._fenceService.getUserId();
    }

    get trailState(): {seed: Seed} {
        return {
            seed: this._parent
        };
    }

    get trailLink(): string | null {
        // Null until the parent is loaded.
        return this._parent ? seedParentLink(SeedRelation.TRAIL, this._parent.id) : null;
    }

    public onSeedsUpdate(seeds: Seed[]): void {
        this._parent = seeds[0];
        // Only owners extend their trails: any seed will do. The first one might be removed or not on the list.
        this._ownerId = seeds[0]?.userId ?? null;
    }
}
