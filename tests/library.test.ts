import { describe, expect, it } from "vitest";

import { createPermissionMatrix, canUser, authorize } from "../src";

describe("RBAC Library", () => {
  it("should export createPermissionMatrix", () => {
    expect(createPermissionMatrix).toBeDefined();
  });

  it("should export canUser", () => {
    expect(canUser).toBeDefined();
  });

  it("should export authorize", () => {
    expect(authorize).toBeDefined();
  });
});
