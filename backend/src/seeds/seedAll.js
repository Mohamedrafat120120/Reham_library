import { pathToFileURL } from 'url';
import { connectDB, closeDB } from '../config/database.js';
import { seedCategories } from './seedCategories.js';
import { seedStoreSettings } from './seedStoreSettings.js';

/**
 * Run all idempotent foundational seeds (Categories + Store Settings).
 * Intentionally does NOT create any Admin or Super Admin accounts.
 * Use bootstrapSuperAdmin.js separately with explicit environment variables.
 */
export async function seedAll() {
  const categoriesSummary = await seedCategories();
  const settingsSummary = await seedStoreSettings();
  return { categoriesSummary, settingsSummary };
}

async function runCli() {
  const conn = await connectDB();
  if (!conn) {
    console.error('[Seed:All] Aborted: Could not connect to MongoDB.');
    process.exit(1);
  }

  try {
    const { categoriesSummary, settingsSummary } = await seedAll();
    console.log(
      `[Seed:Categories] inserted: ${categoriesSummary.insertedCount}, existing: ${categoriesSummary.existingCount}, canonical: ${categoriesSummary.totalCanonical}`
    );
    console.log(
      `[Seed:StoreSettings] ${settingsSummary.created ? 'created' : 'already exists'} (COD enabled: ${settingsSummary.cashOnDeliveryEnabled}, governorates: ${settingsSummary.governorateCount})`
    );
    console.log('[Seed:All] All foundational seeds completed safely.');
  } catch (error) {
    console.error('[Seed:All] Failed:', error.message);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
}

const isMainModule =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isMainModule) {
  runCli();
}
