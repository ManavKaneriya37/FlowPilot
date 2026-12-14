import { genAI } from "../config/gemini";

// const MODEL_NAME = "gemini-4-hydrogen";
const MODEL_NAME = "gemini-3.6-flash";

export const generateAIResponse = async (prompt: string) => {
  const response = await genAI.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  const aiText = response.text;

  if (!aiText || !aiText.trim()) {
    throw new Error("Gemini returned an empty response.");
  }

  return aiText;
};
