import {ActivatedRoute, Router} from '@angular/router';
import {Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy} from '@angular/core';
import {ConfirmComponent} from '../../ui/confirm/confirm/confirm.component';
import {FenceService} from '../../fence/service/fence.service';
import {MatDialog} from '@angular/material/dialog';
import {Subscription} from 'rxjs';
import {UntypedFormControl, Validators, ReactiveFormsModule, FormsModule} from '@angular/forms';
import {UserService} from '../service/user.service';
import {VerificationProvider} from '../../fence/model/verification';
import {VerificationPurpose} from '../../fence/model/verification-purpose.enum';
import {environment} from '../../../environments/environment';
import {MatButton} from '@angular/material/button';
import {MatCheckbox} from '@angular/material/checkbox';
import {MatFormField} from '@angular/material/input';
import {MatSelect} from '@angular/material/select';
import {MatRadioButton, MatRadioGroup} from '@angular/material/radio';
import {MatOption} from '@angular/material/autocomplete';
import {StGreetingPipe} from '../../utils/pipes/st-greeting.pipe';
import {ThemeService} from '../../ui/theme/service/theme.service';
import {ThemeType} from '../../ui/theme/model/theme-type.enum';

@Component(
    {
        selector: 'st-settings',
        templateUrl: './settings.component.html',
        styleUrls: ['./settings.component.scss'],
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [
            MatButton,
            MatCheckbox,
            ReactiveFormsModule,
            FormsModule,
            MatFormField,
            MatSelect,
            MatRadioButton,
            MatRadioGroup,
            MatOption,
            StGreetingPipe
        ]
    }
)
export class SettingsComponent implements OnInit, OnDestroy {
    private readonly _route = inject(ActivatedRoute);
    private readonly _router = inject(Router);
    private readonly _confirmDialog = inject(MatDialog);
    private readonly _userService = inject(UserService);
    private readonly _fenceService = inject(FenceService);
    private readonly _themeService = inject(ThemeService);

    private _queryParamsSubscription!: Subscription;

    public readonly themeType = ThemeType;
    public readonly exportCount = UserService.EXPORT_COUNT;
    public countryControl = new UntypedFormControl(null, Validators.required);
    public providers: VerificationProvider[] = [];
    public includeContributions = false;

    ngOnInit(): void {
        this._queryParamsSubscription = this._route.queryParams.subscribe((params) => {
            // Redirect from the ID provider: with code and state, or with an error.
            if (params.code || params.error) {
                // Removes the authorization code from the address bar and the history.
                void this._router.navigate([], {
                    relativeTo: this._route,
                    queryParams: {},
                    replaceUrl: true
                });
                if (params.code && params.state) {
                    this._completeVerification(String(params.code), String(params.state));
                } else {
                    this._fenceService.cancelVerification(String(params.error));
                }
            }
        });

        this._fenceService.retrieveVerificationProviders().subscribe({
                                                                         next: (providers) => {
                                                                             this.providers = providers;
                                                                             if (providers.length > 0) {
                                                                                 this.countryControl.setValue(providers[0].country);
                                                                             }
                                                                         },
                                                                         error: (error) => {
                                                                             console.error(error);
                                                                         }
                                                                     });
    }

    ngOnDestroy(): void {
        this._queryParamsSubscription.unsubscribe();
    }

    get username(): string {
        return this._fenceService.getUsername() ?? '';
    }

    get theme(): ThemeType {
        return this._themeService.theme;
    }

    set theme(value: ThemeType) {
        this._themeService.theme = value;
    }

    get isVerified(): boolean {
        return this._fenceService.verified();
    }

    get isProduction(): boolean {
        return environment.production;
    }

    public verify(): void {
        const provider = this._selectedProvider();
        if (provider) {
            void this._fenceService.requestVerification(provider);
        }
    }

    public exportData(): void {
        this._userService.exportData();
    }

    public delete(): void {
        let text = 'Do you really want to delete your account';
        if (this.includeContributions) {
            text += ' and all contributions';
        }

        const dialogRef = this._confirmDialog.open(ConfirmComponent, {
            data: {
                text: text + '? This action cannot be undone.',
                ok: 'yes',
                cancel: 'no'
            }
        });

        dialogRef.afterClosed().subscribe((confirmed) => {
            const provider = this._selectedProvider();
            if (confirmed && this.isVerified && provider) {
                void this._fenceService.requestVerification(
                    provider,
                    VerificationPurpose.DELETE,
                    this.includeContributions
                );
            } else if (confirmed && !this.isVerified) {
                this._userService.delete(this.includeContributions);
            }
        });
    }

    private _selectedProvider(): VerificationProvider | undefined {
        return this.providers.find((candidate) => candidate.country === this.countryControl.value);
    }

    private _completeVerification(code: string, state: string): void {
        const completedVerification = this._fenceService.completeVerification(code, state);
        if (completedVerification?.purpose === VerificationPurpose.DELETE) {
            this._userService.delete(completedVerification.includeContributions, completedVerification.verification);
        } else if (completedVerification !== null) {
            this._fenceService.verify(completedVerification.verification);
        }
    }
}
