import { GoogleGenAI } from "@google/genai";

// DON'T DELETE THIS COMMENT
// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
//   - do not change this unless explicitly requested by the user

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function guessDrawing(imageBase64: string): Promise<{ guess: string; confidence: string }> {
  try {
    const contents = [
      {
        inlineData: {
          data: imageBase64,
          mimeType: "image/png",
        },
      },
      `You are playing a drawing guessing game. Look at this hand-drawn doodle and guess what it represents.

Rules:
1. Give your SINGLE BEST GUESS as a simple word or short phrase (1-3 words max)
2. Common categories include: animals, food, objects, nature, vehicles, sports, household items
3. Think about what a simple doodle/sketch would typically represent
4. Be direct - just the guess word, no explanations

Respond with JSON in this exact format:
{"guess": "your guess here", "confidence": "high/medium/low"}`,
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
          },
          required: ["guess", "confidence"],
        },
      },
      contents: contents,
    });

    const rawJson = response.text;
    if (rawJson) {
      const data = JSON.parse(rawJson);
      return {
        guess: data.guess?.toLowerCase().trim() || "unknown",
        confidence: data.confidence || "medium",
      };
    }
    
    return { guess: "unknown", confidence: "low" };
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error(`Failed to analyze drawing: ${error}`);
  }
}

export function isGeminiConfigured(): boolean {
  return !!process.env.GEMINI_API_KEY;
}
