#!/usr/bin/env node

/**
 * GA4 Wired — Property Auto-Detector
 * 
 * Scans a codebase to find the GA4 Measurement ID and property,
 * so the user doesn't have to look it up manually.
 * 
 * Checks:
 *   1. .env / .env.local files for GA_MEASUREMENT_ID
 *   2. Source code for G-XXXXXXXXXX patterns
 *   3. Google Analytics Admin API for matching properties
 * 
 * Prerequisites:
 *   gcloud auth application-default login
 *   OR set GOOGLE_APPLICATION_CREDENTIALS
 * 
 * Usage:
 *   node scripts/detect-property.mjs /path/to/your/project
 *   node scripts/detect-property.mjs  # defaults to current directory
 * 
 * @license MIT
 */

import { AnalyticsAdminServiceClient } from '@google-analytics/admin';
import { readdirSync, readFileSync, statSync } from 'fs';
import { join, extname } from 'path';

const PROJECT_DIR = process.argv[2] || '.';

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Step 1: Find Measurement ID in Codebase
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const CODE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.html', '.env', '.env.local', '.env.production']);
const GA4_PATTERN = /G-[A-Z0-9]{8,12}/g;
const SKIP_DIRS = new Set(['node_modules', '.git', '.next', 'dist', 'build', '.vercel']);

function walkDir(dir, depth = 0) {
    if (depth > 6) return [];
    const files = [];
    try {
        for (const entry of readdirSync(dir)) {
            if (SKIP_DIRS.has(entry)) continue;
            const fullPath = join(dir, entry);
            try {
                const stat = statSync(fullPath);
                if (stat.isDirectory()) {
                    files.push(...walkDir(fullPath, depth + 1));
                } else if (stat.isFile()) {
                    const ext = extname(entry);
                    const basename = entry;
                    if (CODE_EXTENSIONS.has(ext) || CODE_EXTENSIONS.has(basename)) {
                        files.push(fullPath);
                    }
                }
            } catch { /* skip inaccessible files */ }
        }
    } catch { /* skip inaccessible directories */ }
    return files;
}

function findMeasurementIds(projectDir) {
    const ids = new Set();
    const sources = new Map(); // id → first file found in

    // Check .env files first (most reliable)
    for (const envFile of ['.env', '.env.local', '.env.production', '.env.development']) {
        try {
            const content = readFileSync(join(projectDir, envFile), 'utf-8');
            const matches = content.match(GA4_PATTERN) || [];
            for (const id of matches) {
                ids.add(id);
                if (!sources.has(id)) sources.set(id, envFile);
            }
        } catch { /* file doesn't exist */ }
    }

    // Check source files
    const files = walkDir(projectDir);
    for (const file of files) {
        try {
            const content = readFileSync(file, 'utf-8');
            const matches = content.match(GA4_PATTERN) || [];
            for (const id of matches) {
                ids.add(id);
                if (!sources.has(id)) sources.set(id, file.replace(projectDir, '.'));
            }
        } catch { /* skip unreadable files */ }
    }

    return { ids: [...ids], sources };
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Step 2: Match to GA4 Property via Admin API
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

async function findPropertyForMeasurementId(measurementId) {
    try {
        const client = new AnalyticsAdminServiceClient();
        
        // List all accounts
        const [accounts] = await client.listAccountSummaries();
        
        for (const account of accounts) {
            if (!account.propertySummaries) continue;
            
            for (const prop of account.propertySummaries) {
                const propertyId = prop.property.replace('properties/', '');
                
                try {
                    // List data streams for each property to find matching measurement ID
                    const [streams] = await client.listDataStreams({ parent: prop.property });
                    
                    for (const stream of streams) {
                        if (stream.webStreamData?.measurementId === measurementId) {
                            return {
                                propertyId,
                                propertyName: prop.displayName,
                                accountName: account.displayName,
                                measurementId,
                                streamName: stream.displayName,
                            };
                        }
                    }
                } catch { /* skip inaccessible properties */ }
            }
        }
    } catch (err) {
        if (err.message?.includes('Could not load the default credentials')) {
            console.log('');
            console.log('   ⚠️  Not authenticated with Google. To auto-detect your property:');
            console.log('      gcloud auth application-default login');
            console.log('');
            return null;
        }
        // Silently fail — user might not have the Admin API enabled
    }
    return null;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Main
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

async function main() {
    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔌 GA4 Wired — Property Detector');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📂 Scanning: ${PROJECT_DIR}`);
    console.log('');

    // Find measurement IDs in code
    const { ids, sources } = findMeasurementIds(PROJECT_DIR);
    
    // Filter out false positives (common CSS/lib patterns)
    const LIKELY_FALSE = new Set(['G-4', 'G-I', 'G-XL', 'G-SM', 'G-MD', 'G-LG', 'G-DASH', 'G-PRIMITIVES', 'G-NONE']);
    const realIds = ids.filter(id => !LIKELY_FALSE.has(id) && id.length >= 10);

    if (realIds.length === 0) {
        console.log('❌ No GA4 Measurement ID found in the codebase.');
        console.log('');
        console.log('   This means GA4 is not installed yet.');
        console.log('   Run the GA4 Wired skill starting from Phase 0 to set it up.');
        console.log('');
        process.exit(1);
    }

    console.log(`✅ Found ${realIds.length} Measurement ID(s):`);
    for (const id of realIds) {
        console.log(`   ${id}  ← found in ${sources.get(id)}`);
    }
    console.log('');

    // Try to resolve to GA4 property
    console.log('🔍 Looking up property details...');
    for (const id of realIds) {
        const property = await findPropertyForMeasurementId(id);
        if (property) {
            console.log('');
            console.log('   ┌──────────────────────────────────────');
            console.log(`   │ Account:        ${property.accountName}`);
            console.log(`   │ Property:       ${property.propertyName}`);
            console.log(`   │ Property ID:    ${property.propertyId}`);
            console.log(`   │ Measurement ID: ${property.measurementId}`);
            console.log(`   │ Stream:         ${property.streamName}`);
            console.log('   └──────────────────────────────────────');
            console.log('');
            console.log('   To set up custom dimensions, run:');
            console.log(`   node scripts/setup-dimensions.mjs --property-id=${property.propertyId}`);
            console.log('');
        }
    }
}

main().catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
});
