import { pathToFileURL } from 'url';
import '../config/env.js';
import { connectDB, closeDB } from '../config/database.js';
import { User } from '../modules/users/user.model.js';
import {
  EMAIL_REGEX,
  normalizeEgyptianPhone,
  isValidEgyptianPhone
} from '../utils/validators.js';

const MIN_SUPER_ADMIN_PASSWORD_LENGTH = 10;

/**
 * Validate required environment variables for Super Admin bootstrap.
 * Never falls back to hardcoded credentials or default passwords.
 */
export function readBootstrapEnv(envSource = process.env) {
  const fullName = (envSource.SUPER_ADMIN_FULL_NAME || '').trim();
  const email = (envSource.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();
  const password = envSource.SUPER_ADMIN_PASSWORD || '';
  const department =
    (envSource.SUPER_ADMIN_DEPARTMENT || '').trim() || 'الإدارة العامة للمتجر';
  const rawPhone = (envSource.SUPER_ADMIN_PHONE || '').trim();
  const phone = rawPhone ? normalizeEgyptianPhone(rawPhone) : undefined;

  const errors = [];

  if (!fullName || fullName.length < 3) {
    errors.push('SUPER_ADMIN_FULL_NAME is required (minimum 3 characters).');
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push('SUPER_ADMIN_EMAIL is required and must be a valid email address.');
  }
  if (!password || password.length < MIN_SUPER_ADMIN_PASSWORD_LENGTH) {
    errors.push(
      `SUPER_ADMIN_PASSWORD is required (minimum ${MIN_SUPER_ADMIN_PASSWORD_LENGTH} characters).`
    );
  }
  if (rawPhone && !isValidEgyptianPhone(phone)) {
    errors.push('SUPER_ADMIN_PHONE must be a valid 11-digit Egyptian mobile number.');
  }

  if (errors.length > 0) {
    const err = new Error(`Invalid Super Admin bootstrap configuration:\n- ${errors.join('\n- ')}`);
    err.code = 'BOOTSTRAP_ENV_INVALID';
    throw err;
  }

  return { fullName, email, password, department, phone };
}

/**
 * Securely bootstrap the initial Super Admin account.
 * - Refuses to overwrite or duplicate if any super_admin already exists.
 * - Refuses to overwrite if the target email already belongs to another user.
 * - Password is hashed via bcrypt in the User model pre-save hook.
 */
export async function bootstrapSuperAdmin(envSource = process.env) {
  const credentials = readBootstrapEnv(envSource);

  const existingSuperAdmin = await User.exists({ role: 'super_admin' });
  if (existingSuperAdmin) {
    return {
      created: false,
      reason: 'SUPER_ADMIN_EXISTS',
      message:
        'A super_admin account already exists. Refusing to overwrite or create a duplicate super_admin.'
    };
  }

  const existingEmail = await User.exists({ email: credentials.email });
  if (existingEmail) {
    return {
      created: false,
      reason: 'EMAIL_CONFLICT',
      message: `An account with email "${credentials.email}" already exists. Refusing to overwrite.`
    };
  }

  const createdUser = await User.create({
    fullName: credentials.fullName,
    email: credentials.email,
    password: credentials.password,
    role: 'super_admin',
    department: credentials.department,
    ...(credentials.phone ? { phone: credentials.phone } : {}),
    isActive: true
  });

  return {
    created: true,
    userId: createdUser._id,
    email: createdUser.email,
    role: createdUser.role,
    department: createdUser.department
  };
}

async function runCli() {
  // Validate env vars before opening a DB connection
  try {
    readBootstrapEnv(process.env);
  } catch (error) {
    console.error(`[Bootstrap:SuperAdmin] ${error.message}`);
    process.exit(1);
  }

  const conn = await connectDB();
  if (!conn) {
    console.error('[Bootstrap:SuperAdmin] Aborted: Could not connect to MongoDB.');
    process.exit(1);
  }

  try {
    const result = await bootstrapSuperAdmin(process.env);
    if (!result.created) {
      console.warn(`[Bootstrap:SuperAdmin] ${result.message}`);
      process.exitCode = 1;
      return;
    }

    console.log(
      `[Bootstrap:SuperAdmin] Super Admin created successfully (id: ${result.userId}, email: ${result.email}, role: ${result.role}).`
    );
  } catch (error) {
    console.error('[Bootstrap:SuperAdmin] Failed:', error.message);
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
