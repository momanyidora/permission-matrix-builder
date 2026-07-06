import type { PermissionMatrix } from "../types";

export function createPermissionMatrix(
  matrix: PermissionMatrix,
): PermissionMatrix {
  if (!matrix || typeof matrix !== "object") {
    throw new Error("Permission matrix must be an object.");
  }

  for (const role in matrix) {
    const resources = matrix[role];

    if (!resources || typeof resources !== "object") {
      throw new Error(`Role "${role}" must contain resources.`);
    }

    for (const resource in resources) {
      const rule = resources[resource];

      if (typeof rule !== "object") {
        throw new Error(`Invalid rule for "${role}" on "${resource}".`);
      }

      if (rule.allow && !Array.isArray(rule.allow)) {
        throw new Error(`"allow" must be an array in role "${role}".`);
      }

      if (rule.deny && !Array.isArray(rule.deny)) {
        throw new Error(`"deny" must be an array in role "${role}".`);
      }

      if (rule.own && !Array.isArray(rule.own)) {
        throw new Error(`"own" must be an array in role "${role}".`);
      }
    }
  }

  return matrix;
}
