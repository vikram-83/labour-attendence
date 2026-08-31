const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const password = document.getElementById("password").value;
    const msg = document.getElementById("msg");

    msg.innerText = "Sending verification OTP...";
    msg.style.color = "#333";

    try {
      if (window.Auth) {
        const res = await window.Auth.sendOTP(email || mobile, "registration");
        localStorage.setItem("verifyEmail", email || mobile);
        localStorage.setItem("pendingRegister", JSON.stringify({ fullName, email, mobile, password, role: "labour" }));
        msg.style.color = "green";
        msg.innerText = res.message || "OTP sent successfully.";
        setTimeout(() => {
          window.location.href = "otp.html";
        }, 800);
      } else {
        const res = await window.labourApi("/auth/send-otp", {
          method: "POST",
          body: { identifier: email || mobile, type: "registration" }
        });
        localStorage.setItem("verifyEmail", email || mobile);
        localStorage.setItem("pendingRegister", JSON.stringify({ fullName, email, mobile, password, role: "labour" }));
        msg.style.color = "green";
        msg.innerText = res.message || "OTP sent successfully.";
        setTimeout(() => {
          window.location.href = "otp.html";
        }, 800);
      }
    } catch (err) {
      msg.style.color = "red";
      msg.innerText = err.message || "Something went wrong!";
    }
  });
}