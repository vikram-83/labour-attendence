/**
 * Universal Navigation Helper for Daily Wage & Labour Attendance System
 * Seamlessly resolves all internal portal routing for Labour, Contractor, Company, and Vendor
 */
(function () {
  const isFrontendFolder = window.location.pathname.toLowerCase().includes("/frontend/");
  const prefix = isFrontendFolder ? "/frontend" : "";

  const routes = {
    // Labour Routes
    labourDashboard: `${prefix}/pages/labour/dashboard/dashboard.html`,
    labourTodayWork: `${prefix}/pages/labour/todays-work/today.html`,
    labourAttendance: `${prefix}/pages/labour/attendance/attendance.html`,
    labourProjects: `${prefix}/pages/labour/my-projects/my-project.html`,
    labourSalary: `${prefix}/pages/labour/salary/salary.html`,
    labourPayments: `${prefix}/pages/labour/payment-history/payment.html`,
    labourLeaves: `${prefix}/pages/labour/leave-request/leave-req.html`,
    labourDocs: `${prefix}/pages/labour/documents/document.html`,
    labourTasks: `${prefix}/pages/labour/task-history/history.html`,
    labourNotifs: `${prefix}/pages/labour/notifications/notification.html`,
    labourProfile: `${prefix}/pages/labour/profile/profile.html`,
    labourSettings: `${prefix}/pages/labour/settings/setting.html`,
    labourHelp: `${prefix}/pages/labour/help-support/support.html`,
    labourSOS: `${prefix}/pages/labour/sos-emergency/sos.html`,
    labourLogin: `${prefix}/pages/labour/login.html`,
    labourRegister: `${prefix}/pages/labour/resister.html`,

    // Contractor Routes
    contractorDashboard: `${prefix}/pages/contractor/dashboard/dashboard.html`,
    contractorOverview: `${prefix}/pages/contractor/overview/overview.html`,
    contractorProjects: `${prefix}/pages/contractor/my-projects/my-project.html`,
    contractorAddProject: `${prefix}/pages/contractor/add-new-project/add-new-project.html`,
    contractorLabourManagement: `${prefix}/pages/contractor/labour-management/labour-management.html`,
    contractorAttendance: `${prefix}/pages/contractor/attendance/attendance.html`,
    contractorSalary: `${prefix}/pages/contractor/salary-management/salary-management.html`,
    contractorPayments: `${prefix}/pages/contractor/payment-history/payment-history.html`,
    contractorMaterials: `${prefix}/pages/contractor/material-requests/material.html`,
    contractorVendors: `${prefix}/pages/contractor/vender/vender.html`,
    contractorReports: `${prefix}/pages/contractor/reports/report.html`,
    contractorNotifs: `${prefix}/pages/contractor/notifications/notification.html`,
    contractorProfile: `${prefix}/pages/contractor/profile/profile.html`,
    contractorSettings: `${prefix}/pages/contractor/settings/setting.html`,
    contractorSOS: `${prefix}/pages/contractor/SOS.html`,
    contractorLogin: `${prefix}/pages/contractor/login.html`,

    // Company Routes
    companyDashboard: `${prefix}/pages/company/dashboard/dashboard.html`,
    companyProjects: `${prefix}/pages/company/projects/project.html`,
    companyContractors: `${prefix}/pages/company/contractors/contractors.html`,
    companyLabours: `${prefix}/pages/company/labours/labour.html`,
    companyAttendance: `${prefix}/pages/company/attendance/attendance.html`,
    companyPayroll: `${prefix}/pages/company/payroll/payroll.html`,
    companyReports: `${prefix}/pages/company/reports/reports.html`,
    companyAnalytics: `${prefix}/pages/company/analytics/analytics.html`,
    companyVendors: `${prefix}/pages/company/vendors/vender.html`,
    companyProfile: `${prefix}/pages/company/profile/profile.html`,
    companySettings: `${prefix}/pages/company/setting/setting.html`,
    companyLogin: `${prefix}/pages/company/login.html`,

    // Vendor Routes
    vendorDashboard: `${prefix}/pages/vendor/dashboard.html`,
    vendorFull: `${prefix}/pages/vendor/vendor.html`,
    vendorLogin: `${prefix}/pages/vendor/login.html`,

    // Landing
    home: `${prefix}/index.html`
  };

  window.AppRoutes = routes;

  // Global Navigation Functions accessible from any onclick
  window.navTo = function (routeKey) {
    if (routes[routeKey]) {
      window.location.href = routes[routeKey];
    } else {
      console.warn("Unknown route key:", routeKey);
    }
  };

  // Labour Functions
  window.goToDashboard = function () {
    const p = window.location.pathname.toLowerCase();
    if (p.includes("/pages/contractor/")) window.location.href = routes.contractorDashboard;
    else if (p.includes("/pages/company/")) window.location.href = routes.companyDashboard;
    else if (p.includes("/pages/vendor/")) window.location.href = routes.vendorDashboard;
    else window.location.href = routes.labourDashboard;
  };

  window.goToTodaysWork = function () { window.location.href = routes.labourTodayWork; };
  window.goToAttendance = function () {
    const p = window.location.pathname.toLowerCase();
    if (p.includes("/pages/contractor/")) window.location.href = routes.contractorAttendance;
    else if (p.includes("/pages/company/")) window.location.href = routes.companyAttendance;
    else window.location.href = routes.labourAttendance;
  };
  window.goToProjects = function () {
    const p = window.location.pathname.toLowerCase();
    if (p.includes("/pages/contractor/")) window.location.href = routes.contractorProjects;
    else if (p.includes("/pages/company/")) window.location.href = routes.companyProjects;
    else window.location.href = routes.labourProjects;
  };
  window.goToSalary = function () { window.location.href = routes.labourSalary; };
  window.goToPaymentHistory = function () {
    const p = window.location.pathname.toLowerCase();
    if (p.includes("/pages/contractor/")) window.location.href = routes.contractorPayments;
    else window.location.href = routes.labourPayments;
  };
  window.goToLeaveRequest = function () { window.location.href = routes.labourLeaves; };
  window.goToDocuments = function () { window.location.href = routes.labourDocs; };
  window.goToTaskHistory = function () { window.location.href = routes.labourTasks; };
  window.goToNotifications = function () {
    const p = window.location.pathname.toLowerCase();
    if (p.includes("/pages/contractor/")) window.location.href = routes.contractorNotifs;
    else window.location.href = routes.labourNotifs;
  };
  window.goToProfile = function () {
    const p = window.location.pathname.toLowerCase();
    if (p.includes("/pages/contractor/")) window.location.href = routes.contractorProfile;
    else if (p.includes("/pages/company/")) window.location.href = routes.companyProfile;
    else window.location.href = routes.labourProfile;
  };
  window.goToSettings = function () {
    const p = window.location.pathname.toLowerCase();
    if (p.includes("/pages/contractor/")) window.location.href = routes.contractorSettings;
    else if (p.includes("/pages/company/")) window.location.href = routes.companySettings;
    else window.location.href = routes.labourSettings;
  };
  window.goToHelp = function () { window.location.href = routes.labourHelp; };
  window.triggerSOS = function () {
    const p = window.location.pathname.toLowerCase();
    if (p.includes("/pages/contractor/")) window.location.href = routes.contractorSOS;
    else window.location.href = routes.labourSOS;
  };

  // Contractor Specific Navigation
  window.goToWorkforce = function () { window.location.href = routes.contractorLabourManagement; };
  window.goToLabourManagement = function () { window.location.href = routes.contractorLabourManagement; };
  window.goToApprovals = function () { window.location.href = routes.contractorAttendance; };
  window.goToDisbursement = function () { window.location.href = routes.contractorSalary; };
  window.goToSalaryManagement = function () { window.location.href = routes.contractorSalary; };
  window.goToMaterials = function () { window.location.href = routes.contractorMaterials; };
  window.goToMaterialRequests = function () { window.location.href = routes.contractorMaterials; };
  window.goToVendors = function () {
    const p = window.location.pathname.toLowerCase();
    if (p.includes("/pages/company/")) window.location.href = routes.companyVendors;
    else window.location.href = routes.contractorVendors;
  };
  window.goToReports = function () {
    const p = window.location.pathname.toLowerCase();
    if (p.includes("/pages/company/")) window.location.href = routes.companyReports;
    else window.location.href = routes.contractorReports;
  };
  window.goToAnalytics = function () { window.location.href = routes.companyAnalytics; };
  window.goToContractors = function () { window.location.href = routes.companyContractors; };
  window.goToLabours = function () { window.location.href = routes.companyLabours; };
  window.goToPayroll = function () { window.location.href = routes.companyPayroll; };
  window.goToAddNewProject = function () { window.location.href = routes.contractorAddProject; };

  // Logout Function
  window.goToLogout = function () {
    if (window.Auth && window.Auth.logout) {
      window.Auth.logout(true);
    } else {
      localStorage.clear();
      window.location.href = routes.home;
    }
  };
  window.logout = window.goToLogout;
})();
