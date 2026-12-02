import { directoryOf, type User } from '../UsersPage/mockUsers.js';
import type { UserObjectData } from './UserPropertiesForm.js';

export function toUserObjectData(user: User): UserObjectData {
  const details = user.details;
  return {
    id: user.id,
    name: user.name,
    firstName: details.firstName,
    lastName: details.lastName,
    displayName: details.displayName,
    initials: details.initials,
    description: details.longDescription,
    login: details.login,
    directory: directoryOf(user),
    email: user.email,
    status: user.status,
    objectId: user.objectId,
    location: user.location,
  };
}
