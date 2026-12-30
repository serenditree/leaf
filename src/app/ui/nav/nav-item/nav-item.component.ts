import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {IsActiveMatchOptions, RouterLinkActive, RouterLink} from '@angular/router';
import {NgClass} from '@angular/common';
import {MatIcon} from '@angular/material/icon';
import {MatMiniFabButton} from '@angular/material/button';

@Component({
    selector: 'st-nav-item',
    templateUrl: './nav-item.component.html',
    styleUrls: ['./nav-item.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLinkActive, RouterLink, NgClass, MatIcon, MatMiniFabButton]
})
export class NavItemComponent {
    private _text!: string;
    private _textUnderline!: false;
    private _icon!: string;
    private _iconRight!: string;
    private _iconOutlined = false;
    private _iconClassList!: string[];
    private _routerLink!: string | null;
    private _routerLinkActiveOptions: {exact: boolean} | IsActiveMatchOptions = {exact: true};
    private _disabled = false;
    private _active!: boolean;
    private _fab!: boolean;

    get text(): string {
        return this._text;
    }

    @Input()
    set text(value: string) {
        this._text = value;
    }

    get textUnderline(): false {
        return this._textUnderline;
    }

    @Input()
    set textUnderline(value: false) {
        this._textUnderline = value;
    }

    get icon(): string {
        return this._icon;
    }

    @Input()
    set icon(value: string) {
        this._icon = value;
    }

    get iconRight(): string {
        return this._iconRight;
    }

    @Input()
    set iconRight(value: string) {
        this._iconRight = value;
    }

    get iconOutlined(): boolean {
        return this._iconOutlined;
    }

    @Input()
    set iconOutlined(value: boolean) {
        this._iconOutlined = value;
    }

    get iconClassList(): string[] {
        return this._iconClassList;
    }

    @Input()
    set iconClassList(value: string[]) {
        this._iconClassList = value;
    }

    get routerLink(): string | null {
        return this._routerLink;
    }

    @Input()
    set routerLink(value: string | null) {
        this._routerLink = value;
    }

    get routerLinkActiveOptions(): {exact: boolean} | IsActiveMatchOptions {
        return this._routerLinkActiveOptions;
    }

    @Input()
    set routerLinkActiveOptions(value: {exact: boolean} | IsActiveMatchOptions) {
        this._routerLinkActiveOptions = value;
    }

    get disabled(): boolean {
        return this._disabled;
    }

    @Input()
    set disabled(value: boolean) {
        this._disabled = value;
    }

    get active(): boolean {
        return this._active;
    }

    @Input()
    set active(value: boolean) {
        this._active = value;
    }

    get fab(): boolean {
        return this._fab;
    }

    @Input()
    set fab(value: boolean) {
        this._fab = value;
    }
}
