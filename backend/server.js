require("dotenv").config();

const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const labourDashboardRoutes = require("./routes/labourDashboardRoutes");
const contractorRoutes = require("./routes/contractorRoutes");
const companyRoutes = require("./routes/companyRoutes");
const vendorRoutes = require("./routes/vendorRoutes");

const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// =================================
// MIDDLEWARE
// =================================

app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    credentials: true
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =================================
// HEALTH CHECK
// =================================

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Labour Attendance API is running seamlessly",
    database: mongoose.connection.readyState === 1 ? "Connected" : "In-Memory Mode",
    timestamp: new Date().toISOString()
  });
});

// =================================
// CORE API ROUTES
// =================================

app.use("/api/auth", authRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/labour-dashboard", labourDashboardRoutes);
app.use("/api/contractor", contractorRoutes);
app.use("/api/company", companyRoutes);
app.use("/api/vendor", vendorRoutes);

// Generic resource routes
const resourceRoutes = {
  user: require("./routes/userRoutes"),
  company: require("./routes/companyRoutes"),
  contractor: require("./routes/contractorRoutes"),
  labour: require("./routes/labourRoutes"),
  vendor: require("./routes/vendorRoutes"),
  project: require("./routes/projectRoutes"),
  payroll: require("./routes/payrollRoutes"),
  leave: require("./routes/leaveRoutes"),
  document: require("./routes/documentRoutes"),
  task: require("./routes/taskRoutes"),
  product: require("./routes/productRoutes"),
  "material-requests": require("./routes/materialRequestRoutes"),
  order: require("./routes/orderRoutes"),
  delivery: require("./routes/deliveryRoutes"),
  invoice: require("./routes/invoiceRoutes"),
  payment: require("./routes/paymentRoutes"),
  notification: require("./routes/notificationRoutes"),
  report: require("./routes/reportRoutes"),
  analytics: require("./routes/analyticsRoutes"),
  profile: require("./routes/profileRoutes"),
  settings: require("./routes/settingsRoutes"),
  emergency: require("./routes/emergencyRoutes")
};

Object.entries(resourceRoutes).forEach(([name, router]) => {
  app.use(`/api/${name}`, router);
});

// =================================
// FRONTEND STATIC ASSETS & SMART ROUTING
// =================================

const frontendPath = path.join(__dirname, "..", "frontend");

// Smart URL Rewrites for Legacy or Alias Links
const urlAliases = {
  // Labour aliases
  "/pages/labour/login3.html": "/pages/labour/login.html",
  "/pages/labour/register.html": "/pages/labour/login.html",
  "/pages/labour/resister.html": "/pages/labour/login.html",
  "/pages/labour/logout/log-out.html": "/index.html",

  // Contractor aliases
  "/pages/contractor/overview/index.html": "/pages/contractor/overview/overview.html",
  "/pages/contractor/workforce/workforce.html": "/pages/contractor/labour-management/labour-management.html",
  "/pages/contractor/approvals/approvals.html": "/pages/contractor/attendance/attendance.html",
  "/pages/contractor/projects/projects.html": "/pages/contractor/my-projects/my-project.html",
  "/pages/contractor/projects/project.html": "/pages/contractor/my-projects/my-project.html",
  "/pages/contractor/disbursement/disbursement.html": "/pages/contractor/salary-management/salary-management.html",
  "/pages/contractor/reports/reports.html": "/pages/contractor/reports/report.html",
  "/pages/contractor/settings/settings.html": "/pages/contractor/settings/setting.html",
  "/pages/contractor/setting/setting.html": "/pages/contractor/settings/setting.html",
  "/pages/contractor/contractors/contractors.html": "/pages/contractor/dashboard/dashboard.html",
  "/pages/contractor/labours/labour.html": "/pages/contractor/labour-management/labour-management.html",
  "/pages/contractor/payroll/payroll.html": "/pages/contractor/salary-management/salary-management.html",
  "/pages/contractor/logout/logout.html": "/index.html",

  // Company aliases
  "/pages/company/logout/logout.html": "/index.html",
  "/pages/company/setting/settings.html": "/pages/company/setting/setting.html",
  "/pages/company/settings/setting.html": "/pages/company/setting/setting.html",

  // General
  "/pages/vendor/logout/logout.html": "/index.html"
};

// Route rewrite middleware before serve-static
app.use((req, res, next) => {
  const cleanUrl = req.path;
  const destination = urlAliases[cleanUrl];
  if (destination && fs.existsSync(path.join(frontendPath, destination))) {
    return res.redirect(302, destination);
  }
  next();
});

// Serve frontend static files
app.use(express.static(frontendPath));

app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// =================================
// ERROR HANDLER
// =================================

app.use(notFound);
app.use(errorHandler);

// =================================
// START SERVER
// =================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`\n======================================================`);
      console.log(`🚀 Labour Attendance Server running at http://localhost:${PORT}`);
      console.log(`📁 Serving Frontend UI from: ${frontendPath}`);
      console.log(`⚡ API Health Check: http://localhost:${PORT}/api/health`);
      console.log(`======================================================\n`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();