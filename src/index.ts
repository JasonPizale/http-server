import express, { type Express, type Request, type Response } from "express";
import { handlerReadiness } from "./api/readiness.js";
import { middlewareErrorHandler, middlewareLogResponses, middlewareMetricsInc } from "./api/middleware.js";
import { handlerMetrics, handlerReset } from "./api/metrics.js";
import { config } from "./config.js";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { handlerUsers, handlerLogin, handlerRefresh, handlerRevoke, handlerUpdateUser } from "./api/users.js";
import { handlerCreateChirp, handlerGetChirps, handlerGetChirp, handlerDeleteChirp } from "./api/chirps.js";
import { handlerPolkaWebhook } from "./api/polka.js";

const migrationClient = postgres(config.db.url, { max: 1 });

await migrate(
    drizzle(migrationClient),
    config.db.migrationConfig
);

const app: Express = express();
app.use(express.json());
app.use(middlewareLogResponses);

const port = config.api.port;

app.get("/api/healthz",handlerReadiness);
app.post("/api/chirps", handlerCreateChirp);
app.get("/api/chirps", handlerGetChirps);
app.get("/api/chirps/:chirpId", handlerGetChirp);
app.delete("/api/chirps/:chirpId", handlerDeleteChirp);
app.post("/api/users", handlerUsers);
app.put("/api/users", handlerUpdateUser);
app.post("/api/login", handlerLogin);
app.post("/api/polka/webhooks", handlerPolkaWebhook);
app.post("/api/refresh", handlerRefresh);
app.post("/api/revoke", handlerRevoke);
app.get("/admin/metrics", handlerMetrics);
app.post("/admin/reset", handlerReset);
app.use("/app", middlewareMetricsInc);
app.use("/app", express.static("./src/app"));
app.use(middlewareErrorHandler);

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});