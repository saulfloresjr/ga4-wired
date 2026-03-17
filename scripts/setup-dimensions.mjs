#!/usr/bin/env node

/**
 * GA4 Wired — Automated Custom Dimension Setup
 * 
 * Programmatically creates all GA4 Wired custom dimensions in your
 * GA4 property using the Google Analytics Admin API.
 * 
 * Prerequisites:
 *   1. Install: npm install @google-analytics/admin
 *   2. Auth:    gcloud auth application-default login
 *      OR:     Set GOOGLE_APPLICATION_CREDENTIALS to a service account key
 * 
 * Usage:
 *   node scripts/setup-dimensions.mjs --property-id=359885137
 *   node scripts/setup-dimensions.mjs --property-id=359885137 --dry-run
 * 
 * The script will:
 *   1. Connect to your GA4 property
 *   2. Check which dimensions already exist
 *   3. Create only the missing ones
 *   4. Print a summary
 * 
 * @license MIT
 */

import { AnalyticsAdminServiceClient } from '@google-analytics/admin';

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Custom Dimensions to Register
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const DIMENSIONS = [
    { displayName: 'CTA Location',   parameterName: 'location',      description: 'Where the CTA was clicked on the page' },
    { displayName: 'CTA Name',       parameterName: 'cta_name',      description: 'Name of the secondary CTA clicked' },
    { displayName: 'Feature Name',   parameterName: 'feature',       description: 'Feature card that received user interest' },
    { displayName: 'Section Name',   parameterName: 'section',       description: 'Page section viewed or dwelled in' },
    { displayName: 'Platform',       parameterName: 'platform',      description: 'Target platform for download or interest' },
    { displayName: 'Demo From Tab',  parameterName: 'from_tab',      description: 'Demo tab switched from' },
    { displayName: 'Demo To Tab',    parameterName: 'to_tab',        description: 'Demo tab switched to' },
    { displayName: 'Auth Type',      parameterName: 'type',          description: 'Sign in or sign up intent' },
    { displayName: 'Plan',           parameterName: 'plan',          description: 'Pricing plan selected' },
    { displayName: 'Price',          parameterName: 'price',         description: 'Price of the plan selected' },
    { displayName: 'FAQ Question',   parameterName: 'question',      description: 'FAQ question clicked by user' },
    { displayName: 'Link Name',      parameterName: 'link_name',     description: 'Footer or navigation link clicked' },
    { displayName: 'Scroll Percent', parameterName: 'percent',       description: 'Scroll depth milestone reached' },
    { displayName: 'Dwell Seconds',  parameterName: 'dwell_seconds', description: 'Time spent in a section (seconds)' },
];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CLI Argument Parsing
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function parseArgs() {
    const args = process.argv.slice(2);
    const parsed = { propertyId: null, dryRun: false, help: false };

    for (const arg of args) {
        if (arg === '--help' || arg === '-h') parsed.help = true;
        else if (arg === '--dry-run') parsed.dryRun = true;
        else if (arg.startsWith('--property-id=')) parsed.propertyId = arg.split('=')[1];
        else if (arg.startsWith('--property=')) parsed.propertyId = arg.split('=')[1];
    }

    return parsed;
}

function printHelp() {
    console.log(`
🔌 GA4 Wired — Custom Dimension Setup

Usage:
  node scripts/setup-dimensions.mjs --property-id=<ID>
  node scripts/setup-dimensions.mjs --property-id=<ID> --dry-run

Options:
  --property-id=<ID>   Your GA4 property ID (numeric, e.g., 359885137)
  --dry-run            Show what would be created without making changes
  --help, -h           Show this help message

Authentication (pick one):
  1. gcloud auth application-default login
  2. Set GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json

Find your property ID:
  GA4 → Admin → Property details → Property ID (top-right)
  Or: GA4 → Admin → Data streams → the numeric ID in the URL

Examples:
  node scripts/setup-dimensions.mjs --property-id=359885137
  node scripts/setup-dimensions.mjs --property-id=359885137 --dry-run
`);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Main Logic
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

async function main() {
    const args = parseArgs();

    if (args.help) {
        printHelp();
        process.exit(0);
    }

    if (!args.propertyId) {
        console.error('❌ Missing required argument: --property-id=<ID>');
        console.error('   Run with --help for usage instructions.\n');
        process.exit(1);
    }

    const propertyId = args.propertyId.replace('properties/', '');
    const parent = `properties/${propertyId}`;

    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔌 GA4 Wired — Custom Dimension Setup');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📍 Property: ${parent}`);
    if (args.dryRun) console.log('🧪 DRY RUN — no changes will be made');
    console.log('');

    // Initialize client
    let client;
    try {
        client = new AnalyticsAdminServiceClient();
    } catch (err) {
        console.error('❌ Failed to initialize Google Analytics Admin client.');
        console.error('   Make sure you are authenticated:');
        console.error('');
        console.error('   Option 1: gcloud auth application-default login');
        console.error('   Option 2: export GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json');
        console.error('');
        console.error(`   Error: ${err.message}`);
        process.exit(1);
    }

    // Step 1: Get existing dimensions
    console.log('1️⃣  Checking existing custom dimensions...');
    let existing = [];
    try {
        const [dimensions] = await client.listCustomDimensions({ parent });
        existing = dimensions.map(d => d.parameterName);
        console.log(`   Found ${existing.length} existing dimension(s)`);
        if (existing.length > 0) {
            existing.forEach(p => console.log(`   • ${p}`));
        }
    } catch (err) {
        if (err.code === 7) { // PERMISSION_DENIED
            console.error('❌ Permission denied. Make sure your account has Editor access to this GA4 property.');
            console.error(`   Property: ${parent}`);
            process.exit(1);
        }
        if (err.code === 5) { // NOT_FOUND
            console.error(`❌ Property not found: ${parent}`);
            console.error('   Double-check your property ID.');
            process.exit(1);
        }
        throw err;
    }
    console.log('');

    // Step 2: Determine what needs to be created
    const toCreate = DIMENSIONS.filter(d => !existing.includes(d.parameterName));

    if (toCreate.length === 0) {
        console.log('✅ All dimensions already exist! Nothing to do.');
        console.log('');
        process.exit(0);
    }

    console.log(`2️⃣  ${toCreate.length} dimension(s) to create:`);
    toCreate.forEach(d => console.log(`   + ${d.displayName} (${d.parameterName})`));
    console.log('');

    if (args.dryRun) {
        console.log('🧪 Dry run complete. Run without --dry-run to create these dimensions.');
        console.log('');
        process.exit(0);
    }

    // Step 3: Create missing dimensions
    console.log('3️⃣  Creating dimensions...');
    let created = 0;
    let failed = 0;

    for (const dim of toCreate) {
        try {
            await client.createCustomDimension({
                parent,
                customDimension: {
                    displayName: dim.displayName,
                    parameterName: dim.parameterName,
                    scope: 'EVENT',
                    description: dim.description,
                },
            });
            console.log(`   ✅ ${dim.displayName} (${dim.parameterName})`);
            created++;
        } catch (err) {
            if (err.message?.includes('already exists') || err.message?.includes('ALREADY_EXISTS')) {
                console.log(`   ⏭️  ${dim.displayName} — already exists (skipped)`);
            } else {
                console.error(`   ❌ ${dim.displayName} — ${err.message}`);
                failed++;
            }
        }
    }

    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 Summary');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`   Already existed: ${existing.length}`);
    console.log(`   Created: ${created}`);
    if (failed > 0) console.log(`   Failed: ${failed}`);
    console.log(`   Total: ${existing.length + created} / ${DIMENSIONS.length}`);
    console.log('');

    if (failed === 0) {
        console.log('✅ All custom dimensions are now registered!');
        console.log('   Data will appear in GA4 Explore reports within 24 hours.');
    } else {
        console.log('⚠️  Some dimensions failed. Re-run the script to retry.');
    }
    console.log('');
}

main().catch(err => {
    console.error('❌ Unexpected error:', err.message);
    process.exit(1);
});
