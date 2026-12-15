import type { IncomingMessage, ServerResponse } from "node:http";
import {
  createBrevoContactPayload,
  validateContactMessage,
  type ContactSubmission,
} from "../src/data/contact.js";

type ContactRequest = IncomingMessage & { body?: unknown };

function respond(
  response: ServerResponse,
  statusCode: number,
  body: Record<string, unknown>,
): void {
  response.statusCode = statusCode;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify(body));
}

function headerValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function readBody(request: ContactRequest): unknown {
  const body = request.body;
  if (body && typeof body === "object") return body;
  if (typeof body === "string") {
    try {
      return JSON.parse(body) as unknown;
    } catch {
      return null;
    }
  }
  return null;
}

function isSameOrigin(request: ContactRequest): boolean {
  const origin = headerValue(request.headers.origin);
  const host = headerValue(
    request.headers["x-forwarded-host"] ?? request.headers.host,
  )
    .split(",")[0]
    .trim()
    .toLowerCase();

  if (!origin || !host) return true;
  try {
    return new URL(origin).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

export default async function handler(
  request: ContactRequest,
  response: ServerResponse,
): Promise<void> {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    respond(response, 405, { error: "Méthode non autorisée." });
    return;
  }

  if (!isSameOrigin(request)) {
    respond(response, 403, { error: "Origine de la requête non autorisée." });
    return;
  }

  const contentType = headerValue(request.headers["content-type"]);
  if (!contentType.toLowerCase().includes("application/json")) {
    respond(response, 415, { error: "Le formulaire doit être envoyé en JSON." });
    return;
  }

  const body = readBody(request) as ContactSubmission | null;
  if (!body || typeof body !== "object") {
    respond(response, 400, { error: "Le formulaire reçu est invalide." });
    return;
  }

  // Silently acknowledge bot submissions that fill the hidden honeypot.
  if (typeof body.website === "string" && body.website.trim()) {
    respond(response, 200, { ok: true });
    return;
  }

  const validation = validateContactMessage(body);
  if (!validation.ok) {
    respond(response, 400, { error: validation.error });
    return;
  }

  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
  const senderName =
    process.env.BREVO_SENDER_NAME?.trim() || "KPANOU Kenneth Yissé";

  if (
    !apiKey ||
    !senderEmail ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)
  ) {
    respond(response, 503, {
      error:
        "Le service d'envoi n'est pas encore activé. Utilisez l'adresse e-mail affichée sur la page.",
    });
    return;
  }

  const email = createBrevoContactPayload(
    validation.data,
    senderEmail,
    senderName,
  );

  try {
    const brevoResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(email),
      signal: AbortSignal.timeout(12_000),
    });

    if (!brevoResponse.ok) {
      // Keep provider diagnostics server-side; never expose them to visitors.
      const providerError = (await brevoResponse.json().catch(() => null)) as
        | { code?: unknown; message?: unknown }
        | null;
      const providerCode =
        typeof providerError?.code === "string"
          ? providerError.code.slice(0, 100)
          : undefined;
      const providerMessage =
        typeof providerError?.message === "string"
          ? providerError.message
              .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/gi, "[email]")
              .replace(/(?:xkeysib|xsmtpsib)-[A-Za-z0-9_-]+/gi, "[redacted]")
              .replace(/[\\r\\n\\t]+/g, " ")
              .slice(0, 240)
          : undefined;

      console.error("[api/contact] Brevo rejected the email request", {
        status: brevoResponse.status,
        code: providerCode,
        message: providerMessage,
      });
      respond(response, 502, {
        error:
          "Brevo n'a pas accepté l'envoi. Réessayez plus tard ou contactez Kenneth directement.",
      });
      return;
    }

    respond(response, 200, { ok: true });
  } catch {
    respond(response, 502, {
      error:
        "Le service d'envoi est momentanément inaccessible. Réessayez ou contactez Kenneth directement.",
    });
  }
}
