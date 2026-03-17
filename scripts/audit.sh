#!/bin/bash
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# GA4 Wired — Interactive Element Audit Script
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
#
# Scans a codebase for GA4 tracking coverage.
# Identifies tracked vs untracked interactive elements.
#
# Usage:
#   ./scripts/audit.sh /path/to/your/project
#
# Requirements:
#   - ripgrep (rg) or grep
#   - The project source code locally available
#
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

set -euo pipefail

PROJECT_DIR="${1:-.}"
SEARCH_CMD="grep -rn"

# Use ripgrep if available (much faster)
if command -v rg &> /dev/null; then
    SEARCH_CMD="rg -n"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔌 GA4 Wired — Analytics Audit"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📂 Scanning: $PROJECT_DIR"
echo ""

# ── Step 1: Find GA4 Measurement ID ──
echo "1️⃣  Looking for GA4 Measurement ID..."
echo "──────────────────────────────────────"
GA4_IDS=$($SEARCH_CMD "G-[A-Z0-9]" "$PROJECT_DIR" --include="*.tsx" --include="*.ts" --include="*.jsx" --include="*.js" --include="*.html" 2>/dev/null | grep -oP "G-[A-Z0-9]+" | sort -u || true)
if [ -z "$GA4_IDS" ]; then
    echo "   ⚠️  No GA4 Measurement ID found!"
    echo "   Make sure gtag.js or Google Tag Manager is installed."
else
    echo "   ✅ Found: $GA4_IDS"
fi
echo ""

# ── Step 2: Find event tracking functions ──
echo "2️⃣  Looking for event tracking patterns..."
echo "──────────────────────────────────────"

# Count sendGAEvent calls
SEND_GA_COUNT=$($SEARCH_CMD "sendGAEvent\|gtag.*event\|dataLayer.*push" "$PROJECT_DIR" --include="*.tsx" --include="*.ts" --include="*.jsx" --include="*.js" 2>/dev/null | wc -l | tr -d ' ')
echo "   📊 Event tracking calls found: $SEND_GA_COUNT"
echo ""

# ── Step 3: Find interactive elements ──
echo "3️⃣  Counting interactive elements..."
echo "──────────────────────────────────────"

# Count buttons
BUTTON_COUNT=$($SEARCH_CMD "<button\|<Button\|btn " "$PROJECT_DIR" --include="*.tsx" --include="*.jsx" --include="*.html" 2>/dev/null | wc -l | tr -d ' ')
echo "   🔘 Buttons: ~$BUTTON_COUNT"

# Count links
LINK_COUNT=$($SEARCH_CMD "<a " "$PROJECT_DIR" --include="*.tsx" --include="*.jsx" --include="*.html" 2>/dev/null | wc -l | tr -d ' ')
echo "   🔗 Links: ~$LINK_COUNT"

# Count onClick handlers
ONCLICK_COUNT=$($SEARCH_CMD "onClick" "$PROJECT_DIR" --include="*.tsx" --include="*.jsx" 2>/dev/null | wc -l | tr -d ' ')
echo "   👆 onClick handlers: ~$ONCLICK_COUNT"

# Count forms
FORM_COUNT=$($SEARCH_CMD "<form\|onSubmit" "$PROJECT_DIR" --include="*.tsx" --include="*.jsx" --include="*.html" 2>/dev/null | wc -l | tr -d ' ')
echo "   📝 Forms: ~$FORM_COUNT"
echo ""

# ── Step 4: Check for tracking hooks ──
echo "4️⃣  Looking for tracking patterns..."
echo "──────────────────────────────────────"

# IntersectionObserver
IO_COUNT=$($SEARCH_CMD "IntersectionObserver" "$PROJECT_DIR" --include="*.tsx" --include="*.ts" --include="*.jsx" --include="*.js" 2>/dev/null | wc -l | tr -d ' ')
if [ "$IO_COUNT" -gt 0 ]; then
    echo "   ✅ IntersectionObserver found ($IO_COUNT references)"
else
    echo "   ❌ No IntersectionObserver — section visibility not tracked"
fi

# Scroll tracking
SCROLL_COUNT=$($SEARCH_CMD "scroll.*depth\|scroll.*percent\|scroll.*milestone" "$PROJECT_DIR" --include="*.tsx" --include="*.ts" --include="*.jsx" --include="*.js" 2>/dev/null | wc -l | tr -d ' ')
if [ "$SCROLL_COUNT" -gt 0 ]; then
    echo "   ✅ Scroll depth tracking found"
else
    echo "   ❌ No scroll depth tracking"
fi

# Custom dimensions
CUSTOM_DIM=$($SEARCH_CMD "data-feature\|data-track-section" "$PROJECT_DIR" --include="*.tsx" --include="*.jsx" --include="*.html" 2>/dev/null | wc -l | tr -d ' ')
if [ "$CUSTOM_DIM" -gt 0 ]; then
    echo "   ✅ Data attributes for tracking found ($CUSTOM_DIM)"
else
    echo "   ❌ No data-feature or data-track-section attributes"
fi

echo ""

# ── Step 5: List tracked events ──
echo "5️⃣  Tracked event names..."
echo "──────────────────────────────────────"
EVENTS=$($SEARCH_CMD "sendGAEvent\('" "$PROJECT_DIR" --include="*.tsx" --include="*.ts" --include="*.jsx" --include="*.js" 2>/dev/null | grep -oP "sendGAEvent\('\K[^']*" | sort -u || true)
if [ -z "$EVENTS" ]; then
    # Try gtag pattern
    EVENTS=$($SEARCH_CMD "gtag.*'event'.*'" "$PROJECT_DIR" --include="*.tsx" --include="*.ts" --include="*.jsx" --include="*.js" 2>/dev/null | grep -oP "'event',\s*'\K[^']*" | sort -u || true)
fi

if [ -z "$EVENTS" ]; then
    echo "   ⚠️  No named events found"
else
    echo "$EVENTS" | while read -r event; do
        echo "   • $event"
    done
fi

echo ""

# ── Summary ──
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 Summary"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
TOTAL_INTERACTIVE=$((BUTTON_COUNT + LINK_COUNT))
echo "   Total interactive elements: ~$TOTAL_INTERACTIVE"
echo "   Event tracking calls: $SEND_GA_COUNT"
if [ "$TOTAL_INTERACTIVE" -gt 0 ]; then
    COVERAGE=$((SEND_GA_COUNT * 100 / TOTAL_INTERACTIVE))
    echo "   Estimated coverage: ~${COVERAGE}%"
fi
echo ""
echo "   Next steps:"
echo "   1. Review the tracked events list above"
echo "   2. Compare against all interactive elements"
echo "   3. Use GA4 Wired templates to fill gaps"
echo "   4. Register custom dimensions in GA4 Admin"
echo ""
