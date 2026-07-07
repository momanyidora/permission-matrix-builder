import { createPermissionMatrix } from "./matrix/createPermissionMatrix";

export const matrix = createPermissionMatrix({
  admin: {
    article: {
      allow: ["*"],
    },
  },

  editor: {
    article: {
      allow: ["update",],
      
      deny: ["delete",],

    },
  },

  writer: {
    article: {
      allow: ["create",],
      own: ["update",],
    }
  }
});
