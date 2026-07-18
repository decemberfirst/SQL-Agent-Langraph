import { AgentState } from '../state';

export function routeBasedOnRisk(state: AgentState): string {
  if (state.isDangerous) return 'firewall';
  return 'executeSQL';
}
