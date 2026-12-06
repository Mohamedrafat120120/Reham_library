import assert from 'assert/strict';
import crypto from 'crypto';
import http from 'http';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { connectDB, closeDB } from '../config/database.js';
import { env } from '../config/env.js';
import { User } from '../modules/users/user.model.js';
import { AdminInvitation } from '../modules/admin-invitations/adminInvitation.model.js';
import { RevokedToken } from '../modules/auth/revokedToken.model.js';
import { hashOtpWithPepper } from '../utils/security.js';

const TEST_ID = `test_auth_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const TEST_EMAIL_CUSTOMER = `${TEST_ID}_cust@rehamtest.local`;
const TEST_EMAIL_ADMIN = `${TEST_ID}_adm@rehamtest.local`;
const TEST_EMAIL_SUPER = `${TEST_ID}_super@rehamtest.local`;
const TEST_PHONE = `010${Math.floor(10000000 + Math.random() * 90000000)}`;
const TEST_PASSWORD = 'TestPassword123#';

const results = {
  passed: 0,
  failed: 0,
  details: []
};

async function testStep(name, fn) {
  try {
    await fn();
    results.passed += 1;
    results.details.push({ status: 'PASS', name });
    console.log(`✅ PASS: ${name}`);
  } catch (err) {
    results.failed += 1;
    results.details.push({ status: 'FAIL', name, error: err.message });
    console.error(`❌ FAIL: ${name} -> ${err.message}`);
  }
}

async function runAuthTestSuite() {
  console.log('==============================================================');
  console.log(' Phase 4 Verification: Authentication & Authorization Tests');
  console.log('==============================================================\n');

  await connectDB();

  // Start temporary HTTP test server on an ephemeral port
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;

  let customerToken = null;
  let customerUser = null;
  let adminToken = null;
  let superAdminToken = null;
  let testInviteCode = `TEST-INV-${Date.now()}`;

  try {
    // -------------------------------------------------------------------------
    // GROUP 1: CUSTOMER AUTHENTICATION TESTS
    // -------------------------------------------------------------------------
    console.log('\n--- 1. Customer Authentication Tests ---');

    // 1. Valid Registration
    await testStep('1. Customer: Valid registration returns 201, JWT token, and customer role', async () => {
      const res = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'عميل تجريبي',
          email: TEST_EMAIL_CUSTOMER,
          phone: TEST_PHONE,
          password: TEST_PASSWORD
        })
      });

      const body = await res.json();
      assert.equal(res.status, 201, `Expected 201, got ${res.status}: ${JSON.stringify(body)}`);
      assert.equal(body.status, 'success');
      assert.ok(body.token, 'Token must be returned');
      assert.equal(body.user.role, 'customer');
      assert.equal(body.user.password, undefined, 'Password hash must never be returned');

      customerToken = body.token;
      customerUser = body.user;
    });

    // 2. Duplicate Email Rejection
    await testStep('2. Customer: Duplicate email is rejected with 409 Conflict', async () => {
      const res = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'عميل مكرر',
          email: TEST_EMAIL_CUSTOMER,
          phone: `011${Math.floor(10000000 + Math.random() * 90000000)}`,
          password: TEST_PASSWORD
        })
      });

      const body = await res.json();
      assert.equal(res.status, 409);
      assert.equal(body.status, 'fail');
    });

    // 3. Duplicate Phone Rejection
    await testStep('3. Customer: Duplicate phone is rejected with 409 Conflict', async () => {
      const res = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'عميل هاتف مكرر',
          email: `different_${TEST_EMAIL_CUSTOMER}`,
          phone: TEST_PHONE,
          password: TEST_PASSWORD
        })
      });

      const body = await res.json();
      assert.equal(res.status, 409);
      assert.equal(body.status, 'fail');
    });

    // 4. Customer Cannot Register as Admin (Privilege Escalation Prevention)
    await testStep('4. Customer: Privilege escalation prevented (role body parameter ignored)', async () => {
      const maliciousEmail = `hacker_${TEST_EMAIL_CUSTOMER}`;
      const res = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'مهاجم يحاول الترقية',
          email: maliciousEmail,
          phone: `012${Math.floor(10000000 + Math.random() * 90000000)}`,
          password: TEST_PASSWORD,
          role: 'admin' // Attempted privilege escalation
        })
      });

      const body = await res.json();
      assert.equal(res.status, 201);
      assert.equal(body.user.role, 'customer', 'Role must remain customer regardless of payload');

      // Verify in database directly
      const saved = await User.findOne({ email: maliciousEmail });
      assert.equal(saved.role, 'customer');
    });

    // 5. Invalid Credentials Login Rejection
    await testStep('5. Customer: Invalid credentials returns 401 Unauthorized', async () => {
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrPhone: TEST_EMAIL_CUSTOMER,
          password: 'WrongPassword#999'
        })
      });

      const body = await res.json();
      assert.equal(res.status, 401);
      assert.equal(body.status, 'fail');
    });

    // 6. Successful Login via Email
    await testStep('6. Customer: Successful login using email returns 200 and token', async () => {
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrPhone: TEST_EMAIL_CUSTOMER,
          password: TEST_PASSWORD
        })
      });

      const body = await res.json();
      assert.equal(res.status, 200);
      assert.ok(body.token);
      assert.equal(body.user.email, TEST_EMAIL_CUSTOMER);
    });

    // 7. Successful Login via Phone Number
    await testStep('7. Customer: Successful login using phone number returns 200 and token', async () => {
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrPhone: TEST_PHONE,
          password: TEST_PASSWORD
        })
      });

      const body = await res.json();
      assert.equal(res.status, 200);
      assert.ok(body.token);
      assert.equal(body.user.phone, TEST_PHONE);
    });

    // 8. Get Current Authenticated Customer Profile
    await testStep('8. Customer: GET /api/v1/auth/me returns authenticated customer profile', async () => {
      const res = await fetch(`${baseUrl}/auth/me`, {
        headers: { Authorization: `Bearer ${customerToken}` }
      });

      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.user.email, TEST_EMAIL_CUSTOMER);
      assert.equal(body.user.role, 'customer');
    });

    // -------------------------------------------------------------------------
    // GROUP 2: ADMIN AUTHENTICATION & INVITATIONS
    // -------------------------------------------------------------------------
    console.log('\n--- 2. Admin Authentication & Invitations Tests ---');

    // Create test Super Admin user for managing invitations
    const superAdmin = await User.create({
      fullName: 'مدير النظام التجريبي',
      email: TEST_EMAIL_SUPER,
      password: TEST_PASSWORD,
      role: 'super_admin',
      department: 'الإدارة العليا للأنظمة',
      isActive: true
    });
    superAdminToken = jwt.sign(
      { id: superAdmin._id.toString(), role: 'super_admin' },
      env.jwt.secret,
      { expiresIn: '1h' }
    );

    // Create an active test invitation
    const inviteHash = AdminInvitation.hashInvitationCode(testInviteCode);
    await AdminInvitation.create({
      codeHash: inviteHash,
      label: `${TEST_ID}_valid_invite`,
      department: 'إدارة العمليات والتخزين',
      assignedRole: 'admin',
      usageLimit: 1,
      timesUsed: 0,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      isActive: true,
      createdBy: superAdmin._id
    });

    // 9. Valid Invitation Registration
    await testStep('9. Admin: Valid invitation registration returns 201 and assigns admin role', async () => {
      const res = await fetch(`${baseUrl}/auth/admin/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'مسؤول العمليات التجريبي',
          email: TEST_EMAIL_ADMIN,
          password: TEST_PASSWORD,
          inviteCode: testInviteCode
        })
      });

      const body = await res.json();
      assert.equal(res.status, 201, `Expected 201, got ${res.status}: ${JSON.stringify(body)}`);
      assert.equal(body.admin.role, 'admin');
      assert.equal(body.admin.department, 'إدارة العمليات والتخزين');
      assert.ok(body.token);

      adminToken = body.token;

      // Verify invitation timesUsed incremented atomically to 1
      const inv = await AdminInvitation.findOne({ codeHash: inviteHash });
      assert.equal(inv.timesUsed, 1);
    });

    // 10. Invalid Invitation Code Rejection
    await testStep('10. Admin: Non-existent invitation code is rejected with 400', async () => {
      const res = await fetch(`${baseUrl}/auth/admin/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'مسؤول بكود وهمي',
          email: `fake_${TEST_EMAIL_ADMIN}`,
          password: TEST_PASSWORD,
          inviteCode: 'INVALID-INVITE-NON-EXISTENT-CODE'
        })
      });

      const body = await res.json();
      assert.equal(res.status, 400);
      assert.equal(body.status, 'fail');
    });

    // 11. Expired Invitation Code Rejection
    await testStep('11. Admin: Expired invitation code is rejected with 400', async () => {
      const expiredCode = `EXPIRED-${Date.now()}`;
      const expDoc = await AdminInvitation.create({
        codeHash: AdminInvitation.hashInvitationCode(expiredCode),
        label: `${TEST_ID}_expired_invite`,
        department: 'إدارة الجودة',
        assignedRole: 'admin',
        usageLimit: 5,
        timesUsed: 0,
        expiresAt: new Date(Date.now() + 60 * 1000), // Valid future date at creation
        isActive: true,
        createdBy: superAdmin._id
      });

      // Update to past to simulate expiration safely without violating isNew validator
      await AdminInvitation.updateOne({ _id: expDoc._id }, { expiresAt: new Date(Date.now() - 60 * 1000) });

      const res = await fetch(`${baseUrl}/auth/admin/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'مسؤول بكود منتهي',
          email: `expired_${TEST_EMAIL_ADMIN}`,
          password: TEST_PASSWORD,
          inviteCode: expiredCode
        })
      });

      const body = await res.json();
      assert.equal(res.status, 400);
      assert.ok(body.message.includes('منتهي الصلاحية') || body.message.includes('expired'));
    });

    // 12. Exhausted Invitation Usage Limit
    await testStep('12. Admin: Exhausted invitation code is rejected (atomic limit enforcement)', async () => {
      // testInviteCode was created with usageLimit: 1 and timesUsed is now 1
      const res = await fetch(`${baseUrl}/auth/admin/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'مسؤول يحاول استخدام كود مستنفد',
          email: `exhausted_${TEST_EMAIL_ADMIN}`,
          password: TEST_PASSWORD,
          inviteCode: testInviteCode
        })
      });

      const body = await res.json();
      assert.equal(res.status, 400);
      assert.ok(body.message.includes('استنفاد') || body.message.includes('limit'));
    });

    // 13. Admin Login
    await testStep('13. Admin: Successful login returns 200, admin role, and token', async () => {
      const res = await fetch(`${baseUrl}/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: TEST_EMAIL_ADMIN,
          password: TEST_PASSWORD
        })
      });

      const body = await res.json();
      assert.equal(res.status, 200);
      assert.ok(body.token);
      assert.equal(body.admin.role, 'admin');
    });

    // 14. Customer Cannot Access Admin Routes
    await testStep('14. Authorization: Customer token rejected from admin routes with 403 Forbidden', async () => {
      const res = await fetch(`${baseUrl}/auth/admin/me`, {
        headers: { Authorization: `Bearer ${customerToken}` }
      });

      const body = await res.json();
      assert.equal(res.status, 403);
      assert.equal(body.status, 'fail');
    });

    // 15. Customer Login at Admin Interface Triggers Explicit isCustomerRejection
    await testStep('15. Admin Login: Customer credentials trigger 403 with isCustomerRejection: true', async () => {
      const res = await fetch(`${baseUrl}/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: TEST_EMAIL_CUSTOMER,
          password: TEST_PASSWORD
        })
      });

      const body = await res.json();
      assert.equal(res.status, 403);
      assert.equal(body.isCustomerRejection, true);
    });

    // 16. Admin Cannot Access Super Admin-Only Operations
    await testStep('16. Authorization: Regular admin rejected from Super Admin-only routes with 403', async () => {
      const res = await fetch(`${baseUrl}/admin/invitations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          department: 'محاولة اختراق الصلاحيات',
          expiresAt: new Date(Date.now() + 86400000).toISOString()
        })
      });

      const body = await res.json();
      assert.equal(res.status, 403);
    });

    // 17. Super Admin Can Create and List Invitations
    await testStep('17. Super Admin: Can create invitations and receive plainCode strictly once', async () => {
      const res = await fetch(`${baseUrl}/admin/invitations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${superAdminToken}`
        },
        body: JSON.stringify({
          label: `${TEST_ID}_super_generated_invite`,
          department: 'إدارة المالية والمحاسبة',
          usageLimit: 3,
          expiresAt: new Date(Date.now() + 7 * 86400000).toISOString()
        })
      });

      const body = await res.json();
      assert.equal(res.status, 201);
      assert.ok(body.data.plainCode, 'Plain invitation code must be returned once to Super Admin');

      // Verify list endpoint
      const listRes = await fetch(`${baseUrl}/admin/invitations`, {
        headers: { Authorization: `Bearer ${superAdminToken}` }
      });
      const listBody = await listRes.json();
      assert.equal(listRes.status, 200);
      assert.ok(Array.isArray(listBody.data.invitations));
    });

    // -------------------------------------------------------------------------
    // GROUP 3: SECURITY & TOKEN TESTS
    // -------------------------------------------------------------------------
    console.log('\n--- 3. Security & Token Verification Tests ---');

    // 18. Missing Token Rejection
    await testStep('18. Security: Protected route rejects missing token with 401', async () => {
      const res = await fetch(`${baseUrl}/auth/me`);
      assert.equal(res.status, 401);
    });

    // 19. Invalid Token Rejection
    await testStep('19. Security: Protected route rejects malformed/tampered token with 401', async () => {
      const res = await fetch(`${baseUrl}/auth/me`, {
        headers: { Authorization: 'Bearer this.is.a.fake.jwt.token' }
      });
      assert.equal(res.status, 401);
    });

    // 20. Expired Token Rejection
    await testStep('20. Security: Expired token is rejected with 401', async () => {
      const expiredToken = jwt.sign(
        { id: customerUser._id, role: 'customer' },
        env.jwt.secret,
        { expiresIn: '1ms' }
      );

      // Wait 30ms to guarantee expiration
      await new Promise((r) => setTimeout(r, 30));

      const res = await fetch(`${baseUrl}/auth/me`, {
        headers: { Authorization: `Bearer ${expiredToken}` }
      });
      assert.equal(res.status, 401);
    });

    // 21. Password Recovery Flow & Token Invalidation on Password Change
    await testStep('21. Security: Password reset flow, OTP verification, and old token invalidation', async () => {
      // Step A: Request OTP
      const forgotRes = await fetch(`${baseUrl}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrPhone: TEST_EMAIL_CUSTOMER })
      });
      const forgotBody = await forgotRes.json();
      assert.equal(forgotRes.status, 200);
      assert.ok(forgotBody.code, 'Development mode returns OTP code');

      const otp = forgotBody.code;

      // Step B: Reset Password with correct OTP
      const newPassword = 'NewSecretCustomerPass#2026';
      const resetRes = await fetch(`${baseUrl}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrPhone: TEST_EMAIL_CUSTOMER,
          code: otp,
          newPassword
        })
      });
      const resetBody = await resetRes.json();
      assert.equal(resetRes.status, 200);
      assert.ok(resetBody.token);

      // Step C: Old Customer Token Must Now Be Invalid (due to passwordChangedAt)
      const oldTokenRes = await fetch(`${baseUrl}/auth/me`, {
        headers: { Authorization: `Bearer ${customerToken}` }
      });
      assert.equal(oldTokenRes.status, 401, 'Old token must be rejected after password change');

      // Step D: New password works for login
      const loginRes = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrPhone: TEST_EMAIL_CUSTOMER,
          password: newPassword
        })
      });
      assert.equal(loginRes.status, 200);
    });

    // 22. Reset Code Expiration Check
    await testStep('22. Security: Expired reset code is strictly rejected with 400', async () => {
      // Force user reset expiration into the past using peppered hash
      const user = await User.findOne({ email: TEST_EMAIL_CUSTOMER });
      user.passwordReset = {
        codeHash: hashOtpWithPepper('999999'),
        expiresAt: new Date(Date.now() - 10000), // Expired
        attempts: 0
      };
      await user.save({ validateBeforeSave: false });

      const res = await fetch(`${baseUrl}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrPhone: TEST_EMAIL_CUSTOMER,
          code: '999999',
          newPassword: 'AnotherNewPassword#123'
        })
      });

      assert.equal(res.status, 400);
    });

    // 23. Logout Server-Side Token Revocation
    await testStep('23. Security: Logout revokes JWT token server-side and blocks token reuse', async () => {
      // Step A: Login customer to obtain a fresh active token
      const loginRes = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrPhone: TEST_EMAIL_CUSTOMER,
          password: 'NewSecretCustomerPass#2026'
        })
      });
      const loginBody = await loginRes.json();
      assert.equal(loginRes.status, 200);
      const activeToken = loginBody.token;

      // Step B: Confirm token works
      const meResBefore = await fetch(`${baseUrl}/auth/me`, {
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      assert.equal(meResBefore.status, 200);

      // Step C: Call logout with Bearer token
      const logoutRes = await fetch(`${baseUrl}/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      assert.equal(logoutRes.status, 200);

      // Step D: Confirm token is now rejected server-side
      const meResAfter = await fetch(`${baseUrl}/auth/me`, {
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      assert.equal(meResAfter.status, 401, 'Revoked token must be rejected with 401');
      const meBodyAfter = await meResAfter.json();
      assert.ok(
        meBodyAfter.message.includes('revoked') || meBodyAfter.message.includes('إنهاء'),
        'Error message should indicate token was revoked upon logout'
      );
    });

  } finally {
    // -------------------------------------------------------------------------
    // CLEANUP: Clean up strictly isolated test data
    // -------------------------------------------------------------------------
    console.log('\n--- Cleaning Up Isolated Test Data ---');
    try {
      const deletedUsers = await User.deleteMany({ email: { $regex: TEST_ID } });
      const deletedInvites = await AdminInvitation.deleteMany({ label: { $regex: TEST_ID } });
      console.log(`Cleaned up ${deletedUsers.deletedCount} test users and ${deletedInvites.deletedCount} test invitations.`);
    } catch (cleanupErr) {
      console.error('Cleanup error:', cleanupErr.message);
    }

    server.close();
    await closeDB();
  }

  console.log('\n==============================================================');
  console.log(` Test Summary: ${results.passed} PASSED | ${results.failed} FAILED`);
  console.log('==============================================================');

  if (results.failed > 0) {
    process.exit(1);
  }
  process.exit(0);
}

runAuthTestSuite().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
