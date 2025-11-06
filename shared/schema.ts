import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const scribbles = pgTable("scribbles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  aiSummary: text("ai_summary"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  completed: boolean("completed").notNull().default(false),
  priority: text("priority").notNull().default("normal"),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const suggestedTasks = pgTable("suggested_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scribbleId: varchar("scribble_id").notNull().references(() => scribbles.id, { onDelete: "cascade" }),
  taskSuggestion: text("task_suggestion").notNull(),
  accepted: boolean("accepted").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const chatSessions = pgTable("chat_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => chatSessions.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  taskCreated: boolean("task_created").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Upsert user schema for Replit Auth
export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export type UpsertUser = z.infer<typeof upsertUserSchema>;

export const insertScribbleSchema = createInsertSchema(scribbles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateScribbleSchema = createInsertSchema(scribbles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).partial();

export const insertTaskSchema = createInsertSchema(tasks, {
  dueDate: z.union([z.string(), z.date()]).optional().nullable().transform((val) => val ? new Date(val) : null),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateTaskSchema = createInsertSchema(tasks, {
  dueDate: z.union([z.string(), z.date()]).optional().nullable().transform((val) => val ? new Date(val) : null),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).partial();

export const insertSuggestedTaskSchema = createInsertSchema(suggestedTasks).omit({
  id: true,
  createdAt: true,
});

export const updateSuggestedTaskSchema = createInsertSchema(suggestedTasks).omit({
  id: true,
  scribbleId: true,
  createdAt: true,
}).partial();

export const insertChatSessionSchema = createInsertSchema(chatSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export type User = typeof users.$inferSelect;
export type Scribble = typeof scribbles.$inferSelect;
export type InsertScribble = z.infer<typeof insertScribbleSchema>;
export type UpdateScribble = z.infer<typeof updateScribbleSchema>;
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type UpdateTask = z.infer<typeof updateTaskSchema>;
export type SuggestedTask = typeof suggestedTasks.$inferSelect;
export type InsertSuggestedTask = z.infer<typeof insertSuggestedTaskSchema>;
export type UpdateSuggestedTask = z.infer<typeof updateSuggestedTaskSchema>;
export type ScribbleWithSuggestions = Scribble & { suggestedTasks: SuggestedTask[] };
export type ChatSession = typeof chatSessions.$inferSelect;
export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatSessionWithMessages = ChatSession & { messages: ChatMessage[] };
