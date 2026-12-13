import { CONTACT_EMAIL } from "./socials";

export type ContactMessage = {
  name: string;
  email: string;
  message: string;
};

const CONTACT_SUBJECT = "Prise de contact — Portfolio de KPANOU Kenneth";

/**
 * Prepares a message in the visitor's email client.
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
    `Nom : ${data.name.trim() || "Non renseigné"}`,
    `Adresse e-mail : ${data.email.trim()}`,
    "",
    "Message préparé depuis le portfolio de KPANOU Kenneth Yissé.",
  ].join("\n");

  return `mailto:${recipient}?subject=${encodeURIComponent(CONTACT_SUBJECT)}&body=${encodeURIComponent(body)}`;
}
