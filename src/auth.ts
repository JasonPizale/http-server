import argon2 from "argon2";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { BadRequestError, UnauthorizedError } from "./api/errors.js";
import { type Request } from "express";
import { randomBytes } from "crypto";

export async function hashPassword(password: string): Promise<string> {
    return argon2.hash(password);
}

export async function checkPasswordHash(password: string, hash: string): Promise<boolean> {
    return argon2.verify(hash, password);
}

type payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;

export function makeJWT(userID: string, expiresIn: number, secret: string): string {
    const iat = Math.floor(Date.now() / 1000);

    const claims: payload = {
        iss: "chirpy",
        sub: userID,
        iat: iat,
        exp: iat + expiresIn,
    };

    return jwt.sign(claims, secret);
}

export function validateJWT(tokenString: string, secret: string): string {
    const decoded = jwt.verify(tokenString, secret);

    if (typeof decoded === "string" || typeof decoded.sub !== "string") {
        throw new Error("Invalid token");
    }

    return decoded.sub;
}

export function extractBearerToken(authorization: string | undefined): string {
    if (!authorization) {
        throw new BadRequestError("Missing authorization header");
    }

    const parts = authorization.split(" ");

    if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1].trim()) {
        throw new BadRequestError("Invalid authorization header");
    }

    return parts[1].trim();
}

export function getBearerToken(req: Request): string {
    const authorization = req.get("Authorization");
    return extractBearerToken(authorization);
}

export function makeRefreshToken(): string {
    return randomBytes(32).toString("hex");
}

export function getAPIKey(req: Request): string {
    const authorization = req.get("Authorization");

    if (!authorization) {
        throw new UnauthorizedError("Missing authorization header");
    }

    const parts = authorization.split(" ");

    if (
        !parts ||
        parts.length !== 2 ||
        parts[0] !== "ApiKey" ||
        !parts[1]?.trim()
    ) {
        throw new UnauthorizedError("Invalid authorization header");
    }

    return parts[1].trim();

}