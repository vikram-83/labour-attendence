require("dotenv").config();

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const Company = require("../models/Company");
const Contractor = require("../models/Contractor");
const Labour = require("../models/Labour");
const Vendor = require("../models/Vendor");
const Project = require("../models/Project");
const Attendance = require("../models/Attendance");
const Product = require("../models/Product");
const MaterialRequest = require("../models/MaterialRequest");
const Order = require("../models/Order");

async function seed() {
  if (!process.env.MONGO_URI) {
    console.warn("No MONGO_URI set. Skip database seed.");
    return;
  }

  console.log("Connecting to MongoDB for seeding...");
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB.");

  const defaultPassword = await bcrypt.hash("demo123", 10);

  // 1. Seed Company
  let companyUser = await User.findOne({ email: "company@demo.com" });
  if (!companyUser) {
    companyUser = await User.create({
      name: "ABC Construction Pvt Ltd",
      email: "company@demo.com",
      phone: "9000000001",
      password: defaultPassword,
      role: "company",
      verified: true,
      isActive: true
    });
  }
  let companyProfile = await Company.findOne({ user: companyUser._id });
  if (!companyProfile) {
    companyProfile = await Company.create({
      user: companyUser._id,
      companyName: "ABC Construction Pvt Ltd",
      ownerName: "Avinash Chaudhari",
      email: "company@demo.com",
      mobile: "9000000001",
      phone: "9000000001",
      industry: "Infrastructure & Real Estate",
      address: "Bandra Kurla Complex, Mumbai",
      status: "active"
    });
    companyUser.companyProfile = companyProfile._id;
    await companyUser.save();
  }
  console.log("✅ Seeded Company: company@demo.com / demo123");

  // 2. Seed Contractor
  let contractorUser = await User.findOne({ email: "contractor@demo.com" });
  if (!contractorUser) {
    contractorUser = await User.create({
      name: "Rajesh Sharma (Contractor)",
      email: "contractor@demo.com",
      phone: "9000000002",
      password: defaultPassword,
      role: "contractor",
      verified: true,
      isActive: true
    });
  }
  let contractorProfile = await Contractor.findOne({ user: contractorUser._id });
  if (!contractorProfile) {
    contractorProfile = await Contractor.create({
      user: contractorUser._id,
      contractorName: "Rajesh Sharma",
      companyName: "Sharma Construction & Infra Ltd",
      ownerName: "Rajesh Sharma",
      email: "contractor@demo.com",
      mobile: "9000000002",
      phone: "9000000002",
      specialization: "Civil & RCC Structures",
      address: "Sector 18, Andheri East, Mumbai",
      status: "active"
    });
    contractorUser.contractorProfile = contractorProfile._id;
    await contractorUser.save();
  }
  console.log("✅ Seeded Contractor: contractor@demo.com / demo123");

  // 3. Seed Projects
  let project1 = await Project.findOne({ projectName: "Metro Line 4 Extension" });
  if (!project1) {
    project1 = await Project.create({
      projectId: "PRJ-101",
      projectName: "Metro Line 4 Extension",
      siteName: "Sector 18 Flyover Site",
      siteAddress: "Central Express Highway, Mumbai",
      company: companyProfile._id,
      contractor: contractorProfile._id,
      status: "Active"
    });
  }
  let project2 = await Project.findOne({ projectName: "Skyline Residency Tower A" });
  if (!project2) {
    project2 = await Project.create({
      projectId: "PRJ-102",
      projectName: "Skyline Residency Tower A",
      siteName: "Plot 82, Sector 21",
      siteAddress: "Thane West, Mumbai",
      company: companyProfile._id,
      contractor: contractorProfile._id,
      status: "Active"
    });
  }
  console.log("✅ Seeded Projects.");

  // 4. Seed Labour
  let labourUser = await User.findOne({ email: "labour@demo.com" });
  if (!labourUser) {
    labourUser = await User.create({
      name: "Vikram Chaudhari",
      email: "labour@demo.com",
      phone: "9000000003",
      password: defaultPassword,
      role: "labour",
      verified: true,
      isActive: true
    });
  }
  let labourProfile = await Labour.findOne({ user: labourUser._id });
  if (!labourProfile) {
    labourProfile = await Labour.create({
      user: labourUser._id,
      labourId: "LAB-1001",
      fullName: "Vikram Chaudhari",
      email: "labour@demo.com",
      phone: "9000000003",
      skills: ["Masonry", "Civil Helper", "Concrete Finishing"],
      experience: 4,
      dailyWage: 750,
      assignedProject: project1._id,
      contractor: contractorProfile._id,
      company: companyProfile._id,
      status: "working"
    });
    labourUser.labourProfile = labourProfile._id;
    await labourUser.save();
  }
  console.log("✅ Seeded Labour: labour@demo.com / demo123");

  // 5. Seed Vendor
  let vendorUser = await User.findOne({ email: "vendor@demo.com" });
  if (!vendorUser) {
    vendorUser = await User.create({
      name: "Shree Ram Building Materials",
      email: "vendor@demo.com",
      phone: "9000000004",
      password: defaultPassword,
      role: "vendor",
      verified: true,
      isActive: true
    });
  }
  let vendorProfile = await Vendor.findOne({ user: vendorUser._id });
  if (!vendorProfile) {
    vendorProfile = await Vendor.create({
      user: vendorUser._id,
      vendorId: "VEN-501",
      vendorName: "Shree Ram Building Materials",
      businessName: "Shree Ram Building Materials Pvt Ltd",
      ownerName: "Avinash Chaudhari",
      email: "vendor@demo.com",
      phone: "9000000004",
      city: "Mumbai",
      state: "Maharashtra",
      fullAddress: "Gala No 14, Industrial Area, Navi Mumbai",
      status: "active"
    });
    vendorUser.vendorProfile = vendorProfile._id;
    await vendorUser.save();
  }
  console.log("✅ Seeded Vendor: vendor@demo.com / demo123");

  // 6. Seed Products
  const existingProducts = await Product.countDocuments();
  if (existingProducts === 0) {
    await Product.create([
      { vendor: vendorProfile._id, name: "UltraTech Cement 50kg", category: "Cement", unit: "Bag", price: 380, stock: 500 },
      { vendor: vendorProfile._id, name: "Tata Tiscon TMT Rebars 12mm", category: "Steel", unit: "Ton", price: 54000, stock: 30 },
      { vendor: vendorProfile._id, name: "Standard Red Clay Bricks", category: "Bricks", unit: "Piece", price: 9, stock: 20000 },
      { vendor: vendorProfile._id, name: "Washed River Sand", category: "Sand", unit: "Brass", price: 6500, stock: 100 },
      { vendor: vendorProfile._id, name: "Blue Metal Aggregate 20mm", category: "Aggregates", unit: "Brass", price: 3200, stock: 75 }
    ]);
    console.log("✅ Seeded Vendor Products.");
  }

  // 7. Seed Today's Attendance for Demo Labour
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  let todayAtt = await Attendance.findOne({
    labour: labourProfile._id,
    date: { $gte: startOfDay, $lte: endOfDay }
  });

  if (!todayAtt) {
    const checkInTime = new Date();
    checkInTime.setHours(8, 30, 0, 0);
    await Attendance.create({
      labour: labourProfile._id,
      employeeId: labourProfile._id,
      contractor: contractorProfile._id,
      project: project1._id,
      date: new Date(),
      checkIn: checkInTime,
      status: "Present",
      shift: "General",
      dailyWage: 750,
      calculatedWage: 750,
      qrVerified: true,
      gpsLocation: {
        latitude: 19.076,
        longitude: 72.8777,
        address: "Sector 18 Flyover Site, Central Express Highway"
      }
    });
    console.log("✅ Seeded Today Attendance record for Labour.");
  }

  console.log("\n==========================================");
  console.log("DATABASE SEEDING SUCCESSFUL!");
  console.log("Demo Credentials:");
  console.log("  • Labour:     labour@demo.com     / demo123 (or phone 9000000003)");
  console.log("  • Contractor: contractor@demo.com / demo123 (or phone 9000000002)");
  console.log("  • Company:    company@demo.com    / demo123 (or phone 9000000001)");
  console.log("  • Vendor:     vendor@demo.com     / demo123 (or phone 9000000004)");
  console.log("==========================================\n");

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
