import type { User, Action, Resource, PermissionMatrix } from "../types";

export function canUser(
  user: User,
  action: Action,
  resource: Resource,
  matrix: PermissionMatrix,
): boolean {
  if (user.roles.length === 0) {
    return false;
  }

  let allowed = false;

  for (const role of user.roles) {
    const permissions = matrix[role];

    if (!permissions) {
      continue;
    }

    const rule = permissions[resource];

    if (!rule) {
      continue;
    }

    // REQ-006
    // Explicit deny always wins.
    if (rule.deny?.includes(action)) {
      return false;
    }

    // REQ-005
    // Wildcard allows every action.
    if (rule.allow?.includes("*")) {
      allowed = true;
    }

    // Explicit allow.
    if (rule.allow?.includes(action)) {
      allowed = true;
    }
  }

  return allowed;
}
