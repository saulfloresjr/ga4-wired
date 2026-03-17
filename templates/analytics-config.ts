/**
 * GA4 Wired — Custom Dimensions Configuration
 * 
 * This file defines the custom dimensions that should be registered
 * in GA4 Admin → Data display → Custom definitions.
 * 
 * Use this as a reference when setting up your GA4 property.
 * Each entry maps a human-readable dimension name to its event parameter.
 * 
 * @license MIT
 * @see https://github.com/saulfloresjr/ga4-wired
 */

export interface CustomDimension {
    /** Display name in GA4 reports */
    name: string;
    /** The event parameter name sent by your tracking code */
    parameter: string;
    /** Scope — almost always 'event' for interaction tracking */
    scope: 'event' | 'user';
    /** Description shown in GA4 Admin */
    description: string;
    /** Which tracking events send this parameter */
    usedBy: string[];
}

/**
 * Standard custom dimensions for GA4 Wired.
 * 
 * Register these in GA4 Admin → Data display → Custom definitions.
 * Without registration, event parameters are collected but NOT available
 * in GA4 Explore reports or custom reports.
 * 
 * GA4 limits:
 *   - Standard properties: 50 event-scoped, 25 user-scoped
 *   - GA4 360 properties: 125 event-scoped, 100 user-scoped
 */
export const GA4_WIRED_DIMENSIONS: CustomDimension[] = [
    {
        name: 'CTA Location',
        parameter: 'location',
        scope: 'event',
        description: 'Where the CTA was clicked (hero, pricing, download_section, footer)',
        usedBy: ['cta_clicked', 'app_download', 'platform_interest', 'auth_intent'],
    },
    {
        name: 'CTA Name',
        parameter: 'cta_name',
        scope: 'event',
        description: 'Name of the secondary CTA clicked',
        usedBy: ['cta_clicked'],
    },
    {
        name: 'Feature Name',
        parameter: 'feature',
        scope: 'event',
        description: 'Feature card that received user interest',
        usedBy: ['feature_card_viewed'],
    },
    {
        name: 'Section Name',
        parameter: 'section',
        scope: 'event',
        description: 'Page section viewed or dwelled in',
        usedBy: ['section_viewed', 'section_dwell'],
    },
    {
        name: 'Platform',
        parameter: 'platform',
        scope: 'event',
        description: 'Target platform for download or interest',
        usedBy: ['app_download', 'platform_interest'],
    },
    {
        name: 'Demo From Tab',
        parameter: 'from_tab',
        scope: 'event',
        description: 'Demo tab switched from',
        usedBy: ['demo_tab_switched'],
    },
    {
        name: 'Demo To Tab',
        parameter: 'to_tab',
        scope: 'event',
        description: 'Demo tab switched to',
        usedBy: ['demo_tab_switched'],
    },
    {
        name: 'Auth Type',
        parameter: 'type',
        scope: 'event',
        description: 'Sign in or sign up intent',
        usedBy: ['auth_intent'],
    },
    {
        name: 'Plan',
        parameter: 'plan',
        scope: 'event',
        description: 'Pricing plan selected',
        usedBy: ['checkout_start'],
    },
    {
        name: 'Price',
        parameter: 'price',
        scope: 'event',
        description: 'Price of the plan selected',
        usedBy: ['checkout_start'],
    },
    {
        name: 'FAQ Question',
        parameter: 'question',
        scope: 'event',
        description: 'FAQ question clicked by user',
        usedBy: ['faq_opened'],
    },
    {
        name: 'Link Name',
        parameter: 'link_name',
        scope: 'event',
        description: 'Footer or navigation link clicked',
        usedBy: ['footer_link_clicked'],
    },
    {
        name: 'Scroll Percent',
        parameter: 'percent',
        scope: 'event',
        description: 'Scroll depth milestone reached (25, 50, 75, 100)',
        usedBy: ['scroll_depth'],
    },
    {
        name: 'Dwell Seconds',
        parameter: 'dwell_seconds',
        scope: 'event',
        description: 'Time spent in a section (seconds)',
        usedBy: ['section_dwell'],
    },
];

/**
 * Helper: Print all dimensions as a checklist for manual GA4 setup.
 * Run: `npx tsx templates/analytics-config.ts`
 */
if (typeof require !== 'undefined' && require.main === module) {
    console.log('\n📊 GA4 Wired — Custom Dimensions to Register\n');
    console.log('Navigate to: GA4 Admin → Data display → Custom definitions\n');
    GA4_WIRED_DIMENSIONS.forEach((dim, i) => {
        console.log(`${String(i + 1).padStart(2)}. ${dim.name}`);
        console.log(`    Parameter: ${dim.parameter}`);
        console.log(`    Scope: ${dim.scope}`);
        console.log(`    Description: ${dim.description}`);
        console.log(`    Used by: ${dim.usedBy.join(', ')}\n`);
    });
    console.log(`Total: ${GA4_WIRED_DIMENSIONS.length} dimensions\n`);
}
