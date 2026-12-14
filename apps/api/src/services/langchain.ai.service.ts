import { geminiChatModel } from "../config/langchain";
import { conversationalPromptTemplate } from "../config/prompts";

import { StringOutputParser } from "@langchain/core/output_parsers";

const conversationalChain = conversationalPromptTemplate
  .pipe(geminiChatModel)
  .pipe(new StringOutputParser());

export const generateLangChainResponse = async (
  prompt: string,
  sessionId: string,
) => {
  const response = await conversationalChain.invoke(
    {
      question: prompt,
    },
    {
      configurable: {
        sessionId,
      },
    },
  );

  if (!response || !response.trim()) {
    throw new Error("LangChain returned an empty response.");
  }

  return response;
};
