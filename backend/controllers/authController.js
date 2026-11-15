const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const Company = require("../models/Company");
const Contractor = require("../models/Contractor");
const Labour = require("../models/Labour");
const Vendor = require("../models/Vendor");
const OTP = require("../models/otp");
const generateOTP = (length) => {
  const lowerBound = 10 ** (length - 1);
  return crypto.randomInt(lowerBound, lowerBound * 10).toString();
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

const normalizeEmail = (email) => (typeof email === "string" ? email.trim().toLowerCase() : "");
const normalizePhone = (phone) => (typeof phone === "string" ? phone.trim().replace(/[^0-9+]/g, "") : "");
const useMongo = () => mongoose.connection.readyState === 1;
const isDuplicateKeyError = (error) => error && error.code === 11000;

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
// SEND EMAIL OTP
// ==========================================
exports.sendOTP = async (req, res) => {
  try {
    const { identifier, email, phone, mobile, type = "registration", length = 6 } = req.body;
    const target = identifier || email || phone || mobile;

    if (typeof target !== "string" || !target.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email or phone number is required"
      });
    }

    const normalizedTarget = target.trim();
    const isEmail = normalizedTarget.includes("@");
    if (!isEmail) {
      return res.status(503).json({
        success: false,
        message: "SMS OTP delivery is not configured. Please use an email address."
      });
    }

    const otpType = String(type).trim().toLowerCase();
    if (!["registration", "login", "reset", "verification"].includes(otpType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP type"
      });
    }

    const otpLength = Number(length);
    if (![4, 6].includes(otpLength)) {
      return res.status(400).json({
        success: false,
        message: "OTP length must be 4 or 6 digits"
      });
    }

    const normTarget = normalizeEmail(normalizedTarget);
    const otpCode = generateOTP(otpLength);

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    if (isEmail && transporter && transporter.sendMail) {
      await transporter.sendMail({
        from: `Labour Attendance <${process.env.EMAIL_USER || "no-reply@labour.local"}>`,
        to: normTarget,
        subject: "Verification OTP Code - Daily Wage Attendance System",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
            <h2 style="color: #1e3c72; text-align: center; margin-bottom: 20px;">Daily Wage Attendance System</h2>
            <p style="color: #475569; font-size: 15px;">Hello,</p>
            <p style="color: #475569; font-size: 15px;">Your verification code for <b>${otpType}</b> is:</p>
            <div style="background: #f1f5f9; padding: 16px; text-align: center; border-radius: 8px; margin: 20px 0;">
              <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #2563eb;">${otpCode}</span>
            </div>
            <p style="color: #64748b; font-size: 13px;">This code is valid for 10 minutes. If you did not request this code, please ignore this email.</p>
          </div>
        `
      });
    }

    if (useMongo()) {
      await OTP.deleteMany({ identifier: normTarget });
      await OTP.create({
        identifier: normTarget,
        email: normTarget,
        otp: otpCode,
        type: otpType,
        expiresAt
      });
    }

    const remaining = memoryOTPs.filter((entry) => entry.identifier !== normTarget);
    memoryOTPs.splice(0, memoryOTPs.length, ...remaining, {
      identifier: normTarget,
      otp: otpCode,
      type: otpType,
      expiresAt,
      verifiedAt: null
    });

    console.log(`[OTP Generated] For: ${normTarget}`);

    const response = {
      success: true,
      message: `OTP sent successfully to ${normTarget}`,
      identifier: normTarget
    };
    if (!transporter.isConfigured) {
      response.demoOtp = otpCode;
    }

    return res.status(200).json(response);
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
    const rawTarget = identifier || email || phone || mobile;
    const target = typeof rawTarget === "string"
      ? (rawTarget.includes("@") ? normalizeEmail(rawTarget) : normalizePhone(rawTarget))
      : "";
    const enteredOtp = typeof otp === "string" ? otp.trim() : "";

    if (!target || !enteredOtp) {
      return res.status(400).json({
        success: false,
        message: "Identifier and OTP code are required"
      });
    }

    let isValid = false;

    if (useMongo()) {
      const record = await OTP.findOne({
        identifier: target,
        otp: enteredOtp,
        expiresAt: { $gt: new Date() }
      });
      if (record) {
        record.verifiedAt = new Date();
        await record.save();
        isValid = true;
      }
    } else {
      const idx = memoryOTPs.findIndex(
        (entry) =>
          entry.identifier === target &&
          entry.otp === enteredOtp &&
          entry.expiresAt > new Date()
      );
      if (idx >= 0) {
        memoryOTPs[idx].verifiedAt = new Date();
        isValid = true;
      }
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

    const normalizedRole = String(role).trim().toLowerCase();
    if (!["company", "contractor", "labour", "vendor"].includes(normalizedRole)) {
      return res.status(400).json({ success: false, message: "A valid account role is required" });
    }

    const finalName = String(name || fullName || ownerName || vendorName || companyName || "").trim();
    const finalEmail = normalizeEmail(email);
    const finalPhone = normalizePhone(phone || mobile);

    if (!finalName) {
      return res.status(400).json({ success: false, message: "Name is required" });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(finalEmail)) {
      return res.status(400).json({ success: false, message: "A valid email address is required" });
    }

    if (!/^\+?[1-9]\d{7,14}$/.test(finalPhone)) {
      return res.status(400).json({ success: false, message: "A valid phone number is required" });
    }

    if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters and no more than 72 bytes"
      });
    }

    const rawPassword = password;
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    let existingUser = null;
    if (useMongo()) {
      existingUser = await User.findOne({
          $or: [
            { email: finalEmail },
            { phone: finalPhone },
            { mobile: finalPhone }
          ]
        });
    } else {
      existingUser = memoryUsers.find(
        (u) =>
          (finalEmail && u.email === finalEmail) ||
          (finalPhone && (u.phone === finalPhone || u.mobile === finalPhone))
      );
    }

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email or mobile number already exists. Please log in."
      });
    }

    let verifiedRegistration;
    if (useMongo()) {
      verifiedRegistration = await OTP.findOneAndDelete({
        identifier: finalEmail,
        type: "registration",
        verifiedAt: { $ne: null },
        expiresAt: { $gt: new Date() }
      });
    } else {
      const verificationIndex = memoryOTPs.findIndex((entry) =>
        entry.identifier === finalEmail &&
        entry.type === "registration" &&
        entry.verifiedAt instanceof Date &&
        entry.verifiedAt > new Date(Date.now() - 10 * 60 * 1000) &&
        entry.expiresAt > new Date()
      );
      if (verificationIndex >= 0) {
        verifiedRegistration = memoryOTPs.splice(verificationIndex, 1)[0];
      }
    }

    if (!verifiedRegistration) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email address with an OTP before registering"
      });
    }

    let newUser;
    const userData = {
      name: finalName,
      email: finalEmail || undefined,
      phone: finalPhone || undefined,
      mobile: finalPhone || undefined,
      password: hashedPassword,
      role: normalizedRole,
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
    if (normalizedRole === "labour") {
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
    } else if (normalizedRole === "contractor") {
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
    } else if (normalizedRole === "company") {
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
    } else if (normalizedRole === "vendor") {
      const vendorData = {
        user: userId,
        vendorId: `VEN-${Math.floor(1000 + Math.random() * 9000)}`,
        vendorName: vendorName || finalName,
        businessName: businessName || `${finalName} Building Supplies`,
        ownerName: ownerName || finalName,
        businessType: businessType || "Material Supplier",
        phone: finalPhone,
        email: finalEmail,
        gstNumber: gst || "",
        panNumber: pan || "",
        tradeLicenseNumber: registrationNo || "",
        businessRegistrationNumber: registrationNo || "",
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

    const token = signToken(newUser, normalizedRole);

    return res.status(201).json({
      success: true,
      message: `${normalizedRole.toUpperCase()} registration completed successfully!`,
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role
      },
      profile: createdProfile,
      destination: getRoleDestination(normalizedRole)
    });
  } catch (error) {
    console.error("Registration error:", error);
    if (isDuplicateKeyError(error)) {
      return res.status(409).json({
        success: false,
        message: "An account with this email or mobile number already exists. Please log in."
      });
    }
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
    const rawIdentifier = identifier || email || phone || mobile;
    const rawTarget = typeof rawIdentifier === "string" ? rawIdentifier.trim() : "";
    const requestedRole = role ? String(role).trim().toLowerCase() : "";

    if (requestedRole && !["admin", "company", "contractor", "labour", "vendor"].includes(requestedRole)) {
      return res.status(400).json({
        success: false,
        message: "A valid account role is required"
      });
    }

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
      user = await User.findOne({
          $or: [
            ...(normEmail ? [{ email: normEmail }] : []),
            ...(normPhone ? [{ phone: normPhone }, { mobile: normPhone }] : [])
          ]
        });
    }

    if (!user) {
      user = memoryUsers.find(
        (u) =>
          (normEmail && u.email === normEmail) ||
          (normPhone && (u.phone === normPhone || u.mobile === normPhone))
      );
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "No account found with this email or mobile. Please register."
      });
    }

    const accountRole = String(user.role || "labour").toLowerCase();
    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "This account is inactive. Contact support for assistance."
      });
    }

    if (requestedRole && requestedRole !== accountRole) {
      return res.status(403).json({
        success: false,
        message: `This account belongs to the ${accountRole} portal. Please use the correct login page.`
      });
    }

    if (typeof password !== "string" || !password) {
      return res.status(400).json({ success: false, message: "Password is required" });
    }

    const rawPass = password;
    let isMatch = false;

    if (user.password) {
      if (user.password.startsWith("$2")) {
        isMatch = await bcrypt.compare(rawPass, user.password);
      } else {
        isMatch = user.password === rawPass;
      }
    }

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid password. Please try again."
      });
    }

    const effectiveRole = accountRole;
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
    const rawTarget = identifier || email || phone;
    const target = typeof rawTarget === "string"
      ? (rawTarget.includes("@") ? normalizeEmail(rawTarget) : normalizePhone(rawTarget))
      : "";

    if (!target || typeof otp !== "string" || !otp.trim() || typeof newPassword !== "string") {
      return res.status(400).json({
        success: false,
        message: "Identifier, OTP code, and new password are required"
      });
    }

    if (newPassword.length < 8 || Buffer.byteLength(newPassword, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters and no more than 72 bytes"
      });
    }

    let otpRecord = null;
    if (useMongo()) {
      otpRecord = await OTP.findOneAndDelete({
        identifier: target,
        otp: otp.trim(),
        type: "reset",
        expiresAt: { $gt: new Date() }
      });
    } else {
      const otpIndex = memoryOTPs.findIndex((entry) =>
        entry.identifier === target &&
        entry.otp === otp.trim() &&
        entry.type === "reset" &&
        entry.expiresAt > new Date()
      );
      if (otpIndex >= 0) {
        otpRecord = memoryOTPs.splice(otpIndex, 1)[0];
      }
    }

    if (!otpRecord) {
      return res.status(400).json({ success: false, message: "Invalid or expired password reset OTP" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    let updatedUser;

    if (useMongo()) {
      updatedUser = await User.findOneAndUpdate(
        { $or: [{ email: target }, { phone: target }, { mobile: target }] },
        { password: hashedPassword },
        { new: true }
      );
    } else {
      updatedUser = memoryUsers.find((u) => u.email === target || u.phone === target || u.mobile === target);
      if (updatedUser) updatedUser.password = hashedPassword;
    }

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "No account found for this email or phone number" });
    }

    return res.status(200).json({
      success: true,
      message: "Password reset successfully! Please login with your new password."
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Reset password failed", error: error.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (
      typeof currentPassword !== "string" ||
      !currentPassword ||
      typeof newPassword !== "string"
    ) {
      return res.status(400).json({ success: false, message: "Current and new passwords are required" });
    }

    if (newPassword.length < 8 || Buffer.byteLength(newPassword, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters and no more than 72 bytes"
      });
    }

    const userId = req.user && req.user.id;
    let user;
    if (useMongo()) {
      user = await User.findById(userId);
    } else {
      user = memoryUsers.find((entry) => String(entry._id || entry.id) === String(userId));
    }

    if (!user) {
      return res.status(404).json({ success: false, message: "Account not found" });
    }

    const matches = user.password && user.password.startsWith("$2")
      ? await bcrypt.compare(currentPassword, user.password)
      : user.password === currentPassword;
    if (!matches) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    if (user.save) await user.save();

    return res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    return res.status(500).json({ success: false, message: "Failed to update password" });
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
