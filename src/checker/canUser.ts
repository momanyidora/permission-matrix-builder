import type { User, Action, Resource, PermissionMatrix } from "../types";

 export function canUser(
  user: User,
  action: Action,
  resource: Resource,
  matrix: PermissionMatrix,
): boolean {
  // No roles → deny
  if (!user.roles.length) {
    return false;
  }

  for (const role of user.roles) {
    const permissions = matrix[role];

    if (!permissions) {
      continue;
    }

    const rule = permissions[resource];

    if (!rule) {
      continue;
    }

    if (rule.allow?.includes(action)) {
      return true;
    }
  }

  // Default deny
  return false;
}
