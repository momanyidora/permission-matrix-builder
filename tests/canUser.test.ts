import { describe, expect, it } from "vitest";

import { createPermissionMatrix, canUser } from "../src";

const matrix = createPermissionMatrix({
  admin: {
    article: {
      allow: ["*"],
    },
  },

  editor: {
    article: {
      allow: ["read", "update"],

      deny: ["delete"],
    },
  },

  writer: {
    article: {
      allow: ["create"],
    },
  },
});

describe("Wildcard and Deny Rules", () => {
  it("wildcard allows every action", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: ["admin"],
        },
        "publish",
        "article",
        matrix,
      ),
    ).toBe(true);
  });

  it("wildcard allows unknown actions", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: ["admin"],
        },
        "archive",
        "article",
        matrix,
      ),
    ).toBe(true);
  });

  it("explicit allow still works", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: ["editor"],
        },
        "read",
        "article",
        matrix,
      ),
    ).toBe(true);
  });

  it("deny overrides allow", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: ["editor"],
        },
        "delete",
        "article",
        matrix,
      ),
    ).toBe(false);
  });

  it("deny overrides wildcard from another role", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: ["admin", "editor"],
        },
        "delete",
        "article",
        matrix,
      ),
    ).toBe(false);
  });

  it("role order does not matter", () => {
    expect(
      canUser(
        {
          id: "1",
          roles: ["editor", "admin"],
        },
        "delete",
        "article",
        matrix,
      ),
    ).toBe(false);
  });

  it("default deny still works", () => {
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
});
