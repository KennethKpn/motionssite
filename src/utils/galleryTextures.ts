import * as THREE from 'three';
import { Realization } from '../data/realizations';

const posterDataUrlCache = new Map<string, string>();
const posterCanvasCache = new Map<string, HTMLCanvasElement>();

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createOuterWallTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#F5EBD8');
  g.addColorStop(0.2, '#FBF3E3');
  g.addColorStop(0.6, '#FBF3E3');
  g.addColorStop(0.86, '#F8EDD9');
  g.addColorStop(1, '#EFDFC4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createInnerWallTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#F7EEDD');
  g.addColorStop(0.3, '#FFFAF0');
  g.addColorStop(0.8, '#FDF5E6');
  g.addColorStop(1, '#F1E1C6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  const rInner = (512 * 12.2) / 18;
  const g = ctx.createRadialGradient(512, 512, rInner, 512, 512, 512);
  g.addColorStop(0, '#EDD6B0');
  g.addColorStop(0.55, '#F3E1C3');
  g.addColorStop(1, '#EFDAB8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createHaloTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.75, 'rgba(255,255,255,0.32)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(120,90,50,0.28)');
  g.addColorStop(0.25, 'rgba(120,90,50,0.28)');
  g.addColorStop(0.72, 'rgba(120,90,50,0.08)');
  g.addColorStop(1, 'rgba(120,90,50,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createLabelTexture(
  project: Realization,
  anisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 260;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, 640, 260);
  ctx.fillStyle = '#3A3550';

  ctx.font = '500 46px "Fraunces", Georgia, serif';
  ctx.fillText(project.role, 30, 82, 580);

  ctx.font = 'italic 400 54px "Fraunces", Georgia, serif';
  ctx.fillText(project.title, 30, 150, 580);

  ctx.globalAlpha = 0.72;
  ctx.font = '400 28px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(`${project.year} · ${project.stackLabel}`, 30, 215, 580);
  ctx.globalAlpha = 1;

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

export function paintProjectPoster(
  project: Realization,
  targetCanvas?: HTMLCanvasElement,
  videoSnapshot?: HTMLVideoElement | null
): HTMLCanvasElement {
  const c = targetCanvas || document.createElement('canvas');
  c.width = 567;
  c.height = 763;
  const ctx = c.getContext('2d')!;
  const { palette } = project;
  const W = c.width;
  const H = c.height;

  // Base warm archival background
  ctx.fillStyle = palette.paper;
  ctx.fillRect(0, 0, W, H);

  // Top subtle grid texture
  ctx.strokeStyle = 'rgba(58, 53, 80, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 44; x < W; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 44; y < H; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Editorial top hairline + index
  ctx.fillStyle = palette.ink;
  ctx.font = '500 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(`N° ${project.indexLabel} — ${project.year}`, 40, 54);
  ctx.textAlign = 'right';
  ctx.fillText(project.category.toUpperCase(), W - 40, 54);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(58, 53, 80, 0.2)';
  ctx.fillRect(40, 72, W - 80, 1.5);

  // Bespoke composition area (y: 98..505)
  if (project.slug === 'marsal') {
    ctx.fillStyle = '#EEF2F6';
    roundRect(ctx, 40, 96, W - 80, 396, 14);
    ctx.fill();

    // Header inside mockup card
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 56, 114, W - 112, 46, 10);
    ctx.fill();
    ctx.fillStyle = '#0E5A8A';
    ctx.font = '700 17px "Oswald", sans-serif';
    ctx.fillText('MARSAL TECHNOLOGIES', 74, 143);
    ctx.fillStyle = '#475569';
    ctx.font = '500 12px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('Cotonou · Mon devis', W - 74, 142);
    ctx.textAlign = 'left';

    if (videoSnapshot && videoSnapshot.readyState >= 2 && videoSnapshot.videoWidth > 0) {
      ctx.save();
      roundRect(ctx, 56, 174, W - 112, 240, 10);
      ctx.clip();
      const vw = videoSnapshot.videoWidth;
      const vh = videoSnapshot.videoHeight;
      const boxW = W - 112;
      const boxH = 240;
      const scale = Math.max(boxW / vw, boxH / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      ctx.drawImage(videoSnapshot, 56 + (boxW - dw) / 2, 174 + (boxH - dh) / 2, dw, dh);
      ctx.restore();

      ctx.strokeStyle = 'rgba(18, 24, 33, 0.14)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, 56, 174, W - 112, 240, 10);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#E2E8F0';
      roundRect(ctx, 56, 174, W - 112, 240, 10);
      ctx.fill();
      ctx.fillStyle = '#0E5A8A';
      ctx.font = '700 32px "Oswald", sans-serif';
      ctx.fillText('MARSAL', 78, 244);
      ctx.fillStyle = '#475569';
      ctx.fillText('TECHNOLOGIES', 78, 282);
      ctx.fillStyle = '#121821';
      roundRect(ctx, 78, 316, 172, 40, 6);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Demander un devis', 98, 341);
    }

    // Bottom project-focus strip inside poster
    ctx.fillStyle = '#0E5A8A';
    roundRect(ctx, 56, 428, 148, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 12.5px "IBM Plex Mono", monospace';
    ctx.fillText('CATALOGUE', 70, 449);
    ctx.font = '600 13.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Serrures & CCTV', 70, 467);

    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 216, 428, 148, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#121821';
    ctx.font = '500 12.5px "IBM Plex Mono", monospace';
    ctx.fillText('DOMOTIQUE', 230, 449);
    ctx.font = '600 13.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Carrousel 3D', 230, 467);

    ctx.fillStyle = '#121821';
    roundRect(ctx, 376, 428, 135, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 12.5px "IBM Plex Mono", monospace';
    ctx.fillText('MON DEVIS', 390, 449);
    ctx.font = '600 13.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Bilingue FR/EN', 390, 467);
  } else if (project.slug === 'orcadeco') {
    ctx.fillStyle = '#EFECE5';
    roundRect(ctx, 40, 96, W - 80, 396, 14);
    ctx.fill();

    // Header inside mockup card
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 56, 114, W - 112, 46, 10);
    ctx.fill();
    ctx.fillStyle = '#23322D';
    ctx.font = '700 18px "Fraunces", Georgia, serif';
    ctx.fillText('Orca Deco Bénin', 74, 143);
    ctx.fillStyle = '#52525B';
    ctx.font = '500 12.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('Catalogue · Showroom', W - 74, 142);
    ctx.textAlign = 'left';

    if (videoSnapshot && videoSnapshot.readyState >= 2 && videoSnapshot.videoWidth > 0) {
      ctx.save();
      roundRect(ctx, 56, 174, W - 112, 240, 10);
      ctx.clip();
      const vw = videoSnapshot.videoWidth;
      const vh = videoSnapshot.videoHeight;
      const boxW = W - 112;
      const boxH = 240;
      const scale = Math.max(boxW / vw, boxH / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      ctx.drawImage(videoSnapshot, 56 + (boxW - dw) / 2, 174 + (boxH - dh) / 2, dw, dh);
      ctx.restore();

      ctx.strokeStyle = 'rgba(26, 26, 26, 0.14)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, 56, 174, W - 112, 240, 10);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#DDE5E7';
      roundRect(ctx, 56, 174, W - 112, 240, 10);
      ctx.fill();
      ctx.fillStyle = '#1A1A1A';
      ctx.font = '600 28px "Fraunces", Georgia, serif';
      ctx.fillText('L’Excellence du', 78, 250);
      ctx.fillText('Mobilier Béninois', 78, 288);
      ctx.fillStyle = '#23322D';
      roundRect(ctx, 78, 326, 180, 40, 20);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Collection Orca', 102, 351);
    }

    // Bottom project-focus strip inside poster
    ctx.fillStyle = '#23322D';
    roundRect(ctx, 56, 428, 148, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 12.5px "IBM Plex Mono", monospace';
    ctx.fillText('MOBILIER', 70, 449);
    ctx.font = '600 13.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Mobilier & Déco', 70, 467);

    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 216, 428, 148, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#1A1A1A';
    ctx.font = '500 12.5px "IBM Plex Mono", monospace';
    ctx.fillText('FILTRES', 230, 449);
    ctx.font = '600 13.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Matières & Prix', 230, 467);

    ctx.fillStyle = '#1A1A1A';
    roundRect(ctx, 376, 428, 135, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 12.5px "IBM Plex Mono", monospace';
    ctx.fillText('SHOWROOM', 390, 449);
    ctx.font = '600 13.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Prendre RDV', 390, 467);
  } else if (project.slug === 'devconnect') {
    // Authentic DevConnect editorial community visual + optional captured video snapshot
    ctx.fillStyle = '#EFF6FF';
    roundRect(ctx, 40, 96, W - 80, 396, 14);
    ctx.fill();

    // Header inside mockup card
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 56, 114, W - 112, 46, 10);
    ctx.fill();
    ctx.fillStyle = '#2563EB';
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Devconnect.', 74, 143);
    ctx.fillStyle = '#0F172A';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('Accueil · Projets · Rejoindre', W - 74, 142);
    ctx.textAlign = 'left';

    if (videoSnapshot && videoSnapshot.readyState >= 2 && videoSnapshot.videoWidth > 0) {
      ctx.save();
      roundRect(ctx, 56, 174, W - 112, 240, 10);
      ctx.clip();
      const vw = videoSnapshot.videoWidth;
      const vh = videoSnapshot.videoHeight;
      const boxW = W - 112;
      const boxH = 240;
      const scale = Math.max(boxW / vw, boxH / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      ctx.drawImage(videoSnapshot, 56 + (boxW - dw) / 2, 174 + (boxH - dh) / 2, dw, dh);
      ctx.restore();

      ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, 56, 174, W - 112, 240, 10);
      ctx.stroke();
    } else {
      // Crisp illustrated DevConnect hero preview matching the actual video recording
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, 56, 174, W - 112, 240, 10);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Les développeurs', 78, 224);
      ctx.fillText('avancent ', 78, 260);
      ctx.font = 'italic 400 32px "Fraunces", Georgia, serif';
      ctx.fillStyle = '#2563EB';
      ctx.fillText('ensemble.', 218, 260);

      // Magic-link email bar
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.25)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, 78, 286, W - 260, 40, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#64748B';
      ctx.font = '400 13px "IBM Plex Mono", monospace';
      ctx.fillText('vous@exemple.com', 96, 311);

      ctx.fillStyle = '#2563EB';
      roundRect(ctx, W - 172, 286, 100, 40, 20);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Continuer', W - 154, 311);

      // Crowd silhouette strip
      ctx.fillStyle = '#111827';
      roundRect(ctx, 56, 344, W - 112, 70, 8);
      ctx.fill();
      for (let k = 0; k < 14; k++) {
        const px = 78 + k * 31;
        const py = 368 + (k % 3) * 5;
        ctx.fillStyle = k % 2 === 0 ? '#F8FAFC' : '#CBD5E1';
        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.fill();
        roundRect(ctx, px - 10, py + 10, 20, 24, 6);
        ctx.fill();
      }
    }

    // Bottom project-focus strip inside poster
    ctx.fillStyle = '#2563EB';
    roundRect(ctx, 56, 428, 148, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText('AUTH MAGIC', 70, 449);
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('RLS Supabase', 70, 467);

    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 216, 428, 148, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText('DISCUSSIONS', 230, 449);
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Entraide #API', 230, 467);

    ctx.fillStyle = '#0F172A';
    roundRect(ctx, 376, 428, 135, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText('MOBILE', 390, 449);
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Clair / Sombre', 390, 467);
  } else {
    // Rich architectural/UI geometric poster tailored per project
    const frameX = 40;
    const frameY = 96;
    const frameW = W - 80;
    const frameH = 396;

    ctx.fillStyle = palette.accentSoft;
    roundRect(ctx, frameX, frameY, frameW, frameH, 16);
    ctx.fill();

    // Inner elevated surface card
    ctx.fillStyle = palette.surface;
    roundRect(ctx, frameX + 24, frameY + 24, frameW - 48, frameH - 48, 12);
    ctx.fill();

    // Top geometric accent bar & motif determined by id
    ctx.fillStyle = palette.accent;
    roundRect(ctx, frameX + 44, frameY + 46, frameW - 88, 14, 7);
    ctx.fill();

    const variant = project.id % 4;
    if (variant === 1) {
      // SaaS KPI + Sidebar dashboard artwork
      ctx.fillStyle = palette.paper;
      roundRect(ctx, frameX + 44, frameY + 78, 118, 250, 8);
      ctx.fill();
      for (let row = 0; row < 5; row++) {
        ctx.fillStyle = row === 1 ? palette.accent : 'rgba(58,53,80,0.16)';
        roundRect(ctx, frameX + 58, frameY + 98 + row * 38, 90, 16, 4);
        ctx.fill();
      }
      // Metric bars
      for (let bar = 0; bar < 6; bar++) {
        const bh = 60 + ((bar * 37 + project.id * 29) % 130);
        ctx.fillStyle = bar === 4 ? palette.accent : palette.accentSoft;
        roundRect(ctx, frameX + 188 + bar * 42, frameY + 314 - bh, 26, bh, 6);
        ctx.fill();
      }
    } else if (variant === 2) {
      // Bold Kinetic / 3D Archival Ring composition
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(W / 2, frameY + 205, 118, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = palette.accent;
      ctx.beginPath();
      ctx.arc(W / 2 + 24, frameY + 205, 76, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = palette.accentSoft;
      ctx.beginPath();
      ctx.arc(W / 2 - 44, frameY + 188, 42, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant === 3) {
      // Split editorial cards + waveform curve
      ctx.fillStyle = palette.paper;
      roundRect(ctx, frameX + 46, frameY + 80, 185, 118, 10);
      ctx.fill();
      roundRect(ctx, frameX + 246, frameY + 80, 195, 118, 10);
      ctx.fill();

      ctx.fillStyle = palette.accent;
      ctx.font = '600 38px "Oswald", sans-serif';
      ctx.fillText(project.focusTag, frameX + 64, frameY + 145);
      ctx.fillStyle = palette.ink;
      ctx.font = '400 13px "IBM Plex Mono", monospace';
      ctx.fillText(project.focusLabel.slice(0, 22), frameX + 64, frameY + 174);

      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(frameX + 54, frameY + 286);
      ctx.bezierCurveTo(
        frameX + 150,
        frameY + 210,
        frameX + 260,
        frameY + 335,
        frameX + 428,
        frameY + 235
      );
      ctx.stroke();
    } else {
      // Swiss Grid + Typography specimen
      ctx.fillStyle = palette.accent;
      roundRect(ctx, frameX + 44, frameY + 82, 188, 240, 10);
      ctx.fill();
      ctx.fillStyle = palette.surface;
      ctx.font = 'italic 400 72px "Fraunces", Georgia, serif';
      ctx.fillText(project.indexLabel, frameX + 68, frameY + 170);

      ctx.fillStyle = palette.accentSoft;
      roundRect(ctx, frameX + 248, frameY + 82, 192, 112, 10);
      ctx.fill();
      ctx.fillStyle = palette.paper;
      roundRect(ctx, frameX + 248, frameY + 210, 192, 112, 10);
      ctx.fill();
    }
  }

  // Bottom editorial typography block inside poster
  ctx.fillStyle = palette.ink;
  ctx.font = '600 54px "Oswald", "Arial Narrow", sans-serif';
  ctx.fillText(project.title, 40, 566, W - 80);

  ctx.font = 'italic 400 24px "Fraunces", Georgia, serif';
  ctx.fillStyle = 'rgba(58, 53, 80, 0.85)';
  ctx.fillText(project.role, 40, 608, W - 80);

  // Project focus + stack footer
  ctx.fillStyle = 'rgba(58, 53, 80, 0.16)';
  ctx.fillRect(40, 640, W - 80, 1.5);

  ctx.fillStyle = palette.accent;
  ctx.font = '600 28px "Oswald", sans-serif';
  ctx.fillText(project.focusTag, 40, 688);

  ctx.fillStyle = 'rgba(58, 53, 80, 0.65)';
  ctx.font = '400 16px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(project.focusLabel, 40, 718, 255);

  ctx.textAlign = 'right';
  ctx.fillStyle = palette.ink;
  ctx.font = '500 16px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(project.stackLabel, W - 40, 718, 210);
  ctx.textAlign = 'left';

  return c;
}

export function getProjectPosterDataUrl(
  project: Realization,
  videoSnapshot?: HTMLVideoElement | null
): string {
  const cacheKey = `${project.slug}${videoSnapshot ? '-live' : ''}`;
  if (!videoSnapshot && posterDataUrlCache.has(cacheKey)) {
    return posterDataUrlCache.get(cacheKey)!;
  }
  const existingCanvas = posterCanvasCache.get(project.slug) || document.createElement('canvas');
  const canvas = paintProjectPoster(project, existingCanvas, videoSnapshot);
  posterCanvasCache.set(project.slug, canvas);
  const url = canvas.toDataURL('image/png');
  posterDataUrlCache.set(project.slug, url);
  return url;
}

export function createProjectTexture(
  project: Realization,
  anisotropy: number
): { texture: THREE.CanvasTexture; canvas: HTMLCanvasElement } {
  const canvas = paintProjectPoster(project);
  posterCanvasCache.set(project.slug, canvas);
  if (!posterDataUrlCache.has(project.slug)) {
    posterDataUrlCache.set(project.slug, canvas.toDataURL('image/png'));
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return { texture, canvas };
}

const warpCardUrlCache = new Map<string, string>();

export function paintProjectWarpCard(
  project: Realization,
  videoSnapshot?: HTMLVideoElement | null
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 640;
  const ctx = c.getContext('2d')!;
  const W = c.width;
  const H = c.height;
  const { palette } = project;

  // Crisp studio canvas background matching project palette
  ctx.fillStyle = palette.paper;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(16, 16, 24, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 48; x < W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 48; y < H; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // If project has a captured live video frame (Marsal, OrcaDeco, DevConnect), showcase full-bleed inside a clean browser frame
  if (videoSnapshot && videoSnapshot.readyState >= 2 && videoSnapshot.videoWidth > 0) {
    const padX = 36;
    const topBarH = 44;
    const frameY = 34;
    const frameW = W - padX * 2;
    const frameH = H - frameY * 2;

    // Frame drop shadow
    ctx.fillStyle = 'rgba(16, 16, 24, 0.08)';
    roundRect(ctx, padX, frameY + 8, frameW, frameH, 16);
    ctx.fill();

    // Browser chrome container
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, padX, frameY, frameW, frameH, 14);
    ctx.fill();

    // Top bar inside browser chrome
    ctx.fillStyle = palette.paper;
    roundRect(ctx, padX, frameY, frameW, topBarH + 10, 14);
    ctx.fill();
    ctx.fillRect(padX, frameY + 24, frameW, 20);

    // Subtle traffic dots + project domain slug
    ctx.fillStyle = 'rgba(16, 16, 24, 0.16)';
    [0, 1, 2].forEach((dot) => {
      ctx.beginPath();
      ctx.arc(padX + 24 + dot * 16, frameY + 22, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = 'rgba(16, 16, 24, 0.55)';
    ctx.font = '500 13px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${project.slug}.kennethkpn.dev — ${project.stackLabel}`,
      W / 2,
      frameY + 26
    );
    ctx.textAlign = 'left';

    // Clip and cover-fit video snapshot inside browser viewport
    const imgY = frameY + topBarH;
    const imgH = frameH - topBarH;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(padX, imgY);
    ctx.lineTo(padX + frameW, imgY);
    ctx.lineTo(padX + frameW, imgY + imgH - 14);
    ctx.arcTo(padX + frameW, imgY + imgH, padX + frameW - 14, imgY + imgH, 14);
    ctx.lineTo(padX + 14, imgY + imgH);
    ctx.arcTo(padX, imgY + imgH, padX, imgY + imgH - 14, 14);
    ctx.closePath();
    ctx.clip();

    const vw = videoSnapshot.videoWidth;
    const vh = videoSnapshot.videoHeight;
    const scale = Math.max(frameW / vw, imgH / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    ctx.drawImage(videoSnapshot, padX + (frameW - dw) / 2, imgY + (imgH - dh) / 2, dw, dh);
    ctx.restore();

    ctx.strokeStyle = 'rgba(16, 16, 24, 0.14)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, padX, frameY, frameW, frameH, 14);
    ctx.stroke();

    return c;
  }

  // Bespoke high-contrast 3:2 interface art for initial load / non-video projects
  const pad = 42;
  const cardW = W - pad * 2;
  const cardH = H - pad * 2;

  ctx.fillStyle = palette.accentSoft;
  roundRect(ctx, pad, pad, cardW, cardH, 20);
  ctx.fill();

  ctx.fillStyle = palette.surface;
  roundRect(ctx, pad + 26, pad + 26, cardW - 52, cardH - 52, 14);
  ctx.fill();

  // Header metadata row inside 3:2 composition
  ctx.fillStyle = palette.ink;
  ctx.font = '500 16px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(`N° ${project.indexLabel} · ${project.year}`, pad + 56, pad + 72);
  ctx.textAlign = 'right';
  ctx.fillStyle = palette.accent;
  ctx.fillText(project.category.toUpperCase(), W - pad - 56, pad + 72);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(16, 16, 24, 0.12)';
  ctx.fillRect(pad + 56, pad + 90, cardW - 112, 1.5);

  // Left typographic hero inside card
  ctx.fillStyle = palette.ink;
  ctx.font = '700 46px "Oswald", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(project.title, pad + 56, pad + 178, 430);

  ctx.fillStyle = 'rgba(16, 16, 24, 0.72)';
  ctx.font = 'italic 400 22px "Fraunces", Georgia, serif';
  ctx.fillText(project.role, pad + 56, pad + 220, 430);

  // Metric spotlight pill-free stat block
  ctx.fillStyle = palette.accent;
  ctx.font = '600 66px "Oswald", sans-serif';
  ctx.fillText(project.focusTag, pad + 56, pad + 356, 360);

  ctx.fillStyle = 'rgba(16, 16, 24, 0.68)';
  ctx.font = '400 16px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(project.focusLabel, pad + 56, pad + 392, 400);

  // Stack strip at bottom left
  ctx.fillStyle = palette.ink;
  roundRect(ctx, pad + 56, pad + 426, 250, 42, 8);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '500 14px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(project.stackLabel, pad + 74, pad + 452, 214);

  // Right visual composition tailored per project id
  const artX = W - pad - 340;
  const artY = pad + 124;
  const artW = 284;
  const artH = 344;

  ctx.fillStyle = palette.paper;
  roundRect(ctx, artX, artY, artW, artH, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 16, 24, 0.1)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, artX, artY, artW, artH, 14);
  ctx.stroke();

  const variant = project.id % 4;
  if (variant === 0) {
    // Stacked system cards / product preview
    ctx.fillStyle = palette.accent;
    roundRect(ctx, artX + 24, artY + 28, artW - 48, 128, 10);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(project.focusOptions[0] || project.title, artX + 42, artY + 86, artW - 84);
    ctx.font = '400 13px "IBM Plex Mono", monospace';
    ctx.fillText(project.deliveryOptions[0] || project.year, artX + 42, artY + 114, artW - 84);

    ctx.fillStyle = palette.accentSoft;
    roundRect(ctx, artX + 24, artY + 174, artW - 48, 66, 10);
    ctx.fill();
    roundRect(ctx, artX + 24, artY + 256, artW - 48, 60, 10);
    ctx.fill();
  } else if (variant === 1) {
    // Telemetry bars composition
    for (let bar = 0; bar < 5; bar++) {
      const bh = 72 + ((bar * 43 + project.id * 31) % 165);
      ctx.fillStyle = bar === 3 ? palette.accent : palette.accentSoft;
      roundRect(ctx, artX + 28 + bar * 48, artY + 286 - bh, 32, bh, 6);
      ctx.fill();
    }
    ctx.fillStyle = palette.ink;
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText(project.scopeOptions[0] || 'Architecture', artX + 28, artY + 318, artW - 56);
  } else if (variant === 2) {
    // Sculptural circles + wave motif
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(artX + artW / 2, artY + artH / 2 - 12, 92, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(artX + artW / 2 + 18, artY + artH / 2 - 12, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.accentSoft;
    ctx.beginPath();
    ctx.arc(artX + artW / 2 - 42, artY + artH / 2 - 36, 28, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Editorial Swiss grid specimen
    ctx.fillStyle = palette.accent;
    roundRect(ctx, artX + 24, artY + 24, 110, 296, 10);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 400 54px "Fraunces", Georgia, serif';
    ctx.fillText(project.indexLabel, artX + 44, artY + 102);

    ctx.fillStyle = palette.accentSoft;
    roundRect(ctx, artX + 150, artY + 24, 110, 140, 10);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, artX + 150, artY + 180, 110, 140, 10);
    ctx.fill();
  }

  return c;
}

export function getProjectWarpCardDataUrl(
  project: Realization,
  videoSnapshot?: HTMLVideoElement | null
): string {
  const key = `${project.slug}${videoSnapshot ? '-live' : ''}`;
  if (!videoSnapshot && warpCardUrlCache.has(key)) {
    return warpCardUrlCache.get(key)!;
  }
  const canvas = paintProjectWarpCard(project, videoSnapshot);
  const url = canvas.toDataURL('image/png');
  warpCardUrlCache.set(key, url);
  return url;
}
