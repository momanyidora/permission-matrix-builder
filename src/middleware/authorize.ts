import { Request, Response, NextFunction } from "express";

export function authorize(_action: string, _resource: string) {
  return (_req: Request, _res: Response, next: NextFunction) => {
    // Permission checking will be added later
    next();
  };
}
