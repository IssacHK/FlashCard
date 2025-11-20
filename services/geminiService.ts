import { GoogleGenAI, Type } from "@google/genai";
import { Flashcard } from "../types";

// Initialize the client
// Note: In a real production app, you'd handle the key more securely or via a backend proxy.
// For this demo, we assume process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateFlashcardsFromTopic = async (topic: string, count: number = 10): Promise<Omit<Flashcard, 'id'>[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate ${count} flashcards about "${topic}". The cards should cover key concepts, definitions, and important facts suitable for studying.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              term: {
                type: Type.STRING,
                description: "The concept, word, or question on the front of the card.",
              },
              definition: {
                type: Type.STRING,
                description: "The explanation, answer, or detail on the back of the card.",
              }
            },
            required: ["term", "definition"],
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as Omit<Flashcard, 'id'>[];
    }
    return [];
  } catch (error) {
    console.error("Error generating flashcards:", error);
    throw error;
  }
};

export const generateFlashcardsFromText = async (text: string): Promise<Omit<Flashcard, 'id'>[]> => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Extract key learning points from the following text and convert them into flashcards. Text: "${text.substring(0, 10000)}"`, // Limit text length for safety
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                term: {
                  type: Type.STRING,
                  description: "The concept or question extracted from the text.",
                },
                definition: {
                  type: Type.STRING,
                  description: "The explanation or answer derived from the text.",
                }
              },
              required: ["term", "definition"],
            },
          },
        },
      });
  
      if (response.text) {
        return JSON.parse(response.text) as Omit<Flashcard, 'id'>[];
      }
      return [];
    } catch (error) {
      console.error("Error generating flashcards from text:", error);
      throw error;
    }
  };