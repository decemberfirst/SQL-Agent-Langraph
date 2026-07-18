import { AgentState } from '../state';
import { pool } from '../db';
import { SystemMessage } from '@langchain/core/messages';

export async function executeSqlNode(state: AgentState): Promise<Partial<AgentState>> {
  console.log(`[EXECUTE-SQL-NODE] Executing SQL in Database`);

  try {
    const result = await pool.query(state.generatedSQL);
    let resultText = '';
    if (result.command === 'SELECT') {
      resultText = JSON.stringify(result.rows);
    } else {
      resultText = `SUCCESS: ${result.command}. ${result.rowCount ?? 0} rows affected.`;
    }

    return {
      queryResult: `SUCCESS: ${result.command} executed. ${result.rowCount ?? 0} rows affected.`,
      messages: [new SystemMessage(resultText)],
    };
  } catch (err: any) {
    console.error(`[DATABASE-ERROR]`, err.message);
    return {
      queryResult: `ERROR: ${err.message}`,
    };
  }
}
