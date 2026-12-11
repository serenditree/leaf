import {HTTP_HEADERS, HTTP_STATUS} from '../../st-const';
import {Component, inject, ChangeDetectionStrategy} from '@angular/core';
import {DevService} from '../service/dev.service';
import {Pair} from '../../model/pair';
import {UntypedFormControl, Validators, ReactiveFormsModule} from '@angular/forms';
import {MatFormField, MatLabel, MatInput} from '@angular/material/input';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/autocomplete';
import {MatButton} from '@angular/material/button';
import {StRegexReplacePipe} from '../../pipes/st-regex-replace.pipe';

@Component({
    selector: 'st-tool',
    templateUrl: './tools.component.html',
    styleUrls: ['./tools.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        MatFormField,
        MatLabel,
        MatSelect,
        ReactiveFormsModule,
        MatOption,
        MatInput,
        MatButton,
        StRegexReplacePipe
    ]
})
export class ToolsComponent {
    private readonly _devService = inject(DevService);

    private static readonly STATUS_CODES: Pair<string, number>[] = Object
        .entries(HTTP_STATUS)
        .map(entry => new Pair(entry[0], entry[1]));

    private static readonly HEADER_KEYS: string[] = Object.values(HTTP_HEADERS);

    public statusControl = new UntypedFormControl('', Validators.required);
    public headerKeyControl = new UntypedFormControl('', Validators.required);
    public headerValueControl = new UntypedFormControl('', Validators.required);

    get statusCodes(): Pair<string, number>[] {
        return ToolsComponent.STATUS_CODES;
    }

    get headerKeys(): string[] {
        return ToolsComponent.HEADER_KEYS;
    }

    public send(): void {
        this._devService.echo(this.statusControl.value, this.headerKeyControl.value, this.headerValueControl.value);
    }
}
