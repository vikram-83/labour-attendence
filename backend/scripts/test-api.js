async function test() {
  try {
    const h = await (await fetch('http://localhost:5000/api/health')).json();
    console.log('1. Health:', h.message);

    const loginRes = await (await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'labour@demo.com', password: 'demo123' })
    })).json();
    console.log('2. Login:', loginRes.success, 'Token length:', loginRes.token?.length, 'Role:', loginRes.user?.role);

    const dashRes = await (await fetch('http://localhost:5000/api/labour-dashboard', {
      headers: { 'Authorization': 'Bearer ' + loginRes.token }
    })).json();
    console.log('3. Labour Dashboard:', dashRes.success, 'Labour Name:', dashRes.labour?.fullName, 'Project:', dashRes.project?.projectName);

    const conRes = await (await fetch('http://localhost:5000/api/contractor/dashboard')).json();
    console.log('4. Contractor Dashboard:', conRes.success, 'Workers Count:', conRes.stats?.totalWorkers);

    const comRes = await (await fetch('http://localhost:5000/api/company/dashboard')).json();
    console.log('5. Company Dashboard:', comRes.success, 'Projects Count:', comRes.stats?.totalProjects);

    const venRes = await (await fetch('http://localhost:5000/api/vendor/dashboard')).json();
    console.log('6. Vendor Dashboard:', venRes.success, 'Products Count:', venRes.stats?.totalProducts);
  } catch (err) {
    console.error('Test error:', err);
  }
}
test();
