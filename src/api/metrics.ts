import { type Request, type Response } from "express";
import { config } from "../config.js";

export function handlerMetrics(req: Request, res: Response) {
    res.set("Content-Type", "text/html; charset=utf-8");
    res.send(`
        <html>
            <body>
                <h1>Welcome, Chirpy Admin</h1>
                <p>Chirpy has been visited ${config.api.fileserverHits} times!</p>
                </body>
        </html>
    `);
}

export function handlerReset(req: Request, res: Response) {
    res.set("Content-Type", "text/plain; charset=utf-8");
    config.api.fileserverHits = 0;
    res.send("Metrics reset");
}