import { interrupt } from '@langchain/langgraph';
import { AgentState } from '../state';
import { SystemMessage } from '@langchain/core/messages';

export async function firewallNode(state: AgentState): Promise<Partial<AgentState>> {
  console.log('[Node]: Firewall Triggered for Dangerous Action.');

  const humanApprovedSql = interrupt({
    action: 'Review required for destructive SQL',
    sql: state.generatedSQL,
  });

  return {
    generatedSQL: humanApprovedSql as string,
    messages: [new SystemMessage(humanApprovedSql as string)],
  };
}
