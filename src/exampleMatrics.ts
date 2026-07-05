import { createPermissionMatrix } from "./matrix/createPermissionMatrix";

export const matrix = createPermissionMatrix({
  admin: {
    article: {
      allow: ["*"],
    },

    user: {
      allow: ["*"],
    },
  },

  editor: {
    article: {
      allow: ["create", "read", "update"],

      deny: ["delete"],
    },
  },

  writer: {
    article: {
      allow: ["create", "read"],

      own: ["update"],
    },
  },

  reader: {
    article: {
      allow: ["read"],
    },
  },
});
