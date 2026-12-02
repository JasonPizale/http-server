import { db } from "../index.js";
import { refreshTokens, users } from "../schema.js";
import { eq, isNull } from "drizzle-orm";

export async function createRefreshToken(
    token: string,
    userId: string,
    expiresAt: Date,
) {
    const [refreshToken] = await db
        .insert(refreshTokens)
        .values({
            token,
            userId,
            expiresAt,
        })
        .returning();
}

export async function userForRefreshToken(token: string) {
    const [result] = await db
        .select({ user: users, refreshToken: refreshTokens })
        .from(refreshTokens)
        .innerJoin(users, eq(refreshTokens.userId, users.id))
        .where(eq(refreshTokens.token, token));

    return result;
}

export async function revokeRefreshToken(token: string) {
    await db
        .update(refreshTokens)
        .set({
            revokedAt: new Date(),
            updatedAt: new Date(),
        })
        .where(eq(refreshTokens.token, token));
}