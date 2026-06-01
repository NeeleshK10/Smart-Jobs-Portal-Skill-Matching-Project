import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

let redisClient = null;
let isRedisEnabled = false;
let warnedOnce = false;

try {
  console.log(`[REDIS] Attempting connection to: ${redisUrl}`);

  redisClient = new Redis(redisUrl, {
    maxRetriesPerRequest: null,
    connectTimeout: 2000,
    lazyConnect: true,
    retryStrategy: () => null, // don't auto-retry; fall back to in-memory
    enableOfflineQueue: false,
  });

  redisClient.on("connect", () => {
    isRedisEnabled = true;
    console.log("[REDIS] Connected to Redis server successfully");
  });

  redisClient.on("error", (err) => {
    if (!warnedOnce) {
      console.warn(`[REDIS] Connection error: ${err.message}. Falling back to in-memory mock.`);
      warnedOnce = true;
    }
    isRedisEnabled = false;
  });

  redisClient.connect().catch(() => {
    if (!warnedOnce) {
      console.warn(`[REDIS] Redis server is unreachable. Falling back to In-Memory Mock Store.`);
      warnedOnce = true;
    }
    isRedisEnabled = false;
    try { redisClient.disconnect(); } catch (_) {}
    redisClient = null;
  });
} catch (err) {
  console.warn(`[REDIS] Failed to initialize Redis. Falling back to In-Memory Mock Store.`);
  isRedisEnabled = false;
  redisClient = null;
}

// In-Memory Mock Client for development environments without running Redis
const mockMemoryStore = new Map();
const mockRedisClient = {
  get: async (key) => mockMemoryStore.get(key) || null,
  set: async (key, val, mode, duration) => {
    mockMemoryStore.set(key, val);
    if (mode === "EX" && duration) {
      setTimeout(() => mockMemoryStore.delete(key), duration * 1000);
    }
    return "OK";
  },
  del: async (key) => {
    mockMemoryStore.delete(key);
    return 1;
  },
  keys: async (pattern) => {
    const rawPattern = pattern.replace("*", "");
    return Array.from(mockMemoryStore.keys()).filter((k) => k.includes(rawPattern));
  },
  flushall: async () => {
    mockMemoryStore.clear();
    return "OK";
  },
  on: () => {},
  quit: async () => "OK",
};

export const getRedisClient = () => {
  if (isRedisEnabled && redisClient && redisClient.status === "ready") {
    return redisClient;
  }
  return mockRedisClient;
};

export const getRedisStatus = () => isRedisEnabled;
// Only expose the raw client when it's actually connected & ready
export const getRawRedisClient = () =>
  isRedisEnabled && redisClient && redisClient.status === "ready" ? redisClient : null;
// Backwards-compatible export (may be null if Redis isn't up)
export const rawRedisClient = redisClient;
