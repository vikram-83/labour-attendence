const otpForm = document.getElementById("otpForm");

if (otpForm) {
  otpForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const otp = document.getElementById("otp").value;
    const email = localStorage.getItem("verifyEmail");
    const msg = document.getElementById("msg");

    if (!email) {
      msg.innerText = "No email found. Please register first.";
      msg.style.color = "red";
      return;
    }

    msg.innerText = "Verifying...";
    msg.style.color = "#333";

    try {
      const res = await fetch("http://localhost:5000/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();

      if (res.ok) {
        msg.style.color = "green";
        msg.innerText = data.message + " Redirecting...";
        localStorage.removeItem("verifyEmail");

        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 1200);
      } else {
        msg.style.color = "red";
        msg.innerText = data.message || "Verification failed!";
      }
    } catch (err) {
      msg.style.color = "red";
      msg.innerText = "Verification failed!";
    }
  });
}