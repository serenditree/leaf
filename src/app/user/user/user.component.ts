import {Component, inject, ChangeDetectionStrategy} from '@angular/core';
import {FenceService} from '../../fence/service/fence.service';
import {StGreetingPipe} from '../../utils/pipes/st-greeting.pipe';

@Component({
    selector: 'st-user',
    templateUrl: './user.component.html',
    styleUrls: ['./user.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [StGreetingPipe]
})
export class UserComponent {
    private readonly _fenceService = inject(FenceService);

    get username(): string {
        return this._fenceService.getUsername() ?? '';
    }
}
