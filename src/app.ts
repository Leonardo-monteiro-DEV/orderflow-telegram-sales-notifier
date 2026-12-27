
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Request, Response, NextFunction } from "express";

import orderRouter from "./routes/order.routes.js";
import demoRouter from "./routes/demo.routes.js";

const app = express();

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);
const publicDirectory = path.resolve(currentDirectory, "../public");

app.use(express.json({ limit: "100kb" }));
app.use(express.static(publicDirectory));

app.get("/health", (_req, res) => {
  res.json({
    status: "running"
  });
});

app.use("/api/demo", demoRouter);
app.use("/api/orders", orderRouter);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

app.use((
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON body"
    });
    return;
  }

  console.error("Unexpected server error:", error);

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

export default app;
