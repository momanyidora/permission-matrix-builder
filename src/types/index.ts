export type Action = string;
export type Resource = string;

export interface User {
  id: string;
  roles: string[];
}

export interface ResourceInstance {
  ownerId: string;
}

export interface Rule {
  allow?: Action[];
  deny?: Action[];
  own?: Action[];
}

export interface RolePermissions {
  extends?: string[];

  [resource: string]: Rule | string[] | undefined;
}

export interface PermissionMatrix {
  [role: string]: RolePermissions;
}
