import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import * as kv from "./kv_store.tsx";
import avatarRoutes from "./avatars.tsx";
import fileRoutes from "./files.tsx";
import boardRoutes from "./board.tsx";
import notificationRoutes from "./notifications.tsx";
import portfolioRoutes from "./portfolio.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-45357f6a/health", (c) => {
  return c.json({ status: "ok" });
});

// Mount avatar routes
app.route("/", avatarRoutes);

// Mount file routes
app.route("/", fileRoutes);

// Mount board routes
app.route("/", boardRoutes);

// Mount notification routes
app.route("/", notificationRoutes);

// Mount portfolio routes
app.route("/", portfolioRoutes);

Deno.serve(app.fetch);