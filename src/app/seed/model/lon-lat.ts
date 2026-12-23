/**
 * Location of a seed or garden, as stored by the backend.
 */
export class LonLat {
    public lon: number;
    public lat: number;

    constructor(lon: number, lat: number) {
        this.lon = lon;
        this.lat = lat;
    }
}
