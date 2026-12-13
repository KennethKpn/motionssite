# Portfolio — KPANOU Kenneth Yissé

Portfolio personnel présentant mon travail en développement Full-Stack, design d'interfaces et expériences web interactives.

## Stack

- React 19, TypeScript et Vite
- Tailwind CSS 4
- GSAP, Motion, Three.js et Web Animations API
- Tests unitaires avec Node.js Test Runner et `tsx`

## Démarrer en local

Prérequis : Node.js compatible avec Vite 8 et npm.

```bash
npm install
npm run dev
```

Vite démarre le serveur de développement sur le port 3000.

## Vérifications

```bash
npm run lint
npm test
npm run build
npm run preview
```

- `lint` exécute la vérification TypeScript.
- `test` exécute les tests des chorégraphies du Hero, de la galerie et de la préparation du formulaire de contact.
- `build` génère la version de production dans `dist/`.

Une GitHub Action lance ces vérifications sur les pushs vers `main` et les pull requests ciblant `main`.

## Contact

Le formulaire prépare un brouillon via le client e-mail du visiteur (`mailto:`). Le site ne transmet pas encore les messages depuis un serveur. Pour un envoi indépendant de la messagerie du visiteur, il faudra connecter un fournisseur d'e-mail transactionnel et stocker ses identifiants côté serveur.

## Déploiement

Le projet est conçu pour être déployé comme une application Vite statique. Les variables et secrets éventuels doivent rester dans l'environnement de déploiement, jamais dans le code versionné.
