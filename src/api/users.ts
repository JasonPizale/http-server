import { type Request, type Response } from "express";
import { createUser } from "../db/queries/users.js";

export async function handlerUsers(req: Request, res: Response) {
    const email = req.body.email;
    const user = await createUser({ email });
    if (!user) {
        return res.status(409).json({
            error: "User already exists"
        });
    }

    return res.status(201).json(user);
}