import assert from "node:assert/strict";
import test from "node:test";
import {
  createBrevoContactPayload,
  createContactMailto,
  contactResponseErrorMessage,
  validateContactMessage,
} from "./contact";

test("creates a mailto draft with the sender details and message", () => {
  const uri = new URL(
    createContactMailto(
      {
        name: "  Awa  ",
        email: "awa@example.com",
        message: "  Parlons de mon application.  ",
      },
      "kenneth@example.com"
    )
  );

  assert.equal(uri.protocol, "mailto:");
  assert.equal(uri.pathname, "kenneth@example.com");

  const params = new URLSearchParams(uri.search);
  assert.equal(
    params.get("subject"),
    "Prise de contact — Portfolio de KPANOU Kenneth"
  );

  const body = params.get("body") ?? "";
  assert.match(body, /Parlons de mon application\./);
  assert.match(body, /Nom : Awa/);
  assert.match(body, /Adresse e-mail : awa@example\.com/);
});

test("validates and normalizes a contact form submission", () => {
  const result = validateContactMessage({
    name: "  Awa\nK.",
    email: " awa@example.com ",
    message: "  Bonjour, je souhaite parler d'un projet web.  ",
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.name, "Awa K.");
    assert.equal(result.data.email, "awa@example.com");
    assert.equal(result.data.message, "Bonjour, je souhaite parler d'un projet web.");
  }
});

test("rejects malformed email addresses and oversized messages", () => {
  const badEmail = validateContactMessage({
    name: "Awa",
    email: "not-an-email",
    message: "Bonjour, je voudrais un devis.",
  });
  assert.equal(badEmail.ok, false);

  const longMessage = validateContactMessage({
    name: "Awa",
    email: "awa@example.com",
    message: "x".repeat(6001),
  });
  assert.equal(longMessage.ok, false);
});

test("builds a fixed-recipient Brevo email and escapes HTML supplied by visitors", () => {
  const result = validateContactMessage({
    name: "<script>alert(1)</script>",
    email: "awa@example.com",
    message: "Bonjour Kenneth.\n<script>bad()</script>",
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;

  const payload = createBrevoContactPayload(
    result.data,
    "sender@example.com",
    "KPANOU Kenneth",
    "owner@example.com"
  );

  assert.deepEqual(payload.to, [{ email: "owner@example.com", name: "KPANOU Kenneth Yissé" }]);
  assert.equal(payload.replyTo.email, "awa@example.com");
  assert.equal(payload.sender.email, "sender@example.com");
  assert.match(payload.htmlContent, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(payload.htmlContent, /<script>/);
  assert.match(payload.htmlContent, /<br\/>/);
  assert.match(payload.textContent, /<script>bad\(\)<\/script>/);
  assert.deepEqual(payload.tags, ["portfolio-contact"]);
});

test("explains how to recover from a Vercel contact rate limit", () => {
  const message = contactResponseErrorMessage(429, null);
  assert.match(message, /patienter quelques minutes/);
  assert.match(message, /cette connexion/);
});

test("uses a safe API error message when the response contains one", () => {
  assert.equal(
    contactResponseErrorMessage(400, { error: "Vérifiez votre adresse e-mail." }),
    "Vérifiez votre adresse e-mail.",
  );
  assert.match(
    contactResponseErrorMessage(502, null),
    /service de contact est momentanément indisponible/,
  );
});
