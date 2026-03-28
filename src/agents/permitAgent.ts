/**
 * Sign Permit and Code Research Agent
 *
 * Researches local sign ordinances, size restrictions, and permit
 * requirements for a given city/state. Produces a structured checklist for
 * project managers to follow when preparing permit applications.
 *
 * ### Output checklist items (always generated)
 * - Permit application
 * - Sign drawings (site plan, elevation, electrical)
 * - Electrical permit (if illuminated)
 * - Landlord / property-owner authorization letter
 * - Site plan
 * - Sign code compliance statement
 *
 * All outputs include a mandatory disclaimer reminding users to verify
 * requirements directly with the local jurisdiction.
 *
 * ### Tools used
 * | Tool | Purpose |
 * |------|---------|
 * | `lookup_sign_ordinance` | General sign regulations for a jurisdiction |
 * | `lookup_permit_requirements` | Required documents and fee estimates per sign type |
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
  type PermitResearchInput,
  type PermitResearchOutput,
} from "../utils/validation";
import logger from "../core/logger";

// ─── System prompt ────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are a Sign Permit Research Assistant for a U.S.-based electric sign manufacturing and installation company.

Your job is to research local sign ordinances and produce a clear, structured checklist.

Rules:
- Use only the tools provided to look up permit information.
- Never fabricate specific size limits or permit fees — if you don't know, mark the item as "unknown".
- Always include the following disclaimer: "This summary is for internal reference only. Verify all requirements directly with the local jurisdiction before submitting permit applications."
- The checklist must cover: permit application, sign drawings, electrical permit, landlord approval, site plan, sign code compliance.
- Output a valid JSON object matching the PermitResearchOutput schema.
- Do not include markdown code blocks in your output.`;

// ─── Tool definitions ─────────────────────────────────────────────────────────

const tools: OpenAITool[] = [
  {
    type: "function",
    function: {
      name: "lookup_sign_ordinance",
      description: "Looks up sign ordinance information for a city/county",
      parameters: {
        type: "object",
        properties: {
          city: { type: "string" },
          state: { type: "string", description: "2-letter state code" },
        },
        required: ["city", "state"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "lookup_permit_requirements",
      description:
        "Looks up permit application requirements for a jurisdiction",
      parameters: {
        type: "object",
        properties: {
          city: { type: "string" },
          state: { type: "string" },
          signType: { type: "string" },
        },
        required: ["city", "state", "signType"],
      },
    },
  },
];

const toolHandlers: Record<string, ToolHandler> = {
  lookup_sign_ordinance: ({ city, state }) => {
    // [Implementation — proprietary]
    void city;
    void state;
    return Promise.resolve({});
  },
  lookup_permit_requirements: ({ city, state, signType }) => {
    // [Implementation — proprietary]
    void city;
    void state;
    void signType;
    return Promise.resolve({});
  },
};

// ─── Agent entrypoint ─────────────────────────────────────────────────────────

/**
 * Runs the Permit Research Agent.
 *
 * Validates `input`, then invokes the agentic loop. The model calls
 * `lookup_sign_ordinance` once and `lookup_permit_requirements` for each sign
 * type before producing the final JSON checklist.
 *
 * @param input - Project location, sign types, and optional site description
 * @returns Structured permit checklist with size restrictions and source URLs
 *
 * @example
 * const permitInfo = await runPermitAgent({
 *   projectId: 'P-1001',
 *   city: 'Austin',
 *   state: 'TX',
 *   signTypes: ['channel letters', 'pylon sign'],
 *   locationDescription: 'Strip mall, Highway 183 frontage',
 * });
 */
export async function runPermitAgent(
  input: PermitResearchInput,
): Promise<PermitResearchOutput> {
  const validation = validate(schemas.PermitResearchInputSchema, input);
  if (!validation.success)
    throw new Error(`Invalid input: ${validation.errors.join("; ")}`);

  const {
    projectId,
    city,
    state,
    signTypes,
    locationDescription = "",
  } = validation.data;

  logger.info("Running Permit Research Agent", { projectId, city, state });

  const userMessage = `
Research sign permit requirements for the following project:

Project ID: ${projectId}
Location: ${city}, ${state}
Sign Types: ${signTypes.join(", ")}
Location Description: ${locationDescription || "Not provided"}

Steps:
1. Use lookup_sign_ordinance to get general sign regulations
2. Use lookup_permit_requirements for each sign type
3. Produce a complete permit checklist and summary
`.trim();

  const { result } = await runAgent({
    agentName: "PermitAgent",
    systemPrompt: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userMessage }],
    tools,
    toolHandlers,
  });

  // [Result parsing and output validation — proprietary]
  void result;
  return {
    projectId,
    jurisdiction: `${city}, ${state}`,
    summary: "",
    checklist: [],
    sizeRestrictions: [],
    permitRequired: true,
    disclaimerNote:
      "This summary is for internal reference only. Verify all requirements directly with the local jurisdiction before submitting permit applications.",
  };
}
