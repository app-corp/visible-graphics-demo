# Extending the System

## Adding a New Agent

### 1. Create the agent file

Create `src/agents/myNewAgent.js`:

```js
const { runAgent } = require('../core/agentRunner');
const { validate, schemas } = require('../utils/validation');
const logger = require('../core/logger');

const SYSTEM_PROMPT = `You are a ... assistant. Rules: ...`;

const tools = [
  {
    type: 'function',
    function: {
      name: 'my_tool',
      description: 'Does something useful',
      parameters: {
        type: 'object',
        properties: { input: { type: 'string' } },
        required: ['input'],
      },
    },
  },
];

const toolHandlers = {
  my_tool: async ({ input }) => {
    // Call an external API or perform logic
    return { result: `Processed: ${input}` };
  },
};

async function runMyNewAgent(input) {
  // Optionally validate input with a Zod schema
  logger.info('Running MyNewAgent', input);

  const { result } = await runAgent({
    agentName: 'MyNewAgent',
    systemPrompt: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: JSON.stringify(input) }],
    tools,
    toolHandlers,
  });

  return { result };
}

module.exports = { runMyNewAgent };
```

### 2. Register the agent in the orchestrator

In `src/index.js`, add an import and a case:

```js
const { runMyNewAgent } = require('./agents/myNewAgent');

// Inside runTask():
case 'my_new_agent':
  return runMyNewAgent(input);
```

### 3. Add an input/output schema (recommended)

In `src/utils/validation.js`, define Zod schemas:

```js
const MyNewAgentInputSchema = z.object({
  projectId: ProjectIdSchema,
  // ... more fields
});

// Export in schemas object
schemas: {
  // ...
  MyNewAgentInputSchema,
}
```

### 4. Write tests

Create `tests/agents/myNewAgent.test.js` following the pattern of existing agent tests.

## Adding a New Tool Integration

Tools live in `src/tools/`. Each tool file exports async functions that wrap an external API.

Key patterns to follow:
- Use `withRetry()` for all HTTP calls
- Use `logger.info/warn/error` for observability
- Throw `Error` with descriptive messages for unrecoverable failures
- Never hard-code credentials — read from `process.env`

Example skeleton:

```js
const axios = require('axios');
const { withRetry } = require('../core/retry');
const logger = require('../core/logger');

async function myExternalApiCall(params) {
  logger.info('Calling external API', params);
  return withRetry(
    () => axios.post('https://api.example.com/endpoint', params, {
      headers: { Authorization: `Bearer ${process.env.MY_API_KEY}` },
    }),
    { operationName: 'My API call' }
  );
}

module.exports = { myExternalApiCall };
```

## Adjusting Discrepancy Thresholds

The billing agent uses two thresholds in `src/agents/billingAgent.js`:

```js
const DISCREPANCY_WARNING_THRESHOLD_PCT = 1;  // 1% triggers a warning
const DISCREPANCY_ERROR_THRESHOLD_PCT = 5;    // 5% triggers an error (blocks invoice draft)
```

Adjust these to match your business tolerance.

## Changing the LTL Threshold

The shipping agent in `src/agents/shippingAgent.js` auto-routes to LTL when:

```js
const LTL_WEIGHT_THRESHOLD_LBS = 150;
const LTL_DIMENSIONS_THRESHOLD_IN = 96;  // 8 feet in any dimension
```

Update these values to match your carrier contracts and sign sizes.
