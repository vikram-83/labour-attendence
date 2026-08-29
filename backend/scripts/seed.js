require("dotenv").config();

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");

const demoUsers = [
  { name: "Demo Company", email: "company@demo.com", phone: "9000000001", role: "company" },
  { name: "Demo Contractor", email: "contractor@demo.com", phone: "9000000002", role: "contractor" },
  { name: "Demo Labour", email: "labour@demo.com", phone: "9000000003", role: "labour" },
  { name: "Demo Vendor", email: "vendor@demo.com", phone: "9000000004", role: "vendor" }
];

async function seed() {
  if (!process.env.MONGO_URI) {
    console.warn("No MONGO_URI set. Skip database seed.");
    return;
  }

  await mongoose.connect(process.env.MONGO_URI);
  const password = await bcrypt.hash("demo123", 10);

  for (const user of demoUsers) {
    await User.findOneAndUpdate(
      { email: user.email },
      { ...user, password, verified: true, isActive: true },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log(`Seeded ${user.role}: ${user.email} / demo123`);
  }

  await mongoose.disconnect();
  console.log("Database seed complete.");
}

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
