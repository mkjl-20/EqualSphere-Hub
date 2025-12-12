import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Anonymous sessions - no personal data stored
export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  anonymousId: varchar("anonymous_id").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Issue categories for classification
export const categories = [
  "bullying",
  "discrimination", 
  "harassment",
  "domestic_violence",
  "workplace_abuse",
  "hate_crime",
  "sexual_assault",
  "other"
] as const;

export type Category = typeof categories[number];

// Threads - anonymous posts about experiences
export const threads = pgTable("threads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  anonymousId: varchar("anonymous_id").notNull(),
  displayId: varchar("display_id").notNull(), // e.g., "Anonymous #A7B2"
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: varchar("category").notNull(),
  supportCount: integer("support_count").default(0).notNull(),
  replyCount: integer("reply_count").default(0).notNull(),
  isPrivate: boolean("is_private").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Thread replies
export const replies = pgTable("replies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  threadId: varchar("thread_id").notNull(),
  anonymousId: varchar("anonymous_id").notNull(),
  displayId: varchar("display_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Uploaded evidence files
export const files = pgTable("files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  threadId: varchar("thread_id"),
  anonymousId: varchar("anonymous_id").notNull(),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  isSensitive: boolean("is_sensitive").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// AI conversation messages
export const aiMessages = pgTable("ai_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  anonymousId: varchar("anonymous_id").notNull(),
  conversationId: varchar("conversation_id").notNull(),
  role: varchar("role").notNull(), // "user" or "assistant"
  content: text("content").notNull(),
  suggestedCategory: varchar("suggested_category"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Support reactions on threads
export const supports = pgTable("supports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  threadId: varchar("thread_id").notNull(),
  anonymousId: varchar("anonymous_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Resources directory
export const resources = pgTable("resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: varchar("category").notNull(), // "legal", "mental_health", "crisis", "community"
  contactType: varchar("contact_type").notNull(), // "phone", "web", "chat", "email"
  contactValue: text("contact_value").notNull(),
  isEmergency: boolean("is_emergency").default(false).notNull(),
  is24Hours: boolean("is_24_hours").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const threadsRelations = relations(threads, ({ many }) => ({
  replies: many(replies),
  files: many(files),
  supports: many(supports),
}));

export const repliesRelations = relations(replies, ({ one }) => ({
  thread: one(threads, {
    fields: [replies.threadId],
    references: [threads.id],
  }),
}));

export const filesRelations = relations(files, ({ one }) => ({
  thread: one(threads, {
    fields: [files.threadId],
    references: [threads.id],
  }),
}));

export const supportsRelations = relations(supports, ({ one }) => ({
  thread: one(threads, {
    fields: [supports.threadId],
    references: [threads.id],
  }),
}));

// Insert schemas
export const insertThreadSchema = createInsertSchema(threads).omit({
  id: true,
  supportCount: true,
  replyCount: true,
  createdAt: true,
});

export const insertReplySchema = createInsertSchema(replies).omit({
  id: true,
  createdAt: true,
});

export const insertFileSchema = createInsertSchema(files).omit({
  id: true,
  createdAt: true,
});

export const insertAiMessageSchema = createInsertSchema(aiMessages).omit({
  id: true,
  createdAt: true,
});

export const insertSupportSchema = createInsertSchema(supports).omit({
  id: true,
  createdAt: true,
});

export const insertResourceSchema = createInsertSchema(resources).omit({
  id: true,
  createdAt: true,
});

// Types
export type Thread = typeof threads.$inferSelect;
export type InsertThread = z.infer<typeof insertThreadSchema>;

export type Reply = typeof replies.$inferSelect;
export type InsertReply = z.infer<typeof insertReplySchema>;

export type File = typeof files.$inferSelect;
export type InsertFile = z.infer<typeof insertFileSchema>;

export type AiMessage = typeof aiMessages.$inferSelect;
export type InsertAiMessage = z.infer<typeof insertAiMessageSchema>;

export type Support = typeof supports.$inferSelect;
export type InsertSupport = z.infer<typeof insertSupportSchema>;

export type Resource = typeof resources.$inferSelect;
export type InsertResource = z.infer<typeof insertResourceSchema>;

// Legacy user schema for compatibility
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
