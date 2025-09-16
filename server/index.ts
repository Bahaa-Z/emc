// server/index.ts
import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import { createServer } from "http";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import "dotenv/config";

const app = express();
const httpServer = createServer(app);

app.set("trust proxy", 1);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(
  cors({
    origin:  [
            "http://localhost:5173",
            "http://0.0.0.0:3030",
            "http://localhost:3030",
            "http://127.0.0.1:3030",
                    ], 
    credentials: false, 
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

// API zuerst mounten
await registerRoutes(app);

// 404 für /api (damit der SPA-Catch-All es nicht schluckt)
app.use("/api", (_req: Request, res: Response) => {
  res.status(404).json({ message: "API route not found" });
});

// Fehler-Handler (4-Args!)
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ message: err.message || "Internal Server Error" });
});

// Dann Vite/Static
if (app.get("env") === "development") {
  await setupVite(app, httpServer);
} else {
  serveStatic(app);
}

const port = parseInt(process.env.PORT || "3030", 10);
httpServer.listen(port, "0.0.0.0", () => log(`serving on http://0.0.0.0:${port}`));