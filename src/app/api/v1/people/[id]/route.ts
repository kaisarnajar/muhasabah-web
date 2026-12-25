import { deletePerson } from '@/features/debts/actions';
import { route } from '@/lib/api/route';
import { ownPerson, toPerson } from '../shared';

export const GET = route(async ({ user, id }) => toPerson(await ownPerson(id(), user.id)));

/** Also deletes all of the person's records. */
export const DELETE = route(async ({ user, id }) => {
  await ownPerson(id(), user.id);
  await deletePerson(id());
});
