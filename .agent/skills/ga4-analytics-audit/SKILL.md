---
name: ga4-analytics-audit
description: "Audits a website's Google Analytics 4 (GA4) implementation and upgrades tracking coverage to 95%+. Use when the user mentions analytics audit, GA4 tracking, event coverage, custom dimensions, or wants to track more user interactions on their website."
---

# GA4 Analytics Audit & Upgrade

Systematic workflow to audit a website's GA4 implementation, identify tracking gaps, and implement full event coverage with section visibility, scroll depth, feature interest, CTA attribution, and custom dimensions.

## Prerequisites

Before running this skill, the user needs:

1. **A live or in-development website** — source code accessible locally
2. **A Google account** — to create/access Google Analytics

The skill will check for and handle these scenarios:
- ✅ **GA4 already installed** → Skip to Phase 1 (audit)
- ⚠️ **GA4 not installed** → Guide through Phase 0 (setup)

### What the User Must Do Themselves (Cannot Be Automated)

These steps require the user to interact with Google's web UI:

| Step | Where | Why It Can't Be Automated |
|------|-------|--------------------------|
| Create GA4 account/property | [analytics.google.com](https://analytics.google.com) | Requires Google OAuth |
| Copy the Measurement ID | GA4 Admin → Data streams | Need to read from their dashboard |
| Register custom dimensions | GA4 Admin → Custom definitions | Phase 5, requires GA4 Admin UI |
| Verify events in DebugView | GA4 Admin → DebugView | Phase 4, requires GA4 Admin UI |

### What the Agent Can Automate

| Step | How |
|------|-----|
| Install gtag.js snippet in the codebase | Code generation |
| Create `sendGAEvent` helper function | Code generation |
| Add production-only gating | Code generation |
| Create tracking hooks | Code generation |
| Create event functions | Code generation |
| Wire up all interactive elements | Code editing |
| Build verification | `npm run build` / `npx next build` |

## Phase 0: GA4 Setup (Skip If Already Installed)

**Check first:** Search the codebase for an existing GA4 installation:
```bash
grep -r "G-" --include="*.tsx" --include="*.ts" --include="*.html" --include="*.jsx" .
grep -r "gtag\|googletagmanager" --include="*.tsx" --include="*.ts" --include="*.html" --include="*.jsx" .
```

If a Measurement ID (format `G-XXXXXXXXXX`) is found, skip to Phase 1.

### 0.1 Create GA4 Property (User Action)

Tell the user:
> Go to [analytics.google.com](https://analytics.google.com), click **Admin** → **Create** → **Property**.
> Name it after your website. Select your timezone and currency.
> Under **Data streams**, click **Web**, enter your website URL, and copy the **Measurement ID** (format: `G-XXXXXXXXXX`).

### 0.2 Install gtag.js in the Codebase (Agent Action)

**For Next.js (App Router):**

Create `components/GoogleAnalytics.tsx`:
```tsx
'use client';

import Script from 'next/script';

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export function GoogleAnalytics() {
  if (!GA_MEASUREMENT_ID) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>
    </>
  );
}

export function sendGAEvent(eventName: string, params: Record<string, unknown> = {}) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}
```

Add to `app/layout.tsx`:
```tsx
import { GoogleAnalytics } from '@/components/GoogleAnalytics';

// Inside the <body> tag:
<GoogleAnalytics />
```

Add to `.env.local`:
```
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

**For React (Vite / CRA):**

Add to `index.html` inside `<head>`:
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

Create `src/lib/analytics.ts`:
```typescript
export function sendGAEvent(eventName: string, params: Record<string, unknown> = {}) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}
```

**For plain HTML:**

Add to every page inside `<head>`:
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

### 0.3 Production Gating (Recommended)

To avoid polluting data with localhost traffic, gate event tracking:

```typescript
function isProduction(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hostname === 'your-domain.com'
    || process.env.NODE_ENV === 'production';
}

export function sendGAEvent(eventName: string, params: Record<string, unknown> = {}) {
  if (!isProduction()) return;
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}
```

### 0.4 Verify Installation

After deploying (or using `?debug_mode=true` locally):
1. Open the website in Chrome
2. Open DevTools → Network → filter by `gtag` or `collect`
3. Reload the page — you should see a request to `google-analytics.com/g/collect`
4. If no request fires, check that the Measurement ID is correct and the script loaded

Once GA4 is confirmed working, proceed to Phase 1.

## Phase 1: Audit Current State

### 1.1 Identify GA4 Property

**If the `analytics-mcp` MCP server is connected** (recommended — see `docs/mcp-setup.md`):
- Use `get_account_summaries` to list all GA4 properties the user has access to
- Use `get_property_details` to get the property configuration (timezone, currency)
- Use `get_custom_dimensions_and_metrics` to see what's already registered
- Use `run_report` to pull existing event data and see what's being tracked

**If MCP is not available**, fall back to codebase search:
- Search the codebase for the GA4 measurement ID: `grep -r "G-" --include="*.tsx" --include="*.ts" --include="*.html" --include="*.jsx"`
- Or run `node scripts/detect-property.mjs /path/to/project` to auto-detect

In both cases:
- Identify the `sendGAEvent` or `gtag('event', ...)` helper function
- Note the production domain check (if any) and opt-out mechanism

### 1.2 Inventory Interactive Elements

Crawl the website or read the source to catalog every interactive element:

```
Category          | Examples
──────────────────|─────────────────────────────
Navigation links  | Header nav, footer nav, mobile menu
Primary CTAs      | "Download", "Sign Up", "Get Started"  
Secondary CTAs    | "Learn More", "Start Free", "Try Demo"
Pricing actions   | Plan selection, checkout buttons
Auth actions      | Sign In, Sign Up, Logout
Footer links      | Legal, social, product links
Demo/interactive  | Tabs, toggles, accordions, carousels
Forms             | Input focus, submission, abandonment
```

### 1.3 Classify Each Element

For each element, mark:
- ✅ **Tracked** — has `sendGAEvent()` or `gtag('event', ...)` wired
- ❌ **Not tracked** — no event fires on interaction
- ⚠️ **Partially tracked** — event fires but missing key parameters (e.g., no location attribution)

### 1.4 Check Custom Dimensions

Check GA4 Admin → Custom definitions. Note:
- How many custom dimensions are registered (max 50 event-scoped for standard properties)
- Which event parameters are being used but NOT registered as dimensions
- Custom metrics (if any)

## Phase 2: Gap Analysis

Generate a structured report covering:

1. **Coverage percentage** — tracked elements / total interactive elements
2. **Critical gaps** — conversion-related elements with no tracking
3. **Important gaps** — engagement signals being lost
4. **Nice-to-have gaps** — advanced tracking opportunities

### Standard Gap Categories

| Gap Type | Priority | Example |
|----------|----------|---------|
| CTA without location | Critical | "Download" fires but doesn't say WHERE on the page |
| Untracked pricing action | Critical | "Start Free" button has no event |
| No section visibility | Important | Can't tell if users even SEE the pricing section |
| No scroll depth | Important | Don't know if users reach the bottom |
| No feature interest | Important | Can't measure which features attract attention |
| No demo engagement | Nice-to-have | Tab switches, interaction depth |
| No footer tracking | Nice-to-have | Bottom-of-page engagement signals |

## Phase 3: Implement Tracking Code

### 3.1 Create Analytics Hooks

Create `hooks/useAnalyticsTracking.ts` (or equivalent) with three hooks:

**useSectionTracking()** — IntersectionObserver-based
- Fires `section_viewed` when section enters viewport (30% threshold)
- Fires `section_dwell` after section visible for 3+ seconds
- Tracks: hero, features, pricing, demo, download, testimonials

**useScrollDepthTracking()** — Scroll event-based
- Fires `scroll_depth` at 25%, 50%, 75%, 100% milestones
- Uses passive scroll listener
- Deduplicates (each milestone fires once per page load)

**useFeatureCardTracking()** — IntersectionObserver + timer
- Fires `feature_card_viewed` after card visible for 2+ seconds
- Requires `data-feature="feature_name"` attribute on each card
- Cancels timer if user scrolls away before threshold

See `templates/analytics-hooks.ts` for reference implementation.

### 3.2 Create Event Functions

Create dedicated tracking functions in `lib/analytics.ts`:

```typescript
// CTA with location attribution
trackCtaClicked(ctaName: string, location: string)

// Download with location
trackAppDownloadClicked(location: string)

// Platform interest (e.g., "iPhone Coming Soon")
trackPlatformInterest(platform: string, location: string)

// Auth intent from landing page
trackAuthIntent(type: 'signin' | 'signup', location: string)

// Demo interactions
trackDemoTabSwitched(fromTab: string, toTab: string)

// Footer engagement
trackFooterLinkClicked(linkName: string)
```

### 3.3 Wire Up All Elements

For each untracked element from Phase 1:
1. Add the appropriate `onClick` handler
2. Include **location** parameter (hero, nav, pricing, footer, etc.)
3. For sections: add `ref` callback to wire `observeSection()`
4. For feature cards: add `data-feature="name"` attribute

### 3.4 Ref Callback Pattern (React/Next.js)

Use this pattern for section tracking refs to avoid TypeScript errors:

```tsx
// ✅ Correct — returns void
ref={(el) => { if (el) observeSection('section_name', el); }}

// ❌ Wrong — returns null (TS error: not assignable to Ref)
ref={(el) => el && observeSection('section_name', el)}
```

## Phase 4: Verify

### 4.1 Build Check

Run the production build to confirm no TypeScript or compilation errors:
```bash
npx next build  # Next.js
# or
npm run build   # Vite/other
```

### 4.2 Event Verification

After deploying, verify events fire correctly:
- Open the website in Chrome
- Open DevTools → Network tab → filter by `collect`
- Interact with each tracked element
- Confirm the GA4 collect requests include correct event names and parameters

Or use GA4 DebugView:
- Add `?debug_mode=true` to the URL
- Open GA4 → Admin → DebugView
- Interact with elements and watch events appear in real-time

## Phase 5: Register Custom Dimensions in GA4

### Option A: Automated (Recommended)

Use the included setup script to create all custom dimensions programmatically:

```bash
# Install dependencies (one-time)
cd ga4-wired && npm install

# Auto-detect your property ID from the codebase
node scripts/detect-property.mjs /path/to/your/project

# Preview what will be created
node scripts/setup-dimensions.mjs --property-id=YOUR_PROPERTY_ID --dry-run

# Create all missing dimensions
node scripts/setup-dimensions.mjs --property-id=YOUR_PROPERTY_ID
```

**Authentication:** The user needs to authenticate once:
```bash
gcloud auth application-default login
```
Or set `GOOGLE_APPLICATION_CREDENTIALS` to a service account key file.

The script will:
1. Check which dimensions already exist
2. Create only the missing ones
3. Skip any that fail with "already exists"
4. Print a summary

### Option B: Manual (If Automated Isn't Available)

Navigate to **GA4 Admin → Data display → Custom definitions** and register each event parameter as a custom dimension.

### Standard Dimensions to Register

| Dimension Name | Event Parameter | Scope | Description |
|---------------|----------------|-------|-------------|
| CTA Location | `location` | Event | Where the CTA was clicked |
| CTA Name | `cta_name` | Event | Secondary CTA name |
| Feature Name | `feature` | Event | Feature card interest |
| Section Name | `section` | Event | Section visibility/dwell |
| Platform | `platform` | Event | Download target platform |
| Demo From Tab | `from_tab` | Event | Demo tab switch origin |
| Demo To Tab | `to_tab` | Event | Demo tab switch destination |
| Auth Type | `type` | Event | Sign in vs sign up |
| Plan | `plan` | Event | Pricing plan selected |
| Price | `price` | Event | Plan price |
| FAQ Question | `question` | Event | FAQ item clicked |
| Link Name | `link_name` | Event | Footer link clicked |
| Scroll Percent | `percent` | Event | Scroll depth milestone |
| Dwell Seconds | `dwell_seconds` | Event | Time in section |

> **Note:** GA4 standard properties allow up to 50 event-scoped custom dimensions. GA4 360 properties allow up to 125.

## Output Artifact

At the end of the audit, generate a markdown report containing:
1. **Property summary** — ID, account, current event count
2. **Element inventory** — Full list with tracked/untracked status
3. **Gap analysis** — Critical, important, nice-to-have
4. **Implementation changelog** — Files changed, events added
5. **Custom dimensions** — What was registered (automated or manual)
6. **Coverage delta** — Before vs after percentage

