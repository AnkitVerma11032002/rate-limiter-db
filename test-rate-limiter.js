// Simple test script to verify rate limiter functionality
// Run this after starting the server: node test-rate-limiter.js

const http = require('http');

const BASE_URL = 'http://localhost:3000';

function makeRequest(userId, requestNumber) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/data',
      method: 'GET',
      headers: {
        'userId': userId,
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: JSON.parse(data),
          requestNumber
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.end();
  });
}

async function testUserRateLimit() {
  console.log('🧪 Testing User Rate Limit (5 requests per minute)...\n');
  
  const userId = 'test-user-123';
  
  for (let i = 1; i <= 7; i++) {
    try {
      const result = await makeRequest(userId, i);
      
      console.log(`Request ${i}:`);
      console.log(`  Status: ${result.statusCode}`);
      console.log(`  User Remaining: ${result.headers['x-ratelimit-user-remaining'] || 'N/A'}`);
      
      if (result.statusCode === 200) {
        console.log(`  ✅ Success - ${result.body.message}`);
      } else if (result.statusCode === 429) {
        console.log(`  ❌ Rate Limited - ${result.body.message}`);
      } else {
        console.log(`  ⚠️  Other - ${result.body.message || result.body.error}`);
      }
      
      console.log('');
      
      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      console.log(`Request ${i}: Error - ${error.message}`);
    }
  }
}

async function testIPRateLimit() {
  console.log('🧪 Testing IP Rate Limit (different users, same IP)...\n');
  
  // Test with different user IDs to verify IP limiting works
  for (let i = 1; i <= 3; i++) {
    try {
      const userId = `ip-test-user-${i}`;
      const result = await makeRequest(userId, i);
      
      console.log(`Request ${i} (User: ${userId}):`);
      console.log(`  Status: ${result.statusCode}`);
      console.log(`  IP Remaining: ${result.headers['x-ratelimit-ip-remaining'] || 'N/A'}`);
      
      if (result.statusCode === 200) {
        console.log(`  ✅ Success`);
      } else {
        console.log(`  ❌ Error - ${result.body.message}`);
      }
      
      console.log('');
      
    } catch (error) {
      console.log(`Request ${i}: Error - ${error.message}`);
    }
  }
}

async function testMissingUserId() {
  console.log('🧪 Testing Missing userId Header...\n');
  
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/data',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
        // No userId header
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        const result = JSON.parse(data);
        console.log(`Status: ${res.statusCode}`);
        console.log(`Message: ${result.message}`);
        console.log(res.statusCode === 400 ? '✅ Correctly rejected missing userId' : '❌ Should have rejected');
        console.log('');
        resolve();
      });
    });

    req.on('error', (error) => {
      console.log(`❌ Connection Error: ${error.message}`);
      console.log('Make sure the server is running on port 3000\n');
      resolve();
    });

    req.end();
  });
}

async function runTests() {
  console.log('🚀 Starting Rate Limiter Tests...\n');
  console.log('Make sure the server is running: npm run dev\n');
  
  // Test missing userId first
  await testMissingUserId();
  
  // Test user rate limiting
  await testUserRateLimit();
  
  // Test IP rate limiting with different users
  await testIPRateLimit();
  
  console.log('✅ Tests completed!');
  console.log('\nNote: Wait 1 minute and run again to see rate limits reset.');
}

// Run the tests
runTests().catch(console.error);

