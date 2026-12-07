import { type Request, type Response } from "express";
import { createUser, getUserByEmail, updateUser } from "../db/queries/users.js";
import { createRefreshToken, userForRefreshToken, revokeRefreshToken } from "../db/queries/refresh_tokens.js";
import { hashPassword, checkPasswordHash, makeJWT, makeRefreshToken, getBearerToken, validateJWT } from "../auth.js";
import { config } from "../config.js";
import { UnauthorizedError } from "./errors.js";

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

const token = makeJWT(user.id, 3600, config.auth.jwtSecret);

const refreshToken = makeRefreshToken();

const expiresAt = new Date(
    Date.now() + 60 * 24 * 60 * 60 * 1000
);

await createRefreshToken(refreshToken, user.id, expiresAt);

    const { hashedPassword: _, ...userResponse } = user;

    return res.status(200).json({
        ...userResponse,
        token,
        refreshToken,
});
}

export async function handlerRefresh(req: Request, res: Response) {
    const refreshToken = getBearerToken(req);
    const tokenData = await userForRefreshToken(refreshToken);

    if (
        !tokenData ||
        tokenData.refreshToken.expiresAt <= new Date() ||
        tokenData.refreshToken.revokedAt !== null
    ) {
        return res.status(401).json({
            error: "Invalid or expired refresh token",
        });
    }

    const token = makeJWT(
        tokenData.user.id,
        3600,
        config.auth.jwtSecret,
    );

    return res.status(200).json( { token });
}

export async function handlerRevoke(req: Request, res: Response) {
    const refreshToken = getBearerToken(req);

    await revokeRefreshToken(refreshToken);

    return res.status(204).send();
}

export async function handlerUpdateUser(req: Request, res: Response) {
    let userId: string;

    try {
        const token = getBearerToken(req);
        userId = validateJWT(token, config.auth.jwtSecret);
    } catch {
        throw new UnauthorizedError("Invalid or missing token");
    }

    const email = req.body.email;
    const password = req.body.password;

    const hashedPassword = await hashPassword(password);

    const user = await updateUser(userId, email, hashedPassword);

    const { hashedPassword: _, ...userResponse } = user;

    return res.status(200).json(userResponse);
}