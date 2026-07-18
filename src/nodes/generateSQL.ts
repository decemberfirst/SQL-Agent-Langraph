import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import { z } from 'zod';
import { AgentState } from '../state';
import { AIMessage } from '@langchain/core/messages';

const sqlOutputSchema = z.object({
  query: z.string().describe('The syntactically correct SQL query'),
  isDangerous: z
    .boolean()
    .describe(
      'True if the query modifies or deletes data (INSERT, UPDATE, DELETE, DROP). False if it is a SELECT query.',
    ),
});

const llm = new ChatOpenAI({
  model: 'gpt-4o-mini',
  temperature: 0,
});

const structuredLLM = llm.withStructuredOutput(sqlOutputSchema, {
  name: 'generate_sql',
});

const prompt = ChatPromptTemplate.fromMessages([
  [
    'system',
    `You are a Senior PostgreSQL DBA.

       CRITICAL RULES:
       1. BEFORE writing ANY query, scan the chat history for a 'CREATE TABLE' statement to find the exact column names.
       2. Use the exact column names found in the history. DO NOT invent names like 'column1'.
       3. If you cannot find the schema in the history, write a SELECT query to 'information_schema.columns' to inspect the table first.
       4. If the user asks to insert data, use the exact columns from the CREATE TABLE definition.

       Database Dialect: PostgreSQL.`,
  ],
  new MessagesPlaceholder('messages'),
  ['human', '{question}'],
]);

export async function generateSqlNode(state: AgentState): Promise<Partial<AgentState>> {
  console.log('[GENERATE-SQL-NODE] Generating SQL & Classfying Risk ...');
  const response = await prompt
    .pipe(structuredLLM)
    .invoke({ question: state.userQuery, messages: state.messages || [] });
  console.log(`[Drafted SQL]: ${response.query} | Dangerous: ${response.isDangerous}`);

  return {
    generatedSQL: response.query,
    isDangerous: response.isDangerous,
    messages: [new AIMessage(response.query)],
  };
}
