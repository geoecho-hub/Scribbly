import { 
  type User, 
  type InsertUser,
  type Scribble,
  type InsertScribble,
  type UpdateScribble,
  type Task,
  type InsertTask,
  type UpdateTask,
  type ScribbleWithTasks,
  users,
  scribbles,
  tasks,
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
  createUser(user: InsertUser): Promise<User>;
  
  getScribbles(): Promise<ScribbleWithTasks[]>;
  getScribble(id: string): Promise<Scribble | undefined>;
  createScribble(scribble: InsertScribble): Promise<Scribble>;
  updateScribble(id: string, scribble: UpdateScribble): Promise<Scribble | undefined>;
  deleteScribble(id: string): Promise<boolean>;
  
  getTasks(scribbleId: string): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: UpdateTask): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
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

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getScribbles(): Promise<ScribbleWithTasks[]> {
    const allScribbles = await db.select().from(scribbles).orderBy(desc(scribbles.createdAt));
    const result = await Promise.all(
      allScribbles.map(async (scribble) => {
        const scribbleTasks = await db.select().from(tasks).where(eq(tasks.scribbleId, scribble.id));
        return { ...scribble, tasks: scribbleTasks };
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

  async getTasks(scribbleId: string): Promise<Task[]> {
    return db.select().from(tasks).where(eq(tasks.scribbleId, scribbleId)).orderBy(desc(tasks.createdAt));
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
}

export const storage = new DBStorage();
