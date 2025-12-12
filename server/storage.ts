import {
  threads,
  replies,
  files,
  aiMessages,
  supports,
  resources,
  type Thread,
  type InsertThread,
  type Reply,
  type InsertReply,
  type File,
  type InsertFile,
  type AiMessage,
  type InsertAiMessage,
  type Support,
  type InsertSupport,
  type Resource,
  type InsertResource,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Threads
  getThreads(): Promise<Thread[]>;
  getThread(id: string): Promise<Thread | undefined>;
  getThreadsByAnonymousId(anonymousId: string): Promise<Thread[]>;
  createThread(thread: InsertThread): Promise<Thread>;
  updateThreadCounts(threadId: string): Promise<void>;

  // Replies
  getReplies(threadId: string): Promise<Reply[]>;
  createReply(reply: InsertReply): Promise<Reply>;

  // Files
  getFilesByThread(threadId: string): Promise<File[]>;
  createFile(file: InsertFile): Promise<File>;

  // AI Messages
  getAiMessages(conversationId: string): Promise<AiMessage[]>;
  createAiMessage(message: InsertAiMessage): Promise<AiMessage>;

  // Supports
  getSupports(anonymousId: string): Promise<string[]>;
  hasSupported(threadId: string, anonymousId: string): Promise<boolean>;
  createSupport(support: InsertSupport): Promise<Support>;
  removeSupport(threadId: string, anonymousId: string): Promise<void>;

  // Resources
  getResources(): Promise<Resource[]>;
  createResource(resource: InsertResource): Promise<Resource>;
}

export class DatabaseStorage implements IStorage {
  // Threads
  async getThreads(): Promise<Thread[]> {
    return db.select().from(threads).orderBy(desc(threads.createdAt));
  }

  async getThread(id: string): Promise<Thread | undefined> {
    const [thread] = await db.select().from(threads).where(eq(threads.id, id));
    return thread || undefined;
  }

  async getThreadsByAnonymousId(anonymousId: string): Promise<Thread[]> {
    return db
      .select()
      .from(threads)
      .where(eq(threads.anonymousId, anonymousId))
      .orderBy(desc(threads.createdAt));
  }

  async createThread(thread: InsertThread): Promise<Thread> {
    const [created] = await db.insert(threads).values(thread).returning();
    return created;
  }

  async updateThreadCounts(threadId: string): Promise<void> {
    const [replyCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(replies)
      .where(eq(replies.threadId, threadId));

    const [supportCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(supports)
      .where(eq(supports.threadId, threadId));

    await db
      .update(threads)
      .set({
        replyCount: replyCount?.count || 0,
        supportCount: supportCount?.count || 0,
      })
      .where(eq(threads.id, threadId));
  }

  // Replies
  async getReplies(threadId: string): Promise<Reply[]> {
    return db
      .select()
      .from(replies)
      .where(eq(replies.threadId, threadId))
      .orderBy(replies.createdAt);
  }

  async createReply(reply: InsertReply): Promise<Reply> {
    const [created] = await db.insert(replies).values(reply).returning();
    await this.updateThreadCounts(reply.threadId);
    return created;
  }

  // Files
  async getFilesByThread(threadId: string): Promise<File[]> {
    return db.select().from(files).where(eq(files.threadId, threadId));
  }

  async createFile(file: InsertFile): Promise<File> {
    const [created] = await db.insert(files).values(file).returning();
    return created;
  }

  // AI Messages
  async getAiMessages(conversationId: string): Promise<AiMessage[]> {
    return db
      .select()
      .from(aiMessages)
      .where(eq(aiMessages.conversationId, conversationId))
      .orderBy(aiMessages.createdAt);
  }

  async createAiMessage(message: InsertAiMessage): Promise<AiMessage> {
    const [created] = await db.insert(aiMessages).values(message).returning();
    return created;
  }

  // Supports
  async getSupports(anonymousId: string): Promise<string[]> {
    const result = await db
      .select({ threadId: supports.threadId })
      .from(supports)
      .where(eq(supports.anonymousId, anonymousId));
    return result.map((r) => r.threadId);
  }

  async hasSupported(threadId: string, anonymousId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(supports)
      .where(
        and(eq(supports.threadId, threadId), eq(supports.anonymousId, anonymousId))
      );
    return !!result;
  }

  async createSupport(support: InsertSupport): Promise<Support> {
    const [created] = await db.insert(supports).values(support).returning();
    await this.updateThreadCounts(support.threadId);
    return created;
  }

  async removeSupport(threadId: string, anonymousId: string): Promise<void> {
    await db
      .delete(supports)
      .where(
        and(eq(supports.threadId, threadId), eq(supports.anonymousId, anonymousId))
      );
    await this.updateThreadCounts(threadId);
  }

  // Resources
  async getResources(): Promise<Resource[]> {
    return db.select().from(resources).orderBy(desc(resources.isEmergency), resources.name);
  }

  async createResource(resource: InsertResource): Promise<Resource> {
    const [created] = await db.insert(resources).values(resource).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();

// Seed initial resources
async function seedResources() {
  const existingResources = await storage.getResources();
  if (existingResources.length > 0) return;

  const initialResources: InsertResource[] = [
    {
      name: "National Suicide Prevention Lifeline",
      description: "Free, confidential support for people in distress and prevention resources.",
      category: "crisis",
      contactType: "phone",
      contactValue: "988",
      isEmergency: true,
      is24Hours: true,
    },
    {
      name: "Crisis Text Line",
      description: "Text HOME to 741741 to connect with a trained crisis counselor.",
      category: "crisis",
      contactType: "chat",
      contactValue: "Text HOME to 741741",
      isEmergency: true,
      is24Hours: true,
    },
    {
      name: "National Domestic Violence Hotline",
      description: "Confidential support for victims of domestic violence.",
      category: "crisis",
      contactType: "phone",
      contactValue: "1-800-799-7233",
      isEmergency: true,
      is24Hours: true,
    },
    {
      name: "RAINN (Rape, Abuse & Incest National Network)",
      description: "Support for survivors of sexual violence.",
      category: "crisis",
      contactType: "phone",
      contactValue: "1-800-656-4673",
      isEmergency: true,
      is24Hours: true,
    },
    {
      name: "ACLU",
      description: "Legal advocacy for civil rights and liberties.",
      category: "legal",
      contactType: "web",
      contactValue: "https://www.aclu.org",
      isEmergency: false,
      is24Hours: false,
    },
    {
      name: "Legal Aid Society",
      description: "Free legal services for low-income individuals.",
      category: "legal",
      contactType: "web",
      contactValue: "https://www.legalaidnyc.org",
      isEmergency: false,
      is24Hours: false,
    },
    {
      name: "EEOC",
      description: "Federal agency enforcing laws against workplace discrimination.",
      category: "legal",
      contactType: "web",
      contactValue: "https://www.eeoc.gov",
      isEmergency: false,
      is24Hours: false,
    },
    {
      name: "BetterHelp",
      description: "Online counseling and therapy services.",
      category: "mental_health",
      contactType: "web",
      contactValue: "https://www.betterhelp.com",
      isEmergency: false,
      is24Hours: false,
    },
    {
      name: "NAMI Helpline",
      description: "Mental health support and resources from the National Alliance on Mental Illness.",
      category: "mental_health",
      contactType: "phone",
      contactValue: "1-800-950-6264",
      isEmergency: false,
      is24Hours: false,
    },
    {
      name: "7 Cups",
      description: "Free emotional support through trained listeners.",
      category: "mental_health",
      contactType: "web",
      contactValue: "https://www.7cups.com",
      isEmergency: false,
      is24Hours: true,
    },
    {
      name: "StopBullying.gov",
      description: "Resources and information about bullying prevention.",
      category: "community",
      contactType: "web",
      contactValue: "https://www.stopbullying.gov",
      isEmergency: false,
      is24Hours: false,
    },
    {
      name: "The Trevor Project",
      description: "Crisis intervention and suicide prevention for LGBTQ+ youth.",
      category: "crisis",
      contactType: "phone",
      contactValue: "1-866-488-7386",
      isEmergency: true,
      is24Hours: true,
    },
  ];

  for (const resource of initialResources) {
    await storage.createResource(resource);
  }
}

// Run seed on module load
seedResources().catch(console.error);
