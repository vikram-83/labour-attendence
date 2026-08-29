(function () {
  window.requireRole = function (role) {
    if (localStorage.getItem("userRole") !== role || localStorage.getItem("isLoggedIn") !== "true") {
      location.href = `../${role}/login.html`;
      return false;
    }
    return true;
  };
})();