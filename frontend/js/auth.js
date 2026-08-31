/**
 * Industry-Grade Authentication & Session Management Client Library
 * Daily Wage & Labour Attendance System
 */
(function () {
  const isFrontendFolder = window.location.pathname.toLowerCase().includes("/frontend/");
  const prefix = isFrontendFolder ? "/frontend" : "";

  const destinations = {
    company: `${prefix}/pages/company/dashboard/dashboard.html`,
    contractor: `${prefix}/pages/contractor/dashboard/dashboard.html`,
    labour: `${prefix}/pages/labour/dashboard/dashboard.html`,
    vendor: `${prefix}/pages/vendor/dashboard.html`,
    admin: `${prefix}/pages/company/dashboard/dashboard.html`
  };

  const loginPages = {
    company: `${prefix}/pages/company/login.html`,
    contractor: `${prefix}/pages/contractor/login.html`,
    labour: `${prefix}/pages/labour/login.html`,
    vendor: `${prefix}/pages/vendor/login.html`
  };

  function roleForPage() {
    const path = window.location.pathname.toLowerCase();
    return ["company", "contractor", "labour", "vendor"].find((role) => path.includes(`/pages/${role}/`)) || "labour";
  }

  function showToast(message, type = "info") {
    let toast = document.getElementById("auth-global-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "auth-global-toast";
      toast.style.position = "fixed";
      toast.style.top = "20px";
      toast.style.right = "20px";
      toast.style.zIndex = "999999";
      toast.style.padding = "14px 22px";
      toast.style.borderRadius = "12px";
      toast.style.fontSize = "14px";
      toast.style.fontWeight = "600";
      toast.style.boxShadow = "0 10px 25px rgba(0,0,0,0.2)";
      toast.style.transition = "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)";
      toast.style.maxWidth = "400px";
      toast.style.wordBreak = "break-word";
      toast.style.display = "flex";
      toast.style.alignItems = "center";
      toast.style.gap = "10px";
      document.body.appendChild(toast);
    }

    const bgColors = {
      success: "#10b981",
      error: "#ef4444",
      warning: "#f59e0b",
      info: "#2563eb"
    };

    const icons = {
      success: "✓",
      error: "✕",
      warning: "⚠",
      info: "ℹ"
    };

    toast.style.backgroundColor = bgColors[type] || bgColors.info;
    toast.style.color = "#ffffff";
    toast.innerHTML = `<span>${icons[type] || "•"}</span> <span>${message}</span>`;
    toast.style.display = "flex";
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";

    if (window._authToastTimer) clearTimeout(window._authToastTimer);
    window._authToastTimer = setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(-10px)";
      setTimeout(() => { toast.style.display = "none"; }, 300);
    }, 4000);
  }

  const Auth = {
    showToast,

    getDashboardUrl(role) {
      return destinations[role] || destinations.labour;
    },

    getLoginPageUrl(role) {
      return loginPages[role] || loginPages.labour;
    },

    getToken() {
      return localStorage.getItem("authToken") || localStorage.getItem("token") || "";
    },

    getUser() {
      try {
        const raw = localStorage.getItem("authUser") || localStorage.getItem("user");
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },

    getProfile() {
      try {
        const raw = localStorage.getItem("authProfile") || localStorage.getItem("profile");
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },

    getRole() {
      return localStorage.getItem("userRole") || (this.getUser() && this.getUser().role) || "";
    },

    isLoggedIn() {
      return Boolean(this.getToken() && this.getUser());
    },

    async sendOTP(identifier, type = "registration", length = 6) {
      if (!window.labourApi) throw new Error("API Client not loaded");
      return window.labourApi("/auth/send-otp", {
        method: "POST",
        body: { identifier, type, length }
      });
    },

    async verifyOTP(identifier, otp) {
      if (!window.labourApi) throw new Error("API Client not loaded");
      return window.labourApi("/auth/verify-otp", {
        method: "POST",
        body: { identifier, otp }
      });
    },

    async register(payload, role = roleForPage()) {
      if (!window.labourApi) throw new Error("API Client not loaded");
      const cleanPayload = { ...payload, role: role || payload.role || "labour" };
      const response = await window.labourApi("/auth/register", {
        method: "POST",
        body: cleanPayload
      });

      if (response.token) {
        localStorage.setItem("authToken", response.token);
        localStorage.setItem("token", response.token);
        localStorage.setItem("userRole", response.user ? response.user.role : role);
        localStorage.setItem("isLoggedIn", "true");
        if (response.user) localStorage.setItem("authUser", JSON.stringify(response.user));
        if (response.profile) localStorage.setItem("authProfile", JSON.stringify(response.profile));
      }

      return response;
    },

    async login(identifier, password, role = roleForPage()) {
      if (!window.labourApi) throw new Error("API Client not loaded");
      const response = await window.labourApi("/auth/login", {
        method: "POST",
        body: { identifier, password, role }
      });

      if (response.token) {
        localStorage.setItem("authToken", response.token);
        localStorage.setItem("token", response.token);
        localStorage.setItem("userRole", response.user ? response.user.role : role);
        localStorage.setItem("isLoggedIn", "true");
        if (response.user) localStorage.setItem("authUser", JSON.stringify(response.user));
        if (response.profile) localStorage.setItem("authProfile", JSON.stringify(response.profile));
      }

      return response;
    },

    async getMe() {
      if (!this.getToken()) return null;
      try {
        const res = await window.labourApi("/auth/me");
        if (res.user) localStorage.setItem("authUser", JSON.stringify(res.user));
        if (res.profile) localStorage.setItem("authProfile", JSON.stringify(res.profile));
        return res;
      } catch (err) {
        console.warn("Failed to refresh session profile:", err.message);
        return null;
      }
    },

    logout(redirect = true) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("token");
      localStorage.removeItem("authUser");
      localStorage.removeItem("authProfile");
      localStorage.removeItem("userRole");
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("activeLabourSession_v2");
      localStorage.removeItem("activeCompanySession_v1");

      if (redirect) {
        const role = roleForPage();
        window.location.href = `${prefix}/index.html`;
      }
    }
  };

  window.Auth = Auth;

  // Backwards compatibility global functions
  window.loginWithBackend = async function (event, identifier, password, role = roleForPage()) {
    if (event) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    try {
      const result = await Auth.login(identifier, password, role);
      showToast(result.message || "Login successful! Redirecting...", "success");
      setTimeout(() => {
        window.location.href = Auth.getDashboardUrl(result.user ? result.user.role : role);
      }, 500);
      return result;
    } catch (error) {
      showToast(error.message || "Login failed. Please check credentials.", "error");
      throw error;
    }
  };

  window.registerWithBackend = async function (event, payload, role = roleForPage()) {
    if (event) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    try {
      const result = await Auth.register(payload, role);
      showToast(result.message || "Registration successful! Redirecting...", "success");
      setTimeout(() => {
        window.location.href = Auth.getDashboardUrl(result.user ? result.user.role : role);
      }, 700);
      return result;
    } catch (error) {
      showToast(error.message || "Registration failed", "error");
      throw error;
    }
  };
})();
