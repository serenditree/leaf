import {Component, ChangeDetectionStrategy, inject} from '@angular/core';
import {FenceService} from '../../fence/service/fence.service';
import {Seed} from '../model/seed';

@Component(
    {
        selector: 'st-seed-trail',
        templateUrl: './seed-trail.component.html',
        styleUrls: ['./seed-trail.component.scss'],
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false
    }
)
export class SeedTrailComponent {

    private readonly _fenceService = inject(FenceService);

    private _parent!: Seed;
    private _ownerId: number | null = null;

    get isOwner(): boolean {
        return this._ownerId !== null && this._ownerId === this._fenceService.getUserId();
    }

    get trailState(): any {
        return {
            seed: this._parent,
            isGarden: false,
            isTrail: true
        };
    }

    public onSeedsUpdate(seeds: Seed[]): void {
        this._parent = seeds[0];
        // The trail is its first seed's, whose trail ID is its own ID.
        this._ownerId = seeds.find((seed) => seed.id === seed.trailId)?.userId ?? null;
    }
}
