import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertScribbleSchema, 
  updateScribbleSchema,
  insertTaskSchema,
  updateTaskSchema,
} from "@shared/schema";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/scribbles", async (req, res) => {
    try {
      const scribbles = await storage.getScribbles();
      res.json(scribbles);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch scribbles" });
    }
  });

  app.get("/api/scribbles/:id", async (req, res) => {
    try {
      const scribble = await storage.getScribble(req.params.id);
      if (!scribble) {
        return res.status(404).json({ message: "Scribble not found" });
      }
      res.json(scribble);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch scribble" });
    }
  });

  app.post("/api/scribbles", async (req, res) => {
    try {
      const data = insertScribbleSchema.parse(req.body);
      const scribble = await storage.createScribble(data);
      res.status(201).json(scribble);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid scribble data" });
    }
  });

  app.patch("/api/scribbles/:id", async (req, res) => {
    try {
      const data = updateScribbleSchema.parse(req.body);
      const scribble = await storage.updateScribble(req.params.id, data);
      if (!scribble) {
        return res.status(404).json({ message: "Scribble not found" });
      }
      res.json(scribble);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid scribble data" });
    }
  });

  app.delete("/api/scribbles/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteScribble(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Scribble not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete scribble" });
    }
  });

  app.post("/api/scribbles/:id/generate-summary", async (req, res) => {
    try {
      const scribble = await storage.getScribble(req.params.id);
      if (!scribble) {
        return res.status(404).json({ message: "Scribble not found" });
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that creates concise summaries of notes. Keep summaries short (1-2 sentences) and focus on key points.",
          },
          {
            role: "user",
            content: `Please summarize this note:\n\nTitle: ${scribble.title}\nContent: ${scribble.content}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 100,
      });

      const aiSummary = completion.choices[0].message.content || "";
      const updatedScribble = await storage.updateScribble(req.params.id, { aiSummary });
      
      res.json(updatedScribble);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to generate summary" });
    }
  });

  app.get("/api/scribbles/:scribbleId/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasks(req.params.scribbleId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.post("/api/scribbles/:scribbleId/tasks", async (req, res) => {
    try {
      const data = insertTaskSchema.parse({
        ...req.body,
        scribbleId: req.params.scribbleId,
      });
      const task = await storage.createTask(data);
      res.status(201).json(task);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid task data" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const data = updateTaskSchema.parse(req.body);
      const task = await storage.updateTask(req.params.id, data);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid task data" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTask(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
