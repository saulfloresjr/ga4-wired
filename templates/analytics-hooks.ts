/**
 * GA4 Wired — Analytics Tracking Hooks
 * 
 * Drop-in React hooks for comprehensive GA4 tracking:
 * - Section visibility (IntersectionObserver + dwell time)
 * - Scroll depth milestones (25/50/75/100%)
 * - Feature card interest (2s dwell threshold)
 * 
 * Requirements:
 * - React 18+
 * - A `sendGAEvent(name, params)` function that wraps `gtag('event', ...)`
 * 
 * Usage:
 *   import { useSectionTracking, useScrollDepthTracking, useFeatureCardTracking } from './analytics-hooks';
 *   
 *   function LandingPage() {
 *     const { observeSection } = useSectionTracking();
 *     useScrollDepthTracking();
 *     useFeatureCardTracking();
 *     
 *     return (
 *       <section ref={(el) => { if (el) observeSection('hero', el); }}>
 *         <div data-feature="ai_agent">...</div>
 *       </section>
 *     );
 *   }
 * 
 * @license MIT
 * @see https://github.com/saulfloresjr/ga4-wired
 */

'use client'; // Remove this line if not using Next.js App Router

import { useEffect, useRef, useCallback } from 'react';

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔧 CONFIGURE: Replace with your GA4 event function
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * Replace this with your own GA4 event sender.
 * 
 * Examples:
 *   - Next.js with gtag: `import { sendGAEvent } from '@/components/GoogleAnalytics';`
 *   - Direct gtag:       `const sendGAEvent = (name, params) => window.gtag?.('event', name, params);`
 *   - GTM dataLayer:     `const sendGAEvent = (name, params) => window.dataLayer?.push({ event: name, ...params });`
 */
function sendGAEvent(eventName: string, params: Record<string, unknown>): void {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', eventName, params);
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📍 Section Visibility Tracking
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

interface SectionRef {
    id: string;
    element: HTMLElement;
    hasBeenSeen: boolean;
    enteredAt: number | null;
    dwellFired: boolean;
}

/**
 * Tracks when page sections become visible and how long users dwell.
 * 
 * Events fired:
 *   - `section_viewed` — first time a section enters viewport (30% visible)
 *   - `section_dwell`  — after section visible for 3+ seconds
 * 
 * Usage:
 *   const { observeSection } = useSectionTracking();
 *   <section ref={(el) => { if (el) observeSection('hero', el); }}>
 * 
 * Configuration:
 *   - VISIBILITY_THRESHOLD: How much of the section must be visible (0.0 - 1.0)
 *   - DWELL_THRESHOLD_MS: How long before firing dwell event (milliseconds)
 *   - DWELL_CHECK_INTERVAL_MS: How often to check dwell time
 */
const VISIBILITY_THRESHOLD = 0.3;  // 30% of section must be visible
const DWELL_THRESHOLD_MS = 3000;   // 3 seconds before firing dwell
const DWELL_CHECK_INTERVAL_MS = 1000; // Check every 1 second

export function useSectionTracking() {
    const sectionsRef = useRef<Map<string, SectionRef>>(new Map());
    const observerRef = useRef<IntersectionObserver | null>(null);

    // Dwell timer: checks how long each section has been continuously visible
    useEffect(() => {
        const timer = setInterval(() => {
            const now = Date.now();
            sectionsRef.current.forEach((section) => {
                if (section.enteredAt && !section.dwellFired) {
                    const dwellMs = now - section.enteredAt;
                    if (dwellMs >= DWELL_THRESHOLD_MS) {
                        sendGAEvent('section_dwell', {
                            section: section.id,
                            dwell_seconds: Math.round(dwellMs / 1000),
                        });
                        section.dwellFired = true;
                    }
                }
            });
        }, DWELL_CHECK_INTERVAL_MS);

        return () => clearInterval(timer);
    }, []);

    // IntersectionObserver setup
    useEffect(() => {
        observerRef.current = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    const id = entry.target.getAttribute('data-track-section');
                    if (!id) return;
                    const section = sectionsRef.current.get(id);
                    if (!section) return;

                    if (entry.isIntersecting) {
                        section.enteredAt = Date.now();

                        if (!section.hasBeenSeen) {
                            section.hasBeenSeen = true;
                            sendGAEvent('section_viewed', { section: id });
                        }
                    } else {
                        // Left viewport — fire final dwell if significant
                        if (section.enteredAt) {
                            const dwellMs = Date.now() - section.enteredAt;
                            if (dwellMs >= 1000 && !section.dwellFired) {
                                sendGAEvent('section_dwell', {
                                    section: id,
                                    dwell_seconds: Math.round(dwellMs / 1000),
                                });
                            }
                        }
                        section.enteredAt = null;
                        section.dwellFired = false;
                    }
                });
            },
            { threshold: VISIBILITY_THRESHOLD }
        );

        return () => {
            observerRef.current?.disconnect();
        };
    }, []);

    const observeSection = useCallback((id: string, element: HTMLElement) => {
        if (sectionsRef.current.has(id)) return;
        element.setAttribute('data-track-section', id);
        sectionsRef.current.set(id, {
            id,
            element,
            hasBeenSeen: false,
            enteredAt: null,
            dwellFired: false,
        });
        observerRef.current?.observe(element);
    }, []);

    return { observeSection };
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📏 Scroll Depth Tracking
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * Fires milestone events at 25%, 50%, 75%, 100% scroll depth.
 * Each milestone fires exactly once per page load.
 * 
 * Events fired:
 *   - `scroll_depth` with `{ percent: 25 | 50 | 75 | 100 }`
 * 
 * Configuration:
 *   - SCROLL_MILESTONES: Array of percentages to track
 */
const SCROLL_MILESTONES = [25, 50, 75, 100];

export function useScrollDepthTracking() {
    const milestonesHit = useRef(new Set<number>());

    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (docHeight <= 0) return;

            const scrollPercent = Math.round((scrollTop / docHeight) * 100);

            for (const milestone of SCROLL_MILESTONES) {
                if (scrollPercent >= milestone && !milestonesHit.current.has(milestone)) {
                    milestonesHit.current.add(milestone);
                    sendGAEvent('scroll_depth', { percent: milestone });
                }
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🃏 Feature Card Interest Tracking
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * Tracks which feature cards users actually look at vs just scroll past.
 * Uses a 2-second dwell threshold — if the card leaves viewport before
 * 2 seconds, the event is NOT fired (prevents false positives from fast scrolling).
 * 
 * Events fired:
 *   - `feature_card_viewed` with `{ feature: "feature_name" }`
 * 
 * Requirements:
 *   Add `data-feature="feature_name"` to each feature card element:
 *   <div className="feature-card" data-feature="ai_agent">...</div>
 * 
 * Configuration:
 *   - FEATURE_DWELL_MS: Time card must be visible before firing (milliseconds)
 *   - FEATURE_VISIBILITY_THRESHOLD: How much of card must be visible (0.0 - 1.0)
 *   - DOM_SETTLE_DELAY_MS: Delay before scanning for cards (let DOM render)
 */
const FEATURE_DWELL_MS = 2000;        // 2 seconds
const FEATURE_VISIBILITY_THRESHOLD = 0.5;  // 50% visible
const DOM_SETTLE_DELAY_MS = 500;       // Wait 500ms for DOM to render

export function useFeatureCardTracking() {
    const trackedCards = useRef(new Set<string>());
    const cardTimers = useRef(new Map<string, NodeJS.Timeout>());

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    const feature = entry.target.getAttribute('data-feature');
                    if (!feature) return;

                    if (entry.isIntersecting && !trackedCards.current.has(feature)) {
                        const timer = setTimeout(() => {
                            trackedCards.current.add(feature);
                            sendGAEvent('feature_card_viewed', { feature });
                            cardTimers.current.delete(feature);
                        }, FEATURE_DWELL_MS);
                        cardTimers.current.set(feature, timer);
                    } else if (!entry.isIntersecting) {
                        const timer = cardTimers.current.get(feature!);
                        if (timer) {
                            clearTimeout(timer);
                            cardTimers.current.delete(feature!);
                        }
                    }
                });
            },
            { threshold: FEATURE_VISIBILITY_THRESHOLD }
        );

        const timeout = setTimeout(() => {
            document.querySelectorAll('[data-feature]').forEach((el) => {
                observer.observe(el);
            });
        }, DOM_SETTLE_DELAY_MS);

        return () => {
            clearTimeout(timeout);
            observer.disconnect();
            cardTimers.current.forEach((timer) => clearTimeout(timer));
        };
    }, []);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// TypeScript: Extend Window for gtag
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

declare global {
    interface Window {
        gtag?: (...args: unknown[]) => void;
    }
}
