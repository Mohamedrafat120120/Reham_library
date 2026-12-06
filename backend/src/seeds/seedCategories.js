import { pathToFileURL } from 'url';
import { connectDB, closeDB } from '../config/database.js';
import { Category } from '../modules/categories/category.model.js';
import { CANONICAL_CATEGORIES } from './data/categories.seedData.js';

/**
 * Idempotently seed the 10 canonical main categories.
 * Uses atomic $setOnInsert so repeated runs never create duplicates
 * and never overwrite existing admin customizations.
 */
export async function seedCategories() {
  let insertedCount = 0;
  let existingCount = 0;

  for (const categoryData of CANONICAL_CATEGORIES) {
    const result = await Category.findOneAndUpdate(
      { code: categoryData.code },
      { $setOnInsert: categoryData },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
        includeResultMetadata: true
      }
    );

    if (result?.lastErrorObject?.updatedExisting) {
      existingCount += 1;
    } else {
      insertedCount += 1;
    }
  }

  return {
    insertedCount,
    existingCount,
    totalCanonical: CANONICAL_CATEGORIES.length
  };
}

async function runCli() {
  const conn = await connectDB();
  if (!conn) {
    console.error('[Seed:Categories] Aborted: Could not connect to MongoDB.');
    process.exit(1);
  }

  try {
    const summary = await seedCategories();
    console.log(
      `[Seed:Categories] Completed — inserted: ${summary.insertedCount}, already existing: ${summary.existingCount}, total canonical: ${summary.totalCanonical}`
    );
  } catch (error) {
    console.error('[Seed:Categories] Failed:', error.message);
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
