import { useCallback } from 'react';
import { useRoute, type RouteName } from './router.js';

/** A group's address: its own page under Groups from the Flat view, otherwise its place in the Tree view. */
export function groupHref(flat: boolean, parentId: string, id: string): string {
  return flat ? `#/groups/${id}` : `#/tree/${parentId}/${id}`;
}

/** Pages of the Flat view, where a group opens as `#/groups/<id>` and the view stays Flat. */
const FLAT_ROUTES: RouteName[] = ['groups', 'groupDetail', 'userDetail'];

/** `groupHref` for the page being shown: Flat view pages link to the flat group page, Tree view pages to the tree one. */
export function useGroupHref(): (parentId: string, id: string) => string {
  const flat = FLAT_ROUTES.includes(useRoute().name);
  return useCallback((parentId, id) => groupHref(flat, parentId, id), [flat]);
}
