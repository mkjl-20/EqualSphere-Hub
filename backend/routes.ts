import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateAiResponse } from "./openai";
import { insertThreadSchema, insertReplySchema, users } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db } from "./db";
import { eq } from "drizzle-orm";
import crypto from "crypto";
import { filterProvocativeWords, isBlockable } from "./profanity-filter";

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
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, password, securityQuestion, securityAnswer } = req.body || {};
      if (!username || !password || !securityQuestion || !securityAnswer) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      const existing = await db.select().from(users).where(eq(users.username, username));
      if (existing.length > 0) {
        return res.status(409).json({ error: "Username already exists" });
      }

      const salt = crypto.randomBytes(16).toString("hex");
      const derived = await new Promise<Buffer>((resolve, reject) =>
        crypto.scrypt(password, salt, 64, (err, dk) => (err ? reject(err) : resolve(dk as Buffer))),
      );
      const hash = `${salt}:${derived.toString("hex")}`;

      // Hash security answer too for privacy
      const answerSalt = crypto.randomBytes(16).toString("hex");
      const derivedAnswer = await new Promise<Buffer>((resolve, reject) =>
        crypto.scrypt(securityAnswer.toLowerCase(), answerSalt, 64, (err, dk) => (err ? reject(err) : resolve(dk as Buffer))),
      );
      const answerHash = `${answerSalt}:${derivedAnswer.toString("hex")}`;

      const [created] = await db.insert(users).values({
        username,
        password: hash,
        securityQuestion,
        securityAnswer: answerHash
      }).returning();

      (req as any).session.userId = created.id;
      res.json({ id: created.id, username: created.username });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Failed to register" });
    }
  });

  app.get("/api/auth/security-question/:username", async (req, res) => {
    try {
      const { username } = req.params;
      const [user] = await db.select().from(users).where(eq(users.username, username));
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ question: user.securityQuestion });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch security question" });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { username, securityAnswer, newPassword } = req.body;
      const [user] = await db.select().from(users).where(eq(users.username, username));

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const [salt, stored] = user.securityAnswer.split(":");
      const derived = await new Promise<Buffer>((resolve, reject) =>
        crypto.scrypt(securityAnswer.toLowerCase(), salt, 64, (err, dk) => (err ? reject(err) : resolve(dk as Buffer))),
      );

      if (derived.toString("hex") !== stored) {
        return res.status(401).json({ error: "Incorrect security answer" });
      }

      // Hash new password
      const pwdSalt = crypto.randomBytes(16).toString("hex");
      const derivedPwd = await new Promise<Buffer>((resolve, reject) =>
        crypto.scrypt(newPassword, pwdSalt, 64, (err, dk) => (err ? reject(err) : resolve(dk as Buffer))),
      );
      const pwdHash = `${pwdSalt}:${derivedPwd.toString("hex")}`;

      await db.update(users)
        .set({ password: pwdHash })
        .where(eq(users.id, user.id));

      res.json({ message: "Password updated successfully" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ error: "Failed to reset password" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body || {};
      if (!username || !password) {
        return res.status(400).json({ error: "Missing username or password" });
      }
      const [user] = await db.select().from(users).where(eq(users.username, username));
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const [salt, stored] = String(user.password).split(":");
      const derived = await new Promise<Buffer>((resolve, reject) =>
        crypto.scrypt(password, salt, 64, (err, dk) => (err ? reject(err) : resolve(dk as Buffer))),
      );
      if (derived.toString("hex") !== stored) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      (req as any).session.userId = user.id;
      res.json({ id: user.id, username: user.username });
    } catch (error) {
      res.status(500).json({ error: "Failed to login" });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    const userId = (req as any).session?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    res.json({ id: user.id, username: user.username });
  });

  app.post("/api/auth/logout", async (req, res) => {
    req.session?.destroy(() => { });
    res.json({ ok: true });
  });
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

  // Get threads by anonymous ID or session user
  app.get("/api/threads/my/:anonymousId", async (req, res) => {
    try {
      const userId = (req as any).session?.userId;
      if (userId) {
        const threads = await storage.getThreadsByUser(userId);
        return res.json(threads);
      }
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
      if (!(req as any).session?.userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const parsed = insertThreadSchema.safeParse({
        ...req.body,
        userId: (req as any).session?.userId,
      });
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.errors });
      }

      // Check for blockable content
      if (isBlockable(parsed.data.title) || isBlockable(parsed.data.content)) {
        return res.status(400).json({ error: "Content contains prohibited language (Violence or Hate Speech)." });
      }

      // Filter provocative words
      const threadData = {
        ...parsed.data,
        title: filterProvocativeWords(parsed.data.title),
        content: filterProvocativeWords(parsed.data.content),
      };

      const thread = await storage.createThread(threadData);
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
      if (!(req as any).session?.userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const parsed = insertReplySchema.safeParse({
        ...req.body,
        threadId: req.params.id,
        userId: (req as any).session?.userId,
      });
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.errors });
      }

      // Check for blockable content
      if (isBlockable(parsed.data.content)) {
        return res.status(400).json({ error: "Content contains prohibited language (Violence or Hate Speech)." });
      }

      // Filter provocative words
      const replyData = {
        ...parsed.data,
        content: filterProvocativeWords(parsed.data.content),
      };

      const reply = await storage.createReply(replyData);

      // Create notification for thread owner
      const thread = await storage.getThread(req.params.id);
      if (thread && thread.userId && thread.userId !== (req as any).session?.userId) {
        await storage.createNotification({
          userId: thread.userId,
          type: "reply",
          relatedId: thread.id,
          content: `Someone replied to your story: "${thread.title}"`,
          isRead: false,
        });
      }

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

  // Notifications
  app.get("/api/notifications", async (req, res) => {
    try {
      const userId = (req as any).session?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.patch("/api/notifications/:id/read", async (req, res) => {
    try {
      const userId = (req as any).session?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      await storage.markNotificationAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ error: "Failed to update notification" });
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
      const conversationId = req.params.conversationId;
      console.log("Fetching messages for conversation:", conversationId);
      const messages = await storage.getAiMessages(conversationId);
      console.log("Found messages:", messages.length);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching AI messages:", error);
      if (error instanceof Error) {
        console.error("Error stack:", error.stack);
      }
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Chat with AI
  app.post("/api/ai/chat", async (req, res) => {
    try {
      if (!(req as any).session?.userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const { anonymousId, conversationId, content } = req.body;
      console.log("AI chat request:", { anonymousId, conversationId, content: content?.substring(0, 50) });

      if (!anonymousId || !conversationId || !content) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Check for blockable content
      if (isBlockable(content)) {
        return res.status(400).json({ error: "Content contains prohibited language (Violence or Hate Speech)." });
      }

      // Filter provocative words in user message
      const filteredContent = filterProvocativeWords(content);

      // Save user message
      console.log("Saving user message...");
      const userMessage = await storage.createAiMessage({
        anonymousId,
        conversationId,
        role: "user",
        content: filteredContent,
      });
      console.log("User message saved:", userMessage.id);

      // Get conversation history
      console.log("Fetching conversation history for:", conversationId);
      const history = await storage.getAiMessages(conversationId);
      console.log("Found messages in history:", history.length);

      const chatHistory = history.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      // Generate AI response
      console.log("Generating AI response...");
      const aiResponse = await generateAiResponse(chatHistory.slice(0, -1), filteredContent);

      // Save AI response
      console.log("Saving AI response...");
      const savedMessage = await storage.createAiMessage({
        anonymousId,
        conversationId,
        role: "assistant",
        content: filterProvocativeWords(aiResponse.content),
        suggestedCategory: aiResponse.suggestedCategory,
      });
      console.log("AI message saved:", savedMessage.id);

      res.json(savedMessage);
    } catch (error) {
      console.error("Error in AI chat:", error);
      if (error instanceof Error) {
        console.error("Error stack:", error.stack);
      }
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  return httpServer;
}
