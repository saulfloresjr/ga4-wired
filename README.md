# 🔌 GA4 Wired

**Zero-to-full analytics coverage for your website in one session.**

GA4 Wired is an open-source toolkit that helps you go from "I have Google Analytics installed" to "I'm tracking every meaningful interaction on my site" — using AI agent skills, copy-paste React hooks, and structured audit templates.

> 🤖 **Works with AI coding assistants** — Claude, Gemini, GPT, Cursor, Windsurf, or any agent that supports skills/workflows  
> 🧑‍💻 **Works without AI too** — templates and checklists work standalone for manual implementation

---

## The Problem

Most websites have GA4 installed but only track **page views** and maybe one or two custom events. That means:

- ❌ No idea which CTAs actually convert
- ❌ No visibility into which sections users actually read
- ❌ No data on feature interest or scroll depth
- ❌ Custom dimensions aren't registered, so event parameters are invisible in reports

**GA4 Wired fixes this by giving you a complete system** to audit, implement, and verify analytics coverage.

---

## Before You Start

GA4 Wired handles two scenarios:

| Starting Point | What Happens |
|---------------|-------------|
| 🆕 **No analytics at all** | The agent runs Phase 0 → installs GA4 → then audits + upgrades |
| 📊 **GA4 already installed** | The agent auto-detects it → audits + upgrades directly |

### The Only Manual Step

**If GA4 is not yet installed**, you need to create a GA4 property. This is the *only* thing that can't be automated because it requires Google OAuth through their web UI:

1. Go to [analytics.google.com](https://analytics.google.com) → Admin → Create → Property
2. Add a Web data stream → Enter your URL
3. Copy the **Measurement ID** (format: `G-XXXXXXXXXX`) — give it to the agent

**If GA4 is already installed**, you don't need to do anything. The agent and scripts will auto-detect your Measurement ID and property.

### Everything Else Is Automated

| Step | How |
|------|-----|
| Find your GA4 Measurement ID | `npm run detect -- /path/to/project` |
| Resolve to GA4 Property ID | Auto via GA4 Admin API |
| Install GA4 in your code | Agent generates code (Next.js, React, or HTML) |
| Create tracking hooks & events | Agent generates code |
| Wire up all interactive elements | Agent edits your code |
| Build verification | Agent runs `npm run build` |
| Register custom dimensions | `npm run setup -- --property-id=XXX` |

```bash
# One-time setup
git clone https://github.com/saulfloresjr/ga4-wired.git
cd ga4-wired && npm install
gcloud auth application-default login  # authenticate with Google
```


## What's Included

```
ga4-wired/
├── .agent/skills/ga4-analytics-audit/
│   └── SKILL.md                    # AI agent skill — 6-phase audit workflow
├── docs/
│   └── mcp-setup.md                # GA4 MCP server setup guide
├── templates/
│   ├── analytics-hooks.ts          # React hooks: section, scroll, feature
│   ├── analytics-events.ts         # Event tracking functions
│   └── analytics-config.ts         # Custom dimensions config
├── scripts/
│   ├── detect-property.mjs         # Auto-detect GA4 property from codebase
│   ├── setup-dimensions.mjs        # Create custom dimensions via Admin API
│   ├── audit.sh                    # Scan codebase for GA4 coverage
│   └── register-dimensions.sh      # Manual dimension checklist
├── examples/
│   └── audit-report.md             # Blank audit report template
├── package.json                    # npm scripts + GA4 Admin API dependency
├── README.md
├── LICENSE
└── .gitignore
```

---

## Quick Start

### Option 1: AI Agent Skill (Recommended)

If you're using an AI coding assistant (Claude Code, Cursor, Windsurf, etc.):

**Step 1:** Connect the GA4 MCP server so your agent can query GA4 directly → **[MCP Setup Guide](docs/mcp-setup.md)**

**Step 2:** Drop the skill into your project:

```bash
# Copy the skill to your project
cp -r ga4-wired/.agent/skills/ga4-analytics-audit/ your-project/.agent/skills/

# Or install globally (works across all projects)
cp -r ga4-wired/.agent/skills/ga4-analytics-audit/ ~/.agent/skills/
```

Then ask your AI assistant:
> "Run a GA4 analytics audit on my website and implement tracking for all interactive elements"

The skill guides the agent through 6 phases:
1. 🔧 **Setup** (Phase 0) — Install GA4 if not already present
2. 🔍 **Audit** (Phase 1) — Inventory every interactive element
3. 📊 **Gap Analysis** (Phase 2) — Compare tracked vs untracked
4. 🔧 **Implementation** (Phase 3) — Generate tracking code
5. ✅ **Verification** (Phase 4) — Build check + event validation
6. 📐 **Custom Dimensions** (Phase 5) — Register in GA4 Admin

### Option 2: Manual Implementation

1. **Run the audit script** — `./scripts/audit.sh ./your-project` to scan coverage
2. **Copy the hooks** — Drop `templates/analytics-hooks.ts` into your project
3. **Copy the event functions** — Adapt `templates/analytics-events.ts` to your event names
4. **Register dimensions** — Run `npm run setup -- --property-id=XXX` or `./scripts/register-dimensions.sh`
5. **Wire everything up** — Use `examples/audit-report.md` to track your progress

---

## 🔗 Supercharge with the GA4 MCP Server

The **Google Analytics MCP server** (`analytics-mcp`) gives your AI agent direct access to your GA4 data. Without it, the agent can still audit and implement tracking. With it, the agent becomes **fully autonomous** — no need to open GA4 at all.

| Without MCP | With MCP |
|------------|---------|
| You look up your property ID | Agent discovers it via `get_account_summaries` |
| You check existing dimensions in GA4 UI | Agent reads them via `get_custom_dimensions_and_metrics` |
| You verify events in DebugView | Agent pulls realtime data via `run_realtime_report` |
| You build Explore reports manually | Agent runs them via `run_report` |

**Setup takes ~10 minutes** → **[Full MCP Setup Guide](docs/mcp-setup.md)**

Quick version:
```bash
# Install the MCP server
pipx install analytics-mcp

# Authenticate with Google
gcloud auth application-default login

# Add to your AI client's MCP config (e.g., Cursor, Windsurf, Claude)
# See docs/mcp-setup.md for your specific client
```

---

## Supported Frameworks

| Framework | Status | Notes |
|-----------|--------|-------|
| **Next.js** | ✅ Full support | Hooks + event functions + examples |
| **React (Vite)** | ✅ Full support | Same hooks, different GA4 loader |
| **Vanilla JS** | ✅ Partial | Event functions work, hooks need adaptation |
| **Vue / Nuxt** | 🔜 Planned | Composables version coming |
| **Svelte** | 🔜 Planned | Stores version coming |

---

## Tracking Systems

GA4 Wired implements five tracking layers:

### 1. Section Visibility
Uses `IntersectionObserver` to detect when page sections enter the viewport and how long users dwell in them.

```
Events: section_viewed, section_dwell
Parameters: section, dwell_seconds
```

### 2. Scroll Depth
Fires milestone events at 25%, 50%, 75%, and 100% scroll depth.

```
Events: scroll_depth
Parameters: percent
```

### 3. CTA Attribution
Every CTA click includes its location on the page, so you know which placement converts best.

```
Events: cta_clicked, app_download, checkout_start
Parameters: cta_name, location, plan, price
```

### 4. Feature Interest
Tracks which feature cards users actually look at (2-second dwell threshold, not just scroll-past).

```
Events: feature_card_viewed
Parameters: feature
```

### 5. Engagement Tracking
Captures demo interactions, FAQ engagement, footer clicks, and auth intent.

```
Events: demo_tab_switched, faq_opened, footer_link_clicked, auth_intent
Parameters: from_tab, to_tab, question, link_name, type
```

---

## Custom Dimensions

GA4 Wired defines 14 standard custom dimensions. Register these in **GA4 Admin → Custom definitions** to unlock them in Explore reports:

| Dimension | Parameter | What It Measures |
|-----------|-----------|-----------------|
| CTA Location | `location` | Where the CTA was clicked |
| CTA Name | `cta_name` | Which secondary CTA |
| Feature Name | `feature` | Feature card interest |
| Section Name | `section` | Section visibility/dwell |
| Platform | `platform` | Download target platform |
| Demo From Tab | `from_tab` | Demo tab switch origin |
| Demo To Tab | `to_tab` | Demo tab switch destination |
| Auth Type | `type` | Sign in vs sign up |
| Plan | `plan` | Pricing plan selected |
| Price | `price` | Plan price |
| FAQ Question | `question` | Which FAQ was opened |
| Link Name | `link_name` | Footer link clicked |
| Scroll Percent | `percent` | Scroll milestone |
| Dwell Seconds | `dwell_seconds` | Time in section |

---

## Philosophy

- **Track intent, not vanity.** Every event should answer a business question.
- **Location matters.** The same CTA in the hero vs footer tells different stories.
- **Dwell > scroll.** Scrolling past ≠ reading. Use time-based thresholds.
- **Ship the tracking with the feature.** Don't bolt analytics on after launch.

---

## Contributing

PRs welcome! Especially:
- Vue/Nuxt composables version of the hooks
- Svelte stores version
- Analytics dashboard templates (Looker Studio, etc.)
- Additional tracking patterns (video engagement, form abandonment, etc.)

---

## License

MIT — use it however you want.

---

Built from a real production analytics upgrade on [yapivo.com](https://yapivo.com).
