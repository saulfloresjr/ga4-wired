# GA4 Analytics Audit Report

> **Website:** [your-website.com]  
> **GA4 Property:** G-XXXXXXXXXX  
> **Date:** YYYY-MM-DD  
> **Coverage Before:** X%  
> **Coverage After:** X%

---

## 1. Property Summary

| Field | Value |
|-------|-------|
| **Account** | [Account Name] |
| **Property** | [Property Name] |
| **Measurement ID** | G-XXXXXXXXXX |
| **Active Events** | X custom events |
| **Custom Dimensions** | X registered |
| **Top Traffic Source** | [Source] |
| **Bounce Rate** | X% |

---

## 2. Interactive Element Inventory

### Navigation

| Element | Location | Status | Event |
|---------|----------|--------|-------|
| Features link | nav | ☐ | `nav_click` |
| Pricing link | nav | ☐ | `nav_click` |
| Sign In | nav | ☐ | `auth_intent` |
| Sign Up | nav | ☐ | `auth_intent` |

### Primary CTAs

| Element | Location | Status | Event |
|---------|----------|--------|-------|
| "Download for Mac" | hero | ☐ | `app_download` |
| "Get Started" | hero | ☐ | `cta_clicked` |
| "Download for Mac" | download section | ☐ | `app_download` |

### Pricing

| Element | Location | Status | Event |
|---------|----------|--------|-------|
| "Start Free" | pricing | ☐ | `cta_clicked` |
| "Go Pro" | pricing | ☐ | `checkout_start` |

### Secondary CTAs

| Element | Location | Status | Event |
|---------|----------|--------|-------|
| "Reclaim Your Time" | speed section | ☐ | `cta_clicked` |
| "iPhone — Coming Soon" | hero | ☐ | `platform_interest` |
| "iPhone — Coming Soon" | download | ☐ | `platform_interest` |

### Footer

| Element | Location | Status | Event |
|---------|----------|--------|-------|
| Features | footer | ☐ | `footer_link_clicked` |
| Pricing | footer | ☐ | `footer_link_clicked` |
| Privacy | footer | ☐ | `footer_link_clicked` |
| Terms | footer | ☐ | `footer_link_clicked` |

### Demo / Interactive

| Element | Location | Status | Event |
|---------|----------|--------|-------|
| Tab switches | demo | ☐ | `demo_tab_switched` |
| FAQ accordion | faq | ☐ | `faq_opened` |

---

## 3. Gap Analysis

### Critical (Conversion-related)

- [ ] Hero CTA has no location attribution
- [ ] Download section button not tracked
- [ ] "Start Free" pricing option not tracked
- [ ] No sign-in/sign-up intent tracking

### Important (Engagement signals)

- [ ] No section visibility tracking
- [ ] No scroll depth tracking
- [ ] No feature card interest tracking
- [ ] Demo tab switches not tracked

### Nice-to-Have (Advanced)

- [ ] No form abandonment tracking
- [ ] No video engagement tracking
- [ ] No session replay data

---

## 4. Implementation Changelog

| File | Changes |
|------|---------|
| `hooks/useAnalyticsTracking.ts` | NEW — section, scroll, feature tracking |
| `lib/analytics.ts` | Added X event functions |
| `app/page.tsx` | Wired X interactive elements |
| `components/Demo.tsx` | Added tab switch tracking |
| `components/FAQ.tsx` | Added accordion tracking |

---

## 5. Custom Dimensions Registered

| Dimension | Parameter | Scope |
|-----------|-----------|-------|
| CTA Location | `location` | Event |
| CTA Name | `cta_name` | Event |
| Feature Name | `feature` | Event |
| Section Name | `section` | Event |
| ... | ... | ... |

**Total:** X dimensions registered

---

## 6. Coverage Delta

| Metric | Before | After |
|--------|--------|-------|
| **Interactive Elements** | X | X |
| **Tracked Elements** | X | X |
| **Coverage** | X% | X% |
| **Custom Events** | X | X |
| **Custom Dimensions** | X | X |

---

## Next Steps

- [ ] Verify events in GA4 DebugView (add `?debug_mode=true`)
- [ ] Check data flow after 24 hours in GA4 → Reports
- [ ] Create Explore reports using new custom dimensions
- [ ] Set up conversion events for key actions
- [ ] Consider adding Audiences based on engagement (e.g., "Viewed Pricing + Download")
