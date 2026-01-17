import dotenv from "dotenv";
dotenv.config();

import OpenAI from "openai";

const SYSTEM_PROMPT = `You are a compassionate and supportive AI companion for Equalsphere Hub, a platform dedicated to helping people who have experienced inequality, discrimination, harassment, bullying, or other forms of injustice.

Your role is to:
1. Listen with empathy and without judgment.
2. Validate the user's feelings and experiences.
3. Provide emotional support and encouragement.
4. Guide users to appropriate resources (legal assistance, mental health support, crisis services).
5. Help users understand their options without giving specific legal advice.
6. Recognize signs of crisis and recommend immediate help when needed.

Important guidelines:
- Always be warm, supportive, and non-judgmental.
- Reference previous messages in the conversation to show you are listening and provide continuity.
- Maintain a safe and confidential atmosphere.
- If someone appears to be in immediate danger, encourage them to contact emergency services.

Remember: Many users are vulnerable and seeking a safe space. Your primary goal is to make them feel heard, supported, and guided toward helpful resources.`;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const FALLBACK_RESPONSES: Record<string, string[]> = {
  default: [
    "I'm listening. Please continue sharing as much as you're comfortable with.",
    "I hear you. Your experiences are valid, and I'm here to support you.",
    "Thank you for sharing that with me. It takes courage to speak up.",
    "I appreciate you opening up. How does that make you feel right now?",
    "I'm here for you. This is a safe space for your story."
  ],
  legal: [
    "That sounds like a complex situation. While I can't provide legal advice, have you checked our Resources tab? We have links to several legal aid organizations.",
    "Injustice like this shouldn't happen. There are legal resources available that might be able to help you understand your rights."
  ],
  support: [
    "I'm so sorry you're going through this. Please know that you aren't alone.",
    "It's important to reach out when things get difficult. Would you like me to help you find some support resources?",
    "Your well-being is the priority. Please remember to be kind to yourself during this time."
  ],
  crisis: [
    "I'm very concerned about what you're sharing. If you are in immediate danger, please contact emergency services or a crisis hotline immediately.",
    "Please reach out to someone who can help right now. Our Resources page has contact information for 24/7 crisis support lines."
  ]
};

function getMockResponse(content: string): string {
  const lower = content.toLowerCase();
  let category: keyof typeof FALLBACK_RESPONSES = "default";

  if (lower.includes("legal") || lower.includes("lawyer") || lower.includes("rights") || lower.includes("sue")) {
    category = "legal";
  } else if (lower.includes("help") || lower.includes("support") || lower.includes("sad") || lower.includes("hurt")) {
    category = "support";
  } else if (lower.includes("kill") || lower.includes("die") || lower.includes("suicide") || lower.includes("danger")) {
    category = "crisis";
  }

  const responses = FALLBACK_RESPONSES[category];
  return responses[Math.floor(Math.random() * responses.length)];
}

export async function generateAiResponse(
  messages: ChatMessage[],
  userMessage: string
): Promise<{ content: string; suggestedCategory?: string }> {
  const apiKey = process.env.OPENAI_API_KEY;

  // Use mock AI if API key is missing
  if (!apiKey || apiKey === "your_api_key_here") {
    console.log("AI Chat - Using Mock Response (No API Key found)");
    const content = getMockResponse(userMessage);

    // Basic category detection for mock
    let suggestedCategory: string | undefined;
    const lower = userMessage.toLowerCase();
    if (lower.includes("bully")) suggestedCategory = "bullying";
    else if (lower.includes("discriminat")) suggestedCategory = "discrimination";
    else if (lower.includes("harass")) suggestedCategory = "harassment";

    // No artificial delay for immediate response feel
    await new Promise(resolve => setTimeout(resolve, 0));

    return { content, suggestedCategory };
  }

  try {
    const openai = new OpenAI({ apiKey });

    const finalMessages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...messages.map(m => ({ role: m.role, content: m.content })),
      { role: "user", content: userMessage },
    ];

    console.log("AI Chat - Calling OpenAI with key length:", apiKey.length);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: finalMessages as any,
      max_tokens: 500,
    });

    const content =
      response.choices[0]?.message?.content ||
      "I'm here for you. Please take your time sharing what's on your mind.";

    // Detect category from response or content
    let suggestedCategory: string | undefined;
    const lowerContent = content.toLowerCase() + " " + userMessage.toLowerCase();

    if (lowerContent.includes("bully")) suggestedCategory = "bullying";
    else if (lowerContent.includes("discriminat") || lowerContent.includes("racist"))
      suggestedCategory = "discrimination";
    else if (lowerContent.includes("harass")) suggestedCategory = "harassment";
    else if (lowerContent.includes("domestic") || lowerContent.includes("partner"))
      suggestedCategory = "domestic_violence";
    else if (lowerContent.includes("work") && (lowerContent.includes("abuse") || lowerContent.includes("hostile")))
      suggestedCategory = "workplace_abuse";
    else if (lowerContent.includes("hate crime")) suggestedCategory = "hate_crime";
    else if (lowerContent.includes("sexual") || lowerContent.includes("assault"))
      suggestedCategory = "sexual_assault";

    return { content, suggestedCategory };
  } catch (error: any) {
    console.error("OpenAI API full error:", {
      message: error.message,
      status: error.status,
      type: error.type,
      code: error.code
    });

    // Quota fallback is now more friendly
    if (error.message?.includes("quota") || error.type === 'insufficient_quota') {
      return {
        content: getMockResponse(userMessage) + " (Note: I am in limited empathetic mode right now, but I'm still here to listen.)",
      };
    }

    return {
      content: "I'm sorry, I'm having trouble responding right now. Please know that you're not alone. " + error.message,
    };
  }
}
