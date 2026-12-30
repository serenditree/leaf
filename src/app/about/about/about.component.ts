import {Component, ChangeDetectionStrategy} from '@angular/core';
import {StExternalLinkDirective} from '../../utils/directives/st-external-link.directive';
import {TermsComponent} from '../terms/terms.component';
import {ContactComponent} from '../contact/contact.component';

@Component(
    {
        selector: 'st-about',
        templateUrl: './about.component.html',
        styleUrls: ['./about.component.scss'],
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [StExternalLinkDirective, TermsComponent, ContactComponent]
    }
)
export class AboutComponent {
}
