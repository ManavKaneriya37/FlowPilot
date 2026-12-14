import { InMemoryChatMessageHistory } from "@langchain/core/chat_history";

const conversationHistories = new Map<string, InMemoryChatMessageHistory>();

export const getChatHistory = (sessionId: string) => {
  if (!conversationHistories.has(sessionId)) {
    conversationHistories.set(sessionId, new InMemoryChatMessageHistory());
  }

  return conversationHistories.get(sessionId);
};
