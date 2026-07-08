import type { PermissionMatrix, RolePermissions } from "../types";

export function createPermissionMatrix(
  matrix: PermissionMatrix,
): PermissionMatrix {


  if (!matrix || typeof matrix !== "object") {
    throw new Error("Permission matrix must be an object.");
  }

  for (const role in matrix) {
    const permissions = matrix[role];

    if (!permissions || typeof permissions !== "object") {
      throw new Error(`Role "${role}" must be an object.`);
    }

    for (const resource in permissions) {
      if (resource === "extends") continue;

      const rule = (permissions as any)[resource];

      if (!rule || typeof rule !== "object") {
        throw new Error(`Invalid rule for "${role}" on "${resource}".`);
      }

      if (rule.allow !== undefined && !Array.isArray(rule.allow)) {
        throw new Error(`"allow" must be an array in role "${role}".`);
      }

      if (rule.deny !== undefined && !Array.isArray(rule.deny)) {
        throw new Error(`"deny" must be an array in role "${role}".`);
      }

      if (rule.own !== undefined && !Array.isArray(rule.own)) {
        throw new Error(`"own" must be an array in role "${role}".`);
      }
    }
  }



  const resolved: PermissionMatrix = {};

  function resolveRole(
    role: string,
    visiting = new Set<string>(),
  ): RolePermissions {
    if (resolved[role]) {
      return resolved[role];
    }

    const current = matrix[role];

    if (!current) {
      throw new Error(`Unknown role "${role}".`);
    }

    if (visiting.has(role)) {
      throw new Error(
        `Circular inheritance detected: ${[...visiting, role].join(" -> ")}`,
      );
    }

    visiting.add(role);

    let merged: RolePermissions = {};

    const parents = current.extends ?? [];

    for (const parent of parents) {
      const parentRules = resolveRole(parent, new Set(visiting));

      merged = {
        ...merged,
        ...parentRules,
      };
    }

    for (const key in current) {
      if (key === "extends") {
        continue;
      }

      const currentRule = current[key] as any;
      const parentRule = merged[key] as any;

      merged[key] = {
        allow: [...(parentRule?.allow ?? []), ...(currentRule?.allow ?? [])],
        deny: [...(parentRule?.deny ?? []), ...(currentRule?.deny ?? [])],
        own: [...(parentRule?.own ?? []), ...(currentRule?.own ?? [])],
      };
    }

    resolved[role] = merged;

    return merged;
  }

  for (const role in matrix) {
    resolveRole(role);
  }

  return resolved;
}
