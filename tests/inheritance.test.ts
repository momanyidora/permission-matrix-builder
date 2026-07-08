import { describe, expect, it } from "vitest";
import { createPermissionMatrix, canUser } from "../src";

describe("Role Inheritance", () => {
  it("inherits parent permissions", () => {
    const matrix = createPermissionMatrix({
      reader: {
        article: {
          allow: ["read"],
        },
      },

      editor: {
        extends: ["reader"],
        article: {
          allow: ["update"],
        },
      },
    });

    expect(
      canUser({ id: "1", roles: ["editor"] }, "read", "article", matrix),
    ).toBe(true);
  });

  it("supports multi-level inheritance", () => {
    const matrix = createPermissionMatrix({
      reader: {
        article: {
          allow: ["read"],
        },
      },

      editor: {
        extends: ["reader"],
      },

      admin: {
        extends: ["editor"],
      },
    });

    expect(
      canUser({ id: "1", roles: ["admin"] }, "read", "article", matrix),
    ).toBe(true);
  });

  it("rejects self inheritance", () => {
    expect(() =>
      createPermissionMatrix({
        admin: {
          extends: ["admin"],
        },
      }),
    ).toThrow();
  });

  it("rejects circular inheritance", () => {
    expect(() =>
      createPermissionMatrix({
        admin: {
          extends: ["editor"],
        },

        editor: {
          extends: ["admin"],
        },
      }),
    ).toThrow();
  });

  it("child rules override inherited rules", () => {
    const matrix = createPermissionMatrix({
      reader: {
        article: {
          allow: ["read"],
        },
      },

      editor: {
        extends: ["reader"],
        article: {
          allow: ["update"],
        },
      },
    });

    expect(
      canUser({ id: "1", roles: ["editor"] }, "update", "article", matrix),
    ).toBe(true);
  });
});
