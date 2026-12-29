import {AbstractSeedComponent} from './abstract-seed.component';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy} from '@angular/core';
import {FenceService} from '../../fence/service/fence.service';
import {FenceType} from '../../fence/model/fence-type.enum';
import {MapService} from '../../map/service/map.service';
import {MatDialog} from '@angular/material/dialog';
import {MessageService} from '../../ui/message/service/message.service';
import {PollService} from '../../poll/service/poll.service';
import {SeedFilter} from '../model/seed-filter';
import {SeedRelation, seedParentLink} from '../model/seed-parent';
import {SeedService} from '../service/seed.service';
import {SeedType} from '../model/seed-type.enum';
import {Seed} from '../model/seed';
import {Subscription} from 'rxjs';
import {MenuSubComponent} from '../../ui/menu/menu-sub/menu-sub.component';
import {NavContainerComponent} from '../../ui/nav/nav-container/nav-container.component';
import {NavItemComponent} from '../../ui/nav/nav-item/nav-item.component';
import {MenuFabDialComponent} from '../../ui/menu/menu-fab-dial/menu-fab-dial.component';
import {JsonComponent} from '../../utils/dev/json/json.component';
import {ChartComponent} from '../../poll/chart/chart.component';
import {SeedListComponent} from '../seed-list/seed-list/seed-list.component';
import {DatePipe} from '@angular/common';
import {MatButton} from '@angular/material/button';
import {StTagsPipe} from '../../utils/pipes/st-tags.pipe';

@Component({
    selector: 'st-seed',
    templateUrl: './seed.component.html',
    styleUrls: ['./seed.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        MenuSubComponent,
        NavContainerComponent,
        NavItemComponent,
        MenuFabDialComponent,
        JsonComponent,
        ChartComponent,
        RouterLink,
        SeedListComponent,
        DatePipe,
        MatButton,
        StTagsPipe
    ]
})
export class SeedComponent extends AbstractSeedComponent<Seed> implements OnInit, OnDestroy {
    protected _route: ActivatedRoute;
    protected _mapService: MapService;
    protected _seedService: SeedService;
    protected _fenceService: FenceService;
    protected _confirmDialog: MatDialog;
    protected _messageService: MessageService;
    private readonly _pollService = inject(PollService);

    private _waterOrPruneAllowed = false;
    private _nubitAllowed = false;
    private _pollsSubscription!: Subscription;

    constructor() {
        const _route = inject(ActivatedRoute);
        const _mapService = inject(MapService);
        const _seedService = inject(SeedService);
        const _fenceService = inject(FenceService);
        const _confirmDialog = inject(MatDialog);
        const _messageService = inject(MessageService);

        super(_route, _mapService, _seedService, _fenceService, _confirmDialog, _messageService, SeedType.SEED);

        this._route = _route;
        this._mapService = _mapService;
        this._seedService = _seedService;
        this._fenceService = _fenceService;
        this._confirmDialog = _confirmDialog;
        this._messageService = _messageService;
    }

    get seed(): Seed {
        return this._seed;
    }

    get seedState(): {seed: Seed} {
        return {
            seed: this._seed
        };
    }

    get branchLink(): string | null {
        // Null until the parent is loaded.
        return this._seed ? seedParentLink(SeedRelation.BRANCH, this._seed.id) : null;
    }

    get waterOrPruneAllowed(): boolean {
        return this._fenceService.isAuthenticated() && this._waterOrPruneAllowed;
    }

    get nubitAllowed(): boolean {
        return this._fenceService.isAuthenticated() && this._nubitAllowed;
    }

    ngOnInit(): void {
        super._onInit();

        this._pollsSubscription = this._pollService.pollsObservable.subscribe((polls) => {
            this._seed.polls = polls;
        });
    }

    ngOnDestroy(): void {
        super._onDestroy();
        this._pollsSubscription.unsubscribe();
    }

    public water(): void {
        if (this.waterOrPruneAllowed) {
            this._seedService.water(this._seed).subscribe((success) => {
                this._waterOrPruneAllowed = !success;
                if (success) {
                    this._messageService.info('Watered');
                } else {
                    this._messageService.error('Could not water Seed');
                }
            });
        }
    }

    public nubit(): void {
        if (this.nubitAllowed) {
            console.log('nubit');
            this._nubitAllowed = false;
        }
    }

    public prune(): void {
        if (this.waterOrPruneAllowed) {
            this._seedService.prune(this._seed).subscribe((success) => {
                this._waterOrPruneAllowed = !success;
                if (success) {
                    this._messageService.info('Pruned');
                } else {
                    this._messageService.error('Could not prune Seed');
                }
            });
        }
    }

    protected _onSeedResponse(seed: Seed): void {

        this._fenceService.isAuthorized(FenceType.SEED, seed.id, 'water')
            .subscribe(
                (response) => {
                    this._waterOrPruneAllowed = response.ok();
                }
            );

        if (seed.poll) {
            this._pollService.retrieveBySeed(seed.id);
        }

        const filter = new SeedFilter();
        filter.parentId = seed.id;
        this._seedService.retrieveByFilter(filter);
    }
}
