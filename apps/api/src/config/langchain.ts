import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing from environment variable.");
}

export const geminiChatModel = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  apiKey,
  temperature: 0.7,
});
