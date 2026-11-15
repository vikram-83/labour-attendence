const assert = require("node:assert/strict");
process.env.DISABLE_EMAIL = "true";
global.__labourUsers = [];
global.__labourCompanies = [];
global.__labourContractors = [];
global.__labourLabours = [];
global.__labourVendors = [];
global.__labourOTPs = [];

const {
  register,
  login,
  sendOTP,
  verifyOTP,
  resetPassword,
  changePassword
} = require("../controllers/authController");

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

async function call(handler, body, user) {
  const response = createResponse();
  await handler({ body, user }, response);
  return response;
}

async function testAuthentication() {
  const registration = {
    role: "vendor",
    name: "Vendor Owner",
    vendorName: "Vendor Materials",
    businessName: "Vendor Materials Ltd",
    email: "  Vendor.Test@example.com ",
    mobile: "+91 98765 43210",
    password: "StrongPass123!"
  };

  const unverified = await call(register, registration);
  assert.equal(unverified.statusCode, 403);

  const sentOtp = await call(sendOTP, { identifier: registration.email, type: "registration" });
  assert.equal(sentOtp.statusCode, 200);
  assert.ok(sentOtp.body.demoOtp);

  const verifiedOtp = await call(verifyOTP, {
    identifier: registration.email,
    otp: sentOtp.body.demoOtp
  });
  assert.equal(verifiedOtp.statusCode, 200);

  const registered = await call(register, registration);
  assert.equal(registered.statusCode, 201, registered.body.message);
  assert.equal(registered.body.user.email, "vendor.test@example.com");
  assert.equal(registered.body.profile.businessName, "Vendor Materials Ltd");

  const duplicate = await call(register, {
    ...registration,
    role: "company",
    email: "VENDOR.TEST@EXAMPLE.COM",
    mobile: "9123456789"
  });
  assert.equal(duplicate.statusCode, 409);

  const missingPassword = await call(register, {
    ...registration,
    email: "new.vendor@example.com",
    password: ""
  });
  assert.equal(missingPassword.statusCode, 400);

  const resetOtp = await call(sendOTP, { identifier: registration.email, type: "reset" });
  assert.equal(resetOtp.statusCode, 200);
  const rejectedReset = await call(resetPassword, {
    identifier: registration.email,
    otp: "000000",
    newPassword: "ReplacementPass123!"
  });
  assert.equal(rejectedReset.statusCode, 400);
  const acceptedReset = await call(resetPassword, {
    identifier: registration.email,
    otp: resetOtp.body.demoOtp,
    newPassword: "ReplacementPass123!"
  });
  assert.equal(acceptedReset.statusCode, 200);

  const successfulLogin = await call(login, {
    identifier: "VENDOR.TEST@example.com",
    password: "ReplacementPass123!",
    role: "vendor"
  });
  assert.equal(successfulLogin.statusCode, 200, successfulLogin.body.message);
  assert.ok(successfulLogin.body.token);

  const rejectedLogin = await call(login, {
    identifier: "vendor.test@example.com",
    password: "demo123",
    role: "vendor"
  });
  assert.equal(rejectedLogin.statusCode, 401);

  const userId = successfulLogin.body.user.id;
  const rejectedChange = await call(changePassword, {
    currentPassword: "wrong-current",
    newPassword: "AnotherPassword123!"
  }, { id: userId });
  assert.equal(rejectedChange.statusCode, 401);
  const acceptedChange = await call(changePassword, {
    currentPassword: "ReplacementPass123!",
    newPassword: "AnotherPassword123!"
  }, { id: userId });
  assert.equal(acceptedChange.statusCode, 200);

  const loginAfterChange = await call(login, {
    identifier: registration.email,
    password: "AnotherPassword123!",
    role: "vendor"
  });
  assert.equal(loginAfterChange.statusCode, 200);

  console.log("Authentication tests passed.");
}

testAuthentication().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
