import {Directive, HostBinding, Input} from '@angular/core';

// Unprefixed on purpose: it applies to every link that opens a new tab, without marking each one.
// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({selector: 'a[target="_blank"]'})
export class StExternalLinkDirective {
    @HostBinding('attr.rel')
    @Input() rel = 'noopener noreferrer nofollow';
}
