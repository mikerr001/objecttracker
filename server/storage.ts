import { db } from "./db";
import {
  targetItems,
  type TargetItem,
  type InsertTargetItem,
  type UpdateTargetItem,
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getItems(): Promise<TargetItem[]>;
  getItem(id: number): Promise<TargetItem | undefined>;
  createItem(item: InsertTargetItem): Promise<TargetItem>;
  updateItem(id: number, updates: UpdateTargetItem): Promise<TargetItem>;
  deleteItem(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getItems(): Promise<TargetItem[]> {
    return await db.select().from(targetItems).orderBy(targetItems.id);
  }

  async getItem(id: number): Promise<TargetItem | undefined> {
    const [item] = await db.select().from(targetItems).where(eq(targetItems.id, id));
    return item;
  }

  async createItem(insertItem: InsertTargetItem): Promise<TargetItem> {
    const [item] = await db.insert(targetItems).values(insertItem).returning();
    return item;
  }

  async updateItem(id: number, updates: UpdateTargetItem): Promise<TargetItem> {
    const [item] = await db
      .update(targetItems)
      .set(updates)
      .where(eq(targetItems.id, id))
      .returning();
    return item;
  }

  async deleteItem(id: number): Promise<void> {
    await db.delete(targetItems).where(eq(targetItems.id, id));
  }
}

export const storage = new DatabaseStorage();
