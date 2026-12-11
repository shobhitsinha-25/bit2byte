import { ChatGoogle } from "@langchain/google";

const apiKey = process.env.GOOGLE_API_KEY;

if (!apiKey) {
  throw new Error("GOOGLE_API_KEY is not configured");
}

export const chatModel = new ChatGoogle({
  apiKey,
  model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  temperature: 0,
});