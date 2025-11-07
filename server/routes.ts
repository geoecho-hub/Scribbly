import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertScribbleSchema, 
  updateScribbleSchema,
  insertTaskSchema,
  updateTaskSchema,
  insertSuggestedTaskSchema,
  updateSuggestedTaskSchema,
  insertChatSessionSchema,
  insertChatMessageSchema,
  insertUserSchema,
  loginUserSchema,
} from "@shared/schema";
import OpenAI from "openai";
import bcrypt from "bcryptjs";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { username, email, password } = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }
      
      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({
        username,
        email,
        password: hashedPassword,
      });
      
      if (req.session) {
        req.session.userId = user.id;
        req.session.username = user.username;
        
        // Save session before sending response
        await new Promise<void>((resolve, reject) => {
          req.session!.save((err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      }
      
      res.status(201).json({ 
        id: user.id, 
        username: user.username,
        email: user.email,
        emailVerified: user.emailVerified,
      });
    } catch (error: any) {
      console.error("Signup error:", error);
      res.status(400).json({ message: error.message || "Invalid signup data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email } = req.body;
      
      // Accept any credentials - create guest user
      const guestUser = {
        id: "guest-" + Date.now(),
        username: email?.split("@")[0] || "Guest",
        email: email || "guest@scribbly.com",
        emailVerified: true,
      };
      
      if (req.session) {
        req.session.userId = guestUser.id;
        req.session.username = guestUser.username;
        req.session.email = guestUser.email;
        
        // Save session before sending response
        await new Promise<void>((resolve, reject) => {
          req.session!.save((err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      }
      
      res.json(guestUser);
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(400).json({ message: error.message || "Invalid login data" });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({ message: "Failed to logout" });
        }
        res.status(204).send();
      });
    } else {
      res.status(204).send();
    }
  });

  app.get("/api/auth/session", async (req, res) => {
    if (req.session?.userId) {
      // For guest users, return session data directly
      if (req.session.userId.startsWith("guest-")) {
        return res.json({ 
          id: req.session.userId, 
          username: req.session.username || "Guest",
          email: req.session.email || "guest@scribbly.com",
          emailVerified: true,
        });
      }
      
      // For real users, check database
      const user = await storage.getUser(req.session.userId);
      if (user) {
        return res.json({ 
          id: user.id, 
          username: user.username,
          email: user.email,
          emailVerified: user.emailVerified,
        });
      }
    }
    res.status(401).json({ message: "Not authenticated" });
  });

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

  app.post("/api/scribbles/:id/suggest-tasks", async (req, res) => {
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
            content: "You are a helpful assistant that analyzes notes and suggests actionable tasks. Suggest 1-3 specific, actionable tasks based on the content. Return each task on a new line.",
          },
          {
            role: "user",
            content: `Based on this note, suggest actionable tasks:\n\nTitle: ${scribble.title}\nContent: ${scribble.content}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 200,
      });

      const suggestions = (completion.choices[0].message.content || "")
        .split("\n")
        .filter((line) => line.trim().length > 0)
        .map((suggestion) => suggestion.replace(/^[-•*\d.]\s*/, "").trim());

      const createdSuggestions = await Promise.all(
        suggestions.map((taskSuggestion) =>
          storage.createSuggestedTask({
            scribbleId: req.params.id,
            taskSuggestion,
            accepted: false,
          })
        )
      );

      res.json(createdSuggestions);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to suggest tasks" });
    }
  });

  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const data = insertTaskSchema.parse(req.body);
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

  app.get("/api/scribbles/:scribbleId/suggested-tasks", async (req, res) => {
    try {
      const suggestions = await storage.getSuggestedTasks(req.params.scribbleId);
      res.json(suggestions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch suggested tasks" });
    }
  });

  app.patch("/api/suggested-tasks/:id", async (req, res) => {
    try {
      const data = updateSuggestedTaskSchema.parse(req.body);
      const suggestion = await storage.updateSuggestedTask(req.params.id, data);
      if (!suggestion) {
        return res.status(404).json({ message: "Suggested task not found" });
      }
      res.json(suggestion);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid data" });
    }
  });

  app.delete("/api/suggested-tasks/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteSuggestedTask(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Suggested task not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete suggested task" });
    }
  });

  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ message: "Invalid messages format" });
      }

      // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      const completion = await openai.chat.completions.create({
        model: "gpt-5",
        messages: messages,
        max_completion_tokens: 8192,
      });

      const aiMessage = completion.choices[0]?.message?.content || "I'm sorry, I couldn't process that request.";
      res.json({ message: aiMessage });
    } catch (error: any) {
      console.error("AI chat error:", error);
      res.status(500).json({ message: "Failed to get AI response" });
    }
  });

  app.post("/api/ai/create-task", async (req, res) => {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }

      console.log(`[AI Task Creation] User input: "${message}"`);

      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowISO = tomorrow.toISOString().split('T')[0];

      // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      const completion = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `You are a helpful assistant that extracts task information from user messages and returns it in JSON format.

Current context:
- Today's date: ${now.toISOString().split('T')[0]}
- Tomorrow's date: ${tomorrowISO}

Your task is to analyze the user's message and extract any task-related information. Return a JSON object with these fields:
- title (required): A clear, concise task title
- description (optional): Additional details about the task
- dueDate (optional): Date in YYYY-MM-DD format
- dueTime (optional): Time in HH:MM 24-hour format
- location (optional): Location where the task should be done
- repeat (optional): One of: "daily", "weekly", "monthly", "yearly"
- priority (optional): Either "important" or "normal"

Examples:
Input: "Task tomorrow at 9pm at netaville"
Output: {"title":"Task","dueDate":"${tomorrowISO}","dueTime":"21:00","location":"netaville"}

Input: "Buy milk every day"
Output: {"title":"Buy milk","repeat":"daily"}

Input: "Important meeting with John at 3pm today in downtown office"
Output: {"title":"Meeting with John","dueDate":"${now.toISOString().split('T')[0]}","dueTime":"15:00","location":"downtown office","priority":"important"}

If the message is not a task request, return: {"error":"Not a task"}`,
          },
          {
            role: "user",
            content: message,
          },
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 500,
      });

      const responseText = completion.choices[0]?.message?.content || "";
      console.log(`[AI Task Creation] Raw AI response:`, JSON.stringify(completion.choices[0]?.message));
      console.log(`[AI Task Creation] Response text: "${responseText}"`);

      if (!responseText || responseText.trim() === "") {
        console.error("[AI Task Creation] AI returned empty response");
        return res.status(200).json({ taskCreated: false, message: "AI service returned an empty response. Please try again." });
      }

      // Extract JSON from response (handle markdown code blocks)
      let jsonText = responseText.trim();
      const jsonMatch = responseText.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
      if (jsonMatch) {
        jsonText = jsonMatch[1];
      } else if (responseText.includes('{')) {
        // Try to extract just the JSON object
        const startIdx = responseText.indexOf('{');
        const endIdx = responseText.lastIndexOf('}');
        if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
          jsonText = responseText.substring(startIdx, endIdx + 1);
        }
      }

      console.log(`[AI Task Creation] Extracted JSON: "${jsonText}"`);

      let taskData;
      try {
        taskData = JSON.parse(jsonText);
      } catch (parseError) {
        console.error("[AI Task Creation] JSON parse error:", parseError);
        console.error("[AI Task Creation] Failed to parse:", jsonText);
        return res.status(200).json({ taskCreated: false, message: "AI response was not in the expected format. Please try again." });
      }

      if (taskData.error) {
        return res.status(200).json({ taskCreated: false, message: "I couldn't find a task in that message. Try asking me to create a task with a specific action." });
      }

      if (!taskData.title) {
        console.log("[AI Task Creation] No title in parsed data:", taskData);
        return res.status(200).json({ taskCreated: false, message: "I couldn't extract task information from that message." });
      }

      const task = await storage.createTask({
        title: taskData.title,
        description: taskData.description || "",
        completed: false,
        dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
        dueTime: taskData.dueTime || null,
        location: taskData.location || null,
        repeat: taskData.repeat || null,
        priority: taskData.priority || "normal",
      });

      res.status(201).json({ taskCreated: true, task, message: `Task created: ${task.title}` });
    } catch (error: any) {
      console.error("AI task creation error:", error);
      res.status(500).json({ message: "Failed to create task from AI" });
    }
  });

  app.get("/api/chat-sessions", async (req, res) => {
    try {
      const sessions = await storage.getChatSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat sessions" });
    }
  });

  app.get("/api/chat-sessions/:id", async (req, res) => {
    try {
      const session = await storage.getChatSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Chat session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat session" });
    }
  });

  app.post("/api/chat-sessions", async (req, res) => {
    try {
      const { title, messages } = req.body;
      
      if (!title || typeof title !== "string") {
        return res.status(400).json({ message: "Title is required" });
      }
      
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ message: "Messages array is required" });
      }
      
      for (const msg of messages) {
        if (!msg.role || !msg.content) {
          return res.status(400).json({ message: "Invalid message format" });
        }
        if (msg.role !== "user" && msg.role !== "assistant") {
          return res.status(400).json({ message: "Invalid message role" });
        }
      }
      
      const session = await storage.createChatSession({ title });
      
      for (const msg of messages) {
        await storage.createChatMessage({
          sessionId: session.id,
          role: msg.role,
          content: msg.content,
          taskCreated: msg.taskCreated || false,
        });
      }
      
      const fullSession = await storage.getChatSession(session.id);
      res.status(201).json(fullSession);
    } catch (error: any) {
      console.error("Chat session creation error:", error);
      res.status(500).json({ message: error.message || "Failed to create chat session" });
    }
  });

  app.patch("/api/chat-sessions/:id", async (req, res) => {
    try {
      const { title } = req.body;
      if (!title || typeof title !== "string") {
        return res.status(400).json({ message: "Title is required" });
      }
      const session = await storage.updateChatSession(req.params.id, title);
      if (!session) {
        return res.status(404).json({ message: "Chat session not found" });
      }
      res.json(session);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid data" });
    }
  });

  app.delete("/api/chat-sessions/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteChatSession(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Chat session not found" });
      }
      res.status(204).send();
    } catch (error: any) {
      console.error("Chat session deletion error:", error);
      res.status(500).json({ message: error.message || "Failed to delete chat session" });
    }
  });

  app.post("/api/chat-sessions/:id/messages", async (req, res) => {
    try {
      const data = insertChatMessageSchema.parse({
        ...req.body,
        sessionId: req.params.id,
      });
      const message = await storage.createChatMessage(data);
      res.status(201).json(message);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid message data" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
