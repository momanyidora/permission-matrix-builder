import express from "express"
import { authorize } from "./middleware/authorize";
import { matrix } from "./exampleMatrix";





const app = express();

app.use(express.json());

app.use((req, _res, next) => {
    req.user = {
        id: "1",
        roles: ["editor"],
 };

next();


});

app.put(
    "article/:id",

    authorize(
        "update",
        "article",

        matrix,
        () => ({
            ownerId: "1",
        })
    ),
    (_req, res) => {
        res.json({
            success: true
        });
    },
);

app.listen(3000, ()=> {
    console.log("Ser running")
})


