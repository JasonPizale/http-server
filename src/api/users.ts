import { type Request, type Response } from "express";
import { createUser, getUserByEmail } from "../db/queries/users.js";
import { hashPassword, checkPasswordHash, makeJWT } from "../auth.js";
import { config } from "../config.js";

export async function handlerUsers(req: Request, res: Response) {
    const email = req.body.email;
    const password = req.body.password;
    const hashedPassword = await hashPassword(password);
    const user = await createUser({ email, hashedPassword });
    if (!user) {
        return res.status(409).json({
            error: "User already exists"
        });
    }

    const { hashedPassword: _, ...userResponse } = user;

return res.status(201).json(userResponse);
}

export async function handlerLogin(req: Request, res: Response) {
    const email = req.body.email;
    const password = req.body.password;

    const user = await getUserByEmail(email);

    if (!user) {
        return res.status(401).json({
            error: "incorrect email or password",
        });
    }

    const passwordMatches = await checkPasswordHash(password, user.hashedPassword);

    if (!passwordMatches) {
        return res.status(401).json({
            error: "incorrect email or password",
        });
    }

    const expiresInSeconds = Math.min(req.body.expiresInSeconds ?? 3600, 3600);

    const token = makeJWT(user.id, expiresInSeconds, config.auth.jwtSecret);

    const { hashedPassword: _, ...userResponse } = user;

    return res.status(200).json({
        ...userResponse,
        token,
    });
}