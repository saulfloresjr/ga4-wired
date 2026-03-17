#!/bin/bash
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# GA4 Wired — Custom Dimensions Registration Checklist
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
#
# Prints a checklist of all custom dimensions to register in GA4 Admin.
# This is a reminder script — you still need to register them manually
# in Google Analytics → Admin → Data display → Custom definitions.
#
# Usage:
#   ./scripts/register-dimensions.sh
#
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔌 GA4 Wired — Custom Dimensions Checklist"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📍 Navigate to: GA4 Admin → Data display → Custom definitions"
echo "   Click 'Create custom dimension' for each one below."
echo ""
echo "┌────┬────────────────┬──────────────────┬───────┐"
echo "│ #  │ Dimension Name │ Event Parameter  │ Scope │"
echo "├────┼────────────────┼──────────────────┼───────┤"
echo "│  1 │ CTA Location   │ location         │ Event │"
echo "│  2 │ CTA Name       │ cta_name         │ Event │"
echo "│  3 │ Feature Name   │ feature          │ Event │"
echo "│  4 │ Section Name   │ section          │ Event │"
echo "│  5 │ Platform       │ platform         │ Event │"
echo "│  6 │ Demo From Tab  │ from_tab         │ Event │"
echo "│  7 │ Demo To Tab    │ to_tab           │ Event │"
echo "│  8 │ Auth Type      │ type             │ Event │"
echo "│  9 │ Plan           │ plan             │ Event │"
echo "│ 10 │ Price          │ price            │ Event │"
echo "│ 11 │ FAQ Question   │ question         │ Event │"
echo "│ 12 │ Link Name      │ link_name        │ Event │"
echo "│ 13 │ Scroll Percent │ percent          │ Event │"
echo "│ 14 │ Dwell Seconds  │ dwell_seconds    │ Event │"
echo "└────┴────────────────┴──────────────────┴───────┘"
echo ""
echo "📊 GA4 Limits:"
echo "   Standard properties: 50 event-scoped, 25 user-scoped"
echo "   GA4 360 properties:  125 event-scoped, 100 user-scoped"
echo ""
echo "⚠️  Without registration, event parameters are collected"
echo "   but NOT visible in GA4 Explore reports."
echo ""
echo "💡 Tip: You can add custom dimensions specific to your app"
echo "   (e.g., user_plan, experiment_variant, content_type)."
echo ""
