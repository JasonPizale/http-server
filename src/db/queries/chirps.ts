
import { db } from "../index.js";
import { chirps, type NewChirp } from "../schema.js";
import { asc, eq } from "drizzle-orm";

export async function createChirp(chirp: NewChirp) {
    return db.insert(chirps)
        .values(chirp)
        .returning();
}

export async function getChirps(authorId?: string) {
    if (authorId) {
        return db
            .select()
            .from(chirps)
            .where(eq(chirps.userId, authorId))
            .orderBy(asc(chirps.createdAt));
    }
    
    return db.select()
        .from(chirps)
        .orderBy(asc(chirps.createdAt));
}

export async function getChirp(id: string) {
    const [chirp] = await db.select()
        .from(chirps)
        .where(eq(chirps.id, id));

    return chirp;
}

export async function deleteChirp(id: string) {
    const [chirp] = await db
        .delete(chirps)
        .where(eq(chirps.id, id))
        .returning()

    return chirps;
}