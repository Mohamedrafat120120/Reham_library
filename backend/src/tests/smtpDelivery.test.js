import assert from 'assert/strict';
import http from 'http';
import nodemailer from 'nodemailer';
import app from '../app.js';
import { connectDB, closeDB } from '../config/database.js';
import { env } from '../config/env.js';
import { User } from '../modules/users/user.model.js';
import {
  notificationService,
  isSmtpConfigured,
  createSmtpTransporter,
  buildPasswordResetEmailTemplate
} from '../services/notification.service.js';

const TEST_ID = `test_smtp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

const results = { passed: 0, failed: 0 };
async function testStep(name, fn) {
  try {
    await fn();
    results.passed += 1;
    console.log(`✅ PASS: ${name}`);
  } catch (err) {
    results.failed += 1;
    console.error(`❌ FAIL: ${name} -> ${err.message}`);
  }
}

async function runSmtpDeliveryTests() {
  console.log('==============================================================');
  console.log(' Phase 14A Verification: Production Email & OTP Delivery Suite');
  console.log('==============================================================\n');

  // -------------------------------------------------------------------------
  // GROUP 1: UNIT TESTS (NO REAL EMAILS SENT)
  // -------------------------------------------------------------------------
  await testStep('1. Config: Valid vs incomplete SMTP configuration detection', async () => {
    assert.equal(
      isSmtpConfigured({ host: 'smtp.example.com', port: 587, user: 'u', pass: 'p' }),
      true
    );
    assert.equal(isSmtpConfigured({ host: 'smtp.example.com', port: 587, user: 'u', pass: '' }), false);
    assert.equal(isSmtpConfigured({}), false);

    const transporter = createSmtpTransporter({
      host: 'smtp.example.com',
      port: 587,
      secure: false,
      user: 'u',
      pass: 'p'
    });
    assert.ok(transporter);
    assert.equal(createSmtpTransporter({}), null);
  });

  await testStep('2. Templates: Localized Arabic/English OTP templates for Customer and Admin', async () => {
    const custTpl = buildPasswordResetEmailTemplate({
      fullName: 'أحمد علي',
      otpCode: '654321',
      expiresMinutes: 15,
      isAdmin: false
    });
    assert.ok(custTpl.subject.includes('مكتبة ريهام'));
    assert.ok(custTpl.html.includes('654321'));
    assert.ok(custTpl.text.includes('654321'));

    const admTpl = buildPasswordResetEmailTemplate({
      fullName: 'مدير المتجر',
      otpCode: '987654',
      expiresMinutes: 15,
      isAdmin: true
    });
    assert.ok(admTpl.subject.includes('لوحة إدارة'));
    assert.ok(admTpl.html.includes('987654'));
  });

  await testStep('3. Delivery: Successful OTP dispatch via Nodemailer test transport (jsonTransport)', async () => {
    const testTransport = nodemailer.createTransport({ jsonTransport: true });
    const res = await notificationService.sendPasswordResetOtp({
      to: 'customer@example.com',
      channel: 'email',
      otpCode: '123456',
      fullName: 'عميل اختبار',
      isAdmin: false,
      transporterOverride: testTransport
    });
    assert.equal(res.delivered, true);
    assert.equal(res.provider, 'smtp');
    assert.ok(res.messageId);
  });

  await testStep('4. Failure Handling: Transport error returns delivered=false and never exposes OTP', async () => {
    const failingTransport = {
      sendMail: async () => {
        throw new Error('535 Authentication credentials invalid');
      }
    };
    const res = await notificationService.sendPasswordResetOtp({
      to: 'customer@example.com',
      channel: 'email',
      otpCode: '991122',
      transporterOverride: failingTransport
    });
    assert.equal(res.delivered, false);
    assert.equal(res.provider, 'smtp');
    assert.ok(!JSON.stringify(res).includes('991122'));
  });

  await testStep('5. Security: Production mode never logs OTP codes or falls back to console', async () => {
    const originalNodeEnv = env.nodeEnv;
    const originalConsoleLog = console.log;
    const capturedLogs = [];
    console.log = (...args) => capturedLogs.push(args.join(' '));

    try {
      env.nodeEnv = 'production';
      const res = await notificationService.sendPasswordResetOtp({
        to: 'prod@example.com',
        channel: 'email',
        otpCode: '777888',
        transporterOverride: null
      });
      // Assuming no real SMTP is configured in local test .env
      if (!isSmtpConfigured(env.smtp)) {
        assert.equal(res.delivered, false);
        assert.equal(res.provider, 'none_configured');
      }
      const leakedOtp = capturedLogs.some((line) => line.includes('777888'));
      assert.equal(leakedOtp, false, 'OTP must NEVER be logged in production');
    } finally {
      env.nodeEnv = originalNodeEnv;
      console.log = originalConsoleLog;
    }
  });

  // -------------------------------------------------------------------------
  // GROUP 2: INTEGRATION WITH CUSTOMER & ADMIN PASSWORD RECOVERY ENDPOINTS
  // -------------------------------------------------------------------------
  await connectDB();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

  let customerUser = null;
  let adminUser = null;

  try {
    customerUser = await User.create({
      fullName: 'عميل استعادة',
      email: `${TEST_ID}_cust@rehamtest.local`,
      phone: `010${Math.floor(10000000 + Math.random() * 90000000)}`,
      password: 'CustomerPassword#2026',
      role: 'customer',
      isActive: true
    });

    adminUser = await User.create({
      fullName: 'أدمن استعادة',
      email: `${TEST_ID}_admin@rehamtest.local`,
      password: 'AdminPassword#2026',
      role: 'admin',
      isActive: true
    });

    const api = async (path, body) => {
      const res = await fetch(`${baseUrl}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const json = await res.json().catch(() => ({}));
      return { status: res.status, json };
    };

    await testStep('6. Customer Recovery: /auth/forgot-password generates & hashes OTP cleanly', async () => {
      const { status, json } = await api('/auth/forgot-password', {
        emailOrPhone: customerUser.email
      });
      assert.equal(status, 200);
      assert.equal(json.status, 'success');
      const reloaded = await User.findById(customerUser._id).select('+passwordReset.codeHash');
      assert.ok(reloaded.passwordReset?.codeHash);
    });

    await testStep('7. Admin Recovery: /auth/admin/forgot-password generates & hashes OTP cleanly', async () => {
      const { status, json } = await api('/auth/admin/forgot-password', {
        email: adminUser.email
      });
      assert.equal(status, 200);
      assert.equal(json.status, 'success');
      const reloaded = await User.findById(adminUser._id).select('+passwordReset.codeHash');
      assert.ok(reloaded.passwordReset?.codeHash);
    });
  } finally {
    const ids = [customerUser?._id, adminUser?._id].filter(Boolean);
    if (ids.length) await User.deleteMany({ _id: { $in: ids } });
    await new Promise((resolve) => server.close(resolve));
    await closeDB();
  }

  console.log(`\nSMTP Delivery Test Summary: ${results.passed} PASSED | ${results.failed} FAILED`);
  if (results.failed > 0) process.exit(1);
}

runSmtpDeliveryTests().catch((err) => {
  console.error('Fatal error in SMTP delivery test suite:', err);
  process.exit(1);
});
