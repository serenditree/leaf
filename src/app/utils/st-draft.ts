import {AbstractControl, FormArray} from '@angular/forms';

interface Draft {
    userId: number | null;
    value: unknown;
}

/**
 * Storage for unsent form drafts (see `StDraftDirective`). Drafts live in `sessionStorage`: they survive reloads and
 * the sign-in redirect, are scoped to the tab and are gone when it closes.
 */
export class StDraft {
    private static readonly PREFIX = 'st-draft:';
    private static readonly ITEM_FACTORIES = new WeakMap<FormArray, () => AbstractControl>();

    public static save(key: string, userId: number | null, value: unknown): void {
        try {
            sessionStorage.setItem(StDraft.PREFIX + key, JSON.stringify({userId, value} satisfies Draft));
        } catch (error) {
            console.warn(`Could not save draft ${key}:`, error);
        }
    }

    public static load(key: string, userId: number | null): unknown {
        const item = sessionStorage.getItem(StDraft.PREFIX + key);
        let value: unknown = null;

        if (item !== null) {
            try {
                const draft = JSON.parse(item) as Draft;
                if (draft.userId === userId) {
                    value = draft.value;
                } else {
                    StDraft.clear(key);
                }
            } catch (error) {
                console.warn(`Discarding unreadable draft ${key}:`, error);
                StDraft.clear(key);
            }
        }

        return value;
    }

    public static clear(key: string): void {
        sessionStorage.removeItem(StDraft.PREFIX + key);
    }

    public static clearAll(): void {
        for (let i = sessionStorage.length - 1; i >= 0; i--) {
            const key = sessionStorage.key(i);
            if (key?.startsWith(StDraft.PREFIX)) {
                sessionStorage.removeItem(key);
            }
        }
    }

    /**
     * Tells the draft restore how to create an empty item of a `FormArray`, including its validators. The restore
     * then fills the item with the stored value. Register it where the array's items are created.
     */
    public static registerItemFactory(array: FormArray, factory: () => AbstractControl): void {
        StDraft.ITEM_FACTORIES.set(array, factory);
    }

    public static itemFactory(array: FormArray): (() => AbstractControl) | undefined {
        return StDraft.ITEM_FACTORIES.get(array);
    }
}
