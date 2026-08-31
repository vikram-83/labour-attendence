(function () {
  window.requireRole = function (role) {
    const userRole = localStorage.getItem("userRole");
    const token = localStorage.getItem("authToken") || localStorage.getItem("token");
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

    if (!token || !isLoggedIn || (role && userRole !== role && userRole !== "admin")) {
      const isFrontendFolder = window.location.pathname.toLowerCase().includes("/frontend/");
      const prefix = isFrontendFolder ? "/frontend" : "";
      const loginUrl = role ? `${prefix}/pages/${role}/login.html` : `${prefix}/index.html`;
      window.location.href = loginUrl;
      return false;
    }
    return true;
  };
})();