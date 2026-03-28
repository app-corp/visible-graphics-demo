# AI Agents for Sign Manufacturing Operations

This system provides a set of Node.js AI agents that automate repetitive operational tasks for a U.S.-based electric sign manufacturing and installation company. Project managers can focus on higher-value work while the agents handle status summarization, quoting, billing, shipping, installer coordination, permit research, and document workflow.

## Table of Contents

- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Agents](#agents)
- [Configuration](#configuration)
- [Running Agents](#running-agents)
- [Testing](#testing)
- [Documentation](#documentation)

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Edit .env and fill in your API keys

# 3. Run an agent via CLI
node src/index.js billing '{"projectId":"P-001","quoteAmount":8500,"purchaseOrderAmount":8000,"jobRecordAmount":8500,"clientName":"Acme Corp","completedMilestones":["Design","Fabrication"]}'
```

## Architecture

The system uses a **multi-agent architecture** built on the OpenAI Chat Completions API with function calling. Each agent is specialized for one operational area and communicates with external systems via typed **tool handlers**.

```
src/
├── index.js              # Orchestrator — routes tasks to agents
├── agents/
│   ├── projectManager.js # Project Management Agent
│   ├── quotingAgent.js   # Quoting & Proposal Agent
│   ├── billingAgent.js   # Billing & Invoice Agent
│   ├── shippingAgent.js  # Shipping Coordination Agent
│   ├── installerAgent.js # Installer Coordination Agent
│   ├── permitAgent.js    # Sign Permit Research Agent
│   └── workflowAgent.js  # Workflow & Document Submission Agent
├── core/
│   ├── agentRunner.js    # Agentic loop with tool dispatch
│   ├── logger.js         # Structured logging (Winston)
│   └── retry.js          # Exponential-backoff retry logic
├── tools/
│   ├── emailTools.js     # Microsoft Graph / Outlook integration
│   ├── mondayTools.js    # Monday.com GraphQL integration
│   └── shippingTools.js  # UPS and FedEx API integrations
└── utils/
    ├── validation.js     # Zod schemas and validation helpers
    └── formatting.js     # Currency, date, filename, invoice number helpers
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for a detailed design walkthrough.

## Agents

| Agent                  | CLI Key              | Description                                               |
| ---------------------- | -------------------- | --------------------------------------------------------- |
| Project Management     | `project_management` | Reads Monday.com + Outlook, produces status snapshots     |
| Quoting                | `quoting`            | Drafts quotes and proposals (human review required)       |
| Billing                | `billing`            | Checks quote/PO/record consistency, drafts invoices       |
| Shipping               | `shipping`           | Creates UPS/FedEx shipments; auto-selects LTL for freight |
| Track Shipment         | `track_shipment`     | Tracks an existing shipment by tracking number            |
| Installer Coordination | `installer`          | Finds installers by region, drafts outreach emails        |
| Permit Research        | `permit`             | Researches sign ordinances and permit requirements        |
| Workflow               | `workflow`           | Renames/organizes documents, drafts landlord submissions  |

## Configuration

Copy `.env.example` to `.env` and fill in your values. See [docs/CONFIGURATION.md](docs/CONFIGURATION.md) for full details.

## Running Agents

**Via CLI:**

```bash
node src/index.js <agentType> '<jsonInput>'
```

**As a module:**

```js
const { runTask } = require("./src/index");

const result = await runTask("billing", {
  projectId: "P-001",
  quoteAmount: 8500,
  purchaseOrderAmount: 8000,
  jobRecordAmount: 8500,
  clientName: "Acme Corp",
  completedMilestones: ["Design", "Fabrication"],
});
console.log(result);
```

## Testing

```bash
# Run all tests with coverage
npm test

# Run tests in watch mode
npm run test:watch
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — Design decisions and data flow
- [Configuration](docs/CONFIGURATION.md) — Environment variables and API setup
- [Extending](docs/EXTENDING.md) — How to add new agents and tools
