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

// Simple UUID v4 generator for non-secure contexts
function uuidv4() {
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
    (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16)
  );
}

export function getConversationId(): string {
  const conversationKey = "equalsphere-conversation-id";
  let id = sessionStorage.getItem(conversationKey);
  if (!id) {
    // Fallback if crypto.randomUUID is not available (e.g. insecure HTTP context)
    if (typeof crypto.randomUUID === 'function') {
      id = crypto.randomUUID();
    } else {
      id = uuidv4();
    }
    sessionStorage.setItem(conversationKey, id);
  }
  return id;
}

export function resetConversation(): void {
  const conversationKey = "equalsphere-conversation-id";
  sessionStorage.removeItem(conversationKey);
}
