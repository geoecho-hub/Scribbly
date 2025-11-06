import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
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
  favorite: boolean("favorite").notNull().default(false),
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

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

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

export type InsertUser = z.infer<typeof insertUserSchema>;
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
