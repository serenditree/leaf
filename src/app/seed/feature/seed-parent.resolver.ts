import {AbstractSeed} from '../model/abstract-seed';
import {GardenService} from '../../garden/service/garden.service';
import {MessageService} from '../../ui/message/service/message.service';
import {MaybeAsync, RedirectCommand, ResolveFn, Router} from '@angular/router';
import {SeedParent, SeedRelation} from '../model/seed-parent';
import {SeedService} from '../service/seed.service';
import {inject} from '@angular/core';
import {catchError, map} from 'rxjs/operators';
import {Observable, of} from 'rxjs';

/**
 * Resolves the parent of a new seed from `/seed/:relation/:id`. Uses the seed handed over in the navigation state if
 * there is one, and fetches it otherwise (reload, sign-in redirect, shared link).
 */
export const seedParentResolver: ResolveFn<SeedParent> = (route) => {
    const router = inject(Router);
    const messageService = inject(MessageService);
    const relation = route.paramMap.get('relation') as SeedRelation;
    const id = route.paramMap.get('id')!;
    const handedOver = router.currentNavigation()?.extras.state?.['seed'] as AbstractSeed | undefined;

    let resolved: MaybeAsync<SeedParent | RedirectCommand>;

    if (!Object.values(SeedRelation).includes(relation)) {
        messageService.error('Sorry, unknown kind of seed');
        resolved = new RedirectCommand(router.parseUrl('/seeds'));
    } else if (handedOver?.id === id) {
        resolved = {seed: handedOver, relation};
    } else {
        const parent: Observable<AbstractSeed> = relation === SeedRelation.GARDEN
            ? inject(GardenService).retrieveByIdObservable(id)
            : inject(SeedService).retrieveByIdObservable(id);

        resolved = parent.pipe(
            map((seed): SeedParent => ({seed, relation})),
            catchError((error) => {
                console.error(`Could not retrieve parent ${relation} ${id}`, error);
                messageService.error(
                    `Sorry, could not find the ${relation === SeedRelation.GARDEN ? 'garden' : 'seed'}`
                );
                return of(new RedirectCommand(router.parseUrl('/seeds')));
            })
        );
    }

    return resolved;
};
