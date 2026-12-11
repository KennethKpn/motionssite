export type SocialId =
  | 'instagram'
  | 'linkedin'
  | 'whatsapp'
  | 'telegram'
  | 'github'
  | 'email';

export interface SocialLinkItem {
  id: SocialId;
  name: string;
  handle: string;
  description: string;
  href: string;
  external: boolean;
  brandColor: string;
}

export const CONTACT_EMAIL = 'kpanoukenneth125@gmail.com';

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@kpnkenneth.studio',
    description: 'Direction artistique & coulisses studio',
    href: 'https://www.instagram.com/kpnkenneth.studio/',
    external: true,
    brandColor: '#E1306C',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: 'Kenneth Kpanou',
    description: 'Parcours, expériences & réseau pro',
    href: 'https://www.linkedin.com/in/kenneth-kpanou-2a216a352/',
    external: true,
    brandColor: '#0A66C2',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    handle: '+229 58 59 36 92',
    description: 'Échange direct & suivi projet rapide',
    href: 'https://wa.me/22958593692?s=p',
    external: true,
    brandColor: '#25D366',
  },
  {
    id: 'telegram',
    name: 'Telegram',
    handle: '+229 01 53 59 42 79',
    description: 'Messagerie instantanée sécurisée',
    href: 'https://t.me/+2290153594279',
    external: true,
    brandColor: '#26A5E4',
  },
  {
    id: 'github',
    name: 'GitHub',
    handle: '@KennethKpn',
    description: 'Dépôts open-source & architectures',
    href: 'https://github.com/KennethKpn',
    external: true,
    brandColor: '#181717',
  },
  {
    id: 'email',
    name: 'Email (Gmail)',
    handle: 'kpanoukenneth125@gmail.com',
    description: 'Cahier des charges, devis & missions',
    href: 'mailto:kpanoukenneth125@gmail.com',
    external: false,
    brandColor: '#EA4335',
  },
];
