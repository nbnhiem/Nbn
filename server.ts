
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory storage for analytics (In production, use a database)
  const analyticsLogs: any[] = [];

  // API Routes
  app.post("/api/analytics/event", (req, res) => {
    const event = {
      ...req.body,
      serverTimestamp: new Date().toISOString(),
      ip: req.ip
    };
    analyticsLogs.push(event);
    console.log("Analytics Event Received:", event.eventType, "from", event.studentId);
    res.json({ status: "ok" });
  });

  app.get("/api/analytics/logs", (req, res) => {
    // Basic protection: check for a secret query param or just return for now
    // In a real app, this would be behind admin auth
    res.json(analyticsLogs);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
