import { describe, expect, it } from "vitest";

import { createPermissionMatrix } from "../src";

describe("Permission Matrix", () => {
  it("accepts a valid matrix", () => {
    const matrix = createPermissionMatrix({
      admin: {
        article: {
          allow: ["*"],
        },
      },
    });

    expect(matrix).toBeDefined();
  });

  it("throws if matrix is missing", () => {
    expect(() => createPermissionMatrix(undefined as any)).toThrow();
  });

  it("throws when allow is not an array", () => {
    expect(() =>
      createPermissionMatrix({
        admin: {
          article: {
            allow: "create" as any,
          },
        },
      }),
    ).toThrow();
  });

  it("throws when deny is not an array", () => {
    expect(() =>
      createPermissionMatrix({
        admin: {
          article: {
            deny: "delete" as any,
          },
        },
      }),
    ).toThrow();
  });

  it("throws when own is not an array", () => {
    expect(() =>
      createPermissionMatrix({
        writer: {
          article: {
            own: "update" as any,
          },
        },
      }),
    ).toThrow();
  });
});
 