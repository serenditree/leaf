import {Component, inject, ChangeDetectionStrategy} from '@angular/core';
import {FenceService} from '../../fence/service/fence.service';
import {MatButton} from '@angular/material/button';
import {StGreetingPipe} from '../../utils/pipes/st-greeting.pipe';
import {UserService} from '../service/user.service';

@Component({
    selector: 'st-user',
    templateUrl: './user.component.html',
    styleUrls: ['./user.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [StGreetingPipe, MatButton]
})
export class UserComponent {
    private readonly _fenceService = inject(FenceService);
    private readonly _userService = inject(UserService);

    get username(): string {
        return this._fenceService.getUsername() ?? '';
    }

    public exportData(): void {
        this._userService.exportData();
    }
}
