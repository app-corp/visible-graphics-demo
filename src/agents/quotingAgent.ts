/**
 * Quoting and Proposal Agent
 *
 * Assembles professional quote drafts based on client requirements.
 * Pricing is informed by a historical-project lookup tool and industry
 * benchmarks for commercial sign manufacturing.
 *
 * ### Price benchmarks (commercial sign manufacturing)
 * | Sign type | Typical range |
 * |-----------|--------------|
 * | Channel letters | $800 – $3,000 / set |
 * | Cabinet signs | $2,000 – $15,000 |
 * | Pylon / monument signs | $15,000 – $80,000 |
 * | Wall banners | $200 – $1,500 |
 * | Permitting (per location) | $300 – $1,500 |
 *
 * **All quotes are marked `reviewRequired: true`** — a human must approve
 * the draft before it is sent to the client.
 *
 * ### Tools used
 * | Tool | Purpose |
 * |------|---------|
 * | `lookup_similar_projects` | Historical pricing reference |
 *
 * ### Required environment variables
 * `OPENAI_API_KEY`
 */
import {
  runAgent,
  type OpenAITool,
  type ToolHandler,
} from "../core/agentRunner";
import {
  validate,
  schemas,
  type QuoteRequest,
  type QuoteOutput,
} from "../utils/validation";
import logger from "../core/logger";

// ─── System prompt ────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are a Quoting and Proposal Assistant for a U.S.-based electric sign manufacturing and installation company.

Your job is to draft professional quotes and proposals based on client requirements.

Rules:
- All dollar amounts must be realistic for commercial sign manufacturing (channel letters: $800–$3,000/letter set; cabinet signs: $2,000–$15,000; pylon signs: $15,000–$80,000; wall banners: $200–$1,500).
- Always include a line item for permitting fees ($300–$1,500 per location, depending on complexity).
- Always set reviewRequired: true — these drafts require human approval before sending.
- validUntil must be 30 days from today.
- Produce output as a valid JSON object matching the QuoteOutput schema.
- Never fabricate client data; only use information provided.

Output the JSON object directly without any markdown code block.`;

// ─── Tool definitions ─────────────────────────────────────────────────────────

const tools: OpenAITool[] = [
  {
    type: "function",
    function: {
      name: "lookup_similar_projects",
      description:
        "Looks up historical projects with similar scope for pricing reference",
      parameters: {
        type: "object",
        properties: {
          signTypes: { type: "array", items: { type: "string" } },
          locationCount: { type: "number" },
        },
        required: ["signTypes"],
      },
    },
  },
];

const toolHandlers: Record<string, ToolHandler> = {
  lookup_similar_projects: ({ signTypes, locationCount }) => {
    // [Implementation — proprietary]
    void signTypes;
    void locationCount;
    return Promise.resolve({});
  },
};

// ─── Agent entrypoint ─────────────────────────────────────────────────────────

/**
 * Runs the Quoting Agent.
 *
 * Validates `input`, computes the 30-day validity window, and invokes the
 * agentic loop. The model uses `lookup_similar_projects` for pricing context
 * before producing the final JSON quote.
 *
 * @param input - Client and project details
 * @returns Draft quote conforming to `QuoteOutput` (always `reviewRequired: true`)
 *
 * @example
 * const quote = await runQuotingAgent({
 *   clientName: 'Acme Retail',
 *   projectDescription: '10-location rollout – channel letter sets + pylon signs',
 *   locations: ['Austin, TX', 'Dallas, TX'],
 *   signTypes: ['channel letters', 'pylon sign'],
 * });
 */
export async function runQuotingAgent(
  input: QuoteRequest,
): Promise<QuoteOutput> {
  const validation = validate(schemas.QuoteRequestSchema, input);
  if (!validation.success)
    throw new Error(`Invalid input: ${validation.errors.join("; ")}`);

  logger.info("Running Quoting Agent", {
    clientName: validation.data.clientName,
  });

  const today = new Date();
  const validUntil = new Date(today);
  validUntil.setDate(today.getDate() + 30);

  const {
    clientName,
    projectDescription,
    locations,
    signTypes,
    materials = [],
    notes = "",
  } = validation.data;

  const userMessage = `
Prepare a quote for the following project:

Client: ${clientName}
Description: ${projectDescription}
Locations: ${locations.join(", ")}
Sign Types: ${signTypes.join(", ")}
Materials: ${materials.length ? materials.join(", ") : "Standard (to be specified)"}
Notes: ${notes || "None"}

Today's date: ${today.toISOString().slice(0, 10)}
Quote valid until: ${validUntil.toISOString().slice(0, 10)}

Use the lookup_similar_projects tool to get pricing reference, then produce the JSON quote output.
`.trim();

  const { result } = await runAgent({
    agentName: "QuotingAgent",
    systemPrompt: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userMessage }],
    tools,
    toolHandlers,
  });

  // [Result parsing and output validation — proprietary]
  void result;
  return {
    draftSubject: "",
    draftBody: "",
    lineItems: [],
    totalAmount: 0,
    validUntil: validUntil.toISOString().slice(0, 10),
    reviewRequired: true,
  };
}
