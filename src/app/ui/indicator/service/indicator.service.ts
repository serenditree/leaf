import {BehaviorSubject, Observable} from 'rxjs';
import {Injectable} from '@angular/core';

@Injectable({providedIn: 'root'})
export class IndicatorService {

    private readonly _isVisibleSubject = new BehaviorSubject<boolean>(false);
    private _timeout?: ReturnType<typeof setTimeout>;

    get isVisibleObservable(): Observable<boolean> {
        return this._isVisibleSubject.asObservable();
    }

    public progressStart(): void {
        this._timeout = setTimeout(
            () => {
                this._isVisibleSubject.next(true);
            },
            700
        );

    }

    public progressEnd(): void {
        clearTimeout(this._timeout);
        this._isVisibleSubject.next(false);
    }

}
