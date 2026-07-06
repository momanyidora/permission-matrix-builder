import { describe, expect, it } from "vitest";

import { createPermissionMatrix, canUser } from "../src";

const matrix = createPermissionMatrix({
  admin: {
    article: {
      allow: ["create", "read", "update", "delete"],
    },
  },

  editor: {
    article: {
      allow: ["read", "update"],
    },
  },

  writer: {
    article: {
      allow: ["create"],
    },
  },
});

describe("canUser()", () => {
  it("allows a permitted action", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: ["admin"],
        },
        "delete",
        "article",
        matrix,
      ),
    ).toBe(true);
  });

  it("denies an action that is not allowed", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: ["writer"],
        },
        "delete",
        "article",
        matrix,
      ),
    ).toBe(false);
  });

  it("allows when one of many roles grants permission", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: ["writer", "editor"],
        },
        "update",
        "article",
        matrix,
      ),
    ).toBe(true);
  });

  it("works regardless of role order", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: ["editor", "writer"],
        },
        "update",
        "article",
        matrix,
      ),
    ).toBe(true);
  });

  it("accumulates permissions from multiple roles", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: ["writer", "editor"],
        },
        "create",
        "article",
        matrix,
      ),
    ).toBe(true);
  });

  it("denies users with unknown roles", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: ["guest"],
        },
        "read",
        "article",
        matrix,
      ),
    ).toBe(false);
  });

  it("denies users with no roles", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: [],
        },
        "read",
        "article",
        matrix,
      ),
    ).toBe(false);
  });
});
