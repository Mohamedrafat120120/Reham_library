import mongoose from 'mongoose';
import app from './app.js';
import { connectDB, closeDB, getDatabaseStatus } from './config/database.js';
import { env } from './config/env.js';

async function runTests() {
  console.log('--- STARTING BACKEND FOUNDATION TESTS ---');

  // 1. Test MongoDB connection
  console.log('\n[1/5] Testing MongoDB Connection...');
  const conn = await connectDB();
  const dbStatus = getDatabaseStatus();

  console.log('MongoDB Status Report:', JSON.stringify(dbStatus, null, 2));

  if (!dbStatus.isConnected) {
    console.error('❌ FAILED: MongoDB did not connect successfully.');
  } else {
    console.log('✅ PASSED: MongoDB is connected and verified.');
  }

  // 2. Start temporary Express test server
  const testPort = 5055;
  const server = app.listen(testPort, () => {
    console.log(`\n[2/5] Test server running on port ${testPort}`);
  });

  const baseUrl = `http://localhost:${testPort}`;

  try {
    // 3. Test Health Endpoint
    console.log('\n[3/5] Testing GET /api/v1/health...');
    const healthRes = await fetch(`${baseUrl}/api/v1/health`);
    const healthJson = await healthRes.json();
    console.log('Health Endpoint Status Code:', healthRes.status);
    console.log('Health Response:', JSON.stringify(healthJson, null, 2));

    if (healthRes.status === 200 && healthJson.database.isConnected) {
      console.log('✅ PASSED: Health endpoint returned 200 OK with connected MongoDB.');
    } else {
      console.error('❌ FAILED: Health endpoint check failed.');
    }

    // 4. Test Swagger OpenAPI spec endpoint
    console.log('\n[4/5] Testing GET /api/v1/docs.json...');
    const docsRes = await fetch(`${baseUrl}/api/v1/docs.json`);
    const docsJson = await docsRes.json();
    console.log('Swagger Docs Status Code:', docsRes.status);
    console.log('Swagger Info Title:', docsJson?.info?.title);

    if (docsRes.status === 200 && docsJson?.openapi?.startsWith('3.0')) {
      console.log('✅ PASSED: Swagger OpenAPI 3.0 specification successfully rendered.');
    } else {
      console.error('❌ FAILED: Swagger documentation check failed.');
    }

    // 5. Test 404 Centralized Error Handler
    console.log('\n[5/5] Testing 404 Not Found & Centralized Error Handler...');
    const notFoundRes = await fetch(`${baseUrl}/api/v1/unknown-test-route`);
    const notFoundJson = await notFoundRes.json();
    console.log('404 Status Code:', notFoundRes.status);
    console.log('404 Error Response:', JSON.stringify(notFoundJson, null, 2));

    if (notFoundRes.status === 404 && notFoundJson.status === 'fail') {
      console.log('✅ PASSED: Centralized 404 error handler returned formatted JSON response.');
    } else {
      console.error('❌ FAILED: 404 error handler did not respond as expected.');
    }

    // 6. Test CORS headers for Store and Admin origins
    console.log('\n[6/6] Testing CORS Origin Headers...');
    const storeCorsRes = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { Origin: 'http://localhost:5173' }
    });
    const allowOriginStore = storeCorsRes.headers.get('access-control-allow-origin');
    console.log('Store Origin (5173) Access-Control-Allow-Origin header:', allowOriginStore);

    const adminCorsRes = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { Origin: 'http://localhost:5174' }
    });
    const allowOriginAdmin = adminCorsRes.headers.get('access-control-allow-origin');
    console.log('Admin Origin (5174) Access-Control-Allow-Origin header:', allowOriginAdmin);

    if (allowOriginStore === 'http://localhost:5173' && allowOriginAdmin === 'http://localhost:5174') {
      console.log('✅ PASSED: CORS correctly accepts both Store (5173) and Admin (5174) origins.');
    } else {
      console.error('❌ FAILED: CORS headers mismatch.');
    }

  } catch (err) {
    console.error('Test execution error:', err);
  } finally {
    // Teardown
    console.log('\nCleaning up test server and closing DB connection...');
    server.close();
    await closeDB();
    console.log('--- TESTS FINISHED ---');
    process.exit(0);
  }
}

runTests();
