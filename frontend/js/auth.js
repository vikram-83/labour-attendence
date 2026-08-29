(function () {
  const destinations = {
    company: "/pages/company/dashboard/dashboard.html",
    contractor: "/pages/contractor/overview/index.html",
    labour: "/pages/labour/dashboard/dashboard.html",
    vendor: "/pages/vendor/dashboard.html"
  };

  function roleForPage() {
    const path = location.pathname.toLowerCase();
    return ["company", "contractor", "labour", "vendor"].find((role) => path.includes(`/pages/${role}/`)) || "labour";
  }

  window.loginWithBackend = async function (event, identifier, password, role = roleForPage()) {
    event.preventDefault();
    event.stopImmediatePropagation();
    try {
      const result = await window.labourApi("/auth/login", {
        method: "POST",
        body: JSON.stringify({ identifier, password, role })
      });
      localStorage.setItem("authToken", result.token);
      localStorage.setItem("userRole", role);
      localStorage.setItem("isLoggedIn", "true");
      if (result.user) {
        localStorage.setItem("authUser", JSON.stringify(result.user));
      }
      location.href = destinations[role];
    } catch (error) {
      alert(error.message);
    }
  };

  window.registerWithBackend = async function (event, payload) {
    event.preventDefault();
    event.stopImmediatePropagation();
    try {
      const result = await window.labourApi("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      if (payload.email) localStorage.setItem("verifyEmail", payload.email);
      alert(result.message || "Registered. Please verify OTP if sent.");
    } catch (error) {
      alert(error.message);
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    const forms = [
      ["loginForm", "input[type=text], input[type=email]", "input[type=password]"],
      ["vendorLoginForm", "#mobileOrEmail", "#loginPassword"]
    ];
    forms.forEach(([id, identifierSelector, passwordSelector]) => {
      const form = document.getElementById(id);
      if (!form || form.dataset.backendAuth === "true") return;
      form.dataset.backendAuth = "true";
      form.addEventListener("submit", (event) => {
        const identifier = form.querySelector(identifierSelector)?.value.trim();
        const password = form.querySelector(passwordSelector)?.value;
        loginWithBackend(event, identifier, password);
      }, true);
    });
  });
})();
