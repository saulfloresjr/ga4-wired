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
# Compatible with: macOS (BSD grep) and Linux (GNU grep)
#
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

set -euo pipefail

PROJECT_DIR="${1:-.}"

# Detect search tool
USE_RG=false
if command -v rg &> /dev/null; then
    USE_RG=true
fi

# Cross-platform search function
search() {
    local pattern="$1"
    shift
    local extensions=("$@")

    if [ "$USE_RG" = true ]; then
        local rg_args=()
        for ext in "${extensions[@]}"; do
            rg_args+=(-g "*.${ext}")
        done
        rg -n "$pattern" "$PROJECT_DIR" "${rg_args[@]}" 2>/dev/null || true
    else
        local grep_args=()
        for ext in "${extensions[@]}"; do
            grep_args+=(--include="*.${ext}")
        done
        grep -rn "$pattern" "$PROJECT_DIR" "${grep_args[@]}" 2>/dev/null || true
    fi
}

count() {
    wc -l | tr -d ' '
}

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔌 GA4 Wired — Analytics Audit"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📂 Scanning: $PROJECT_DIR"
echo ""

# ── Step 1: Find GA4 Measurement ID ──
echo "1️⃣  Looking for GA4 Measurement ID..."
echo "──────────────────────────────────────"
GA4_IDS=$(search "G-[A-Z0-9]" tsx ts jsx js html | grep -oE "G-[A-Z0-9]+" | sort -u || true)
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
SEND_GA_COUNT=$(search "sendGAEvent\|gtag.*event\|dataLayer.*push" tsx ts jsx js | count)
echo "   📊 Event tracking calls found: $SEND_GA_COUNT"
echo ""

# ── Step 3: Find interactive elements ──
echo "3️⃣  Counting interactive elements..."
echo "──────────────────────────────────────"

BUTTON_COUNT=$(search "<button\|<Button\|btn " tsx jsx html | count)
echo "   🔘 Buttons: ~$BUTTON_COUNT"

LINK_COUNT=$(search "<a " tsx jsx html | count)
echo "   🔗 Links: ~$LINK_COUNT"

ONCLICK_COUNT=$(search "onClick" tsx jsx | count)
echo "   👆 onClick handlers: ~$ONCLICK_COUNT"

FORM_COUNT=$(search "<form\|onSubmit" tsx jsx html | count)
echo "   📝 Forms: ~$FORM_COUNT"
echo ""

# ── Step 4: Check for tracking hooks ──
echo "4️⃣  Looking for tracking patterns..."
echo "──────────────────────────────────────"

IO_COUNT=$(search "IntersectionObserver" tsx ts jsx js | count)
if [ "$IO_COUNT" -gt 0 ]; then
    echo "   ✅ IntersectionObserver found ($IO_COUNT references)"
else
    echo "   ❌ No IntersectionObserver — section visibility not tracked"
fi

SCROLL_COUNT=$(search "scroll.*depth\|scroll.*percent\|scroll.*milestone" tsx ts jsx js | count)
if [ "$SCROLL_COUNT" -gt 0 ]; then
    echo "   ✅ Scroll depth tracking found"
else
    echo "   ❌ No scroll depth tracking"
fi

CUSTOM_DIM=$(search "data-feature\|data-track-section" tsx jsx html | count)
if [ "$CUSTOM_DIM" -gt 0 ]; then
    echo "   ✅ Data attributes for tracking found ($CUSTOM_DIM)"
else
    echo "   ❌ No data-feature or data-track-section attributes"
fi
echo ""

# ── Step 5: List tracked events ──
echo "5️⃣  Tracked event names..."
echo "──────────────────────────────────────"

# Extract event names — works on both macOS and Linux
EVENTS=$(search "sendGAEvent" tsx ts jsx js | grep -oE "sendGAEvent\(['\"][^'\"]*['\"]" | sed "s/sendGAEvent(['\"]//;s/['\"]$//" | sort -u || true)
if [ -z "$EVENTS" ]; then
    EVENTS=$(search "gtag.*'event'" tsx ts jsx js | grep -oE "'event'[[:space:]]*,[[:space:]]*'[^']*'" | sed "s/'event'[[:space:]]*,[[:space:]]*'//;s/'$//" | sort -u || true)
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
