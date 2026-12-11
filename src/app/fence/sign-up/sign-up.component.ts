import {HTTP_STATUS} from '../../utils/st-const';
import {AbstractControl, UntypedFormBuilder, ValidationErrors, Validators, ReactiveFormsModule} from '@angular/forms';
import {AbstractFenceComponent} from '../abstract/abstract-fence.component';
import {Component, OnInit, inject, ChangeDetectionStrategy} from '@angular/core';
import {FenceService} from '../service/fence.service';
import {IndicatorService} from '../../ui/indicator/service/indicator.service';
import {MatCheckboxChange, MatCheckbox} from '@angular/material/checkbox';
import {MessageService} from '../../ui/message/service/message.service';
import {Observable, of, timer} from 'rxjs';
import {Principal} from '../model/principal';
import {StMaple} from '../../utils/st-maple';
import {StOak} from '../../utils/st-oak';
import {UserService} from '../../user/service/user.service';
import {finalize, map, switchMap} from 'rxjs/operators';
import {MatFormField, MatLabel, MatInput, MatError, MatHint, MatSuffix} from '@angular/material/input';
import {MatIcon} from '@angular/material/icon';
import {BotDndComponent} from '../bot-dnd/bot-dnd.component';
import {MatButton} from '@angular/material/button';
import {TermsComponent} from '../../about/terms/terms.component';
import {ContactComponent} from '../../about/contact/contact.component';

@Component({
    selector: 'st-sign-on',
    templateUrl: './sign-up.component.html',
    styleUrls: ['./sign-up.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        ReactiveFormsModule,
        MatFormField,
        MatLabel,
        MatInput,
        MatError,
        MatHint,
        MatIcon,
        MatSuffix,
        BotDndComponent,
        MatCheckbox,
        MatButton,
        TermsComponent,
        ContactComponent
    ]
})
export class SignUpComponent extends AbstractFenceComponent implements OnInit {
    private readonly _fenceService = inject(FenceService);
    private readonly _userService = inject(UserService);
    private readonly _formBuilder = inject(UntypedFormBuilder);
    private readonly _indicator = inject(IndicatorService);
    private readonly _messageService = inject(MessageService);

    private _turing = false;
    private _agreed = false;

    get turing(): boolean {
        return this._turing;
    }

    get agreed(): boolean {
        return this._agreed;
    }

    ngOnInit(): void {
        this._formGroup = this._formBuilder.group(
            {
                username: ['', [Validators.required], [this._uniqueUser.bind(this)]],
                email: ['', [Validators.email]],
                password: ['', [Validators.required, StOak.entropy()]],
                passwordConfirm: ['', [Validators.required]]
            },
            {
                validators: StOak.identical('password', 'passwordConfirm')
            }
        );
    }

    onTuring(event: boolean): void {
        this._turing = event.valueOf();
    }

    onAgreement($event: MatCheckboxChange): void {
        this._agreed = $event.checked;
    }

    onSubmit(): void {
        if (this._formGroup.valid && this._turing && this._agreed) {
            this._indicator.progressStart();
            this._submitted = true;

            this._fenceService.signUp(StMaple.map(this._formGroup.value, new Principal()))
                .pipe(
                    finalize(
                        () => {
                            this._indicator.progressEnd();
                            this._submitted = false;
                        }
                    )
                )
                .subscribe({
                    next: (uiResponse) => {
                        console.log(uiResponse);
                    },
                    error: (uiResponse) => {
                        if (uiResponse.code === HTTP_STATUS.CONFLICT) {
                            this._messageService.error(uiResponse.text);
                        } else {
                            this._messageService.error('Sorry, something went wrong');
                        }
                    }
                });
        } else {
            console.log(this._formGroup);
        }
    }

    private _uniqueUser(control: AbstractControl): Observable<ValidationErrors | null> {
        return timer(420)
            .pipe(
                switchMap(
                    () => {
                        return !control.value ? of(null) : this._userService
                            .retrieveByUsername(control.value)
                            .pipe(
                                map((user) => user ? {usernameExists: true} : null)
                            );
                    }
                )
            );
    }
}
