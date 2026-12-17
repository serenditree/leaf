import {AbstractSeed} from '../model/abstract-seed';
import {ActivatedRoute} from '@angular/router';
import {Directive, ViewChild, inject} from '@angular/core';
import {MapService} from '../../map/service/map.service';
import {SeedParent, SeedRelation} from '../model/seed-parent';
import {StDraftDirective} from '../../utils/directives/st-draft.directive';
import {UntypedFormGroup} from '@angular/forms';

@Directive()
export abstract class AbstractSeedNewComponent<T extends AbstractSeed> {

    protected readonly _route = inject(ActivatedRoute);
    protected readonly _mapService = inject(MapService);

    protected abstract readonly _draftName: string;

    protected _formGroup!: UntypedFormGroup;
    protected _submitted = false;
    protected _parent!: T;
    protected _relation?: SeedRelation;

    @ViewChild(StDraftDirective)
    private readonly _draft?: StDraftDirective;

    get formGroup(): UntypedFormGroup {
        return this._formGroup;
    }

    get parent(): T {
        return this._parent;
    }

    get isChild(): boolean {
        return this._parent !== undefined;
    }

    get submitted(): boolean {
        return this._submitted;
    }

    get draftKey(): string {
        return this._relation ? `${this._draftName}:${this._relation}:${this._parent.id}` : this._draftName;
    }

    protected _onInit(): void {
        const parent = this._route.snapshot.data['parent'] as SeedParent | undefined;
        this._parent = parent?.seed as T;
        this._relation = parent?.relation;
    }

    protected _onDestroy(): void {
        this._mapService.unlock();
    }

    protected _clearDraft(): void {
        this._draft?.clear();
    }
}
