const API_PORT = (import.meta.env?.VITE_API_PORT || "http://localhost:8000").trim();
const HEALTH_URL = `${API_PORT}/api/v1/healthcheck/`;

export const RETRY_INTERVAL_MS = 2000;
export const REQUEST_TIMEOUT_MS = 15000;
export const MAX_WAKE_TIMEOUT_MS = 60000;
export const HEARTBEAT_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
export const INACTIVITY_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes

let backendStatus = "idle"; // "idle" | "waking" | "ready" | "unavailable"
let wakePromise = null;
let heartbeatTimer = null;
let inFlightHeartbeat = null;
let lastActivityAt = Date.now();
let lastActivityUpdate = 0;
let lifecycleInitialized = false;

const statusListeners = new Set();
const reconnectListeners = new Set();

const notifyStatus = (nextStatus) => {
  if (backendStatus === nextStatus) return;
  backendStatus = nextStatus;
  statusListeners.forEach((cb) => {
    try {
      cb(backendStatus);
    } catch (err) {
      console.error("status listener error:", err);
    }
  });
};

const notifyReconnect = () => {
  reconnectListeners.forEach((cb) => {
    try {
      cb();
    } catch (err) {
      console.error("reconnect listener error:", err);
    }
  });
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("backend:reconnected"));
  }
};

export const getBackendStatus = () => backendStatus;

export const subscribeBackendStatus = (listener) => {
  statusListeners.add(listener);
  listener(backendStatus);
  return () => statusListeners.delete(listener);
};

export const subscribeBackendReconnect = (listener) => {
  reconnectListeners.add(listener);
  return () => reconnectListeners.delete(listener);
};

/**
 * Single lightweight GET to /api/v1/healthcheck/ with AbortController timeout.
 * Never queries MongoDB and never throws.
 */
export const pingHealthCheck = async (timeoutMs = REQUEST_TIMEOUT_MS) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(HEALTH_URL, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Single-flight wake-up and readiness verification.
 * Retries every 2s up to MAX_WAKE_TIMEOUT_MS (60s) without aggressive infinite polling.
 */
export const ensureBackendReady = ({ force = false } = {}) => {
  if (!force && backendStatus === "ready") {
    return Promise.resolve(true);
  }
  if (wakePromise) {
    return wakePromise;
  }

  const startedAt = Date.now();
  const wasUnavailableOrWaking =
    backendStatus === "unavailable" || backendStatus === "waking";
  notifyStatus("waking");

  wakePromise = (async () => {
    try {
      while (Date.now() - startedAt < MAX_WAKE_TIMEOUT_MS) {
        const ok = await pingHealthCheck(REQUEST_TIMEOUT_MS);
        if (ok) {
          notifyStatus("ready");
          startHeartbeat();
          if (wasUnavailableOrWaking) {
            notifyReconnect();
          }
          return true;
        }

        const remaining = MAX_WAKE_TIMEOUT_MS - (Date.now() - startedAt);
        if (remaining <= 0) break;
        await sleep(Math.min(RETRY_INTERVAL_MS, remaining));
      }

      notifyStatus("unavailable");
      return false;
    } finally {
      wakePromise = null;
    }
  })();

  return wakePromise;
};

const stopHeartbeat = () => {
  if (heartbeatTimer !== null) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
};

const runHeartbeatTick = async () => {
  if (typeof document !== "undefined" && document.visibilityState !== "visible") {
    return;
  }
  if (Date.now() - lastActivityAt > INACTIVITY_THRESHOLD_MS) {
    return;
  }
  if (wakePromise || inFlightHeartbeat) {
    return;
  }

  inFlightHeartbeat = (async () => {
    const ok = await pingHealthCheck(10000);
    if (!ok && backendStatus === "ready") {
      // Backend went down or slept; trigger recovery
      ensureBackendReady({ force: true });
    }
  })().finally(() => {
    inFlightHeartbeat = null;
  });

  return inFlightHeartbeat;
};

export const startHeartbeat = () => {
  if (heartbeatTimer !== null) return;
  if (typeof document !== "undefined" && document.visibilityState === "hidden") {
    return;
  }
  heartbeatTimer = setInterval(runHeartbeatTick, HEARTBEAT_INTERVAL_MS);
};

const recordActivity = () => {
  const now = Date.now();
  if (now - lastActivityUpdate < 15000) return;
  lastActivityUpdate = now;
  lastActivityAt = now;
};

const handleVisibilityChange = async () => {
  if (typeof document === "undefined") return;

  if (document.visibilityState === "hidden") {
    stopHeartbeat();
    return;
  }

  // User returned to the tab
  recordActivity();
  if (wakePromise) return;

  const ok = await pingHealthCheck(8000);
  if (ok) {
    const recovered = backendStatus !== "ready";
    notifyStatus("ready");
    startHeartbeat();
    if (recovered) {
      notifyReconnect();
    }
  } else {
    notifyStatus("waking");
    const awake = await ensureBackendReady({ force: true });
    if (awake) {
      notifyReconnect();
    }
  }
};

/**
 * Registers global activity + visibility listeners once per session.
 * Returns a cleanup function for unmount safety.
 */
export const initBackendLifecycle = () => {
  if (typeof window === "undefined" || lifecycleInitialized) {
    return () => {};
  }
  lifecycleInitialized = true;

  const activityEvents = ["pointerdown", "keydown", "scroll", "touchstart"];
  activityEvents.forEach((evt) =>
    window.addEventListener(evt, recordActivity, { passive: true })
  );
  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener("pagehide", stopHeartbeat);

  return () => {
    stopHeartbeat();
    activityEvents.forEach((evt) =>
      window.removeEventListener(evt, recordActivity)
    );
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    window.removeEventListener("pagehide", stopHeartbeat);
    lifecycleInitialized = false;
  };
};

/** Test/reset helper for unit tests */
export const __resetBackendLifecycleForTests = () => {
  stopHeartbeat();
  backendStatus = "idle";
  wakePromise = null;
  inFlightHeartbeat = null;
  lastActivityAt = Date.now();
  lastActivityUpdate = 0;
  statusListeners.clear();
  reconnectListeners.clear();
};
