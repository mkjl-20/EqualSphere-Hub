import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateAiResponse } from "./openai";
import { insertThreadSchema, insertReplySchema, insertSupportSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type"));
    }
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Get all threads
  app.get("/api/threads", async (req, res) => {
    try {
      const threads = await storage.getThreads();
      res.json(threads);
    } catch (error) {
      console.error("Error fetching threads:", error);
      res.status(500).json({ error: "Failed to fetch threads" });
    }
  });

  // Get threads by anonymous ID
  app.get("/api/threads/my/:anonymousId", async (req, res) => {
    try {
      const threads = await storage.getThreadsByAnonymousId(req.params.anonymousId);
      res.json(threads);
    } catch (error) {
      console.error("Error fetching user threads:", error);
      res.status(500).json({ error: "Failed to fetch threads" });
    }
  });

  // Get single thread
  app.get("/api/threads/:id", async (req, res) => {
    try {
      const thread = await storage.getThread(req.params.id);
      if (!thread) {
        return res.status(404).json({ error: "Thread not found" });
      }
      res.json(thread);
    } catch (error) {
      console.error("Error fetching thread:", error);
      res.status(500).json({ error: "Failed to fetch thread" });
    }
  });

  // Create thread
  app.post("/api/threads", async (req, res) => {
    try {
      const parsed = insertThreadSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.errors });
      }
      const thread = await storage.createThread(parsed.data);
      res.status(201).json(thread);
    } catch (error) {
      console.error("Error creating thread:", error);
      res.status(500).json({ error: "Failed to create thread" });
    }
  });

  // Get replies for a thread
  app.get("/api/threads/:id/replies", async (req, res) => {
    try {
      const replies = await storage.getReplies(req.params.id);
      res.json(replies);
    } catch (error) {
      console.error("Error fetching replies:", error);
      res.status(500).json({ error: "Failed to fetch replies" });
    }
  });

  // Create reply
  app.post("/api/threads/:id/replies", async (req, res) => {
    try {
      const parsed = insertReplySchema.safeParse({
        ...req.body,
        threadId: req.params.id,
      });
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.errors });
      }
      const reply = await storage.createReply(parsed.data);
      res.status(201).json(reply);
    } catch (error) {
      console.error("Error creating reply:", error);
      res.status(500).json({ error: "Failed to create reply" });
    }
  });

  // Get files for a thread
  app.get("/api/threads/:id/files", async (req, res) => {
    try {
      const files = await storage.getFilesByThread(req.params.id);
      res.json(files);
    } catch (error) {
      console.error("Error fetching files:", error);
      res.status(500).json({ error: "Failed to fetch files" });
    }
  });

  // Upload files
  app.post("/api/files/upload", upload.array("files", 10), async (req, res) => {
    try {
      const { threadId, anonymousId } = req.body;
      const uploadedFiles = req.files as Express.Multer.File[];
      
      if (!uploadedFiles || uploadedFiles.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const createdFiles = [];
      for (const file of uploadedFiles) {
        const created = await storage.createFile({
          threadId: threadId || null,
          anonymousId,
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          isSensitive: true,
        });
        createdFiles.push(created);
      }

      res.status(201).json(createdFiles);
    } catch (error) {
      console.error("Error uploading files:", error);
      res.status(500).json({ error: "Failed to upload files" });
    }
  });

  // Get supports for user
  app.get("/api/supports/:anonymousId", async (req, res) => {
    try {
      const supportedThreadIds = await storage.getSupports(req.params.anonymousId);
      res.json(supportedThreadIds);
    } catch (error) {
      console.error("Error fetching supports:", error);
      res.status(500).json({ error: "Failed to fetch supports" });
    }
  });

  // Toggle support (like/unlike)
  app.post("/api/supports", async (req, res) => {
    try {
      const parsed = insertSupportSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.errors });
      }

      const { threadId, anonymousId } = parsed.data;
      const hasSupported = await storage.hasSupported(threadId, anonymousId);

      if (hasSupported) {
        await storage.removeSupport(threadId, anonymousId);
        res.json({ supported: false });
      } else {
        await storage.createSupport(parsed.data);
        res.json({ supported: true });
      }
    } catch (error) {
      console.error("Error toggling support:", error);
      res.status(500).json({ error: "Failed to toggle support" });
    }
  });

  // Get resources
  app.get("/api/resources", async (req, res) => {
    try {
      const resources = await storage.getResources();
      res.json(resources);
    } catch (error) {
      console.error("Error fetching resources:", error);
      res.status(500).json({ error: "Failed to fetch resources" });
    }
  });

  // Get AI messages for conversation
  app.get("/api/ai/messages/:conversationId", async (req, res) => {
    try {
      const messages = await storage.getAiMessages(req.params.conversationId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching AI messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Chat with AI
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { anonymousId, conversationId, content } = req.body;

      if (!anonymousId || !conversationId || !content) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Save user message
      await storage.createAiMessage({
        anonymousId,
        conversationId,
        role: "user",
        content,
      });

      // Get conversation history
      const history = await storage.getAiMessages(conversationId);
      const chatHistory = history.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      // Generate AI response
      const aiResponse = await generateAiResponse(chatHistory.slice(0, -1), content);

      // Save AI response
      const savedMessage = await storage.createAiMessage({
        anonymousId,
        conversationId,
        role: "assistant",
        content: aiResponse.content,
        suggestedCategory: aiResponse.suggestedCategory,
      });

      res.json(savedMessage);
    } catch (error) {
      console.error("Error in AI chat:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  return httpServer;
}
