import { loadEnvConfig } from "@next/env";
import express from "express";
import next from "next";
import { registerUploadRoute } from "./server/upload-route";

const dev = process.env.NODE_ENV !== "production";
loadEnvConfig(process.cwd(), dev);

const port = Number(process.env.PORT || "3000");
const nextApp = next({ dev, port });
const handleNextRequest = nextApp.getRequestHandler();

async function startServer(): Promise<void> {
    console.log("MongoDB URI exists:", Boolean(process.env.MONGODB_URI));
    console.log("MongoDB DB name:", process.env.MONGODB_DB_NAME);
    await nextApp.prepare();

    const server = express();
    server.disable("x-powered-by");

    registerUploadRoute(server);

    server.use((req, res) => {
        void handleNextRequest(req, res);
    });

    server.listen(port, () => {
        console.log(`Classroom app: http://localhost:${port}`);
        console.log("Upload endpoint: POST /api/upload (Express + Multer)");
    });
}

startServer().catch((error: unknown) => {
  console.error("Unable to start server:", error);
  process.exitCode = 1;
});
