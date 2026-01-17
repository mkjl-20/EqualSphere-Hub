import 'dotenv/config';
import express from "express";
import { createServer, type Server } from "http";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs/promises";
import { registerRoutes } from "./routes.js";
import { setupVite } from "./vite.js";
import { serveStatic } from "./static.js";
import "./storage.js"; // Initialize storage and seed resources
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(express.urlencoded({ extended: true }));

  let sessionStore;
  if (process.env.DATABASE_URL) {
    const PgSession = connectPgSimple(session);
    sessionStore = new PgSession({ pool });
  } else {
    const MemoryStore = (await import("memorystore")).default(session);
    sessionStore = new MemoryStore({
      checkPeriod: 86400000 // prune expired entries every 24h
    });
  }

  app.use(
    session({
      store: sessionStore,
      secret: process.env.SESSION_SECRET || "dev_secret",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: false, // Set to true if using HTTPS behind a proxy
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    }),
  );

  // Ensure uploads directory exists
  const uploadsDir = path.join(process.cwd(), "uploads");
  try {
    await fs.mkdir(uploadsDir, { recursive: true });
  } catch (error) {
    // Directory might already exist, that's fine
  }

  // Serve uploaded files
  app.use("/uploads", express.static(uploadsDir));

  // Register API routes
  await registerRoutes(httpServer, app);

  // Setup Vite in development or serve static files in production
  const isDev = process.env.NODE_ENV === "development";

  if (isDev) {
    await setupVite(httpServer, app);
  } else {
    serveStatic(app);
  }

  const PORT = Number(process.env.PORT) || 5000;

  httpServer.listen(PORT, '0.0.0.0', async () => {
    const os = await import('os');
    const networkInterfaces = os.networkInterfaces();
    const addresses: string[] = [];

    // Get all network addresses
    Object.values(networkInterfaces).forEach((interfaces: any) => {
      interfaces?.forEach((iface: any) => {
        if (iface.family === 'IPv4' && !iface.internal) {
          addresses.push(iface.address);
        }
      });
    });

    console.log('\nServer running on:');
    console.log(`  Local:   http://localhost:${PORT}`);
    addresses.forEach(addr => {
      console.log(`  Network: http://${addr}:${PORT}`);
    });

    if (isDev) {
      console.log('\nDevelopment mode: Vite dev server enabled');
      console.log('Access from other devices using the Network URL above');
    } else {
      console.log('\nProduction mode: Serving static files');
    }
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
