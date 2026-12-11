import {Component, ChangeDetectionStrategy} from '@angular/core';
import {StExternalLinkDirective} from '../../utils/directives/st-external-link.directive';

@Component({
    selector: 'st-terms',
    templateUrl: './terms.component.html',
    styleUrls: ['./terms.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [StExternalLinkDirective]
})
export class TermsComponent {
}
