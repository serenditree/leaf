import {ChangeDetectorRef, Directive, ElementRef, Input, OnDestroy, afterNextRender, inject} from '@angular/core';
import {AbstractControl, FormArray, FormGroup, FormGroupDirective} from '@angular/forms';
import {FenceService} from '../../fence/service/fence.service';
import {StDraft} from '../st-draft';
import {Subscription} from 'rxjs';
import {debounceTime} from 'rxjs/operators';

/**
 * Keeps a draft of a reactive form in `sessionStorage` and restores it when the form is built again.
 */
@Directive({selector: 'form[stDraft]'})
export class StDraftDirective implements OnDestroy {
    private static readonly DEBOUNCE_MS = 300;

    private readonly _formGroupDirective = inject(FormGroupDirective);
    private readonly _elementRef = inject<ElementRef<HTMLFormElement>>(ElementRef);
    private readonly _changeDetectorRef = inject(ChangeDetectorRef);
    private readonly _fenceService = inject(FenceService);

    private _key!: string;
    private _exclude = new Set<string>();
    private _subscription?: Subscription;
    private _cleared = false;

    /** Storage key, unique per form and context. */
    @Input({required: true})
    set stDraft(key: string) {
        this._key = key;
    }

    /** Names of controls that are not restored. */
    @Input()
    set stDraftExclude(value: string[]) {
        this._exclude = new Set(value);
    }

    constructor() {
        afterNextRender(() => this._start());
    }

    ngOnDestroy(): void {
        this._subscription?.unsubscribe();
    }

    public clear(): void {
        this._cleared = true;
        this._subscription?.unsubscribe();
        StDraft.clear(this._key);
    }

    private _start(): void {
        if (this._elementRef.nativeElement.querySelector('input[type="password"]')) {
            console.warn(`Draft ${this._key} disabled: the form contains a password field.`);
        } else if (!this._cleared) {
            this._watch();
        }
    }

    private _watch(): void {
        const form = this._formGroupDirective.form;
        // Captured once: after a session expired, the principal is gone, but the draft still belongs to this user.
        const userId = this._fenceService.getUserId();
        const draft = StDraft.load(this._key, userId);

        if (draft !== null) {
            this._restore(form, draft);
            form.markAsDirty();
            this._changeDetectorRef.markForCheck();
        }

        this._subscription = form.valueChanges
            .pipe(debounceTime(StDraftDirective.DEBOUNCE_MS))
            .subscribe(() => {
                if (form.dirty) {
                    StDraft.save(this._key, userId, this._snapshot(form));
                }
            });
    }

    private _snapshot(control: AbstractControl): unknown {
        let snapshot: unknown;

        if (control instanceof FormGroup) {
            const value: Record<string, unknown> = {};
            for (const [name, child] of Object.entries(control.controls)) {
                if (!this._exclude.has(name)) {
                    value[name] = this._snapshot(child);
                }
            }
            snapshot = value;
        } else if (control instanceof FormArray) {
            snapshot = control.controls.map((child) => this._snapshot(child));
        } else {
            snapshot = control.getRawValue();
        }

        return snapshot;
    }

    private _restore(control: AbstractControl, value: unknown): void {
        if (control instanceof FormGroup) {
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                const record = value as Record<string, unknown>;
                for (const [name, child] of Object.entries(control.controls)) {
                    if (!this._exclude.has(name) && name in record) {
                        this._restore(child, record[name]);
                    }
                }
            }
        } else if (control instanceof FormArray) {
            const factory = StDraft.itemFactory(control);
            if (!factory) {
                console.warn(`Draft ${this._key}: no item factory registered for a form array, skipping it.`);
            } else if (Array.isArray(value)) {
                control.clear({emitEvent: false});
                for (const itemValue of value) {
                    const item = factory();
                    this._restore(item, itemValue);
                    control.push(item, {emitEvent: false});
                }
                control.updateValueAndValidity();
            }
        } else {
            control.setValue(value);
        }
    }
}
