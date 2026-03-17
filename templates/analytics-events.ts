/**
 * GA4 Wired — Event Tracking Functions
 * 
 * Framework-agnostic event tracking functions for common website interactions.
 * Each function wraps a single GA4 event with typed parameters.
 * 
 * These functions are designed to be imported and called from onClick handlers,
 * form submissions, or any user interaction point.
 * 
 * Requirements:
 * - A `sendGAEvent(name, params)` function that wraps `gtag('event', ...)`
 * 
 * @license MIT
 * @see https://github.com/saulfloresjr/ga4-wired
 */

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔧 CONFIGURE: Replace with your GA4 event function
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function sendGAEvent(eventName: string, params: Record<string, unknown>): void {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', eventName, params);
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🎯 CTA Tracking — with location attribution
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * Fires when a primary CTA is clicked.
 * The `location` parameter is critical — it tells you WHERE on the page
 * the user clicked, so you can compare conversion rates by placement.
 * 
 * @param ctaName - Human-readable CTA name (e.g., 'reclaim_your_time', 'start_free')
 * @param location - Page section (e.g., 'hero', 'pricing', 'footer', 'speed_section')
 * 
 * Example: trackCtaClicked('start_free', 'pricing')
 */
export function trackCtaClicked(ctaName: string, location: string): void {
    sendGAEvent('cta_clicked', { cta_name: ctaName, location });
}

/**
 * Fires when a download button is clicked.
 * 
 * @param location - Where on the page (e.g., 'hero', 'download_section', 'footer')
 * @param platform - Target platform (default: 'mac')
 * 
 * Example: trackDownloadClicked('hero', 'mac')
 */
export function trackDownloadClicked(location: string, platform: string = 'mac'): void {
    sendGAEvent('app_download', { platform, location });
}

/**
 * Fires when a checkout/upgrade action is initiated.
 * 
 * @param plan - Plan name (e.g., 'pro', 'enterprise')
 * @param price - Price string (e.g., '$20/mo', '$199/yr')
 * 
 * Example: trackCheckoutStart('pro', '$20/mo')
 */
export function trackCheckoutStart(plan: string, price: string): void {
    sendGAEvent('checkout_start', { plan, price });
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📱 Platform Interest — measure demand for future platforms
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * Fires when a user clicks a "Coming Soon" or platform availability button.
 * Useful for measuring demand for platforms you haven't built yet.
 * 
 * @param platform - Platform name (e.g., 'ios', 'android', 'windows', 'linux')
 * @param location - Where on the page
 * 
 * Example: trackPlatformInterest('ios', 'hero')
 */
export function trackPlatformInterest(platform: string, location: string): void {
    sendGAEvent('platform_interest', { platform, location });
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔐 Auth Intent — measure landing page → auth funnel
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * Fires when a user clicks Sign In or Sign Up from the landing page.
 * Measures auth funnel entry point.
 * 
 * @param type - 'signin' or 'signup'
 * @param location - Where on the page (e.g., 'nav', 'hero', 'pricing')
 * 
 * Example: trackAuthIntent('signup', 'nav')
 */
export function trackAuthIntent(type: 'signin' | 'signup', location: string): void {
    sendGAEvent('auth_intent', { type, location });
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🗂️ Navigation & Engagement
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * Fires when a navigation link is clicked.
 * 
 * @param section - Target section (e.g., 'features', 'demo', 'pricing')
 * 
 * Example: trackNavClick('pricing')
 */
export function trackNavClick(section: string): void {
    sendGAEvent('nav_click', { section });
}

/**
 * Fires when a footer link is clicked.
 * Measures bottom-of-page engagement.
 * 
 * @param linkName - Link identifier (e.g., 'privacy', 'terms', 'blog', 'contact')
 * 
 * Example: trackFooterLinkClicked('privacy')
 */
export function trackFooterLinkClicked(linkName: string): void {
    sendGAEvent('footer_link_clicked', { link_name: linkName });
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🎭 Demo & Interactive Content
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * Fires when user switches between demo tabs/modes.
 * 
 * @param fromTab - Previous tab (e.g., 'youtube', 'twitter')
 * @param toTab - New tab (e.g., 'substack', 'linkedin')
 * 
 * Example: trackDemoTabSwitched('youtube', 'twitter')
 */
export function trackDemoTabSwitched(fromTab: string, toTab: string): void {
    sendGAEvent('demo_tab_switched', { from_tab: fromTab, to_tab: toTab });
}

/**
 * Fires when an FAQ accordion item is opened.
 * 
 * @param question - The question text or a short identifier
 * 
 * Example: trackFaqOpened('How does pricing work?')
 */
export function trackFaqOpened(question: string): void {
    sendGAEvent('faq_opened', { question });
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// TypeScript: Extend Window for gtag
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

declare global {
    interface Window {
        gtag?: (...args: unknown[]) => void;
    }
}
