import { geminiChatModel } from "../config/langchain";
import { FlowPilotState } from "./flowpilot.state";

export const generateResponseNode = async (
  state: typeof FlowPilotState.State,
) => {
  const response = await geminiChatModel.invoke(state.question);

  if (typeof response.content !== "string") {
    throw new Error("Gemini returned an invalid response.");
  }

  return {
    response: response.content,
  };
};

export const classifyRequestNode = async (
  state: typeof FlowPilotState.State,
) => {
  const prompt = `
    Classify the following user request.

    Return only one word:
    - task: If the request is about creating, updating, deleting or managing tasks.
    - general: For all other requests.

    User request: ${state.question}
  `;

  const result = await geminiChatModel.invoke(prompt);

  const requestType =
    typeof result.content === "string" &&
    result.content.trim().toLowerCase() === "task"
      ? "task"
      : "general";

  return {
    requestType,
  };
};

export const generalResponseNode = async (
  state: typeof FlowPilotState.State,
) => {
  const prompt = `
    You are FlowPilot, an AI-powered workflow assistant.

    Previous conversation:
    ${state.history.join("\n")}

    Current question:
    ${state.question}

    Answer using the previous conversation whenever relevant.
  `;

  const response = await geminiChatModel.invoke(prompt);

  if (typeof response.content !== "string") {
    throw new Error("Gemini returned as invalid response");
  }

  return {
    response: response.content,
    history: [`User: ${state.question}`, `Assistant: ${response.content}`],
  };
};

export const taskResponseNode = async (state: typeof FlowPilotState.State) => {
  const prompt = `
  You are FlowPilot, an AI-powered task management assistant.

  Previous conversation:
  ${state.history.join("\n")}

  The user has made a task-related request:
  ${state.question}

  Explain how you can help with this task request.
  Do not claim that any task has been created or modified.
`;

  const response = await geminiChatModel.invoke(prompt);

  if (typeof response.content !== "string") {
    throw new Error("Gemini returned an invalid response");
  }

  return {
    response: response.content,
    history: [
      `User: ${state.question}
      Assistant: ${response.content}
      `,
    ],
  };
};
