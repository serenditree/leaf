import {AbstractSeed} from './abstract-seed';

/**
 * How a new seed relates to the existing seed or garden it is created from. Part of the route
 * (`/seed/:relation/:id`), so the parent survives reloads and the sign-in redirect.
 */
export enum SeedRelation {
    BRANCH = 'branch',
    GARDEN = 'garden',
    TRAIL = 'trail'
}

export interface SeedParent {
    seed: AbstractSeed;
    relation: SeedRelation;
}

export function seedParentLink(relation: SeedRelation, id: string): string {
    return `/seed/${relation}/${id}`;
}
