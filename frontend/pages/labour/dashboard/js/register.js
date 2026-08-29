const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fullName = document.getElementById("fullName").value;
    const email = document.getElementById("email").value;
    const mobile = document.getElementById("mobile").value;
    const password = document.getElementById("password").value;
    const msg = document.getElementById("msg");

    msg.innerText = "Processing...";
    msg.style.color = "#333";

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, mobile, password }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("verifyEmail", email);
        msg.style.color = "green";
        msg.innerText = data.message || "OTP sent successfully.";
        setTimeout(() => {
          window.location.href = "otp.html";
        }, 800);
      } else {
        msg.style.color = "red";
        msg.innerText = data.message || "Something went wrong!";
      }
    } catch (err) {
      msg.style.color = "red";
      msg.innerText = "Something went wrong!";
    }
  });
}