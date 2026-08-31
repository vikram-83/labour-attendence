const otpForm = document.getElementById("otpForm");

if (otpForm) {
  otpForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const otp = document.getElementById("otp").value.trim();
    const identifier = localStorage.getItem("verifyEmail");
    const msg = document.getElementById("msg");

    if (!identifier) {
      msg.innerText = "No email/phone found. Please register first.";
      msg.style.color = "red";
      return;
    }

    msg.innerText = "Verifying...";
    msg.style.color = "#333";

    try {
      if (window.Auth) {
        await window.Auth.verifyOTP(identifier, otp);
        const pending = localStorage.getItem("pendingRegister");
        if (pending) {
          const payload = JSON.parse(pending);
          await window.Auth.register(payload, "labour");
          localStorage.removeItem("pendingRegister");
        }
      } else {
        await window.labourApi("/auth/verify-otp", {
          method: "POST",
          body: { identifier, otp }
        });
        const pending = localStorage.getItem("pendingRegister");
        if (pending) {
          const payload = JSON.parse(pending);
          await window.labourApi("/auth/register", {
            method: "POST",
            body: payload
          });
          localStorage.removeItem("pendingRegister");
        }
      }

      msg.style.color = "green";
      msg.innerText = "Account verified and registered successfully! Redirecting...";
      localStorage.removeItem("verifyEmail");

      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 1000);
    } catch (err) {
      msg.style.color = "red";
      msg.innerText = err.message || "Verification failed!";
    }
  });
}