import { StateGraph, START, END, MemorySaver } from "@langchain/langgraph";

import { FlowPilotState } from "./flowpilot.state";

import {
  classifyRequestNode,
  generalResponseNode,
  taskResponseNode,
} from "./flowpilot.nodes";

import { checkpointer } from "../config/checkpointer";

const flowPilotWorkflow = new StateGraph(FlowPilotState)
  .addNode("classifyRequest", classifyRequestNode)
  .addNode("generalResponse", generalResponseNode)
  .addNode("taskResponse", taskResponseNode)
  .addEdge(START, "classifyRequest")
  .addConditionalEdges("classifyRequest", (state) => state.requestType, {
    task: "taskResponse",
    general: "generalResponse",
  })
  .addEdge("taskResponse", END)
  .addEdge("generalResponse", END);

export const flowPilotGraph = flowPilotWorkflow.compile({
  checkpointer,
});
