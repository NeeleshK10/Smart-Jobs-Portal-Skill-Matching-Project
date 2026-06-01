import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

let openai = null;
let isOpenAIConfigured = false;

if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  isOpenAIConfigured = true;
  console.log("[AI] OpenAI API client configured successfully");
} else {
  console.warn(
    "[AI] OPENAI_API_KEY is missing in .env. Falling back to local rule-based NLP parser and cosine similarity matching."
  );
}

export const getOpenAIStatus = () => isOpenAIConfigured;
export default openai;
