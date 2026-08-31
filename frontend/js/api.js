/**
 * Daily Wage & Labour Attendance System - API Client Library
 */
(function () {
  function getApiBaseUrl() {
    if (window.API_BASE_URL) return window.API_BASE_URL;
    const origin = window.location.origin || "";
    // If served from backend server
    if (origin.includes(":5000") || (origin.startsWith("http") && !origin.includes(":5500") && !origin.includes(":3000") && !origin.includes(":8080") && !origin.includes("127.0.0.1"))) {
      return `${origin}/api`;
    }
    // Default backend dev server
    return "http://localhost:5000/api";
  }

  const API_BASE_URL = getApiBaseUrl();
  window.API_BASE_URL = API_BASE_URL;

  window.labourApi = async function labourApi(path, options = {}) {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const url = `${API_BASE_URL}${cleanPath}`;
    const headers = new Headers(options.headers || {});

    const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

    if (options.body && !isFormData && typeof options.body === "object" && !(options.body instanceof Blob)) {
      options.body = JSON.stringify(options.body);
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
    } else if (options.body && !isFormData && !headers.has("Content-Type") && typeof options.body === "string" && (options.body.startsWith("{") || options.body.startsWith("["))) {
      headers.set("Content-Type", "application/json");
    }

    const token = localStorage.getItem("authToken") || localStorage.getItem("token");
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    try {
      const response = await fetch(url, { ...options, headers });
      const contentType = response.headers.get("content-type") || "";
      let payload;

      if (contentType.includes("application/json")) {
        payload = await response.json();
      } else {
        const text = await response.text();
        try {
          payload = JSON.parse(text);
        } catch {
          payload = text;
        }
      }

      if (!response.ok) {
        const message = (payload && payload.message) || (typeof payload === "string" && payload) || `Request failed with status ${response.status}`;
        const err = new Error(message);
        err.status = response.status;
        err.payload = payload;
        throw err;
      }

      return payload;
    } catch (networkError) {
      if (networkError.status) throw networkError;
      console.warn("API Request error:", networkError.message);
      throw new Error(`Server connection error. Please ensure backend is running at ${API_BASE_URL}`);
    }
  };
})();
