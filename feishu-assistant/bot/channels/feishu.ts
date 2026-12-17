import { timingSafeEqual } from "node:crypto";
import { defineChannel, POST, publicEndpoint } from "@grok/agent-sdk/channels";
import * as z from "zod/v4";

const EVENT_TTL_MS = 24 * 60 * 60 * 1000;

type JsonRecord = Record<string, unknown>;

type UserText = {
  chatId: string;
  text: string;
  eventId: string | undefined;
};

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function verificationToken(): string | undefined {
  const token = process.env.FEISHU_VERIFICATION_TOKEN?.trim();
  return token === undefined || token.length === 0 ? undefined : token;
}

function presentedToken(body: unknown): string | undefined {
  if (!isRecord(body)) {
    return undefined;
  }
  if (typeof body.token === "string") {
    return body.token;
  }
  if (isRecord(body.header) && typeof body.header.token === "string") {
    return body.header.token;
  }
  return undefined;
}

function tokenMatches(expected: string, presented: string): boolean {
  const left = Buffer.from(expected);
  const right = Buffer.from(presented);
  if (left.length !== right.length) {
    return false;
  }
  return timingSafeEqual(left, right);
}

function readUserText(body: unknown): UserText | undefined {
  if (!isRecord(body) || !isRecord(body.header) || !isRecord(body.event)) {
    return undefined;
  }
  if (body.header.event_type !== "im.message.receive_v1") {
    return undefined;
  }
  const message = body.event.message;
  const sender = body.event.sender;
  if (!isRecord(message) || !isRecord(sender)) {
    return undefined;
  }
  if (sender.sender_type !== "user" || message.message_type !== "text") {
    return undefined;
  }
  if (typeof message.chat_id !== "string" || typeof message.content !== "string") {
    return undefined;
  }
  let text = message.content;
  try {
    const parsed: unknown = JSON.parse(message.content);
    if (isRecord(parsed) && typeof parsed.text === "string") {
      text = parsed.text;
    }
  } catch {
    text = message.content;
  }
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return undefined;
  }
  const eventId =
    typeof body.header.event_id === "string" ? body.header.event_id : undefined;
  return { chatId: message.chat_id, text: trimmed, eventId };
}

export default defineChannel({
  auth: [publicEndpoint()],
  routes: [
    POST("/events", {
      description: "Feishu event subscription callback. Acks with 202.",
      bodySchema: z.unknown(),
      handler: async (_request, { send, waitUntil, body, host }) => {
        const expected = verificationToken();
        if (expected !== undefined) {
          const presented = presentedToken(body);
          if (presented === undefined || !tokenMatches(expected, presented)) {
            return new Response(null, { status: 401 });
          }
        }

        const userText = readUserText(body);
        if (userText === undefined) {
          return new Response(null, { status: 202 });
        }

        if (userText.eventId !== undefined) {
          const key = `feishu:event:${userText.eventId}`;
          const seen = await host.kv.get(key);
          const now = Date.now();
          if (isRecord(seen) && typeof seen.exp === "number" && seen.exp > now) {
            return new Response(null, { status: 202 });
          }
          await host.kv.put(key, { exp: now + EVENT_TTL_MS });
        }

        waitUntil(
          send(userText.text, {
            continuationToken: `feishu:${userText.chatId}`,
            title: `飞书 ${userText.chatId}`,
            ...(userText.eventId === undefined
              ? {}
              : { deliveryId: userText.eventId }),
          }),
        );
        return new Response(null, { status: 202 });
      },
    }),
  ],
});
