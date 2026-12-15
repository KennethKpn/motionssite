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

Le formulaire transmet les demandes à une fonction serveur `/api/contact`, qui envoie le message avec l'API transactionnelle Brevo. Le destinataire reste l'adresse `CONTACT_EMAIL` définie dans `src/data/socials.ts`. L'adresse saisie par le visiteur est utilisée comme adresse de réponse, pas comme expéditeur.

Pour activer l'envoi sur Vercel, configurer les variables suivantes dans les paramètres du projet, pour chaque environnement où le formulaire doit fonctionner :

- `BREVO_API_KEY` : clé API Brevo, uniquement côté serveur.
- `BREVO_SENDER_EMAIL` : adresse d'expéditeur active et autorisée dans Brevo.
- `BREVO_SENDER_NAME` : nom affiché comme expéditeur (facultatif).

Ne jamais préfixer ces secrets par `VITE_` et ne jamais les committer. Le fichier `.env.example` documente les noms attendus sans contenir de secrets. Tant que la clé et l'expéditeur ne sont pas configurés, le formulaire indique qu'il n'est pas encore activé et affiche le moyen de contact direct.

La fonction valide les champs, limite les longueurs, échappe le HTML du message, vérifie l'origine de la requête et inclut un champ honeypot simple contre les robots. En complément, une règle WAF Vercel appliquée au projet limite `POST /api/contact` à 5 requêtes par adresse IP sur une fenêtre fixe de 10 minutes. Au-delà, Vercel renvoie `429 Too Many Requests` avant l'exécution de la fonction, et le formulaire invite le visiteur à patienter. La règle est configurée dans Vercel (pas dans le dépôt) ; sur l'offre Hobby, le compteur est par IP, donc plusieurs personnes derrière la même adresse publique partagent la même limite.

## Déploiement

Le frontend reste une application Vite statique, avec les fonctions serveur définies dans le dossier `api/`. Vercel doit déployer ces fonctions en même temps que le frontend. Les variables et secrets doivent être ajoutés dans les paramètres Vercel du projet, jamais dans le code versionné.
