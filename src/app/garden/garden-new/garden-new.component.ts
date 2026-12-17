import {AbstractSeedNewComponent} from '../../seed/seed-new/abstract-seed-new.component';
import {Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy} from '@angular/core';
import {GardenService} from '../service/garden.service';
import {Garden} from '../model/garden';
import {IndicatorService} from '../../ui/indicator/service/indicator.service';
import {UntypedFormGroup, ReactiveFormsModule} from '@angular/forms';
import {finalize} from 'rxjs/operators';
import {SeedNewBaseComponent} from '../../seed/seed-new-base/seed-new-base.component';
import {MatSlideToggle} from '@angular/material/slide-toggle';
import {MatButton} from '@angular/material/button';
import {StDraftDirective} from '../../utils/directives/st-draft.directive';

@Component({
    selector: 'st-garden-new',
    templateUrl: './garden-new.component.html',
    styleUrls: ['./garden-new.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, SeedNewBaseComponent, MatSlideToggle, MatButton, StDraftDirective]
})
export class GardenNewComponent extends AbstractSeedNewComponent<Garden> implements OnInit, OnDestroy {
    protected readonly _draftName = 'garden';

    private readonly _indicator = inject(IndicatorService);
    private readonly _gardenService = inject(GardenService);

    constructor() {
        super();
        this._formGroup = new UntypedFormGroup({});
    }

    ngOnInit(): void {
        super._onInit();
    }

    ngOnDestroy(): void {
        super._onDestroy();
    }

    public onSubmit(): void {
        if (this._formGroup.valid) {
            this._indicator.progressStart();
            this._submitted = true;
            // TODO remove unneeded (not in entity) properties from form.
            this._gardenService.create(this._formGroup.getRawValue())
                .pipe(
                    finalize(
                        () => {
                            this._indicator.progressEnd();
                            this._submitted = false;
                        }
                    )
                )
                .subscribe({
                    next: () => this._clearDraft()
                });
        }
    }
}
