// src/payment_handler.js
import AWS from "aws-sdk";
import { v4 as uuidv4 } from "uuid";
import infernoClient from "./inferno_client.js";
import redis from "./redis-client.js";

const REGION = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || "us-east-1";
const sqs = new AWS.SQS({ apiVersion: "2012-11-05", region: REGION });

/**
 * Handler para POST /payment
 * Espera JSON: { cardId: "...", service: "..." }
 */
export const handler = async (event) => {
  try {
    // --- Parseo robusto del body ---
    let body;
    if (!event) {
      return _badRequest("Request event is missing");
    }

    if (typeof event.body === "string") {
      try {
        body = JSON.parse(event.body);
      } catch (err) {
        return _badRequest("Invalid JSON body");
      }
    } else if (typeof event.body === "object" && event.body !== null) {
      body = event.body;
    } else {
      body = event;
    }

    const { cardId, service } = body || {};

    if (!cardId || !service) {
      return _badRequest("cardId and service are required");
    }

    // --- Validar tarjeta en Inferno Bank ---
    const exists = await infernoClient.cardExists(cardId);
    if (!exists) {
      return {
        statusCode: 404,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Card not found in Inferno Bank" }),
      };
    }

    // --- Generar traceId y mensaje ---
    const traceId = uuidv4();
    const messagePayload = {
      traceId,
      cardId,
      service,
      createdAt: new Date().toISOString(),
    };

    // --- Intentar guardar estado inicial en Redis (no aborta si falla) ---
    try {
      await redis.set(`payment:${traceId}`, JSON.stringify({ status: "queued", ...messagePayload }));
    } catch (rErr) {
      console.warn("Warning: could not write initial state to Redis", rErr);
    }

    // --- Enviar mensaje a SQS ---
    const queueUrl = process.env.SQS_QUEUE_URL;
    if (!queueUrl) {
      console.error("SQS_QUEUE_URL not configured");
      return {
        statusCode: 500,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "server_misconfigured" }),
      };
    }

    await sqs
      .sendMessage({
        QueueUrl: queueUrl,
        MessageBody: JSON.stringify(messagePayload),
        MessageAttributes: {
          traceId: { DataType: "String", StringValue: traceId },
        },
      })
      .promise();

    // --- Responder con traceId ---
    return {
      statusCode: 202,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ traceId }),
    };
  } catch (err) {
    console.error("payment_handler error", err);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "internal_server_error" }),
    };
  }
};

/* ---------- helpers ---------- */
function _badRequest(message) {
  return {
    statusCode: 400,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ error: message }),
  };
}
