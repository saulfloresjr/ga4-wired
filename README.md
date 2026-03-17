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
| 📊 **GA4 already installed** | The agent skips Phase 0 → audits + upgrades directly |

### What You Need to Do (Can't Be Automated)

These steps require interacting with Google's web UI — the agent will tell you when:

1. **Create a GA4 property** at [analytics.google.com](https://analytics.google.com)
   - Click Admin → Create → Property
   - Add a Web data stream → Enter your URL
   - Copy the **Measurement ID** (format: `G-XXXXXXXXXX`)
2. **Register custom dimensions** in GA4 Admin → Custom definitions (the agent will tell you exactly which ones)
3. **Verify events** in GA4 DebugView after deployment

### What the Agent Handles

Everything else — installing the snippet, creating the helper functions, building the tracking hooks, wiring up every interactive element, and verifying the build.

---

## What's Included

```
ga4-wired/
├── .agent/skills/ga4-analytics-audit/
│   └── SKILL.md                # AI agent skill — the full audit + upgrade workflow
├── templates/
│   ├── analytics-hooks.ts      # React hooks: section tracking, scroll depth, feature interest
│   ├── analytics-events.ts     # Event tracking functions (framework-agnostic)
│   └── analytics-config.ts     # Configuration template for custom dimensions
├── scripts/
│   ├── audit.sh                # Shell script to scan your codebase for GA4 coverage
│   └── register-dimensions.sh  # Checklist of custom dimensions to register in GA4
├── examples/
│   └── audit-report.md         # Blank audit report template
├── README.md
├── LICENSE
└── .gitignore
```

---

## Quick Start

### Option 1: AI Agent Skill (Recommended)

If you're using an AI coding assistant (Claude Code, Cursor, Windsurf, etc.), drop the skill into your project:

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
4. **Register dimensions** — Run `./scripts/register-dimensions.sh` for the checklist
5. **Wire everything up** — Use `examples/audit-report.md` to track your progress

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
