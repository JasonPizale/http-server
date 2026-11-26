
import { type Request, type Response } from "express";
import { BadRequestError } from "./errors.js";
import { createChirp, getChirps, getChirp } from "../db/queries/chirps.js";

export async function handlerCreateChirp(req: Request, res: Response) {
    const body = req.body.body;
    const userId = req.body.userId;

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
    const chirps = await getChirps();
    return res.status(200).json(chirps);
}

export async function handlerGetChirp(req: Request, res: Response) {
    const chirpId = req.params.chirpId as string;
    const chirp = await getChirp(chirpId);

    if (!chirp) {
        return res.status(404).json({
            error: "Chirp not found"
        });
    }

    return res.status(200).json(chirp);
}