import type { Request, Response, NextFunction } from "express";
import type { PermissionMatrix, ResourceInstance, User} from "../types/index";

import { canUser } from "../checker/canUser";


export function authorize(
  action: string,
  resource: string,
  matrix: PermissionMatrix,
  getResource?: (req: Request) => ResourceInstance,
){
  return (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const user = req.user as User;

    if(!user){
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

const resourceInstance = getResource
?getResource(req): undefined


    const allowed = canUser(
      user,
      action,
      resource,
      matrix,
      resourceInstance,
    );

    if(!allowed){
      return res.status(403).json({
        message: "Forbidden",
      });
    }
    next();
  };
}
