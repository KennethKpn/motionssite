import { Buffer } from "node:buffer";
import type { IncomingMessage, ServerResponse } from "node:http";

const PAGE = { width: 595.28, height: 841.89 };
const MARGIN = 82.2;
const LEFT_WIDTH = 178;
const GAP = 14;
const RIGHT_X = MARGIN + LEFT_WIDTH + GAP;
const RIGHT_WIDTH = PAGE.width - MARGIN * 2 - LEFT_WIDTH - GAP;

const COLORS = {
  dark: [0.043, 0.231, 0.208],
  ink: [0.09, 0.137, 0.133],
  teal: [0.125, 0.651, 0.561],
  white: [1, 1, 1],
  mint: [0.839, 0.894, 0.878],
} as const;

type Color = readonly [number, number, number];

function colorValue(color: Color): string {
  return color.map((value) => value.toFixed(3)).join(" ");
}

function winAnsiCode(character: string): number {
  const point = character.codePointAt(0) ?? 63;
  const extended: Record<number, number> = {
    8364: 128,
    8218: 130,
    402: 131,
    8222: 132,
    8230: 133,
    8224: 134,
    8225: 135,
    710:  modifier(136),
    8240: 137,
    352: 138,
    8249: 139,
    338: 140,
    381: 142,
    8216: 145,
    8217: 146,
    8220: 147,
    8221: 148,
    8226: 149,
    8211: 150,
    8212: 151,
    732: 152,
    8482: 153,
    353: 154,
    8250: 155,
    339: 156,
    382: 158,
    376: 159,
  };
  return point <= 255 ? point : (extended[point] ?? 63);
}

function modifier(value: number): number {
  return value;
}

function pdfString(value: string): string {
  let result = "(";
  for (const character of value) {
    const code = winAnsiCode(character);
    if (code === 40 || code === 41 || code === 92) {
      result += "\\" + String.fromCharCode(code);
    } else if (code < 32 || code > 126) {
      result += "\\" + code.toString(8).padStart(3, "0");
    } else {
      result += String.fromCharCode(code);
    }
  }
  return result + ")";
}

function wrapText(value: string, width: number, size: number): string[] {
  const maximum = Math.max(16, Math.floor(width / (size * 0.52)));
  const words = value.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const next = line ? line + " " + word : word;
    if (line && next.length > maximum) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }

  if (line) lines.push(line);
  return lines;
}

export function makePdf(): Buffer {
  const commands: string[] = [];
  const left: string[] = [];
  const right: string[] = [];
  const { width, height } = PAGE;

  const drawText = (
    target: string[],
    x: number,
    top: number,
    value: string,
    size: number,
    font: "F1" | "F2",
    color: Color,
  ) => {
    const y = height - top - size;
    target.push(
      colorValue(color) +
        " rg BT /" +
        font +
        " " +
        size +
        " Tf 1 0 0 1 " +
        x.toFixed(2) +
        " " +
        y.toFixed(2) +
        " Tm " +
        pdfString(value) +
        " Tj ET",
    );
  };

  const drawRule = (target: string[], x1: number, top: number, x2: number) => {
    const y = height - top;
    target.push(
      "0.820 0.870 0.850 RG 0.65 w " +
        x1 +
        " " +
        y.toFixed(2) +
        " m " +
        x2 +
        " " +
        y.toFixed(2) +
        " l S",
    );
  };

  const drawRect = (
    target: string[],
    x: number,
    top: number,
    rectWidth: number,
    rectHeight: number,
    color: Color,
  ) => {
    target.push(
      colorValue(color) +
        " rg " +
        x +
        " " +
        (height - top - rectHeight).toFixed(2) +
        " " +
        rectWidth +
        " " +
        rectHeight +
        " re f",
    );
  };

  // Header, two-column grid, and dark technical sidebar.
  drawRect(commands, MARGIN, 23, width - MARGIN * 2, 99, COLORS.dark);
  drawText(commands, MARGIN + 14, 39, "KPANOU Kenneth Yissé", 24.5, "F2", COLORS.white);
  drawText(commands, MARGIN + 14, 70, "DÉVELOPPEUR FULL-STACK  |  WEB & API", 11.2, "F2", [0.494, 0.859, 0.796]);
  drawText(commands, MARGIN + 14, 88, "Cotonou, Bénin  •  yissekpanou96@gmail.com  •  +229 01 58 59 36 92 (WhatsApp)", 8.7, "F1", COLORS.white);
  drawText(commands, MARGIN + 14, 103, "kennethkpn.github.io/Portfolio/  •  github.com/KennethKpn", 8.2, "F1", COLORS.mint);

  let leftY = 142;
  let rightY = 142;
  const leftX = MARGIN + 10;
  const leftTextWidth = LEFT_WIDTH - 20;
  const rightX = RIGHT_X + 2;
  const rightTextWidth = RIGHT_WIDTH - 4;

  const leftSection = (title: string) => {
    leftY += 5;
    drawText(left, leftX, leftY, title, 9, "F2", COLORS.teal);
    leftY += 15;
  };

  const leftSkill = (title: string, description: string) => {
    drawText(left, leftX, leftY, title, 8.25, "F2", COLORS.white);
    leftY += 10;
    for (const line of wrapText(description, leftTextWidth, 7.95)) {
      drawText(left, leftX, leftY, line, 7.95, "F1", COLORS.mint);
      leftY += 9.8;
    }
    leftY += 3;
  };

  leftSection("COMPÉTENCES TECHNIQUES");
  leftSkill("Backend & API", "Node.js · NestJS · API REST · Auth/JWT · Webhooks");
  leftSkill("Frontend", "TypeScript · React · Next.js · Tailwind CSS · Framer Motion · Three.js");
  leftSkill("Données", "PostgreSQL · PostGIS · Supabase · Edge Functions · RLS · Realtime");
  leftSkill("DevOps & qualité", "Git · GitHub Actions · Docker · Vercel · Sentry · Tests E2E");
  leftSkill("Paiements & e-mails", "FedaPay · Mobile Money · Brevo");
  leftSkill("IA & design", "API Gemini · API Anthropic · UI/UX · Figma · Motion design");

  leftSection("CERTIFICATS & BADGES");
  leftSkill("UX Design Fundamentals", "Badge numérique · IBM SkillsBuild · nov. 2026");
  leftSkill("Claude with the Anthropic API", "Certificat de fin de cours · Anthropic Education · nov. 2026");
  leftSkill("Building with the Claude API", "Badge de fin de cours · Claude Academy · nov. 2026");
  leftSkill("AI capabilities and limitations", "Badge de fin de cours · Claude Academy · nov. 2026");

  leftSection("LANGUES");
  leftSkill("Français", "Courant");
  leftSkill("Anglais", "Technique / professionnel");

  leftSection("ATOUTS");
  for (const value of [
    "Autonomie · Esprit entrepreneurial",
    "Sens du produit et du design",
    "Rigueur · Qualité de livraison",
    "Travail en équipe",
  ]) {
    for (const line of wrapText(value, leftTextWidth, 8.1)) {
      drawText(left, leftX, leftY, line, 8.1, "F1", COLORS.white);
      leftY += 13;
    }
  }

  const rightSection = (title: string) => {
    rightY += 3.5;
    drawText(right, rightX, rightY, title, 10.3, "F2", COLORS.dark);
    rightY += 13;
    drawRule(right, rightX, rightY, rightX + rightTextWidth);
    rightY += 4;
  };

  const rightJob = (title: string) => {
    rightY += 2.4;
    for (const line of wrapText(title, rightTextWidth, 9.5)) {
      drawText(right, rightX, rightY, line, 9.5, "F2", COLORS.dark);
      rightY += 10.7;
    }
  };

  const rightMeta = (value: string) => {
    for (const line of wrapText(value, rightTextWidth, 8.2)) {
      drawText(right, rightX, rightY, line, 8.2, "F2", COLORS.teal);
      rightY += 10;
    }
    rightY += 1.1;
  };

  const rightBullet = (value: string) => {
    const lines = wrapText(value, rightTextWidth - 8, 8.4);
    if (!lines.length) return;
    drawText(right, rightX, rightY, "•", 8.6, "F2", COLORS.teal);
    drawText(right, rightX + 8, rightY, lines[0], 8.4, "F1", COLORS.ink);
    rightY += 10.15;
    for (const line of lines.slice(1)) {
      drawText(right, rightX + 8, rightY, line, 8.4, "F1", COLORS.ink);
      rightY += 10.15;
    }
    rightY += 1;
  };

  rightSection("PROFIL PROFESSIONNEL");
  const profile =
    "Développeur Full-Stack orienté produit, je conçois des applications web de bout en bout : interfaces, API et services backend, bases de données, intégrations de paiement et déploiement. J’associe mes compétences en développement à une pratique UI/UX et motion design pour soigner l’expérience, de l’idée à la mise en œuvre.";
  for (const line of wrapText(profile, rightTextWidth, 8.4)) {
    drawText(right, rightX, rightY, line, 8.4, "F1", COLORS.ink);
    rightY += 10.9;
  }
  rightY += 1;

  rightSection("EXPÉRIENCES PROFESSIONNELLES");
  rightJob("Fondateur & développeur Full-Stack");
  rightMeta("Depuis 2025  |  Kedys Agency (ex-East Dev) · Cotonou");
  rightBullet("KAZA.BJ, plateforme de gestion locative : développement avec Next.js 15 et Supabase (PostgreSQL, PostGIS, Auth, Realtime, Storage), Edge Functions et politiques de sécurité RLS.");
  rightBullet("Intégration de paiements Mobile Money via FedaPay, quittances PDF, messagerie temps réel et e-mails transactionnels avec Brevo.");
  rightBullet("Structuration des API, CI GitHub Actions, tests d’intégration et E2E, déploiement Vercel et suivi des erreurs avec Sentry.");

  rightJob("Designer UI/UX & Motion");
  rightMeta("2026  |  Harnix SAS · Missions ponctuelles");
  rightBullet("Conception de maquettes UI/UX sur Figma et réalisation de vidéos motion pour présenter des logiciels.");
  rightBullet("Projets : Ticketché, Resthora et DefenseScheduler.");
  rightBullet("Contributions à des parcours web avec appels à l’action, contact WhatsApp intégré, réservation et boutique en ligne.");

  rightSection("HACKATHONS & PROJETS SÉLECTIONNÉS");
  rightJob("Hackathon EPITNET 2026");
  rightMeta("Participant  |  ITNET Technologies");
  rightBullet("Projet de hackathon : générateur de sites web assisté par IA (NestJS et API Gemini), avec formulaire, sélection d’un modèle, injection de contenus et couleurs, interface React / Next.js avec éditeur Monaco et déploiement en un clic.");

  rightJob("CADEV 2026 · Coupe d’Afrique des Développeurs");
  rightMeta("Équipe 7  |  Chef d’équipe  |  Projet : Devconnect");
  rightBullet("Conception et soumission du site web Devconnect dans le cadre de la CADEV 2026 (by Systalink).");

  rightJob("Solution MVP pour PME");
  rightMeta("Depuis 2026  |  Projet entrepreneurial");
  rightBullet("Application de gestion des stocks et de suivi d’activité pensée pour les PME béninoises.");

  rightJob("Site web avec Page Builder");
  rightMeta("2026  |  Projet Full-Stack indépendant");
  rightBullet("Conception d’un site web avec Next.js et un Page Builder.");

  rightSection("FORMATION");
  rightJob("Informatique & Technologies de l’Information");
  rightMeta("Depuis 2026  |  ESGIS Bénin · Cotonou");
  rightBullet("Formation en cours.");
  rightJob("Baccalauréat scientifique · Série D");
  rightMeta("2023  |  École Jardin des Élus · Cotonou");
  rightBullet("Mention Bien.");

  const bottom = Math.max(leftY, rightY) + 12;
  if (bottom > height - 18) {
    throw new Error("Le CV dépasse une page A4 (" + bottom.toFixed(1) + " pt).");
  }

  drawRect(commands, MARGIN, 132, LEFT_WIDTH, bottom - 132, COLORS.dark);
  commands.push(...left, ...right);

  const stream = Buffer.from(commands.join("\n") + "\n", "ascii");
  const objects: Array<string | Buffer> = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    Buffer.concat([
      Buffer.from("<< /Length " + stream.length + " >>\nstream\n", "ascii"),
      stream,
      Buffer.from("endstream", "ascii"),
    ]),
    "<< /Title (CV - KPANOU Kenneth Yisse) /Author (KPANOU Kenneth Yisse) /Subject (Developpeur Full-Stack, Web et API) >>",
  ];

  const parts: Buffer[] = [Buffer.from("%PDF-1.7\n%\xE2\xE3\xCF\xD3\n", "binary")];
  const offsets = [0];
  let offset = parts[0].length;

  objects.forEach((object, index) => {
    offsets.push(offset);
    const body = Buffer.isBuffer(object) ? object : Buffer.from(object, "ascii");
    const full = Buffer.concat([
      Buffer.from((index + 1) + " 0 obj\n", "ascii"),
      body,
      Buffer.from("\nendobj\n", "ascii"),
    ]);
    parts.push(full);
    offset += full.length;
  });

  const xrefOffset = offset;
  let xref = "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
  for (let index = 1; index < offsets.length; index += 1) {
    xref += offsets[index].toString().padStart(10, "0") + " 00000 n \n";
  }
  xref +=
    "trailer\n<< /Size " +
    (objects.length + 1) +
    " /Root 1 0 R /Info 7 0 R >>\nstartxref\n" +
    xrefOffset +
    "\n%%EOF\n";
  parts.push(Buffer.from(xref, "ascii"));
  return Buffer.concat(parts);
}

export default function handler(
  _request: IncomingMessage,
  response: ServerResponse,
): void {
  try {
    const pdf = makePdf();
    response.statusCode = 200;
    response.setHeader("Content-Type", "application/pdf");
    response.setHeader(
      "Content-Disposition",
      'inline; filename="CV-KPANOU-Kenneth-Yisse.pdf"',
    );
    response.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
    response.setHeader("Content-Length", String(pdf.length));
    response.end(pdf);
  } catch {
    response.statusCode = 500;
    response.setHeader("Content-Type", "text/plain; charset=utf-8");
    response.end("Impossible de générer le CV pour le moment.");
  }
}
