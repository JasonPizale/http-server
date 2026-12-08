import { type Request, type Response } from "express";
import { getBearerToken, validateJWT } from "../auth.js";
import { config } from "../config.js";
import { createChirp, getChirps, getChirp, deleteChirp } from "../db/queries/chirps.js";
import { BadRequestError, UnauthorizedError, ForbiddenError } from "./errors.js";

export async function handlerCreateChirp(req: Request, res: Response) {
    const body = req.body.body;
    let userId: string;
    try {
        const token = getBearerToken(req);
        userId = validateJWT(token, config.auth.jwtSecret);
    } catch {
        throw new UnauthorizedError("Invalid or missing token");
    }
    if (typeof body !== "string") {
        throw new BadRequestError("Invalid chirp body");
    }
    if (body.length > 140) {
        throw new BadRequestError("Chirp is too long. Max length is 140");
    }   
    const profaneWords = ["kerfuffle", "sharbert", "fornax"];
    const words = body.split(" ");
    const cleanedWords = words.map((word) => {
        if (profaneWords.includes(word.toLowerCase())) {
            return "****";
        }
    return word;
    });
    const cleanedBody = cleanedWords.join(" ");
    const [chirp] = await createChirp({
        body: cleanedBody,
        userId: userId,
    });
    return res.status(201).json(chirp);
}

export async function handlerGetChirps(req: Request, res: Response) {
    let authorId = "";
    const authorIdQuery = req.query.authorId;

    if (typeof authorIdQuery === "string") {
        authorId = authorIdQuery;
    }

    const chirps = await getChirps(authorId || undefined);

    let sort = "asc";
    const sortQuery = req.query.sort;

    if (typeof sortQuery === "string") {
        sort = sortQuery;
    }

    chirps.sort((a, b) => {
        if (sort === "desc") {
            return b.createdAt.getTime() - a.createdAt.getTime();
        }

        return a.createdAt.getTime() - b.createdAt.getTime();
    });

    return res.status(200).json(chirps);
}

export async function handlerGetChirp(req: Request, res: Response) {
    const chirpId = req.params.chirpId;

    if (typeof chirpId !== "string") {
      throw new BadRequestError("Invalid chirp ID");
    }
    const chirp = await getChirp(chirpId);

    if (!chirp) {
        return res.status(404).json({ error: "Chirp not found" });
    }

    return res.status(200).json(chirp);
}

export async function handlerDeleteChirp(req: Request, res: Response) {
    let userId: string;

    try {
        const token = getBearerToken(req);
        userId = validateJWT(token, config.auth.jwtSecret);
    } catch {
        throw new UnauthorizedError("Invalid or missing token");
    }

    const chirpId = req.params.chirpId;

    if (typeof chirpId !== "string") {
        throw new BadRequestError("Invalid chirp ID");
    }

    const chirp = await getChirp(chirpId);

    if (!chirp) {
        return res.status(404).json({ error: "Chirp not found" });
    }

    if (chirp.userId !== userId) {
        throw new ForbiddenError("You are not authorized to delete this chirp");
    }

    await deleteChirp(chirpId);

    return res.status(204).send();
}