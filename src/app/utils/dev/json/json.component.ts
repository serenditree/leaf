import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {NgClass, JsonPipe} from '@angular/common';
import {StEllipsisLinePipe} from '../../pipes/st-ellipsis-line.pipe';

@Component({
    selector: 'st-json',
    templateUrl: './json.component.html',
    styleUrls: ['./json.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIcon, MatTooltip, NgClass, JsonPipe, StEllipsisLinePipe]
})
export class JsonComponent {

    private _object: unknown;
    private _isActive = false;

    @Input()
    set object(object: unknown) {
        this._object = object;
    }

    get object(): unknown {
        return this._object;
    }

    get isActive(): boolean {
        return this._isActive;
    }

    public toggleJson(): void {
        this._isActive = !this._isActive;
    }
}
