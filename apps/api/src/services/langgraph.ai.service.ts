import { flowPilotGraph } from "../graphs/flowpilot.graph";

export const generateLangGraphResponse = async (
  question: string,
  conversationId: string,
  userId: number,
) => {
  const result = await flowPilotGraph.invoke(
    {
      question,
      response: "",
    },
    {
      configurable: {
        thread_id: `${userId}:${conversationId}`,
      },
    },
  );

  return result.response;
};
