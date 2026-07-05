import { User, Action, Resource, PermissionMatrix } from "../types";

export function canUser(
  _user: User,
  _action: Action,
  _resource: Resource,
  _matrix: PermissionMatrix,
): boolean {
  // Permission logic will be implemented in REQ-003
  return false;
}
