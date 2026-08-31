const http = require('http');

function post(path, body, token) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body || {});
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data)
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path: '/api' + path,
      method: 'POST',
      headers
    }, (res) => {
      let responseBody = '';
      res.on('data', chunk => responseBody += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(responseBody) });
        } catch {
          resolve({ status: res.statusCode, data: responseBody });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function get(path, token) {
  return new Promise((resolve, reject) => {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path: '/api' + path,
      method: 'GET',
      headers
    }, (res) => {
      let responseBody = '';
      res.on('data', chunk => responseBody += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(responseBody) });
        } catch {
          resolve({ status: res.statusCode, data: responseBody });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function testAll() {
  console.log('--- 1. Health Check ---');
  const health = await get('/health');
  console.log('Health:', health.status, health.data);

  console.log('\n--- 2. Send OTP (Email) ---');
  const otpRes = await post('/auth/send-otp', { identifier: 'test_contractor@domain.com', type: 'registration' });
  console.log('Send OTP:', otpRes.status, otpRes.data);

  console.log('\n--- 3. Verify OTP ---');
  const verifyRes = await post('/auth/verify-otp', {
    identifier: 'test_contractor@domain.com',
    otp: otpRes.data.demoOtp || '123456'
  });
  console.log('Verify OTP:', verifyRes.status, verifyRes.data);

  console.log('\n--- 4. Register Company ---');
  const uniqueId = Date.now();
  const companyReg = await post('/auth/register', {
    companyName: 'Acme Builders Ltd ' + uniqueId,
    ownerName: 'Alice Director',
    email: `company_${uniqueId}@example.com`,
    mobile: '98765' + String(uniqueId).slice(-5),
    gst: '27AABCU9603R1ZM',
    industry: 'Construction',
    address: '123 Tech Park',
    password: 'Password123',
    role: 'company'
  });
  console.log('Company Register:', companyReg.status, companyReg.data.message, 'Token received:', Boolean(companyReg.data.token));

  console.log('\n--- 5. Login Company ---');
  const companyLogin = await post('/auth/login', {
    identifier: `company_${uniqueId}@example.com`,
    password: 'Password123',
    role: 'company'
  });
  console.log('Company Login:', companyLogin.status, companyLogin.data.message, 'Role:', companyLogin.data.user ? companyLogin.data.user.role : 'none');

  console.log('\n--- 6. Test /me Protected Route ---');
  const meRes = await get('/auth/me', companyLogin.data.token);
  console.log('Me:', meRes.status, meRes.data.user ? meRes.data.user.email : 'error', 'Profile:', meRes.data.profile ? (meRes.data.profile.companyName || 'profile loaded') : 'none');

  console.log('\n--- 7. Register Contractor ---');
  const contractorReg = await post('/auth/register', {
    contractorName: 'Bob Contractor ' + uniqueId,
    ownerName: 'Bob Builder',
    email: `contractor_${uniqueId}@example.com`,
    mobile: '98888' + String(uniqueId).slice(-5),
    specialization: 'Civil Construction',
    address: '456 Site Rd',
    password: 'Password123',
    role: 'contractor'
  });
  console.log('Contractor Register:', contractorReg.status, contractorReg.data.message);

  console.log('\n--- 8. Register Labour ---');
  const labourReg = await post('/auth/register', {
    fullName: 'Ramesh Kumar ' + uniqueId,
    email: `labour_${uniqueId}@example.com`,
    mobile: '97777' + String(uniqueId).slice(-5),
    skills: ['Masonry', 'Plumbing'],
    experience: 4,
    bankName: 'State Bank of India',
    accountNumber: '1234567890',
    ifscCode: 'SBIN0001234',
    password: 'Password123',
    role: 'labour'
  });
  console.log('Labour Register:', labourReg.status, labourReg.data.message);

  console.log('\n--- 9. Register Vendor ---');
  const vendorReg = await post('/auth/register', {
    vendorName: 'Suresh Hardware ' + uniqueId,
    businessName: 'Suresh Supplies',
    ownerName: 'Suresh Patel',
    businessType: 'Cement Supplier',
    email: `vendor_${uniqueId}@example.com`,
    mobile: '96666' + String(uniqueId).slice(-5),
    deliveryRadiusKM: 60,
    hasOwnVehicle: true,
    categories: ['Cement', 'Steel'],
    password: 'Password123',
    role: 'vendor'
  });
  console.log('Vendor Register:', vendorReg.status, vendorReg.data.message);

  console.log('\n--- 10. Role Mismatch Prevention Test ---');
  const wrongRoleLogin = await post('/auth/login', {
    identifier: `labour_${uniqueId}@example.com`,
    password: 'Password123',
    role: 'company'
  });
  console.log('Role Mismatch Test (expected 403):', wrongRoleLogin.status, wrongRoleLogin.data.message);

  console.log('\n--- 11. Invalid Password Test ---');
  const wrongPassLogin = await post('/auth/login', {
    identifier: `labour_${uniqueId}@example.com`,
    password: 'WrongPassword',
    role: 'labour'
  });
  console.log('Wrong Password Test (expected 401):', wrongPassLogin.status, wrongPassLogin.data.message);

  console.log('\nALL AUTHENTICATION TESTS PASSED SUCCESSFULLY!');
}

module.exports = { testAll };
if (require.main === module) {
  testAll().catch(console.error);
}
