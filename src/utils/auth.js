import {
  ensureBackendReady,
  getBackendStatus,
} from "./backendLifecycle.js";

const API_PORT = (import.meta.env?.VITE_API_PORT || "http://localhost:8000").trim();

let refreshPromise = null;
let currentUserPromise = null;
let authVerified = false;

const logPerf = (label, startTime, extra = "") => {
  const elapsed = (performance.now() - startTime).toFixed(1);
  console.info(`[perf] ${label}: ${elapsed}ms${extra ? ` (${extra})` : ""}`);
};

/**
 * Gets cached user from localStorage immediately (0ms latency for instant UI rendering)
 */
export const getCachedUser = () => {
  const t0 = performance.now();
  try {
    const userStr = localStorage.getItem("cachedUser");
    const parsed = userStr ? JSON.parse(userStr) : null;
    logPerf("getCachedUser", t0, parsed ? "cache hit" : "cache miss");
    return parsed;
  } catch {
    return null;
  }
};

/**
 * Save user to local cache
 */
export const setCachedUser = (user) => {
  if (user) {
    localStorage.setItem("cachedUser", JSON.stringify(user));
  } else {
    localStorage.removeItem("cachedUser");
  }
};

export const isAuthVerified = () => authVerified;

/**
 * Clear all local auth credentials & cache
 */
export const clearAuthData = () => {
  authVerified = false;
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("cachedUser");
  localStorage.removeItem("loginExpiry");
  localStorage.removeItem("justLoggedIn");
  localStorage.removeItem("justRegistered");
};

/**
 * Non-blocking single-flight wake-up & readiness verification for Render cold starts.
 */
export const wakeBackend = () => {
  return ensureBackendReady();
};

/**
 * Refresh access token using stored refresh token or cookies.
 * Deduplicates concurrent 401 callers onto a single shared promise.
 */
export const refreshAuthToken = async () => {
  if (refreshPromise) return refreshPromise;

  const t0 = performance.now();
  refreshPromise = (async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");

      // Try POST with body first
      const resPost = await fetch(`${API_PORT}/api/v1/auth/refresh-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ refreshToken }),
      });

      if (resPost.ok) {
        const data = await resPost.json();
        const payload = data?.data || data;
        if (payload?.accessToken) {
          localStorage.setItem("accessToken", payload.accessToken);
          if (payload.refreshToken) {
            localStorage.setItem("refreshToken", payload.refreshToken);
          }
          logPerf("refreshAuthToken (POST)", t0, "success");
          return true;
        }
      }

      // Fallback to GET with cookie
      const resGet = await fetch(`${API_PORT}/api/v1/auth/refresh-token`, {
        method: "GET",
        credentials: "include",
      });

      if (resGet.ok) {
        const data = await resGet.json();
        const payload = data?.data || data;
        if (payload?.accessToken) {
          localStorage.setItem("accessToken", payload.accessToken);
          if (payload.refreshToken) {
            localStorage.setItem("refreshToken", payload.refreshToken);
          }
          logPerf("refreshAuthToken (GET)", t0, "success");
          return true;
        }
      }

      logPerf("refreshAuthToken", t0, "failed");
      return false;
    } catch {
      logPerf("refreshAuthToken", t0, "error");
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

/**
 * Fetch authenticated resource with single-flight auto token refresh on 401
 * and a strict single-retry guard to prevent infinite refresh loops.
 */
export const authenticatedFetch = async (url, options = {}) => {
  if (getBackendStatus() !== "ready") {
    const ready = await ensureBackendReady();
    if (!ready) {
      throw new Error("Backend server is currently unavailable");
    }
  }

  const token = localStorage.getItem("accessToken");
  const headers = {
    ...options.headers,
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const fetchOptions = {
    ...options,
    headers,
    credentials: "include",
  };

  let response = await fetch(url, fetchOptions);

  if (response.status === 401 && !options._retried) {
    const refreshed = await refreshAuthToken();
    if (refreshed) {
      const newToken = localStorage.getItem("accessToken");
      const retryHeaders = { ...fetchOptions.headers };
      if (newToken) {
        retryHeaders["Authorization"] = `Bearer ${newToken}`;
      }
      response = await fetch(url, {
        ...fetchOptions,
        headers: retryHeaders,
        _retried: true,
      });
    }
  }

  return response;
};

/**
 * Fetch current user with in-flight deduplication, local caching & automatic token refresh.
 */
export const fetchCurrentUser = async () => {
  if (currentUserPromise) return currentUserPromise;

  const t0 = performance.now();
  currentUserPromise = (async () => {
    try {
      const ready = await ensureBackendReady();
      if (!ready) {
        authVerified = false;
        logPerf("fetchCurrentUser", t0, "backend unavailable (cached display only)");
        return getCachedUser();
      }

      const res = await authenticatedFetch(
        `${API_PORT}/api/v1/auth/current-user`,
        { method: "POST" }
      );

      if (res.status === 401 || res.status === 403) {
        clearAuthData();
        logPerf("fetchCurrentUser", t0, `auth invalid (${res.status})`);
        return null;
      }

      if (!res.ok) {
        authVerified = false;
        logPerf("fetchCurrentUser", t0, `transient status ${res.status}`);
        return getCachedUser();
      }

      const data = await res.json();
      const user = data?.data || null;
      if (user) {
        authVerified = true;
        setCachedUser(user);
        logPerf("fetchCurrentUser", t0, "verified");
      } else {
        clearAuthData();
        logPerf("fetchCurrentUser", t0, "empty user");
      }
      return user;
    } catch (err) {
      authVerified = false;
      console.error("fetchCurrentUser error:", err);
      logPerf("fetchCurrentUser", t0, "offline fallback");
      return getCachedUser();
    } finally {
      currentUserPromise = null;
    }
  })();

  return currentUserPromise;
};

export const checkAuthStatus = async () => {
  return await fetchCurrentUser();
};
