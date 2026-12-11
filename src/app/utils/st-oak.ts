import {AbstractControl, UntypedFormArray, UntypedFormControl, UntypedFormGroup, ValidatorFn, ValidationErrors} from '@angular/forms';

/**
 * Collection of validators and other validation concerns. Oak or nut...
 */
export class StOak {

    // Keep the password check in line with OakPassword in branch.
    private static readonly MIN_ENTROPY = 65;
    // Shortest repeat of an earlier part that counts as predictable.
    private static readonly MIN_REPEAT = 3;
    // Largest step between characters that continues a run, e.g. abc (1), 2468 (2) or zyx (-1).
    private static readonly MAX_STEP = 5;
    // How far back repeats are searched.
    private static readonly REPEAT_WINDOW = 64;

    /**
     * Validator that checks if two fields are identical.
     * @param {string | number} field1 Name or index a field
     * @param {string | number} field2 Name or index of a fild
     * @returns function(formGroup: FormGroup): {[key: string]: any}
     */
    public static identical(field1: string | number, field2: string | number): ValidatorFn {

        return (control: AbstractControl): ValidationErrors | null => {
            const formGroup = control as UntypedFormGroup;
            let identical = true;
            if (formGroup.controls[field1].value !== formGroup.controls[field2].value) {
                formGroup.controls[field2].setErrors({identical: true});
                identical = false;
            }

            return identical ? null : {identical: true};
        };
    }

    /**
     * Validator that evaluates password entropy. Characters count as random from the classes the password uses, but
     * only those that cannot be predicted from the ones before: repeats of an earlier part (aaaa, Aa1!Aa1!) and runs
     * with a constant step (abc, 321, 2468) are left out.
     * @returns function(formControl: AbstractControl): {[key: string]: any}
     */
    public static entropy(): ValidatorFn {

        return (formControl: AbstractControl): ValidationErrors | null => {
            const password: string = formControl.value ?? '';
            let entropy = 0;

            if (password.length > 0) {
                let pool = 0;
                if (/[a-z]/.test(password)) {
                    pool += 26;
                }
                if (/[A-Z]/.test(password)) {
                    pool += 26;
                }
                if (/\d/.test(password)) {
                    pool += 10;
                }
                if (/[^a-zA-Z\d]/.test(password)) {
                    pool += 33;
                }
                entropy = StOak._effectiveLength(password) * Math.log2(pool);
            }

            return entropy < StOak.MIN_ENTROPY ? {entropy: entropy} : null;
        };
    }

    /**
     * Validator that searches HTML elements.
     * @returns function(formControl: AbstractControl): {[key: string]: any}
     */
    public static html(): ValidatorFn {

        return (formControl: AbstractControl): ValidationErrors | null => {
            const text = formControl.value;

            return /<.+>/.test(text) ? {html: true} : null;
        };
    }

    /**
     * Touches everything... and triggers validation feedback.
     * @param {FormGroup | FormArray} control FormGroup or FormArray to be touched
     */
    public static touch(control: UntypedFormGroup | UntypedFormArray): void {
        control.markAsTouched();
        for (const i in control.controls) {
            const c = (control.controls as any)[i] as AbstractControl;
            if (c instanceof UntypedFormControl) {
                c.markAsTouched();
            } else {
                StOak.touch(c as UntypedFormGroup | UntypedFormArray);
            }
        }
    }

    /**
     * Null-safe blank string test.
     * @param {string} string String to test.
     * @returns {boolean}
     */
    public static isNotBlank(string: string | null): boolean {
        return string != null && string.trim().length > 0;
    }

    /**
     * Null-safe blank string test.
     * @param {string} string String to test.
     * @returns {boolean}
     */
    public static isBlank(string: string | null): boolean {
        return string == null || string.trim().length === 0;
    }

    /**
     * Counts the characters that cannot be predicted from the ones before. A repeat of an earlier part counts as one.
     * @param {string} text Non-empty password.
     * @returns {number}
     */
    private static _effectiveLength(text: string): number {
        let count = 0;
        let index = 0;
        while (index < text.length) {
            if (StOak._continuesRun(text, index)) {
                index++;
            } else {
                const repeat = StOak._repeatLength(text, index);
                count++;
                index += repeat >= StOak.MIN_REPEAT ? repeat : 1;
            }
        }

        return count;
    }

    /**
     * Checks if a character continues the step between the two before it, e.g. the c in abc.
     * @param {string} text Password.
     * @param {number} index Position of the character.
     * @returns {boolean}
     */
    private static _continuesRun(text: string, index: number): boolean {
        let run = false;
        if (index >= 2) {
            const step = text.charCodeAt(index) - text.charCodeAt(index - 1);
            run = step === text.charCodeAt(index - 1) - text.charCodeAt(index - 2) && Math.abs(step) <= StOak.MAX_STEP;
        }

        return run;
    }

    /**
     * Finds the longest repeat of an earlier part that starts at a position. It may overlap itself, as in aaaa.
     * @param {string} text Password.
     * @param {number} index Position where the repeat starts.
     * @returns {number}
     */
    private static _repeatLength(text: string, index: number): number {
        let longest = 0;
        for (let from = Math.max(0, index - StOak.REPEAT_WINDOW); from < index; from++) {
            let length = 0;
            while (index + length < text.length && text[from + length] === text[index + length]) {
                length++;
            }
            longest = Math.max(longest, length);
        }

        return longest;
    }
}
