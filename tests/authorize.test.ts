import { describe, expect, vi, it } from "vitest";
import { createPermissionMatrix } from "../src/matrix/createPermissionMatrix";

import { authorize } from "../src/middleware/authorize";




const matrix = createPermissionMatrix({
    admin: {
        article: {
            allow: ["*"],
        },
    },
});

describe("authorize middleware", ()=> {
    it("calls next when user is allowed", ()=> {
        const req: any = {
            user: {
                id: "1",
                roles: ["admin"],
            }
        };

        const res: any = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        const next = vi.fn();

        authorize(
            "delete",
            "article",
            matrix,
    
        )(req, res, next);
        expect(next).toHaveBeenCalled();
    });

    it("return 403 when denied", () =>{
        const req: any = {
            user: {
                id: "1",
                roles: ["guest"],
            },
        };


        const res: any ={
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };


        const next = vi.fn();
        authorize(
            "delete",
            "article",
            matrix,

        )(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });


    it("returns 401 when no use exists", () => {
        const req: any = {};
        const res: any = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };


        const next = vi.fn();


        authorize(
           "read",
           "article",
            matrix,

        )(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
    });
})