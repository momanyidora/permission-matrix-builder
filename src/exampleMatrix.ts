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
      allow: ["read", "update"],

      deny: ["delete"],
    },
  },

  writer: {
    article: {
      allow: ["create"],

      own: ["update"],
    },
  },
});
