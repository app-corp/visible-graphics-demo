# Configuration

## Environment Variables

Copy `.env.example` to `.env` and populate the values below.

### OpenAI

| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | Yes | Your OpenAI API key |
| `OPENAI_MODEL` | No | Model to use (default: `gpt-4o-mini`) |

Agents that use LLM reasoning: `project_management`, `quoting`, `installer`, `permit`.
Agents with pure deterministic logic: `billing`, `shipping`, `workflow`.

### Monday.com

| Variable | Required | Description |
|---|---|---|
| `MONDAY_API_KEY` | Yes (for `project_management`) | Monday.com personal/service API token |
| `MONDAY_BOARD_ID` | Yes (for `project_management`) | ID of the project board to query |

To find your board ID: open the board in Monday.com and look at the URL — it's the numeric ID after `/boards/`.

### Microsoft 365 / Outlook

| Variable | Required | Description |
|---|---|---|
| `MICROSOFT_TENANT_ID` | Yes (for `project_management`) | Azure AD tenant ID |
| `MICROSOFT_CLIENT_ID` | Yes (for `project_management`) | App registration client ID |
| `MICROSOFT_CLIENT_SECRET` | Yes (for `project_management`) | App registration client secret |
| `PM_EMAIL` | Yes (for `project_management`) | Email address of the PM inbox to read |

**Setup steps:**
1. Register an app in [Azure Active Directory](https://portal.azure.com)
2. Grant the app `Mail.Read` and `Mail.Send` application permissions
3. Grant admin consent for the permissions
4. Create a client secret and copy the value

### UPS

| Variable | Required | Description |
|---|---|---|
| `UPS_CLIENT_ID` | Yes (for `shipping`) | UPS Developer API client ID |
| `UPS_CLIENT_SECRET` | Yes (for `shipping`) | UPS Developer API client secret |

Register at [developer.ups.com](https://developer.ups.com) and create an app with the Shipping and Tracking APIs.

### FedEx

| Variable | Required | Description |
|---|---|---|
| `FEDEX_API_KEY` | Yes (for `shipping`, FedEx carrier) | FedEx Developer Portal API key |
| `FEDEX_SECRET_KEY` | Yes (for `shipping`, FedEx carrier) | FedEx Developer Portal secret key |

Register at [developer.fedex.com](https://developer.fedex.com).

### Logging

| Variable | Required | Description |
|---|---|---|
| `LOG_LEVEL` | No | `error`, `warn`, `info`, or `debug` (default: `info`) |
| `LOG_FILE` | No | Optional path for file logging (e.g., `logs/agent.log`) |
