import {AbstractSeed} from '../model/abstract-seed';
import {CdkTextareaAutosize} from '@angular/cdk/text-field';
import {Component, Injector, Input, OnDestroy, OnInit, ViewChild, afterNextRender, inject, ChangeDetectionStrategy} from '@angular/core';
import {MapService} from '../../map/service/map.service';
import {Observable, Subscription} from 'rxjs';
import {SearchService} from '../../search/service/search.service';
import {Seed} from '../model/seed';
import {StDraft} from '../../utils/st-draft';
import {StOak} from '../../utils/st-oak';
import {UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators, ReactiveFormsModule} from '@angular/forms';
import {debounceTime} from 'rxjs/operators';
import {MatFormField, MatLabel, MatInput, MatError, MatSuffix} from '@angular/material/input';
import {MatTooltip} from '@angular/material/tooltip';
import {MatAutocompleteTrigger, MatAutocomplete, MatOption} from '@angular/material/autocomplete';
import {MatIcon} from '@angular/material/icon';
import {AsyncPipe} from '@angular/common';
import {StHighlightPipe} from '../../utils/pipes/st-highlight.pipe';

@Component({
    selector: 'st-seed-new-base',
    templateUrl: './seed-new-base.component.html',
    styleUrls: ['./seed-new-base.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        ReactiveFormsModule,
        MatFormField,
        MatLabel,
        MatInput,
        MatTooltip,
        MatError,
        CdkTextareaAutosize,
        MatAutocompleteTrigger,
        MatIcon,
        MatSuffix,
        MatAutocomplete,
        MatOption,
        AsyncPipe,
        StHighlightPipe
    ]
})
export class SeedNewBaseComponent implements OnInit, OnDestroy {
    private readonly _mapService = inject(MapService);
    private readonly _searchService = inject(SearchService);
    private readonly _formBuilder = inject(UntypedFormBuilder);

    private _parentFormGroup!: UntypedFormGroup;
    private _parent!: AbstractSeed;
    private _term = '';
    private _tags!: Observable<string[]>;
    private _centerSubscription!: Subscription;
    private _searchTermSubscription!: Subscription;
    @ViewChild('autosize')
    private readonly _autosize!: CdkTextareaAutosize;
    private readonly _injector = inject(Injector);

    get formGroup(): UntypedFormGroup {
        return this._parentFormGroup;
    }

    @Input()
    set formGroup(value: UntypedFormGroup) {
        this._parentFormGroup = value;
    }

    @Input()
    set parent(value: AbstractSeed) {
        this._parent = value;
    }

    get term(): string {
        return this._term;
    }

    get tags(): Observable<string[]> {
        return this._tags;
    }

    get tagsArray(): UntypedFormArray {
        return this._parentFormGroup.get('tags') as UntypedFormArray;
    }

    ngOnInit(): void {
        const initialCenter = this._mapService.getCenter();

        this._parentFormGroup.addControl('location', this._formBuilder.group(
            {
                lon: [
                    {
                        value: initialCenter.lng,
                        disabled: true
                    }
                ],
                lat: [
                    {
                        value: initialCenter.lat,
                        disabled: true
                    }
                ]
            }
        ));
        this._parentFormGroup.addControl('title', this._formBuilder.control('', [Validators.required, StOak.html()]));
        this._parentFormGroup.addControl('text', this._formBuilder.control('', [Validators.required, StOak.html()]));
        this._parentFormGroup.addControl('tags', this._formBuilder.array([]));
        StDraft.registerItemFactory(this.tagsArray, () => this._formBuilder.control(''));
        this._parentFormGroup.addControl('tag', this._formBuilder.control('')); // helper

        this._searchTermSubscription = this._parentFormGroup.get('tag')!.valueChanges
            .pipe(debounceTime(420))
            .subscribe(
                (term) => {
                    if (term && term.length >= SearchService.MIN_TERM_LENGTH) {
                        this._term = term.replace(/^#+/, '');
                        this._tags = this._searchService.searchTags(this._term);
                    }
                }
            );

        if (this.isLocationMutable()) {
            this._centerSubscription = this._mapService.centerObservable.subscribe((center) => {
                this._parentFormGroup.get(['location', 'lon'])!.setValue(center.lng);
                this._parentFormGroup.get(['location', 'lat'])!.setValue(center.lat);
            });
        }
    }

    ngOnDestroy(): void {
        this._searchTermSubscription.unsubscribe();
        if (this.isLocationMutable()) {
            this._centerSubscription.unsubscribe();
        }
    }

    resizeTextArea(): void {
        afterNextRender(
            () => {
                this._autosize.resizeToFitContent(true);
            },
            {
                injector: this._injector
            }
        );
    }

    public addTag(): void {
        const tagControl = this.formGroup.get('tag')!;
        const tag = (tagControl.value as string).replace(/[^A-Za-z1-9\-+_]/g, '');
        const tagsArray = this._parentFormGroup.get('tags') as UntypedFormArray;

        if (tag.length > 0 && !tagsArray.getRawValue().includes(tag)) {
            tagsArray.push(this._formBuilder.control(tag));
            tagControl.reset();
        } else {
            tagControl.setErrors({invalidTag: true});
            tagControl.markAsTouched();
        }
    }

    public removeTag(index: number): void {
        (this._parentFormGroup.get('tags') as UntypedFormArray).removeAt(index);
    }

    public isLocationMutable(): boolean {
        return typeof this._parent === 'undefined' || (this._parent as Seed).trail;
    }
}
