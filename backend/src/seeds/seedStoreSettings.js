import { pathToFileURL } from 'url';
import { connectDB, closeDB } from '../config/database.js';
import {
  StoreSetting,
  STORE_SETTING_SINGLETON_KEY
} from '../modules/store-settings/storeSetting.model.js';
import { DEFAULT_STORE_SETTINGS } from './data/storeSettings.seedData.js';

/**
 * Idempotently seed the singleton StoreSetting document (key: 'default').
 * Cash on delivery remains disabled by default (cashOnDeliveryEnabled: false).
 */
export async function seedStoreSettings() {
  const result = await StoreSetting.findOneAndUpdate(
    { key: STORE_SETTING_SINGLETON_KEY },
    { $setOnInsert: DEFAULT_STORE_SETTINGS },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
      includeResultMetadata: true
    }
  );

  const alreadyExisted = Boolean(result?.lastErrorObject?.updatedExisting);

  return {
    created: !alreadyExisted,
    alreadyExisted,
    cashOnDeliveryEnabled: result?.value?.cashOnDeliveryEnabled ?? false,
    governorateCount: result?.value?.shipping?.governorateRates?.length ?? 0
  };
}

async function runCli() {
  const conn = await connectDB();
  if (!conn) {
    console.error('[Seed:StoreSettings] Aborted: Could not connect to MongoDB.');
    process.exit(1);
  }

  try {
    const summary = await seedStoreSettings();
    console.log(
      `[Seed:StoreSettings] Completed — ${summary.created ? 'created default singleton' : 'default singleton already exists'} (COD enabled: ${summary.cashOnDeliveryEnabled}, governorates: ${summary.governorateCount})`
    );
  } catch (error) {
    console.error('[Seed:StoreSettings] Failed:', error.message);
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
