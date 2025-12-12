// Generate and manage anonymous session IDs
const STORAGE_KEY = "equalsphere-anonymous-id";

export function getAnonymousId(): string {
  if (typeof window === "undefined") {
    return generateAnonymousId();
  }
  
  let id = localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = generateAnonymousId();
    localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}

function generateAnonymousId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function generateDisplayId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `Anonymous #${result}`;
}

export function getConversationId(): string {
  const conversationKey = "equalsphere-conversation-id";
  let id = sessionStorage.getItem(conversationKey);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(conversationKey, id);
  }
  return id;
}

export function resetConversation(): void {
  const conversationKey = "equalsphere-conversation-id";
  sessionStorage.removeItem(conversationKey);
}
