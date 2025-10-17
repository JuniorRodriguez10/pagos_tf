// src/redis-client.js
import Redis from "ioredis";

const useTls = (process.env.REDIS_TLS || "false").toLowerCase() === "true";

const redisOptions = {
  host: process.env.REDIS_ENDPOINT || "127.0.0.1",
  port: Number(process.env.REDIS_PORT || 6379),
  // si necesitas auth: password: process.env.REDIS_PASSWORD
  enableReadyCheck: true,
  // reconnect strategy básica
  retryStrategy: (times) => Math.min(times * 50, 2000),
  // lazyConnect: false (connect immediately)
};

if (useTls) {
  redisOptions.tls = {};
}

const redis = new Redis(redisOptions);

// opcional: loguear errores globales
redis.on("error", (err) => {
  console.error("redis error:", err);
});

export default redis;
