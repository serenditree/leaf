export class Principal {
    public id: number;
    public username: string;
    public email: string | null;
    public password: string | null;

    constructor(id = 0,
                username = '',
                email: string | null = null,
                password: string | null = null) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = password;
    }
}
