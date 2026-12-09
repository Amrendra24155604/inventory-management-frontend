import test from "node:test";
import assert from "node:assert/strict";

// Browser global shims for Node ESM test execution
const storage = new Map();
globalThis.localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: (k) => storage.delete(k),
  clear: () => storage.clear(),
};

const windowListeners = new Map();
const docListeners = new Map();
globalThis.window = {
  addEventListener: (e, fn) => {
    if (!windowListeners.has(e)) windowListeners.set(e, new Set());
    windowListeners.get(e).add(fn);
  },
  removeEventListener: (e, fn) => windowListeners.get(e)?.delete(fn),
  dispatchEvent: (evt) => {
    windowListeners.get(evt.type)?.forEach((fn) => fn(evt));
  },
};
globalThis.document = {
  visibilityState: "visible",
  addEventListener: (e, fn) => {
    if (!docListeners.has(e)) docListeners.set(e, new Set());
    docListeners.get(e).add(fn);
  },
  removeEventListener: (e, fn) => docListeners.get(e)?.delete(fn),
};
globalThis.CustomEvent = class CustomEvent {
  constructor(type) {
    this.type = type;
  }
};

const lifecycle = await import("../src/utils/backendLifecycle.js");
const auth = await import("../src/utils/auth.js");

const resetAll = () => {
  lifecycle.__resetBackendLifecycleForTests();
  storage.clear();
  globalThis.document.visibilityState = "visible";
};

test("1 & 2. Render sleeping cold-start retries -> ready, and already-awake immediate ready", async () => {
  resetAll();
  let calls = 0;
  globalThis.fetch = async (url) => {
    assert.ok(url.endsWith("/api/v1/healthcheck/"));
    calls += 1;
    if (calls < 2) return { ok: false, status: 503 };
    return { ok: true, status: 200 };
  };

  const statuses = [];
  const unsub = lifecycle.subscribeBackendStatus((s) => statuses.push(s));
  const ok = await lifecycle.ensureBackendReady();
  unsub();

  assert.equal(ok, true);
  assert.equal(calls, 2);
  assert.equal(lifecycle.getBackendStatus(), "ready");
  assert.ok(statuses.includes("waking"));
  assert.equal(statuses.at(-1), "ready");

  // Already awake: no extra fetch when ensureBackendReady is called again
  const prevCalls = calls;
  const okAgain = await lifecycle.ensureBackendReady();
  assert.equal(okAgain, true);
  assert.equal(calls, prevCalls);
  lifecycle.__resetBackendLifecycleForTests();
});

test("3 & 4. Cached profile vs uncached profile & gating current-user behind readiness", async () => {
  resetAll();
  storage.set("cachedUser", JSON.stringify({ username: "alice", role: "member" }));
  assert.deepEqual(auth.getCachedUser(), { username: "alice", role: "member" });
  assert.equal(auth.isAuthVerified(), false);

  const callOrder = [];
  globalThis.fetch = async (url) => {
    callOrder.push(url);
    if (url.endsWith("/api/v1/healthcheck/")) {
      return { ok: true, status: 200 };
    }
    if (url.endsWith("/api/v1/auth/current-user")) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ data: { username: "alice-verified", role: "admin" } }),
      };
    }
    return { ok: false, status: 404 };
  };

  const user = await auth.fetchCurrentUser();
  assert.equal(user.username, "alice-verified");
  assert.equal(auth.isAuthVerified(), true);
  assert.ok(callOrder[0].endsWith("/api/v1/healthcheck/"));
  assert.ok(callOrder[1].endsWith("/api/v1/auth/current-user"));

  // Without cached profile + 401 -> returns null & not verified
  resetAll();
  globalThis.fetch = async (url) => {
    if (url.endsWith("/api/v1/healthcheck/")) return { ok: true, status: 200 };
    return { ok: false, status: 401 };
  };
  const unauthUser = await auth.fetchCurrentUser();
  assert.equal(unauthUser, null);
  assert.equal(auth.isAuthVerified(), false);
  lifecycle.__resetBackendLifecycleForTests();
});

test("5. Backend exceeds max timeout -> stops retrying and transitions to unavailable", async () => {
  resetAll();
  const realNow = Date.now;
  let fakeTime = 1_000_000;
  Date.now = () => fakeTime;

  let healthAttempts = 0;
  globalThis.fetch = async () => {
    healthAttempts += 1;
    // Advance past 60s max timeout on second failure
    fakeTime += 35_000;
    return { ok: false, status: 503 };
  };

  try {
    const ok = await lifecycle.ensureBackendReady();
    assert.equal(ok, false);
    assert.equal(lifecycle.getBackendStatus(), "unavailable");
    assert.equal(healthAttempts, 2);
  } finally {
    Date.now = realNow;
    lifecycle.__resetBackendLifecycleForTests();
  }
});

test("6 & 7. Tab visibility change & recovery triggers reconnect refetch", async () => {
  resetAll();
  const cleanup = lifecycle.initBackendLifecycle();
  let serverHealthy = true;
  globalThis.fetch = async () =>
    serverHealthy ? { ok: true, status: 200 } : { ok: false, status: 503 };

  await lifecycle.ensureBackendReady();
  assert.equal(lifecycle.getBackendStatus(), "ready");

  let reconnectCount = 0;
  const unsubReconnect = lifecycle.subscribeBackendReconnect(() => {
    reconnectCount += 1;
  });

  // Switch to hidden tab
  globalThis.document.visibilityState = "hidden";
  for (const fn of docListeners.get("visibilitychange") || []) {
    await fn();
  }

  // Simulate Render sleeping while tab was hidden, then waking on return
  serverHealthy = false;
  globalThis.document.visibilityState = "visible";
  const visPromises = [...(docListeners.get("visibilitychange") || [])].map((fn) =>
    fn()
  );
  setTimeout(() => {
    serverHealthy = true;
  }, 50);
  await Promise.all(visPromises);

  assert.equal(lifecycle.getBackendStatus(), "ready");
  assert.ok(reconnectCount >= 1);

  unsubReconnect();
  cleanup();
  lifecycle.__resetBackendLifecycleForTests();
});

test("8. Multiple simultaneous initializers share a single wake-up request", async () => {
  resetAll();
  let healthCalls = 0;
  globalThis.fetch = async () => {
    healthCalls += 1;
    await new Promise((r) => setTimeout(r, 30));
    return { ok: true, status: 200 };
  };

  const results = await Promise.all([
    lifecycle.ensureBackendReady(),
    lifecycle.ensureBackendReady(),
    auth.wakeBackend(),
    auth.wakeBackend(),
  ]);

  assert.deepEqual(results, [true, true, true, true]);
  assert.equal(healthCalls, 1);
  lifecycle.__resetBackendLifecycleForTests();
});

test("9. Logout clears cached user, tokens, and resets authVerified", () => {
  resetAll();
  storage.set("accessToken", "tok");
  storage.set("refreshToken", "ref");
  storage.set("cachedUser", JSON.stringify({ username: "bob" }));
  auth.clearAuthData();

  assert.equal(auth.getCachedUser(), null);
  assert.equal(globalThis.localStorage.getItem("accessToken"), null);
  assert.equal(globalThis.localStorage.getItem("refreshToken"), null);
  assert.equal(auth.isAuthVerified(), false);
});

test("10. Heartbeat timers do not multiply when startHeartbeat is called repeatedly", () => {
  resetAll();
  let intervalCalls = 0;
  const realSetInterval = globalThis.setInterval;
  const realClearInterval = globalThis.clearInterval;
  const fakeIds = [];
  globalThis.setInterval = (...args) => {
    intervalCalls += 1;
    const id = realSetInterval(...args);
    fakeIds.push(id);
    return id;
  };
  globalThis.clearInterval = (id) => realClearInterval(id);

  try {
    lifecycle.startHeartbeat();
    lifecycle.startHeartbeat();
    lifecycle.startHeartbeat();
    assert.equal(intervalCalls, 1);
  } finally {
    lifecycle.__resetBackendLifecycleForTests();
    globalThis.setInterval = realSetInterval;
    globalThis.clearInterval = realClearInterval;
  }
});
