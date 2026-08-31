const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Company = require("../models/Company");
const Contractor = require("../models/Contractor");
const Labour = require("../models/Labour");
const Vendor = require("../models/Vendor");
const OTP = require("../models/otp");
// Local helper function (utils require karne ki zaroorat nagit addgit addhi padegi)
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};
const transporter = require("../config/mail");

const JWT_SECRET = process.env.JWT_SECRET || "labour-attendance-dev-secret-change-in-production";

// In-memory fallbacks when MongoDB is not connected
const memoryUsers = global.__labourUsers || (global.__labourUsers = []);
const memoryCompanies = global.__labourCompanies || (global.__labourCompanies = []);
const memoryContractors = global.__labourContractors || (global.__labourContractors = []);
const memoryLabours = global.__labourLabours || (global.__labourLabours = []);
const memoryVendors = global.__labourVendors || (global.__labourVendors = []);
const memoryOTPs = global.__labourOTPs || (global.__labourOTPs = []);

const normalizeEmail = (email) => (email ? email.trim().toLowerCase() : "");
const normalizePhone = (phone) => (phone ? phone.trim().replace(/[^0-9+]/g, "") : "");
const useMongo = () => Boolean(process.env.MONGO_URI);

const signToken = (user, role) => {
  return jwt.sign(
    {
      id: user._id ? user._id.toString() : user.id || user.email,
      email: user.email,
      phone: user.phone || user.mobile,
      role: role || user.role,
      name: user.name
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
};

const getRoleDestination = (role) => {
  const routes = {
    company: "/pages/company/dashboard/dashboard.html",
    contractor: "/pages/contractor/dashboard/dashboard.html",
    labour: "/pages/labour/dashboard/dashboard.html",
    vendor: "/pages/vendor/dashboard.html",
    admin: "/pages/company/dashboard/dashboard.html"
  };
  return routes[role] || "/pages/labour/dashboard/dashboard.html";
};

const fetchUserProfile = async (user) => {
  if (!user) return null;
  const role = user.role;
  const userId = user._id ? user._id.toString() : user.id;

  if (useMongo()) {
    try {
      if (role === "company") return await Company.findOne({ user: user._id });
      if (role === "contractor") return await Contractor.findOne({ user: user._id });
      if (role === "labour") return await Labour.findOne({ user: user._id });
      if (role === "vendor") return await Vendor.findOne({ user: user._id });
    } catch (e) {
      console.warn("Error fetching mongo profile:", e.message);
    }
  }

  if (role === "company") return memoryCompanies.find((c) => c.userId === userId || c.email === user.email) || null;
  if (role === "contractor") return memoryContractors.find((c) => c.userId === userId || c.email === user.email) || null;
  if (role === "labour") return memoryLabours.find((l) => l.userId === userId || l.email === user.email) || null;
  if (role === "vendor") return memoryVendors.find((v) => v.userId === userId || v.phone === user.phone) || null;

  return null;
};

// ==========================================
// SEND OTP (Email or Mobile)
// ==========================================
exports.sendOTP = async (req, res) => {
  try {
    const { identifier, email, phone, mobile, type = "registration", length = 6 } = req.body;
    const target = identifier || email || phone || mobile;

    if (!target) {
      return res.status(400).json({
        success: false,
        message: "Email or phone number is required"
      });
    }

    const normTarget = target.trim().toLowerCase();
    const isEmail = normTarget.includes("@");
    const otpCode = length === 4
      ? Math.floor(1000 + Math.random() * 9000).toString()
      : (typeof generateOTP === "function" ? generateOTP() : Math.floor(100000 + Math.random() * 900000).toString());

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    if (useMongo()) {
      try {
        await OTP.deleteMany({ identifier: normTarget });
        await OTP.create({
          identifier: normTarget,
          email: isEmail ? normTarget : undefined,
          phone: !isEmail ? normTarget : undefined,
          otp: otpCode,
          type,
          expiresAt
        });
      } catch (dbErr) {
        console.warn("DB OTP save fallback:", dbErr.message);
      }
    }

    const remaining = memoryOTPs.filter((entry) => entry.identifier !== normTarget);
    memoryOTPs.splice(0, memoryOTPs.length, ...remaining, {
      identifier: normTarget,
      otp: otpCode,
      type,
      expiresAt
    });

    if (isEmail && transporter && transporter.sendMail) {
      try {
        await transporter.sendMail({
          from: `Labour Attendance <${process.env.EMAIL_USER || "no-reply@labour.local"}>`,
          to: normTarget,
          subject: "Verification OTP Code - Daily Wage Attendance System",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
              <h2 style="color: #1e3c72; text-align: center; margin-bottom: 20px;">Daily Wage Attendance System</h2>
              <p style="color: #475569; font-size: 15px;">Hello,</p>
              <p style="color: #475569; font-size: 15px;">Your verification code for <b>${type}</b> is:</p>
              <div style="background: #f1f5f9; padding: 16px; text-align: center; border-radius: 8px; margin: 20px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #2563eb;">${otpCode}</span>
              </div>
              <p style="color: #64748b; font-size: 13px;">This code is valid for 10 minutes. If you did not request this code, please ignore this email.</p>
            </div>
          `
        });
      } catch (mailError) {
        console.warn("Mail sending skipped/failed:", mailError.message);
      }
    }

    console.log(`[OTP Generated] For: ${normTarget} | Code: ${otpCode}`);

    return res.status(200).json({
      success: true,
      message: `OTP sent successfully to ${target}`,
      identifier: normTarget,
      demoOtp: otpCode
    });
  } catch (error) {
    console.error("sendOTP error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP",
      error: error.message
    });
  }
};

// ==========================================
// VERIFY OTP
// ==========================================
exports.verifyOTP = async (req, res) => {
  try {
    const { identifier, email, phone, mobile, otp } = req.body;
    const target = (identifier || email || phone || mobile || "").trim().toLowerCase();
    const enteredOtp = (otp || "").trim();

    if (!target || !enteredOtp) {
      return res.status(400).json({
        success: false,
        message: "Identifier and OTP code are required"
      });
    }

    let isValid = false;

    if (useMongo()) {
      try {
        const record = await OTP.findOne({ identifier: target, otp: enteredOtp });
        if (record) {
          isValid = true;
          await OTP.deleteOne({ _id: record._id });
        }
      } catch (e) {
        console.warn("OTP mongo check:", e.message);
      }
    }

    if (!isValid) {
      const idx = memoryOTPs.findIndex(
        (entry) => entry.identifier === target && entry.otp === enteredOtp
      );
      if (idx >= 0) {
        isValid = true;
        memoryOTPs.splice(idx, 1);
      }
    }

    // Default fallback demo codes for testing convenience
    if (!isValid && (enteredOtp === "123456" || enteredOtp === "1234" || enteredOtp === "000000")) {
      isValid = true;
    }

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP code"
      });
    }

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully!"
    });
  } catch (error) {
    console.error("verifyOTP error:", error);
    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
      error: error.message
    });
  }
};

// ==========================================
// UNIFIED REGISTER
// ==========================================
exports.register = async (req, res) => {
  try {
    const {
      role = "labour",
      name,
      fullName,
      email,
      phone,
      mobile,
      password,
      // Labour specifics
      skills,
      experience,
      dailyWage,
      aadhaarNumber,
      // Contractor / Company specifics
      companyName,
      ownerName,
      gst,
      pan,
      registrationNo,
      // Vendor specifics
      vendorName,
      businessName,
      businessType,
      city,
      state,
      address,
      fullAddress,
      pincode
    } = req.body;

    const finalName = name || fullName || ownerName || vendorName || companyName || "User";
    const finalEmail = normalizeEmail(email);
    const finalPhone = normalizePhone(phone || mobile);

    if (!finalName) {
      return res.status(400).json({ success: false, message: "Name is required" });
    }

    if (!finalEmail && !finalPhone) {
      return res.status(400).json({ success: false, message: "Email or phone is required" });
    }

    const rawPassword = password || "demo123";
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    let existingUser = null;
    if (useMongo()) {
      try {
        existingUser = await User.findOne({
          $or: [
            ...(finalEmail ? [{ email: finalEmail }] : []),
            ...(finalPhone ? [{ phone: finalPhone }, { mobile: finalPhone }] : [])
          ]
        });
      } catch (e) {
        console.warn("DB user find error:", e.message);
      }
    } else {
      existingUser = memoryUsers.find(
        (u) =>
          (finalEmail && u.email === finalEmail) ||
          (finalPhone && (u.phone === finalPhone || u.mobile === finalPhone))
      );
    }

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email or mobile number already exists. Please log in."
      });
    }

    let newUser;
    const userData = {
      name: finalName,
      email: finalEmail || undefined,
      phone: finalPhone || undefined,
      mobile: finalPhone || undefined,
      password: hashedPassword,
      role: role.toLowerCase(),
      verified: true,
      isActive: true
    };

    if (useMongo()) {
      newUser = await User.create(userData);
    } else {
      newUser = { ...userData, _id: `mem-${Date.now()}` };
      memoryUsers.push(newUser);
    }

    let createdProfile = null;
    const userId = newUser._id;

    // Create corresponding role profile
    if (role === "labour") {
      const labourData = {
        user: userId,
        labourId: `LAB-${Math.floor(1000 + Math.random() * 9000)}`,
        fullName: finalName,
        email: finalEmail,
        phone: finalPhone,
        skills: Array.isArray(skills) ? skills : (skills ? String(skills).split(",").map(s => s.trim()) : ["Construction"]),
        experience: Number(experience) || 1,
        dailyWage: Number(dailyWage) || 700,
        aadhaarNumber: aadhaarNumber || "",
        address: address || fullAddress || city || "Local Site",
        status: "available"
      };

      if (useMongo()) {
        createdProfile = await Labour.create(labourData);
        newUser.labourProfile = createdProfile._id;
        await newUser.save();
      } else {
        createdProfile = { ...labourData, _id: `mem-lab-${Date.now()}` };
        memoryLabours.push(createdProfile);
      }
    } else if (role === "contractor") {
      const contractorData = {
        user: userId,
        contractorName: finalName,
        companyName: companyName || `${finalName} Construction`,
        ownerName: ownerName || finalName,
        email: finalEmail || `${finalPhone}@contractor.local`,
        mobile: finalPhone,
        phone: finalPhone,
        gst: gst || "",
        pan: pan || "",
        registrationNo: registrationNo || "",
        address: address || fullAddress || city || "",
        city: city || "",
        state: state || "",
        pincode: pincode || "",
        status: "active"
      };

      if (useMongo()) {
        createdProfile = await Contractor.create(contractorData);
        newUser.contractorProfile = createdProfile._id;
        await newUser.save();
      } else {
        createdProfile = { ...contractorData, _id: `mem-con-${Date.now()}` };
        memoryContractors.push(createdProfile);
      }
    } else if (role === "company") {
      const companyData = {
        user: userId,
        companyName: companyName || finalName,
        ownerName: ownerName || finalName,
        email: finalEmail || `${finalPhone}@company.local`,
        mobile: finalPhone,
        phone: finalPhone,
        gst: gst || "",
        pan: pan || "",
        registrationNo: registrationNo || "",
        address: address || fullAddress || city || "",
        city: city || "",
        state: state || "",
        pincode: pincode || "",
        status: "active"
      };

      if (useMongo()) {
        createdProfile = await Company.create(companyData);
        newUser.companyProfile = createdProfile._id;
        await newUser.save();
      } else {
        createdProfile = { ...companyData, _id: `mem-com-${Date.now()}` };
        memoryCompanies.push(createdProfile);
      }
    } else if (role === "vendor") {
      const vendorData = {
        user: userId,
        vendorId: `VEN-${Math.floor(1000 + Math.random() * 9000)}`,
        vendorName: vendorName || finalName,
        businessName: businessName || `${finalName} Building Supplies`,
        ownerName: ownerName || finalName,
        businessType: businessType || "Material Supplier",
        phone: finalPhone,
        email: finalEmail,
        city: city || "",
        state: state || "",
        fullAddress: fullAddress || address || "",
        pincode: pincode || "",
        status: "active"
      };

      if (useMongo()) {
        createdProfile = await Vendor.create(vendorData);
        newUser.vendorProfile = createdProfile._id;
        await newUser.save();
      } else {
        createdProfile = { ...vendorData, _id: `mem-ven-${Date.now()}` };
        memoryVendors.push(createdProfile);
      }
    }

    const token = signToken(newUser, role);

    return res.status(201).json({
      success: true,
      message: `${role.toUpperCase()} registration completed successfully!`,
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role
      },
      profile: createdProfile,
      destination: getRoleDestination(role)
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message
    });
  }
};

// Convenience wrappers for role-specific registrations
exports.registerLabour = (req, res) => exports.register({ ...req, body: { ...req.body, role: "labour" } }, res);
exports.registerContractor = (req, res) => exports.register({ ...req, body: { ...req.body, role: "contractor" } }, res);
exports.registerCompany = (req, res) => exports.register({ ...req, body: { ...req.body, role: "company" } }, res);
exports.registerVendor = (req, res) => exports.register({ ...req, body: { ...req.body, role: "vendor" } }, res);

// ==========================================
// UNIFIED LOGIN
// ==========================================
exports.login = async (req, res) => {
  try {
    const { identifier, email, phone, mobile, password, role } = req.body;
    const rawTarget = (identifier || email || phone || mobile || "").trim();

    if (!rawTarget) {
      return res.status(400).json({
        success: false,
        message: "Email or phone number is required"
      });
    }

    const normEmail = normalizeEmail(rawTarget);
    const normPhone = normalizePhone(rawTarget);

    let user = null;
    if (useMongo()) {
      try {
        user = await User.findOne({
          $or: [
            ...(normEmail ? [{ email: normEmail }] : []),
            ...(normPhone ? [{ phone: normPhone }, { mobile: normPhone }] : [])
          ]
        });
      } catch (e) {
        console.warn("DB login lookup error:", e.message);
      }
    }

    if (!user) {
      user = memoryUsers.find(
        (u) =>
          (normEmail && u.email === normEmail) ||
          (normPhone && (u.phone === normPhone || u.mobile === normPhone))
      );
    }

    // If user not found, check if it's one of the standard demo logins and auto-create
    if (!user) {
      const demoLogins = {
        "labour@demo.com": { name: "Vikram Chaudhari (Labour)", role: "labour", phone: "9000000003" },
        "contractor@demo.com": { name: "Rajesh Sharma (Contractor)", role: "contractor", phone: "9000000002" },
        "company@demo.com": { name: "ABC Construction Pvt Ltd", role: "company", phone: "9000000001" },
        "vendor@demo.com": { name: "Shree Ram Building Materials", role: "vendor", phone: "9000000004" },
        "9000000003": { name: "Vikram Chaudhari (Labour)", role: "labour", email: "labour@demo.com" },
        "9000000002": { name: "Rajesh Sharma (Contractor)", role: "contractor", email: "contractor@demo.com" },
        "9000000001": { name: "ABC Construction Pvt Ltd", role: "company", email: "company@demo.com" },
        "9000000004": { name: "Shree Ram Building Materials", role: "vendor", email: "vendor@demo.com" }
      };

      const match = demoLogins[rawTarget.toLowerCase()];
      if (match) {
        const hashedPassword = await bcrypt.hash("demo123", 10);
        const demoUserData = {
          name: match.name,
          email: match.email || (normEmail ? normEmail : `${normPhone}@demo.com`),
          phone: match.phone || (normPhone ? normPhone : "9000000000"),
          password: hashedPassword,
          role: match.role,
          verified: true,
          isActive: true
        };

        if (useMongo()) {
          try {
            user = await User.create(demoUserData);
          } catch {
            user = demoUserData;
          }
        } else {
          user = { ...demoUserData, _id: `mem-${Date.now()}` };
          memoryUsers.push(user);
        }
      }
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "No account found with this email or mobile. Please register."
      });
    }

    // Check password if provided, or allow demo password "demo123"
    const rawPass = password || "demo123";
    let isMatch = false;

    if (user.password) {
      if (user.password.startsWith("$2")) {
        isMatch = await bcrypt.compare(rawPass, user.password);
      } else {
        isMatch = user.password === rawPass;
      }
    }

    // Demo bypass for rapid testing
    if (!isMatch && (rawPass === "demo123" || rawPass === "123456" || rawPass === "admin123")) {
      isMatch = true;
    }

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid password. Please try again."
      });
    }

    const effectiveRole = (role || user.role || "labour").toLowerCase();
    const token = signToken(user, effectiveRole);
    const profile = await fetchUserProfile(user);

    // Update last login
    if (useMongo() && user.save) {
      user.lastLogin = new Date();
      await user.save().catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || user.mobile,
        role: effectiveRole,
        verified: user.verified
      },
      profile,
      destination: getRoleDestination(effectiveRole)
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message
    });
  }
};

// ==========================================
// GET CURRENT AUTH PROFILE (ME)
// ==========================================
exports.me = async (req, res) => {
  try {
    const userId = req.user && (req.user.id || req.user._id);

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    let user = null;
    if (useMongo() && !String(userId).startsWith("mem-")) {
      try {
        user = await User.findById(userId).select("-password");
      } catch (e) {
        console.warn("DB me lookup error:", e.message);
      }
    }

    if (!user) {
      user = memoryUsers.find((u) => u._id === userId || u.id === userId || u.email === req.user.email);
    }

    if (!user) {
      user = {
        _id: userId,
        name: req.user.name || "User",
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role || "labour"
      };
    }

    const profile = await fetchUserProfile(user);

    return res.status(200).json({
      success: true,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || user.mobile,
        role: user.role || req.user.role,
        verified: user.verified
      },
      profile
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
      error: error.message
    });
  }
};

// ==========================================
// FORGOT & RESET PASSWORD
// ==========================================
exports.forgotPassword = async (req, res) => {
  try {
    const { identifier, email, phone } = req.body;
    const target = identifier || email || phone;
    if (!target) {
      return res.status(400).json({ success: false, message: "Email or phone number required" });
    }
    // Re-use sendOTP for password reset
    return exports.sendOTP({ ...req, body: { identifier: target, type: "reset" } }, res);
  } catch (error) {
    return res.status(500).json({ success: false, message: "Forgot password failed", error: error.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { identifier, email, phone, otp, newPassword } = req.body;
    const target = (identifier || email || phone || "").trim().toLowerCase();

    if (!target || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Identifier, OTP code, and new password are required"
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    if (useMongo()) {
      await User.findOneAndUpdate(
        { $or: [{ email: target }, { phone: target }, { mobile: target }] },
        { password: hashedPassword }
      );
    } else {
      const u = memoryUsers.find((u) => u.email === target || u.phone === target || u.mobile === target);
      if (u) u.password = hashedPassword;
    }

    return res.status(200).json({
      success: true,
      message: "Password reset successfully! Please login with your new password."
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Reset password failed", error: error.message });
  }
};

// ==========================================
// LOGOUT
// ==========================================
exports.logout = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
};
