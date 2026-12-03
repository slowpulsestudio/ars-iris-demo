import { useMemo, useSyncExternalStore } from 'react';
import type { DirectoryObject } from './directoryData.js';
import { useDirectoryGroups } from './directoryStore.js';
import { hash } from './sampleData.js';

/** Session-only sample memberships, referring to the same groups as the directory. */
const lists = new Map<string, string[]>();
const listeners = new Set<() => void>();

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function listFor(userId: string, groups: DirectoryObject[]): string[] {
  let list = lists.get(userId);
  if (!list) {
    const first = groups.length ? hash(userId) % groups.length : 0;
    list = groups.length > 1
      ? [groups[first].id, groups[(first + 1 + (hash(`${userId}:second`) % (groups.length - 1))) % groups.length].id]
      : groups.map((group) => group.id);
    lists.set(userId, list);
  }
  return list;
}

/** Memberships resolve to the current directory objects, including after a rename or move. */
export function useUserMemberships(userId: string): DirectoryObject[] {
  const groups = useDirectoryGroups();
  const ids = useSyncExternalStore(subscribe, () => listFor(userId, groups));
  return useMemo(() => {
    const byId = new Map(groups.map((group) => [group.id, group]));
    return ids.map((id) => byId.get(id)).filter((group): group is DirectoryObject => group !== undefined);
  }, [groups, ids]);
}

/** Adds directory groups to a user's memberships. */
export function addUserMemberships(userId: string, groupIds: string[]): void {
  const list = lists.get(userId);
  if (!list) throw new Error(`Memberships not initialized for user ${userId}`);
  const have = new Set(list);
  const added = [...new Set(groupIds)].filter((id) => !have.has(id));
  if (added.length === 0) return;
  lists.set(userId, [...list, ...added]);
  listeners.forEach((cb) => cb());
}

/** Takes a group out of a user's memberships and returns a function that restores it. */
export function removeUserMembership(userId: string, groupId: string): () => void {
  const list = lists.get(userId);
  if (!list) throw new Error(`Memberships not initialized for user ${userId}`);
  const at = list.indexOf(groupId);
  if (at < 0) throw new Error(`Membership ${groupId} not found for user ${userId}`);
  lists.set(userId, list.filter((id) => id !== groupId));
  listeners.forEach((cb) => cb());
  return () => {
    const now = lists.get(userId);
    if (!now) throw new Error(`Memberships not initialized for user ${userId}`);
    if (now.includes(groupId)) return;
    lists.set(userId, [...now.slice(0, at), groupId, ...now.slice(at)]);
    listeners.forEach((cb) => cb());
  };
}
