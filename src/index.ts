import 'dotenv/config';

import logger from './core/logger';
import { runProjectManagementAgent } from './agents/projectManager';
import { runQuotingAgent } from './agents/quotingAgent';
import { runBillingAgent } from './agents/billingAgent';
import { runShippingAgent, trackShipment } from './agents/shippingAgent';
import { runInstallerAgent } from './agents/installerAgent';
import { runPermitAgent } from './agents/permitAgent';
import { runWorkflowAgent } from './agents/workflowAgent';

// ─── Types ────────────────────────────────────────────────────────────────────

type AgentType =
  | 'project_management'
  | 'quoting'
  | 'billing'
  | 'shipping'
  | 'track_shipment'
  | 'installer'
  | 'permit'
  | 'workflow';

const VALID_AGENT_TYPES: AgentType[] = [
  'project_management',
  'quoting',
  'billing',
  'shipping',
  'track_shipment',
  'installer',
  'permit',
  'workflow',
];

// ─── Orchestrator ─────────────────────────────────────────────────────────────

/**
 * Routes a task to the appropriate specialist agent.
 *
 * ### Agent registry
 * | agentType | Agent | Primary integrations |
 * |-----------|-------|----------------------|
 * | `project_management` | ProjectManagementAgent | Monday.com, Outlook |
 * | `quoting` | QuotingAgent | Historical pricing database |
 * | `billing` | BillingAgent | Internal calculations |
 * | `shipping` | ShippingAgent | UPS, FedEx |
 * | `track_shipment` | ShippingAgent (track) | UPS, FedEx |
 * | `installer` | InstallerAgent | Installer database |
 * | `permit` | PermitAgent | Municipal code database |
 * | `workflow` | WorkflowAgent | Document processing |
 *
 * @param agentType - The agent to invoke
 * @param input - Agent-specific input object (validated inside each agent)
 * @returns Agent-specific output object
 */
export async function runTask(agentType: AgentType, input: Record<string, unknown>): Promise<unknown> {
  logger.info('Orchestrator: routing task to agent', { agentType });

  switch (agentType) {
    case 'project_management':
      return runProjectManagementAgent(input as Parameters<typeof runProjectManagementAgent>[0]);
    case 'quoting':
      return runQuotingAgent(input as Parameters<typeof runQuotingAgent>[0]);
    case 'billing':
      return runBillingAgent(input as Parameters<typeof runBillingAgent>[0]);
    case 'shipping':
      return runShippingAgent(input as Parameters<typeof runShippingAgent>[0]);
    case 'track_shipment':
      return trackShipment(
        input.carrier as 'ups' | 'fedex',
        input.trackingNumber as string
      );
    case 'installer':
      return runInstallerAgent(input as Parameters<typeof runInstallerAgent>[0]);
    case 'permit':
      return runPermitAgent(input as Parameters<typeof runPermitAgent>[0]);
    case 'workflow':
      return runWorkflowAgent(input as Parameters<typeof runWorkflowAgent>[0]);
    default: {
      const exhaustive: never = agentType;
      throw new Error(
        `Unknown agent type: "${exhaustive}". Valid types: ${VALID_AGENT_TYPES.join(', ')}`
      );
    }
  }
}

// ─── CLI entrypoint ───────────────────────────────────────────────────────────

if (require.main === module) {
  const [, , agentType, inputJson] = process.argv;

  if (!agentType) {
    logger.error('Usage: ts-node src/index.ts <agentType> [inputJson]');
    logger.info(`Available agent types: ${VALID_AGENT_TYPES.join(', ')}`);
    process.exit(1);
  }

  let input: Record<string, unknown> = {};
  if (inputJson) {
    try {
      input = JSON.parse(inputJson) as Record<string, unknown>;
    } catch {
      logger.error('Invalid JSON input provided');
      process.exit(1);
    }
  }

  runTask(agentType as AgentType, input)
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
      process.exit(0);
    })
    .catch((err: Error) => {
      logger.error(`Task failed: ${err.message}`, { stack: err.stack });
      process.exit(1);
    });
}
