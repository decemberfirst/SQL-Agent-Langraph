import { StateGraph, START, END } from '@langchain/langgraph';
import { GraphState, checkpointer, AgentState } from './state';
import { generateSqlNode } from './nodes/generateSQL';
import { routeBasedOnRisk } from './nodes/router';
import { firewallNode } from './nodes/firewall';
import { executeSqlNode } from './nodes/executeSQL';

export const workflow = new StateGraph(GraphState)
  .addNode('generateSQL', generateSqlNode)
  .addNode('firewall', firewallNode)
  .addNode('executeSQL', executeSqlNode)
  .addEdge(START, 'generateSQL')
  .addConditionalEdges('generateSQL', routeBasedOnRisk)
  .addEdge('firewall', 'executeSQL')
  .addEdge('executeSQL', END);

export const app = workflow.compile({ checkpointer });
