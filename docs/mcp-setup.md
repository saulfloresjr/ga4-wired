# 🔌 Setting Up the Google Analytics MCP Server

This guide walks you through connecting the Google Analytics MCP (Model Context Protocol) server to your AI coding assistant. Once connected, your agent can **directly query your GA4 property** — reading reports, checking custom dimensions, and verifying event data without you ever opening the GA4 dashboard.

## What the MCP Gives Your Agent

| Capability | Tool | Example |
|-----------|------|---------|
| List your GA4 properties | `get_account_summaries` | Find property IDs automatically |
| Check custom dimensions | `get_custom_dimensions_and_metrics` | Verify which dimensions exist |
| Run reports | `run_report` | Pull event counts, user data, page views |
| Run realtime reports | `run_realtime_report` | See live events as users interact |
| Get property details | `get_property_details` | Timezone, currency, industry |
| Check Google Ads links | `list_google_ads_links` | Verify ad integration |

---

## Setup (10 minutes, one-time)

### Step 1: Create a Google Cloud Project

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Click the project dropdown (top-left) → **New Project**
3. Name it (e.g., `ga4-mcp`) → **Create**
4. Make sure the new project is selected

### Step 2: Enable the Required APIs

In Google Cloud Console, go to **APIs & Services → Library** and enable both:

- ✅ **Google Analytics Data API** — lets the agent run reports
- ✅ **Google Analytics Admin API** — lets the agent read property config

Search for each one and click **Enable**.

### Step 3: Set Up Application Default Credentials

The simplest authentication method — uses your own Google account:

```bash
# Install gcloud CLI if you don't have it
# https://cloud.google.com/sdk/docs/install

# Login with your Google account
gcloud auth application-default login \
  --scopes="https://www.googleapis.com/auth/analytics.readonly,https://www.googleapis.com/auth/analytics.edit"
```

This creates a credentials file at:
- **macOS/Linux:** `~/.config/gcloud/application_default_credentials.json`
- **Windows:** `%APPDATA%\gcloud\application_default_credentials.json`

> **Alternative: Service Account** (for production or shared setups)
> 1. In Google Cloud Console → **APIs & Services → Credentials**
> 2. Click **Create Credentials → Service Account**
> 3. Name it `ga4-mcp-reader` → Create
> 4. Go to **Keys** tab → **Add Key → Create New Key → JSON**
> 5. Save the downloaded JSON file somewhere safe
> 6. In GA4: **Admin → Property access management → Add user**
> 7. Add the service account email (from the JSON file's `client_email`) with **Viewer** role

### Step 4: Find Your Google Cloud Project ID

```bash
gcloud config get-value project
```

Or find it in the Google Cloud Console URL: `console.cloud.google.com/home/dashboard?project=YOUR_PROJECT_ID`

### Step 5: Add the MCP Server to Your AI Agent

#### For Cursor / Windsurf / Claude Code (JSON config)

Add this to your MCP configuration file:

```json
{
  "mcpServers": {
    "analytics-mcp": {
      "command": "pipx",
      "args": ["run", "analytics-mcp"],
      "env": {
        "GOOGLE_APPLICATION_CREDENTIALS": "/path/to/credentials.json",
        "GOOGLE_PROJECT_ID": "your-gcp-project-id"
      }
    }
  }
}
```

**Config file locations:**
| AI Client | Config File Location |
|-----------|---------------------|
| Cursor | `.cursor/mcp.json` in project root |
| Windsurf | `~/.codeium/windsurf/mcp_config.json` |
| Claude Code | `~/.claude/claude_desktop_config.json` |
| Gemini CLI | `~/.gemini/settings.json` |

#### For Gemini / Antigravity

```json
{
  "analytics-mcp": {
    "command": "pipx",
    "args": ["run", "analytics-mcp"],
    "env": {
      "GOOGLE_APPLICATION_CREDENTIALS": "~/.config/gcloud/application_default_credentials.json",
      "GOOGLE_PROJECT_ID": "your-gcp-project-id"
    }
  }
}
```

#### Using npx (if you prefer Node.js over Python)

```json
{
  "analytics-mcp": {
    "command": "npx",
    "args": ["-y", "analytics-mcp"],
    "env": {
      "GOOGLE_APPLICATION_CREDENTIALS": "/path/to/credentials.json",
      "GOOGLE_PROJECT_ID": "your-gcp-project-id"
    }
  }
}
```

### Step 6: Install the MCP Server

```bash
# Option A: pipx (recommended — isolated Python environment)
pipx install analytics-mcp

# Option B: pip
pip install analytics-mcp

# Option C: npx (no install needed — runs on demand)
# Just use the npx config above, it will install automatically
```

### Step 7: Verify It Works

Restart your AI client, then ask:

> "List my Google Analytics properties"

You should see your GA4 properties listed. If it works, ask:

> "How many active users does my website have right now?"
> "What custom dimensions are registered on my GA4 property?"
> "Show me the top 10 pages by views in the last 7 days"

---

## Credential Paths Quick Reference

| Auth Method | Credential Path |
|------------|----------------|
| **gcloud login** (easiest) | `~/.config/gcloud/application_default_credentials.json` |
| **Service account** (production) | Wherever you saved the downloaded JSON key |
| **Environment variable** | Set `GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json` globally |

---

## Troubleshooting

| Error | Fix |
|-------|-----|
| `Could not load default credentials` | Run `gcloud auth application-default login` |
| `Permission denied` | Make sure the Google account has access to the GA4 property |
| `API not enabled` | Enable "Google Analytics Data API" and "Google Analytics Admin API" in Cloud Console |
| `Property not found` | Check your property ID — it's the numeric ID, not the Measurement ID (G-XXX) |
| `pipx: command not found` | Install pipx: `brew install pipx` (macOS) or `pip install pipx` |

---

## How This Helps the GA4 Wired Workflow

With the MCP connected, the GA4 Wired agent skill becomes **fully automated**:

| Without MCP | With MCP |
|------------|---------|
| User manually finds property ID | Agent auto-discovers it via `get_account_summaries` |
| User checks existing dimensions in GA4 Admin | Agent checks via `get_custom_dimensions_and_metrics` |
| User verifies events in DebugView | Agent pulls realtime report via `run_realtime_report` |
| User runs GA4 Explore reports manually | Agent runs them via `run_report` |

The agent can do a complete analytics audit **without the user opening GA4 once**.
