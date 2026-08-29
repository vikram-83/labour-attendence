window.logoutUser = function () {
  ["authToken", "userRole", "isLoggedIn", "authUser"].forEach((key) => localStorage.removeItem(key));
  location.href = "/index.html";
};
