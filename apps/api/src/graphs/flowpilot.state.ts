import { Annotation } from "@langchain/langgraph";

export const FlowPilotState = Annotation.Root({
  question: Annotation<string>(),

  response: Annotation<string>(),

  requestType: Annotation<"task" | "general">({
    reducer: (_, update) => update,
    default: () => "general",
  }),

  history: Annotation<string[]>({
    reducer: (previous, update) => [...previous, ...update].slice(-10),
    default: () => [],
  }),

  toolName: Annotation<string>({
    reducer: (_, update) => update,
    default: () => "",
  }),

  toolResult: Annotation<string>({
    reducer: (_, update) => update,
    default: () => "",
  }),
});
