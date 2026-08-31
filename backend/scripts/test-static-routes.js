const http = require('http');

const testRoutes = [
  '/',
  '/index.html',
  '/pages/labour/login.html',
  '/pages/labour/login3.html',
  '/pages/labour/resister.html',
  '/pages/labour/dashboard/dashboard.html',
  '/pages/labour/todays-work/today.html',
  '/pages/labour/attendance/attendance.html',
  '/pages/contractor/login.html',
  '/pages/contractor/dashboard/dashboard.html',
  '/pages/contractor/overview/overview.html',
  '/pages/contractor/overview/index.html',
  '/pages/contractor/my-projects/my-project.html',
  '/pages/contractor/add-new-project/add-new-project.html',
  '/pages/contractor/labour-management/labour-management.html',
  '/pages/contractor/attendance/attendance.html',
  '/pages/contractor/salary-management/salary-management.html',
  '/pages/company/login.html',
  '/pages/company/dashboard/dashboard.html',
  '/pages/company/projects/project.html',
  '/pages/company/contractors/contractors.html',
  '/pages/company/labours/labour.html',
  '/pages/company/attendance/attendance.html',
  '/pages/company/payroll/payroll.html',
  '/pages/company/vendors/vender.html',
  '/pages/vendor/login.html',
  '/pages/vendor/dashboard.html'
];

async function checkRoute(path) {
  return new Promise((resolve) => {
    http.get(`http://localhost:5000${path}`, (res) => {
      resolve({ path, statusCode: res.statusCode });
    }).on('error', (err) => {
      resolve({ path, error: err.message });
    });
  });
}

async function run() {
  console.log('Testing Frontend Navigation Routes...');
  let failed = 0;
  for (const r of testRoutes) {
    const res = await checkRoute(r);
    if (res.statusCode === 200) {
      console.log(`✅ [200 OK] ${r}`);
    } else {
      console.error(`❌ [FAILED ${res.statusCode}] ${r}`);
      failed++;
    }
  }
  console.log(`\nResults: ${testRoutes.length - failed}/${testRoutes.length} routes passed.`);
  process.exit(failed > 0 ? 1 : 0);
}

run();
