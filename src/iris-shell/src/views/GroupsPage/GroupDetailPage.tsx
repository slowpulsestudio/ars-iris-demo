import { useDirectoryGroups } from '../../lib/directoryStore.js';
import { TreeDetailPage } from '../TreeView/TreeDetailPage.js';

export interface GroupDetailPageProps {
  groupId: string;
}

/**
 * GroupDetailPage — a group's page opened from the Flat view (#/groups/<id>). It is the same page as in the
 * Tree view, but Back, Previous and Next walk the Groups list and the Flat view stays selected.
 */
export function GroupDetailPage({ groupId }: GroupDetailPageProps) {
  const group = useDirectoryGroups().find((g) => g.id === groupId);
  return <TreeDetailPage nodeId={group?.parentId ?? ''} objectId={groupId} flat />;
}
