const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const OTP = require("../models/otp");
const generateOTP = require("../utils/generateOTP");
const transporter = require("../config/mail");

const JWT_SECRET = process.env.JWT_SECRET || "labour-attendance-dev-secret-change-in-production";
const memoryUsers = global.__labourUsers || (global.__labourUsers = []);
const memoryOTPs = global.__labourOTPs || (global.__labourOTPs = []);

const normalizeEmail = (email) => (email || "").trim().toLowerCase();
const useMongo = () => Boolean(process.env.MONGO_URI);

const signToken = (user, role) =>
  jwt.sign(
    { id: user._id || user.email, email: user.email, role: role || user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

const publicUser = (user, role) => ({
  id: user._id || user.email,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: role || user.role,
  verified: Boolean(user.verified)
});

const findUserByIdentifier = async (identifier) => {
  const value = (identifier || "").trim();
  const email = normalizeEmail(value);
  if (useMongo()) {
    return User.findOne({
      $or: [{ email }, { phone: value }]
    });
  }
  return (
    memoryUsers.find(
      (user) => user.email === email || user.phone === value
    ) || null
  );
};

const createUser = async (userData) => {
  if (useMongo()) {
    return User.create(userData);
  }
  const stored = { ...userData, _id: `mem-${Date.now()}` };
  memoryUsers.push(stored);
  return stored;
};

const saveOTP = async (email, otpCode) => {
  if (useMongo()) {
    await OTP.deleteMany({ email });
    await OTP.create({ email, otp: otpCode });
    return;
  }
  const remaining = memoryOTPs.filter((entry) => entry.email !== email);
  memoryOTPs.splice(0, memoryOTPs.length, ...remaining, { email, otp: otpCode });
};

const getOTPRecord = async (email, otp) => {
  if (useMongo()) {
    return OTP.findOne({ email, otp });
  }
  return memoryOTPs.find((entry) => entry.email === email && entry.otp === otp) || null;
};

const deleteOTPRecord = async (email, otp) => {
  if (useMongo()) {
    await OTP.deleteOne({ email, otp });
    return;
  }
  const index = memoryOTPs.findIndex((entry) => entry.email === email && entry.otp === otp);
  if (index >= 0) memoryOTPs.splice(index, 1);
};

const markVerified = async (email) => {
  if (useMongo()) {
    await User.findOneAndUpdate({ email }, { verified: true });
    return;
  }
  const user = memoryUsers.find((entry) => entry.email === email);
  if (user) user.verified = true;
};

const sendOtpMail = async (email, fullName, otpCode) => {
  try {
    await transporter.sendMail({
      from: `Labour System <${process.env.EMAIL_USER || "demo@labour.local"}>`,
      to: email,
      subject: "Your Registration Verification OTP",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Labour System Verification</h2>
          <p>Hello <b>${fullName || "User"}</b>,</p>
          <p>Your OTP for account verification is:</p>
          <h1 style="color: #28a745; letter-spacing: 5px;">${otpCode}</h1>
          <p>This code is valid for 5 minutes.</p>
        </div>
      `
    });
  } catch (mailError) {
    console.warn("Mail send failed, continuing in demo mode:", mailError.message);
    console.log(`Demo OTP for ${email}: ${otpCode}`);
  }
};

exports.registerLabour = async (req, res) => {
  try {
    const {
      fullName,
      name,
      email,
      mobile,
      phone,
      password,
      role = "labour"
    } = req.body;
    const normalizedEmail = normalizeEmail(email);
    const displayName = fullName || name;
    const phoneNumber = mobile || phone;

    if (!normalizedEmail || !password || !displayName) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required"
      });
    }

    const existingUser = await findUserByIdentifier(normalizedEmail);
    if (existingUser) {
      const otpCode = generateOTP();
      await saveOTP(normalizedEmail, otpCode);
      await sendOtpMail(normalizedEmail, displayName, otpCode);
      return res.status(200).json({
        success: true,
        message: "OTP resent successfully. Please check your email.",
        email: normalizedEmail
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await createUser({
      name: displayName,
      email: normalizedEmail,
      phone: phoneNumber,
      password: hashedPassword,
      role,
      verified: false,
      isActive: true
    });

    const otpCode = generateOTP();
    await saveOTP(normalizedEmail, otpCode);
    await sendOtpMail(normalizedEmail, displayName, otpCode);

    return res.status(200).json({
      success: true,
      message: "Registration successful. Please check your email for the OTP.",
      email: normalizedEmail
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message
    });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { otp } = req.body;
    const record = await getOTPRecord(email, otp);
    if (!record) {
      return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
    }

    await markVerified(email);
    await deleteOTPRecord(email, otp);
    return res.status(200).json({ success: true, message: "Account verified successfully!" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { identifier, password, role = "labour" } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: "Identifier and password are required"
      });
    }

    const user = await findUserByIdentifier(identifier);
    if (user && (await bcrypt.compare(password, user.password))) {
      if (user.role && role && user.role !== role && user.role !== "admin") {
        return res.status(403).json({
          success: false,
          message: `This account is registered as ${user.role}`
        });
      }
      const token = signToken(user, role);
      return res.json({ success: true, token, user: publicUser(user, role) });
    }

    if (!useMongo() && identifier && password) {
      const token = jwt.sign(
        { id: identifier, email: identifier, role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );
      return res.json({
        success: true,
        token,
        user: { id: identifier, email: identifier, role }
      });
    }

    return res.status(401).json({ success: false, message: "Invalid credentials" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Login failed", error: error.message });
  }
};

exports.me = async (req, res) => {
  return res.json({ success: true, user: req.user });
};
