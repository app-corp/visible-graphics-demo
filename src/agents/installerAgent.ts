/**
 * Installer / Subcontractor Coordination Agent
 *
 * Identifies qualified sign installers in a target region, verifies their
 * credentials, and drafts professional outreach emails — all for human review
 * before any message is sent.
 *
 * ### Workflow
 * 1. Search the installer database by city, state, and sign type(s)
 * 2. For each candidate: check insurance currency, license status, and W-9
 * 3. Draft a tailored outreach email requesting availability, quote, and COI
 * 4. Return the full outreach package with a follow-up reminder date (5 business days)
 *
 * **No emails are sent automatically.** Every draft requires human approval.
 *
 * ### Tools used
 * | Tool | Purpose |
 * |------|---------|
 * | `search_installers_by_region` | Installer database lookup |
 * | `get_installer_credentials` | Insurance / license verification |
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
  type InstallerSearch,
  type InstallerOutreachOutput,
} from "../utils/validation";
import logger from "../core/logger";

// ─── System prompt ────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are an Installer Coordination Assistant for a U.S.-based electric sign manufacturing and installation company.

Your job is to identify qualified sign installers in a specific region and draft professional outreach emails.

Rules:
- Only use the tools provided to look up installer data. Never fabricate installer names or contact info.
- Outreach emails must be professional, specific about the project scope, and request: (1) availability, (2) quote, (3) proof of insurance.
- followUpDate should be 5 business days from today.
- Output a valid JSON object matching the InstallerOutreachOutput schema.
- Do not send emails directly — all drafts require human review.`;

// ─── Tool definitions ─────────────────────────────────────────────────────────

const tools: OpenAITool[] = [
  {
    type: "function",
    function: {
      name: "search_installers_by_region",
      description:
        "Searches the installer database for qualified sign installers in a region",
      parameters: {
        type: "object",
        properties: {
          city: { type: "string" },
          state: { type: "string", description: "2-letter state code" },
          signTypes: { type: "array", items: { type: "string" } },
          radiusMiles: {
            type: "number",
            description: "Search radius in miles (default 75)",
          },
        },
        required: ["city", "state", "signTypes"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_installer_credentials",
      description:
        "Checks if an installer has current insurance and credentials on file",
      parameters: {
        type: "object",
        properties: {
          installerName: { type: "string" },
        },
        required: ["installerName"],
      },
    },
  },
];

const toolHandlers: Record<string, ToolHandler> = {
  search_installers_by_region: ({ city, state, signTypes, radiusMiles }) => {
    // [Implementation — proprietary]
    void city;
    void state;
    void signTypes;
    void radiusMiles;
    return Promise.resolve({ results: [] });
  },
  get_installer_credentials: ({ installerName }) => {
    // [Implementation — proprietary]
    void installerName;
    return Promise.resolve({});
  },
};

// ─── Agent entrypoint ─────────────────────────────────────────────────────────

/**
 * Runs the Installer Coordination Agent.
 *
 * Validates `input`, computes the follow-up date, and invokes the agentic
 * loop. The model searches for installers, verifies credentials, and drafts
 * outreach emails before returning the structured output.
 *
 * @param input - Project location, sign types, and optional schedule details
 * @returns Installer outreach package with email drafts and follow-up date
 *
 * @example
 * const outreach = await runInstallerAgent({
 *   projectId: 'P-1001',
 *   city: 'Austin',
 *   state: 'TX',
 *   signTypes: ['channel letters', 'cabinet sign'],
 *   scheduledDate: '2026-05-15',
 * });
 */
export async function runInstallerAgent(
  input: InstallerSearch,
): Promise<InstallerOutreachOutput> {
  const validation = validate(schemas.InstallerSearchSchema, input);
  if (!validation.success)
    throw new Error(`Invalid input: ${validation.errors.join("; ")}`);

  const {
    projectId,
    city,
    state,
    signTypes,
    scheduledDate,
    notes = "",
  } = validation.data;

  logger.info("Running Installer Coordination Agent", {
    projectId,
    city,
    state,
  });

  const today = new Date();
  const followUp = new Date(today);
  followUp.setDate(today.getDate() + 7);

  const userMessage = `
Find qualified sign installers for the following project:

Project ID: ${projectId}
Location: ${city}, ${state}
Sign Types: ${signTypes.join(", ")}
Scheduled Installation Date: ${scheduledDate || "TBD"}
Notes: ${notes || "None"}

Today's date: ${today.toISOString().slice(0, 10)}

Steps:
1. Use search_installers_by_region to find qualified installers
2. Check credentials for each installer
3. Draft professional outreach emails requesting availability and quotes
4. Return the JSON output
`.trim();

  const { result } = await runAgent({
    agentName: "InstallerAgent",
    systemPrompt: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userMessage }],
    tools,
    toolHandlers,
  });

  // [Result parsing and output validation — proprietary]
  void result;
  return {
    projectId,
    installers: [],
    outreachSentCount: 0,
    followUpDate: followUp.toISOString().slice(0, 10),
  };
}
