import { pgTable, text, serial, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const targetItems = pgTable("target_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // COCO-SSD class name (e.g., "cup", "person")
  description: text("description"), // User's custom description
  isFound: boolean("is_found").default(false),
  lastSeenAt: text("last_seen_at"), // Store as ISO string to avoid TZ issues in Zod
  lastLocation: jsonb("last_location").$type<{ bearing: number; distance: number }>(),
});

// === BASE SCHEMAS ===
export const insertTargetItemSchema = createInsertSchema(targetItems).omit({ 
  id: true, 
  lastSeenAt: true,
  lastLocation: true,
  isFound: true 
});

export const updateTargetItemSchema = createInsertSchema(targetItems).omit({ 
  id: true 
}).partial();

// === EXPLICIT API CONTRACT TYPES ===
export type TargetItem = typeof targetItems.$inferSelect;
export type InsertTargetItem = z.infer<typeof insertTargetItemSchema>;
export type UpdateTargetItem = z.infer<typeof updateTargetItemSchema>;

export type TargetItemListResponse = TargetItem[];
export type TargetItemResponse = TargetItem;
