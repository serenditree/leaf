import {
    Component,
    HostBinding,
    HostListener,
    Input,
    OnDestroy,
    OnInit,
    inject,
    ChangeDetectionStrategy
} from '@angular/core';
import {Garden} from '../../model/garden';
import {Subscription} from 'rxjs';
import {ThemeService} from '../../../ui/theme/service/theme.service';
import {environment} from '../../../../environments/environment';
import {QRCodeComponent} from 'angularx-qrcode';

@Component(
    {
        selector: 'st-garden-tag',
        templateUrl: './garden-tag.component.html',
        styleUrls: ['./garden-tag.component.scss'],
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [QRCodeComponent]
    }
)
export class GardenTagComponent implements OnInit, OnDestroy {
    private readonly _themeService = inject(ThemeService);

    private static readonly TAG_FOREGROUND_ACTIVE = '#000';
    private static readonly TAG_FOREGROUND_INACTIVE = '#666';
    private static readonly TAG_FOREGROUND_ACTIVE_DARK = '#fff';
    private static readonly TAG_FOREGROUND_INACTIVE_DARK = '#fff9';

    private _garden!: Garden;
    private _size!: number;
    private _color = GardenTagComponent.TAG_FOREGROUND_INACTIVE;
    private _clickable = true;
    private _themeSubscription?: Subscription;

    @HostListener('mouseover')
    private readonly _mouseOverListener = this._onMouseOver;

    @HostListener('mouseout')
    private readonly _mouseOutListener = this._onMouseOut;

    @HostBinding('class.no-hover')
    get noHover(): boolean {
        return !this._clickable;
    }

    @Input()
    set garden(value: Garden) {
        this._garden = value;
    }

    get data(): string {
        return `https://${environment.HOSTNAME}/gardens/${this._garden.id}`;
    }

    @Input()
    set size(value: number) {
        this._size = value;
    }

    get size(): number {
        return this._size;
    }

    @Input()
    set color(value: string) {
        this._color = value;
    }

    get color(): string {
        return this._color;
    }

    @Input()
    set clickable(value: boolean) {
        this._clickable = value;
    }

    ngOnInit(): void {
        this._themeSubscription = this._themeService.isDarkObservable.subscribe(() => this._onMouseOut());
    }

    ngOnDestroy(): void {
        this._themeSubscription?.unsubscribe();
    }

    private _onMouseOver(): void {
        if (this._clickable) {
            this._color = this._themeService.isDark
                ? GardenTagComponent.TAG_FOREGROUND_ACTIVE_DARK
                : GardenTagComponent.TAG_FOREGROUND_ACTIVE;
        }
    }

    private _onMouseOut(): void {
        if (this._clickable) {
            this._color = this._themeService.isDark
                ? GardenTagComponent.TAG_FOREGROUND_INACTIVE_DARK
                : GardenTagComponent.TAG_FOREGROUND_INACTIVE;
        }
    }
}
