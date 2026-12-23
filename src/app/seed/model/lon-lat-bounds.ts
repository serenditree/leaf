import {LonLat} from './lon-lat';

/**
 * Bounding box of a seed filter by its south-western and north-eastern corners, as expected by the backend.
 */
export class LonLatBounds {
    public southWest: LonLat;
    public northEast: LonLat;

    constructor(southWest: LonLat, northEast: LonLat) {
        this.southWest = southWest;
        this.northEast = northEast;
    }
}
