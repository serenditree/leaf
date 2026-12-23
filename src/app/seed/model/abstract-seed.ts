import {LonLat} from './lon-lat';

export class AbstractSeed {
    public id!: string;
    public created!: string;
    public modified!: string;
    public location!: LonLat;
    public title!: string;
    public text!: string;
    public username!: string;
    public userId!: number;
    public tags!: string[];
    public parentId!: string;
    public anonymous!: boolean;
}
