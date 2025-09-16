// server/routes.ts
import type { Express, Request, Response } from "express";
import { z } from "zod";
import { storage } from "./storage";
import { requireAuth } from "./auth-middleware";
import { insertConnectorSchema, insertDataspaceSettingsSchema } from "@shared/schema";

/**
 * Registriert alle API-Routen auf der übergebenen Express-App.
 * Alle Endpunkte hängen unter /api/...; Auth ist dort aktiviert, wo notwendig.
 */
export function registerRoutes(app: Express): void {
  // ---- Health (no auth) ----
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // ---- Stats (protected) ----
  app.get("/api/stats", requireAuth, async (_req: Request, res: Response) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // ---- Connectors (protected) ----
  app.get("/api/connectors", requireAuth, async (_req: Request, res: Response) => {
    try {
      const connectors = await storage.getConnectors();
      res.json(connectors);
    } catch {
      res.status(500).json({ message: "Failed to fetch connectors" });
    }
  });

  app.post("/api/connectors", requireAuth, async (req: Request, res: Response) => {
    try {
      const connectorData = insertConnectorSchema.parse(req.body);
      const connector = await storage.createConnector(connectorData);
      res.status(201).json(connector);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid connector data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create connector" });
    }
  });

  app.put("/api/connectors/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = insertConnectorSchema.partial().parse(req.body);
      const connector = await storage.updateConnector(id, updates);
      if (!connector) return res.status(404).json({ message: "Connector not found" });
      res.json(connector);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid connector data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update connector" });
    }
  });

  app.patch("/api/connectors/:id/status", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body as { status: string };
    // (Optional) Validate status with zod if you have a union/enum
      const updated = await storage.setConnectorStatus(id, status);
      if (!updated) return res.status(404).json({ message: "Not found" });
      res.json(updated);
    } catch {
      res.status(500).json({ message: "Failed to change status" });
    }
  });

  app.delete("/api/connectors/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const ok = await storage.deleteConnector(req.params.id);
      if (!ok) return res.status(404).json({ message: "Connector not found" });
      res.json({ message: "Connector deleted successfully" });
    } catch {
      res.status(500).json({ message: "Failed to delete connector" });
    }
  });

  // ---- Dataspace Settings (protected) ----
  app.get("/api/settings/dataspace", requireAuth, async (_req: Request, res: Response) => {
    try {
      const settings = await storage.getDataspaceSettings();
      res.json(settings || { walletUrl: "", portalUrl: "", centralIdpUrl: "" });
    } catch {
      res.status(500).json({ message: "Failed to fetch dataspace settings" });
    }
  });

  app.post("/api/settings/dataspace", requireAuth, async (req: Request, res: Response) => {
    try {
      const settingsData = insertDataspaceSettingsSchema.parse(req.body);
      const settings = await storage.upsertDataspaceSettings(settingsData);
      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid settings data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to save dataspace settings" });
    }
  });

  // ---- SDE (protected / mock) ----
  app.get("/api/sde/stats", requireAuth, async (_req: Request, res: Response) => {
    try {
      res.json({ assets: 5, policies: 2, contracts: 3, catalogs: 1 });
    } catch {
      res.status(500).json({ message: "Failed to fetch SDE stats" });
    }
  });
}