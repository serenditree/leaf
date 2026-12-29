export class UiResponse {
    public code: number;
    public text: string;
    public data: unknown;

    constructor(code: number, text: string, data?: unknown) {
        this.code = code;
        this.text = text;
        this.data = data;
    }

    public ok(): boolean {
        return !!this.code && this.code === 200;
    }
}
