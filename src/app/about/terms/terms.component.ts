import {Component, ChangeDetectionStrategy} from '@angular/core';
import {StExternalLinkDirective} from '../../utils/directives/st-external-link.directive';
import {UserService} from '../../user/service/user.service';

@Component({
    selector: 'st-terms',
    templateUrl: './terms.component.html',
    styleUrls: ['./terms.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [StExternalLinkDirective]
})
export class TermsComponent {
    public readonly exportCount = UserService.EXPORT_COUNT;
}
