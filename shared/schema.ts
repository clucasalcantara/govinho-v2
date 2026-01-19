import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Conversations Table
export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  title: text("title").notNull().default("New Conversation"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages Table
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull(), // Linked to conversations
  role: text("role").notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  // Optional: store structured search results to render rich cards in UI
  metadata: jsonb("metadata"), 
  createdAt: timestamp("created_at").defaultNow(),
});

// Schemas
export const insertConversationSchema = createInsertSchema(conversations);
export const insertMessageSchema = createInsertSchema(messages);

// Types
export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

// Bahia Service Type (Inferred generic structure for now)
export const serviceResultSchema = z.object({
  id: z.union([z.string(), z.number()]).optional(),
  nome: z.string().optional(),
  descricao: z.string().optional(),
  url: z.string().optional(),
  categoria: z.string().optional(),
  orgao: z.string().optional(),
});

export type ServiceResult = z.infer<typeof serviceResultSchema>;
