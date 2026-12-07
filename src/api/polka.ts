import { type Request, type Response } from "express";
import { upgradeUserToChirpyRed } from "../db/queries/users.js";
import { getAPIKey } from "../auth.js";
import { config } from "../config.js";

export async function handlerPolkaWebhook(req: Request, res: Response) {
    const apiKey = getAPIKey(req);
    if (apiKey !== config.api.polkaKey) {
        return res.status(401).json({ error: "Unauthorized" });
    }
    
    if (req.body.event !== "user.upgraded") {
        return res.status(204).send();
    }

    const userId = req.body.data.userId;
    const user = await upgradeUserToChirpyRed(userId);
    
    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    return res.status(204).send();
}