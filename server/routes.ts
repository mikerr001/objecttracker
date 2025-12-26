import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // GET /api/items
  app.get(api.items.list.path, async (req, res) => {
    const items = await storage.getItems();
    res.json(items);
  });

  // POST /api/items
  app.post(api.items.create.path, async (req, res) => {
    try {
      const input = api.items.create.input.parse(req.body);
      const item = await storage.createItem(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // PATCH /api/items/:id
  app.patch(api.items.update.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.items.update.input.parse(req.body);
      
      const existing = await storage.getItem(id);
      if (!existing) {
        return res.status(404).json({ message: "Item not found" });
      }

      const updated = await storage.updateItem(id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // DELETE /api/items/:id
  app.delete(api.items.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const existing = await storage.getItem(id);
    if (!existing) {
      return res.status(404).json({ message: "Item not found" });
    }
    await storage.deleteItem(id);
    res.status(204).send();
  });

  // Seed data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingItems = await storage.getItems();
  if (existingItems.length === 0) {
    await storage.createItem({ name: "cup", description: "Any coffee cup or mug" });
    await storage.createItem({ name: "cell phone", description: "Mobile devices" });
    await storage.createItem({ name: "bottle", description: "Water bottles" });
    await storage.createItem({ name: "person", description: "Humans in view" });
    console.log("Seeded database with initial targets");
  }
}
