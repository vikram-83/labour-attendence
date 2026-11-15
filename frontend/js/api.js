/*
 * Daily Wage & Labour Attendance System - API Client Library
 */
(function () {

    // Backend API URL
    function getApiBaseUrl() {

        // If API_BASE_URL is manually defined, use it
        if (window.API_BASE_URL) {
            return window.API_BASE_URL;
        }

        // The Express server serves both the frontend and API from one origin.
        if (window.location.protocol === "file:") {
            return "http://localhost:5000/api";
        }

        return `${window.location.origin}/api`;
    }

    const API_BASE_URL = getApiBaseUrl();

    // Make API URL available globally
    window.API_BASE_URL = API_BASE_URL;

    // Main API function
    window.labourApi = async function labourApi(path, options = {}) {

        // Make sure path starts with /
        const cleanPath = path.startsWith("/")
            ? path
            : `/${path}`;

        // Final URL
        const url = `${API_BASE_URL}${cleanPath}`;

        // Create headers
        const headers = new Headers(options.headers || {});

        // Check FormData
        const isFormData =
            typeof FormData !== "undefined" &&
            options.body instanceof FormData;

            
        // Convert JavaScript object to JSON
        if (
            options.body &&
            !isFormData &&
            typeof options.body === "object" &&
            !(options.body instanceof Blob)
        ) {
            options.body = JSON.stringify(options.body);

            if (!headers.has("Content-Type")) {
                headers.set("Content-Type", "application/json");
            }
        }

        // Add JSON header when body is already a JSON string
        else if (
            options.body &&
            !isFormData &&
            !headers.has("Content-Type") &&
            typeof options.body === "string" &&
            (
                options.body.startsWith("{") ||
                options.body.startsWith("[")
            )
        ) {
            headers.set("Content-Type", "application/json");
        }

        // Get login token
        const token =
            localStorage.getItem("authToken") ||
            localStorage.getItem("token");

        // Add Authorization header
        if (token && !headers.has("Authorization")) {
            headers.set(
                "Authorization",
                `Bearer ${token}`
            );
        }

        try {

            // Send request
            const response = await fetch(url, {
                ...options,
                headers
            });

            // Read response type
            const contentType =
                response.headers.get("content-type") || "";

            let payload;

            // JSON response
            if (contentType.includes("application/json")) {

                payload = await response.json();

            } else {

                // Text response
                const text = await response.text();

                try {
                    payload = JSON.parse(text);
                } catch {
                    payload = text;
                }
            }

            // Handle HTTP errors
            if (!response.ok) {

                const message =
                    (payload && payload.message) ||
                    (typeof payload === "string" && payload) ||
                    `Request failed with status ${response.status}`;

                const err = new Error(message);

                err.status = response.status;
                err.payload = payload;

                throw err;
            }

            // Return successful response
            return payload;

        } catch (networkError) {

            // Don't hide our API errors
            if (networkError.status) {
                throw networkError;
            }

            console.warn(
                "API Request error:",
                networkError.message
            );

            throw new Error(
                `Server connection error. Please ensure backend is running at ${API_BASE_URL}`
            );
        }
    };

})();