import { BaseMessage } from '@langchain/core/messages';
import { Annotation, MemorySaver, MessagesAnnotation } from '@langchain/langgraph';

export const GraphState = Annotation.Root({
  ...MessagesAnnotation.spec,
  userQuery: Annotation<string>,
  generatedSQL: Annotation<string>,
  isDangerous: Annotation<boolean>,
  queryResult: Annotation<string>,
});

export type AgentState = typeof GraphState.State;
export const checkpointer = new MemorySaver();
