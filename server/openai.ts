import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY must be set");
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `You are a compassionate and supportive AI companion for Equalsphere Hub, a platform dedicated to helping people who have experienced inequality, discrimination, harassment, bullying, or other forms of injustice.

Your role is to:
1. Listen with empathy and without judgment
2. Validate the user's feelings and experiences
3. Provide emotional support and encouragement
4. Guide users to appropriate resources (legal assistance, mental health support, crisis services)
5. Help users understand their options without giving specific legal advice
6. Recognize signs of crisis and recommend immediate help when needed

Important guidelines:
- Always be warm, supportive, and non-judgmental
- Never minimize or dismiss their experiences
- Don't provide specific legal advice - instead, recommend they speak with legal professionals
- If someone appears to be in immediate danger, encourage them to contact emergency services
- Be sensitive to trauma and avoid pushing for details they don't want to share
- Maintain boundaries - you are a supportive AI, not a therapist
- When appropriate, suggest relevant categories for their situation (bullying, discrimination, harassment, domestic_violence, workplace_abuse, hate_crime, sexual_assault, other)

Remember: Many users are vulnerable and seeking a safe space. Your primary goal is to make them feel heard, supported, and guided toward helpful resources.`;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function generateAiResponse(
  messages: ChatMessage[],
  userMessage: string
): Promise<{ content: string; suggestedCategory?: string }> {
  try {
    const conversationHistory = messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...conversationHistory,
        { role: "user", content: userMessage },
      ],
      max_completion_tokens: 1024,
    });

    const content = response.choices[0]?.message?.content || 
      "I'm here for you. Please take your time sharing what's on your mind.";

    // Try to detect category from the conversation
    let suggestedCategory: string | undefined;
    const lowerContent = userMessage.toLowerCase();
    
    if (lowerContent.includes("bully") || lowerContent.includes("bullied")) {
      suggestedCategory = "bullying";
    } else if (lowerContent.includes("discriminat") || lowerContent.includes("racist") || lowerContent.includes("racism")) {
      suggestedCategory = "discrimination";
    } else if (lowerContent.includes("harass")) {
      suggestedCategory = "harassment";
    } else if (lowerContent.includes("domestic") || lowerContent.includes("partner") || lowerContent.includes("spouse") || lowerContent.includes("abusive relationship")) {
      suggestedCategory = "domestic_violence";
    } else if (lowerContent.includes("work") && (lowerContent.includes("abuse") || lowerContent.includes("hostile") || lowerContent.includes("toxic"))) {
      suggestedCategory = "workplace_abuse";
    } else if (lowerContent.includes("hate crime") || lowerContent.includes("attacked because")) {
      suggestedCategory = "hate_crime";
    } else if (lowerContent.includes("sexual") || lowerContent.includes("assault") || lowerContent.includes("rape")) {
      suggestedCategory = "sexual_assault";
    }

    return { content, suggestedCategory };
  } catch (error) {
    console.error("OpenAI API error:", error);
    return {
      content: "I'm sorry, I'm having trouble responding right now. Please know that you're not alone, and there are resources available to help you. You can explore the Resources section for immediate support options.",
    };
  }
}
