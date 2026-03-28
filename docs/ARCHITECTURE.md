# Architecture

## Overview

This system implements a **multi-agent architecture** for automating operational workflows at a U.S.-based electric sign manufacturing company. Each agent is specialized for one domain and can be invoked independently or composed by the orchestrator.

## Design Decisions

### One Agent per Workflow Area

Rather than a single monolithic agent, each operational area has its own agent with a focused system prompt, a minimal tool set, and its own input/output schema. This makes each agent easier to test, debug, and extend independently.

### OpenAI Function Calling as the Agent Loop

Each agent uses the OpenAI Chat Completions API with function calling (`tool_choice: auto`). The `agentRunner.js` module implements the standard agentic loop:

1. Send system prompt + user message + available tools to the model
2. If the model returns tool calls, dispatch them to local handlers
3. Append tool results and continue the loop
4. Return when the model produces a final assistant message (no more tool calls)

A `maxTurns` guard prevents infinite loops.

### Preventing Hallucinations in Financial Outputs

The Billing Agent (`billingAgent.js`) uses **deterministic, code-based logic** rather than LLM generation for all financial checks:

- Amount consistency checks are pure arithmetic (no LLM involved)
- Invoice draft amounts are computed from validated source data
- Error-level discrepancies (>5% variance) block draft creation entirely
- Every output sets `requiresHumanReview: true` when any issue is detected

### Structured Output Validation

All agent inputs and outputs are validated with [Zod](https://zod.dev/) schemas defined in `src/utils/validation.js`. If output validation fails, a warning is logged and the raw result is returned so no data is silently lost.

### Retry Logic

All external API calls are wrapped with `withRetry()` (see `src/core/retry.js`), which provides:

- Exponential backoff with jitter
- Configurable `maxRetries`, `baseDelayMs`, `maxDelayMs`
- Retries only on retryable errors: network errors (`ECONNRESET`, `ETIMEDOUT`) and HTTP 429/500/502/503/504
- Immediate failure (no retry) on 4xx client errors

### Structured Logging

All agents use [Winston](https://github.com/winstonjs/winston) with structured JSON metadata. The log level is controlled via the `LOG_LEVEL` environment variable. Logs can optionally be written to a file via `LOG_FILE`.

## Data Flow

```
User / Cron / Webhook
        │
        ▼
  Orchestrator (src/index.js)
        │
        ▼
  Agent (e.g. billingAgent.js)
        │
        ├── validate input (Zod)
        │
        ├── agentRunner.js (OpenAI loop)
        │       │
        │       └── tool handlers → external APIs
        │               (Monday.com, Outlook, UPS, FedEx)
        │
        ├── validate output (Zod)
        │
        └── return structured result
```

## Discrepancy Handling (Billing Agent)

Given the practical scenario: quote = $8,500, PO = $8,000, record = $8,500:

1. `checkAmountConsistency()` detects PO vs. quote differs by 5.88% → **error severity**
2. Because an error-level discrepancy exists, **no draft invoice is created**
3. `requiresHumanReview = true`
4. `reviewNotes` includes a clear description of each discrepancy
5. The project manager must resolve the PO before the agent will produce a draft

This behavior ensures the system surfaces exceptions rather than silently guessing.
