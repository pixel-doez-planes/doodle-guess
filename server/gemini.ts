import { GoogleGenAI } from "@google/genai";

// DON'T DELETE THIS COMMENT
// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
//   - do not change this unless explicitly requested by the user

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function guessDrawing(imageBase64: string): Promise<{ guess: string; confidence: string; blocked?: boolean }> {
  try {
    const contents = [
      {
        inlineData: {
          data: imageBase64,
          mimeType: "image/png",
        },
      },
      `You are playing a family-friendly drawing guessing game. First, check if the drawing is appropriate, then guess what it represents.

CONTENT MODERATION (check first):
- If the drawing depicts anything inappropriate, violent, sexual, hateful, offensive, or not suitable for all ages, set "blocked" to true and "guess" to "inappropriate content"
- Only proceed with guessing if the drawing is safe and family-friendly

GUESSING RULES (only if content is appropriate):
1. Give your SINGLE BEST GUESS as a simple word or short phrase (1-3 words max)
2. Common categories include: animals, food, objects, nature, vehicles, sports, household items
3. Think about what a simple doodle/sketch would typically represent
4. Be direct - just the guess word, no explanations

Respond with JSON in this exact format:
{"guess": "your guess here", "confidence": "high/medium/low", "blocked": false}

If content is inappropriate:
{"guess": "inappropriate content", "confidence": "high", "blocked": true}`,
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            guess: { type: "string" },
            confidence: { type: "string" },
            blocked: { type: "boolean" },
          },
          required: ["guess", "confidence", "blocked"],
        },
      },
      contents: contents,
    });

    const rawJson = response.text;
    if (rawJson) {
      const data = JSON.parse(rawJson);
      
      if (data.blocked) {
        return {
          guess: "inappropriate content",
          confidence: "high",
          blocked: true,
        };
      }
      
      return {
        guess: data.guess?.toLowerCase().trim() || "unknown",
        confidence: data.confidence || "medium",
        blocked: false,
      };
    }
    
    return { guess: "unknown", confidence: "low", blocked: false };
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error(`Failed to analyze drawing: ${error}`);
  }
}

export function isGeminiConfigured(): boolean {
  return !!process.env.GEMINI_API_KEY;
}
