import { CONTACT_EMAIL } from "./socials.js";

export type ContactMessage = {
  name: string;
  email: string;
  message: string;
};

export type ContactSubmission = ContactMessage & {
  /** Hidden anti-spam field. Real visitors must leave it empty. */
  website?: string;
};

export type ContactValidation =
  | { ok: true; data: ContactMessage }
  | { ok: false; error: string };

export type BrevoContactPayload = {
  sender: { name: string; email: string };
  to: { email: string; name: string }[];
  replyTo: { email: string; name: string };
  subject: string;
  htmlContent: string;
  textContent: string;
  tags: string[];
};

/**
 * Validates untrusted data sent by the public contact form.
 * The recipient is never taken from the request, preventing an open relay.
 */
export function validateContactMessage(value: unknown): ContactValidation {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, error: "Les informations du formulaire sont invalides." };
  }

  const input = value as Record<string, unknown>;
  const rawName = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";

  if (rawName.length > 120) {
    return { ok: false, error: "Le nom est trop long (120 caractères maximum)." };
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Vérifiez le format de votre adresse e-mail." };
  }
  if (message.length < 10) {
    return { ok: false, error: "Ajoutez quelques détails à votre message (10 caractères minimum)." };
  }
  if (message.length > 6000) {
    return { ok: false, error: "Le message est trop long (6 000 caractères maximum)." };
  }

  return {
    ok: true,
    data: {
      name: rawName.replace(/[\r\n\t]+/g, " ").trim() || "Visiteur",
      email,
      message,
    },
  };
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

/** Builds a fixed-recipient Brevo payload with escaped HTML and visitor reply-to. */
export function createBrevoContactPayload(
  data: ContactMessage,
  senderEmail: string,
  senderName = "KPANOU Kenneth Yissé",
  recipient = CONTACT_EMAIL,
): BrevoContactPayload {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safeMessage = escapeHtml(data.message).replace(/\r?\n/g, "<br/>");
  const textContent = [
    "Nouvelle prise de contact depuis le portfolio.",
    "",
    "Nom : " + data.name,
    "Adresse e-mail : " + data.email,
    "",
    data.message,
  ].join("\n");

  return {
    sender: { name: senderName, email: senderEmail },
    to: [{ email: recipient, name: "KPANOU Kenneth Yissé" }],
    replyTo: { email: data.email, name: data.name },
    subject: "Nouvelle prise de contact — Portfolio de KPANOU Kenneth",
    htmlContent: [
      "<!doctype html>",
      '<html lang="fr"><head><meta charset="utf-8"></head><body>',
      "<h2>Nouvelle prise de contact</h2>",
      "<p><strong>Nom :</strong> " + safeName + "</p>",
      "<p><strong>Adresse e-mail :</strong> " + safeEmail + "</p>",
      "<p><strong>Message :</strong><br/>" + safeMessage + "</p>",
      "<hr/><p>Message transmis depuis le formulaire du portfolio.</p>",
      "</body></html>",
    ].join(""),
    textContent,
    tags: ["portfolio-contact"],
  };
}

/**
 * Converts an HTTP response from the contact endpoint into a visitor-safe
 * message. Vercel WAF may return a non-JSON 429 before the function executes.
 */
export function contactResponseErrorMessage(
  status: number,
  payload: unknown,
): string {
  if (status === 429) {
    return "Trop de demandes ont été envoyées depuis cette connexion. Veuillez patienter quelques minutes avant de réessayer.";
  }

  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    const error = (payload as Record<string, unknown>).error;
    if (typeof error === "string" && error.trim()) return error.trim();
  }

  return "Le service de contact est momentanément indisponible. Utilisez l'adresse e-mail affichée sur la page.";
}

/**
 * Prepares a message in the visitor's email client as a fallback.
 * This deliberately does not claim to send the email from the website.
 */
export function createContactMailto(
  data: ContactMessage,
  recipient = CONTACT_EMAIL
): string {
  const body = [
    "Bonjour Kenneth,",
    "",
    data.message.trim(),
    "",
    "Nom : " + (data.name.trim() || "Non renseigné"),
    "Adresse e-mail : " + data.email.trim(),
    "",
    "Message préparé depuis le portfolio de KPANOU Kenneth Yissé.",
  ].join("\n");

  return "mailto:" + recipient + "?subject=" +
    encodeURIComponent("Prise de contact — Portfolio de KPANOU Kenneth") +
    "&body=" + encodeURIComponent(body);
}
