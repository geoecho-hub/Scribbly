import { 
  type User, 
  type InsertUser,
  type Scribble,
  type InsertScribble,
  type UpdateScribble,
  type Task,
  type InsertTask,
  type UpdateTask,
  type SuggestedTask,
  type InsertSuggestedTask,
  type UpdateSuggestedTask,
  type ScribbleWithSuggestions,
  type ChatSession,
  type InsertChatSession,
  type ChatMessage,
  type InsertChatMessage,
  type ChatSessionWithMessages,
  users,
  scribbles,
  tasks,
  suggestedTasks,
  chatSessions,
  chatMessages,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/neon-serverless";
import { eq, desc } from "drizzle-orm";
import ws from "ws";

const connectionString = process.env.DATABASE_URL!;

const db = drizzle({
  connection: connectionString,
  ws: ws,
});

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getScribbles(): Promise<ScribbleWithSuggestions[]>;
  getScribble(id: string): Promise<Scribble | undefined>;
  createScribble(scribble: InsertScribble): Promise<Scribble>;
  updateScribble(id: string, scribble: UpdateScribble): Promise<Scribble | undefined>;
  deleteScribble(id: string): Promise<boolean>;
  
  getTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: UpdateTask): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  
  getSuggestedTasks(scribbleId: string): Promise<SuggestedTask[]>;
  createSuggestedTask(task: InsertSuggestedTask): Promise<SuggestedTask>;
  updateSuggestedTask(id: string, task: UpdateSuggestedTask): Promise<SuggestedTask | undefined>;
  deleteSuggestedTask(id: string): Promise<boolean>;
  
  getChatSessions(): Promise<ChatSession[]>;
  getChatSession(id: string): Promise<ChatSessionWithMessages | undefined>;
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  updateChatSession(id: string, title: string): Promise<ChatSession | undefined>;
  deleteChatSession(id: string): Promise<boolean>;
  
  getChatMessages(sessionId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
}

export class DBStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getScribbles(): Promise<ScribbleWithSuggestions[]> {
    const allScribbles = await db.select().from(scribbles).orderBy(desc(scribbles.createdAt));
    const result = await Promise.all(
      allScribbles.map(async (scribble) => {
        const suggestions = await db.select().from(suggestedTasks).where(eq(suggestedTasks.scribbleId, scribble.id));
        return { ...scribble, suggestedTasks: suggestions };
      })
    );
    return result;
  }

  async getScribble(id: string): Promise<Scribble | undefined> {
    const [scribble] = await db.select().from(scribbles).where(eq(scribbles.id, id)).limit(1);
    return scribble;
  }

  async createScribble(insertScribble: InsertScribble): Promise<Scribble> {
    const [scribble] = await db.insert(scribbles).values(insertScribble).returning();
    return scribble;
  }

  async updateScribble(id: string, updateScribble: UpdateScribble): Promise<Scribble | undefined> {
    const [scribble] = await db
      .update(scribbles)
      .set({ ...updateScribble, updatedAt: new Date() })
      .where(eq(scribbles.id, id))
      .returning();
    return scribble;
  }

  async deleteScribble(id: string): Promise<boolean> {
    const result = await db.delete(scribbles).where(eq(scribbles.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async getTasks(): Promise<Task[]> {
    return db.select().from(tasks).orderBy(desc(tasks.createdAt));
  }

  async getTask(id: string): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
    return task;
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db.insert(tasks).values(insertTask).returning();
    return task;
  }

  async updateTask(id: string, updateTask: UpdateTask): Promise<Task | undefined> {
    const [task] = await db
      .update(tasks)
      .set({ ...updateTask, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  async deleteTask(id: string): Promise<boolean> {
    const result = await db.delete(tasks).where(eq(tasks.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async getSuggestedTasks(scribbleId: string): Promise<SuggestedTask[]> {
    return db.select().from(suggestedTasks).where(eq(suggestedTasks.scribbleId, scribbleId));
  }

  async createSuggestedTask(insertTask: InsertSuggestedTask): Promise<SuggestedTask> {
    const [task] = await db.insert(suggestedTasks).values(insertTask).returning();
    return task;
  }

  async updateSuggestedTask(id: string, updateTask: UpdateSuggestedTask): Promise<SuggestedTask | undefined> {
    const [task] = await db
      .update(suggestedTasks)
      .set(updateTask)
      .where(eq(suggestedTasks.id, id))
      .returning();
    return task;
  }

  async deleteSuggestedTask(id: string): Promise<boolean> {
    const result = await db.delete(suggestedTasks).where(eq(suggestedTasks.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }
  
  async getChatSessions(): Promise<ChatSession[]> {
    return db.select().from(chatSessions).orderBy(desc(chatSessions.updatedAt));
  }
  
  async getChatSession(id: string): Promise<ChatSessionWithMessages | undefined> {
    const [session] = await db.select().from(chatSessions).where(eq(chatSessions.id, id)).limit(1);
    if (!session) return undefined;
    
    const messages = await db.select().from(chatMessages).where(eq(chatMessages.sessionId, id)).orderBy(chatMessages.createdAt);
    return { ...session, messages };
  }
  
  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const [session] = await db.insert(chatSessions).values(insertSession).returning();
    return session;
  }
  
  async updateChatSession(id: string, title: string): Promise<ChatSession | undefined> {
    const [session] = await db
      .update(chatSessions)
      .set({ title, updatedAt: new Date() })
      .where(eq(chatSessions.id, id))
      .returning();
    return session;
  }
  
  async deleteChatSession(id: string): Promise<boolean> {
    const result = await db.delete(chatSessions).where(eq(chatSessions.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }
  
  async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    return db.select().from(chatMessages).where(eq(chatMessages.sessionId, sessionId)).orderBy(chatMessages.createdAt);
  }
  
  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const [message] = await db.insert(chatMessages).values(insertMessage).returning();
    return message;
  }
}

export const storage = new DBStorage();
