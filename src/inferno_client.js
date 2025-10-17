// src/inferno_client.js
import fetch from "node-fetch";

const BASE = process.env.INFERNO_BASE_URL || "https://inferno-bank.example";
const TIMEOUT_MS = Number(process.env.INFERNO_TIMEOUT_MS || 5000);

/**
 * Simple client to check if a card exists in Inferno Bank.
 * Expects GET ${BASE}/cards/{cardId} -> 200 exists, 404 not found.
 */
export default {
  cardExists: async (cardId) => {
    if (!cardId) return false;

    const url = `${BASE.replace(/\/$/, "")}/cards/${encodeURIComponent(cardId)}`;

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const res = await fetch(url, { method: "GET", signal: controller.signal });
      clearTimeout(id);
      if (res.status === 200) return true;
      if (res.status === 404) return false;
      // otros códigos -> log y considerar falso (ajustable)
      console.warn(`inferno_client: unexpected status ${res.status} for card ${cardId}`);
      return false;
    } catch (err) {
      clearTimeout(id);
      console.error("inferno_client error:", err.message || err);
      return false;
    }
  },
};
