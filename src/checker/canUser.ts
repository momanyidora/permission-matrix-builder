import type {
  User,
  Action,
  Resource,
  PermissionMatrix,
  ResourceInstance,
  Rule,
} from "../types";

export function canUser(
  user: User,
  action: Action,
  resource: Resource,
  matrix: PermissionMatrix,
  resourceInstance?: ResourceInstance,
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

    const rule = permissions[resource] as
      | {
          allow?: string[];
          deny?: string[];
          own?: string[];
        }
      | undefined;
    if (!rule) {
      continue;
    }

    // Deny always win
    if (rule.deny?.includes(action)) {
      return false;
    }

    // Wildcard allows every action.
    if (rule.allow?.includes("*")) {
      allowed = true;
    }

    // Explicit allow.
    if (rule.allow?.includes(action)) {
      allowed = true;
    }

    if (
      rule.own?.includes(action) &&
      resourceInstance &&
      resourceInstance.ownerId === user.id
    ) {
      allowed = true;
    }
  }

  return allowed;
}
