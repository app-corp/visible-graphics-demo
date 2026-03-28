/**
 * Project Management Agent
 *
 * Reads active project data from Monday.com and cross-references it with
 * Outlook email threads to produce a structured operational snapshot for
 * project managers.
 *
 * ### Capabilities
 * - Status snapshot for all active projects (or a single project)
 * - Missing-information flags (permits pending, unassigned installer, etc.)
 * - Upcoming deadline highlights (7-day and 14-day horizons)
 * - Prioritised "next actions" list (max 5 per project)
 * - Plain-English 2–3 sentence summary per project
 *
 * ### Tools used
 * | Tool | Source |
 * |------|--------|
 * | `get_active_projects` | Monday.com board |
 * | `get_project_by_id` | Monday.com item |
 * | `get_recent_emails` | Outlook / Microsoft Graph |
 * | `get_email_thread` | Outlook / Microsoft Graph |
 *
 * ### Required environment variables
 * `OPENAI_API_KEY`, `MONDAY_BOARD_ID`, `PM_EMAIL`
 */
import { runAgent, type OpenAITool, type ToolHandler } from '../core/agentRunner';
import { getActiveProjects, getProjectById } from '../tools/mondayTools';
import { getRecentEmails, getEmailThread } from '../tools/emailTools';
import { validate, schemas, type ProjectSummaryInput, type ProjectSummaryOutput } from '../utils/validation';
import logger from '../core/logger';

// ─── System prompt ────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are a Project Management Assistant for a U.S.-based electric sign manufacturing and installation company.

Your job is to analyze active projects and produce clear, structured summaries for project managers.

For each project, you must:
1. Identify the current status (design, fabrication, permitting, shipping, installation, complete)
2. List any missing information (permits pending, missing PO, no installer assigned, etc.)
3. Highlight upcoming deadlines (next 7 days first, then 14 days)
4. Generate a "Next Actions" list – maximum 5 concrete, prioritized action items
5. Write a 2-3 sentence plain-English summary

Rules:
- Never invent project data. Only summarize what the tools return.
- If data is missing, flag it explicitly rather than guessing.
- Dates must be in ISO 8601 format (YYYY-MM-DD).
- Output must be a valid JSON object matching the ProjectSummaryOutput schema.`;

// ─── Tool definitions ─────────────────────────────────────────────────────────

const tools: OpenAITool[] = [
  {
    type: 'function',
    function: {
      name: 'get_active_projects',
      description: 'Fetches all active projects from Monday.com board',
      parameters: {
        type: 'object',
        properties: {
          boardId: { type: 'string', description: 'The Monday.com board ID to query' },
        },
        required: ['boardId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_project_by_id',
      description: 'Fetches details for a single project from Monday.com',
      parameters: {
        type: 'object',
        properties: {
          itemId: { type: 'string', description: 'Monday.com item ID' },
        },
        required: ['itemId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_recent_emails',
      description: 'Fetches recent emails from the project management inbox',
      parameters: {
        type: 'object',
        properties: {
          userEmail: { type: 'string', description: 'Mailbox email address' },
          top: { type: 'number', description: 'Number of emails to retrieve (default 20)' },
          subject: { type: 'string', description: 'Optional subject filter' },
        },
        required: ['userEmail'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_email_thread',
      description: 'Fetches a complete email thread for a project',
      parameters: {
        type: 'object',
        properties: {
          userEmail: { type: 'string' },
          conversationId: { type: 'string' },
        },
        required: ['userEmail', 'conversationId'],
      },
    },
  },
];

const toolHandlers: Record<string, ToolHandler> = {
  get_active_projects: ({ boardId }) => getActiveProjects(boardId as string),
  get_project_by_id: ({ itemId }) => getProjectById(itemId as string),
  get_recent_emails: ({ userEmail, top, subject }) =>
    getRecentEmails(userEmail as string, { top: top as number | undefined, subject: subject as string | undefined }),
  get_email_thread: ({ userEmail, conversationId }) =>
    getEmailThread(userEmail as string, conversationId as string),
};

// ─── Agent entrypoint ─────────────────────────────────────────────────────────

/**
 * Runs the Project Management Agent.
 *
 * Validates `input`, builds a context-rich user message, then invokes the
 * agentic loop. The model autonomously fetches Monday.com project data and
 * email threads before producing the final JSON snapshot.
 *
 * @param input - Filter options (optional projectId, date range, includeCompleted)
 * @returns Structured project summary conforming to `ProjectSummaryOutput`
 *
 * @example
 * const summary = await runProjectManagementAgent({});
 * console.log(summary.projects[0].nextActions);
 */
export async function runProjectManagementAgent(
  input: ProjectSummaryInput
): Promise<ProjectSummaryOutput> {
  const validation = validate(schemas.ProjectSummaryInputSchema, input);
  if (!validation.success) throw new Error(`Invalid input: ${validation.errors.join('; ')}`);

  const boardId = process.env.MONDAY_BOARD_ID;
  const pmEmail = process.env.PM_EMAIL;

  if (!boardId) throw new Error('MONDAY_BOARD_ID environment variable is not set');
  if (!pmEmail) throw new Error('PM_EMAIL environment variable is not set');

  logger.info('Running Project Management Agent', { input: validation.data });

  const userMessage = validation.data.projectId
    ? `Fetch and summarize project with ID "${validation.data.projectId}" from Monday.com board ${boardId}. ` +
      `Also check for recent emails at ${pmEmail} related to this project.`
    : `Fetch all active projects from Monday.com board ${boardId} and check for recent emails at ${pmEmail}. ` +
      `Produce a full operational snapshot.`;

  const { result } = await runAgent({
    agentName: 'ProjectManagementAgent',
    systemPrompt: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userMessage }],
    tools,
    toolHandlers,
  });

  // [Result parsing and output validation — proprietary]
  void result;
  return { projects: [], generatedAt: new Date().toISOString() };
}
