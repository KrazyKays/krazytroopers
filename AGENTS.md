# AGENTS.md — Krazy Troopers

Jeu web statique, développé et déployé **uniquement par des agents IA**. Ce fichier fait foi : le lire avant toute tâche, le mettre à jour quand une décision change.

## 1. Vision du jeu
- Concept, boucle de gameplay, règles → **`docs/GDD.md`** (source de vérité game design). Sa première version décrit seulement ce que montre le code : les intentions manquantes y sont listées, à compléter avec le propriétaire via `/grilling`.
- Toute nouvelle mécanique doit servir la boucle principale. En cas de doute : `/prototype` jouable sur téléphone, puis itération.
- Contenu 100 % original (pas de reprise de noms, personnages, assets ou niveaux de jeux existants).
- **Le propriétaire** est développeur : vocabulaire technique bienvenu (sans remplissage). Mais il ne code pas sur ce projet : ne jamais lui demander de modifier du code, de lancer une commande ou d'aller sur GitHub ; les agents décident de l'implémentation et lui soumettent les choix de jeu et les arbitrages qui ont un vrai impact.
- **Mobile d'abord** : le seul testeur est le propriétaire du dépôt, surtout sur téléphone (portrait par défaut). L'ordinateur doit marcher aussi, mais l'arbitrage se fait en faveur du mobile.

## 2. Stack
- **TypeScript strict** + **Vite** (build statique dans `dist/`).
- Rendu : **DOM et CSS natifs**, sans moteur ni framework ; les sons sont synthétisés avec Web Audio. **Aucune dépendance au runtime**.
- Tests : **Vitest** (logique), **Playwright** (smoke test : le jeu se charge sans erreur console). Lint : **Oxlint**. Pas de formateur automatique : suivre le style du code voisin.
- Node **LTS** pour la CI (`.nvmrc`), `engines.node: ">=22.12"` (Node des sessions cloud), gestionnaire **npm**, `package-lock.json` commité.
- Versions au 2026-12-25 (majeures à respecter, `npm view <paquet> version` pour la dernière) :
  | Paquet | Version | Remarque |
  |---|---|---|
  | typescript | ^7.0 | typescript-eslint ne le prend pas en charge, d'où Oxlint |
  | vite | ^8.3 | |
  | vitest | ^5.0 | |
  | @playwright/test | ^1.66 | navigateur : voir §7 |
  | oxlint | ^1.99 | |
  | Node (CI) | 26 (LTS) | |
- Monter une version majeure = une tâche à part, avec une ligne dans `docs/DECISIONS.md`.
- Aucune dépendance sans justification ; pas de backend, pas de clé API, pas de secret dans le code (tout est public).

## 3. Structure
```
src/
  main.ts          # point d'entrée, barre d'onglets
  debug.ts         # mode ?debug=1
  style.css        # tous les styles
  game/            # règles du jeu, sans DOM ; tests à côté (*.test.ts)
    state.ts       # partie en cours, sauvegarde et compatibilité des anciennes sauvegardes
    battle.ts      # simulation d'un combat, déterministe pour une graine donnée
    data.ts        # constantes d'équilibrage générales, armes, améliorations, déblocages
    playtest.ts    # bot qui joue des parties entières (npm run playtest)
  ui/              # écrans et composants (h() de dom.ts, composants partagés dans components.ts)
    wiki.ts        # Aide du jeu : les règles expliquées au joueur
public/            # favicon.svg, publié tel quel
scripts/           # playtest.mjs
tests/e2e/         # Playwright
docs/              # GDD.md, DECISIONS.md, conseils/
.github/workflows/deploy.yml
.claude/           # settings.json (permissions, hooks), rules/, skills/, agents/
```
Équilibrage : `data.ts` pour les valeurs générales ; les valeurs propres à un système restent en constantes nommées dans son fichier de `src/game/` (`enemies.ts`, `squad.ts`, `survival.ts`, `goals.ts`, `traits.ts`, `weapons.ts`…). Jamais dans `src/ui/`.

## 4. Commandes
```bash
npm ci            # installer
npm run dev       # serveur local
npm run build     # tsc --noEmit && vite build → dist/
npm test          # vitest run
npm run e2e       # playwright test --trace off
npm run lint      # oxlint --deny-warnings
npm run playtest -- 3 30   # 3 parties simulées par profil jusqu'au niveau 30 : rythme et économie
```
Avant chaque commit : `lint`, `test`, `build` doivent passer. Pour tout changement d'équilibrage, comparer `playtest` avant et après.

## 5. Déploiement GitHub Pages
- Workflow `.github/workflows/deploy.yml` : sur chaque PR vers `main`, vérifications seules (lint, tests, build, e2e) ; sur push `main` + `workflow_dispatch`, vérifications puis déploiement. **Aucun merge sans CI de la PR verte.**
  Permissions : `contents: read` pour tout le workflow, `pages: write` + `id-token: write` sur le seul job `deploy` ; `concurrency: pages` (un groupe par PR pour les vérifications).
- Utiliser les **dernières versions majeures** des actions officielles (au 2026-12-25 : `checkout@v7`, `setup-node@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`). Vérifier avec `git ls-remote --tags https://github.com/actions/<nom>` (l'API GitHub des autres dépôts n'est pas accessible depuis les sessions cloud).
- Vite : `base: './'` (relative). Pas de chemin absolu (`/image.png`) dans le code : il donnerait une 404 sous `/krazytroopers/`.
- Réglage Pages déjà en place : *Settings → Pages → Source : GitHub Actions*.

## 6. Règles de dev pour les agents
- **Toujours jouable** : chaque commit laisse le jeu lançable. Petits incréments verticaux (une feature complète > trois à moitié).
- Logique dans `src/game/` (sans DOM, testée selon le skill `tdd`), rendu dans `src/ui/`. Exception existante : `state.ts` lit et écrit `localStorage`.
- Toute modification de la partie passe par `mutate()` (ou `commit()`) de `state.ts`, qui sauvegarde et redessine l'écran.
- Hasard : paramètre `rng` ou graine (`mulberry32` de `rng.ts`) pour garder des tests déterministes.
- Une règle changée se met à jour aussi dans l'Aide (`wiki.ts`), qui reprend les constantes du jeu dès que possible.
- Perf : fluide sur mobile milieu de gamme, JS initial < 150 Ko **gzip**.
- Entrées : un seul code pour tactile et souris, clavier en bonus. Zones tactiles ≥ 44 px pour tout nouvel élément, jouable au pouce, aucune info au survol seul.
- Écran : marges `env(safe-area-inset-*)`, préférence `prefers-reduced-motion` respectée.
- Accessibilité minimale : pas d'info portée par la seule couleur, son désactivable.
- Audio : démarrer après la première interaction utilisateur (politique navigateurs).
- **Sauvegarde** : ne jamais perdre une partie existante. Tout champ ajouté à `GameState` reçoit une valeur par défaut dans `parseSave()` (`state.ts`), avec un test sur une ancienne sauvegarde.
- **`localStorage` partagé** : tous les jeux du propriétaire sont sur la même origine (`krazykays.github.io`). Toute nouvelle clé est préfixée `krazytroopers-` ; jamais de `localStorage.clear()`. Clés existantes, à ne pas renommer sans migration : `krazy-troopers-save-v1`, `krazy-troopers-mute`, `krazy-troopers-layout`, `krazy-troopers-tutorial-known`.
- Absents à ce jour, à ne pas supposer présents : `manifest.webmanifest`, `viewport-fit=cover`, pause sur `visibilitychange`. **Pas de service worker** tant qu'il n'est pas demandé (risque de version périmée en cache pendant les tests).
- Simplicité (plus petit changement complet, pas de code mort ni de TODO sans issue, commentaires pour le *pourquoi*) : `.claude/rules/simplicite.md`, toujours chargé.
- Langue : identifiants en anglais, textes du jeu, commentaires et tests en français, comme le code existant.

## 7. Tests par le propriétaire (sur téléphone)
Il n'a pas de console sur téléphone : le jeu doit lui donner les infos lui-même.
- Version (hash court du commit, injecté au build via `define` dans Vite) en bas de l'onglet Options.
- `?debug=1` : version, FPS, erreurs JS (`error` / `unhandledrejection`) affichées à l'écran, bouton « Copier le rapport » (version, user agent, taille d'écran, erreurs) à coller dans le chat.
- Options → Exporter donne le fichier de sauvegarde, utile pour rejouer un bug.
- Playwright avec émulation d'appareils (`iPhone 15`, `Pixel 7`) et un profil desktop.
  - Sessions cloud : **seul Chromium** est installé (`/opt/pw-browsers/chromium`), pas de WebKit, et `npx playwright install` y est inutile. `playwright.config.ts` gère ce cas. En CI : `npx playwright install --with-deps chromium`.
  - `webServer` teste le build de production, servi sous `/krazytroopers/` comme en ligne.
  - Le tutoriel bloque la navigation : pour tester un écran, partir d'une sauvegarde avec `tutorial: null` (voir `tests/e2e/demarrage.spec.ts`).
  - Captures d'écran de vérification dans `test-results/` (ignoré par git).
- Fin de chaque tâche : donner l'URL en ligne, ce qu'il faut tester (2 à 5 points concrets) et ce qui n'a pas été vérifié.

## 8. Sessions cloud (claude.ai/code)
- Conteneur neuf à chaque session : le hook `.claude/hooks/session-start.sh` lance `npm ci`. Ne pas le contourner par un `npm install` qui réécrirait le lockfile.
- Réseau restreint (registres npm, GitHub ; pas de CDN arbitraire) : aucune dépendance chargée depuis un CDN au runtime, tout passe par npm et le bundle.
- Pousser uniquement sur la branche de travail désignée par la session ; jamais sur `main` directement (bloqué par `.claude/settings.json`).
- Le propriétaire ne peut tester sur téléphone qu'après merge sur `main` (un seul site Pages). Donc : PR petites, mergeables vite, et le jeu reste jouable à chaque merge.

## 9. Skills, règles et personas
| Outil | Quand | Déclenchement |
|---|---|---|
| `/grilling` | Écrire/compléter le GDD, clarifier une idée floue avec le propriétaire | demande ou auto |
| `/conseil` | Avis de personas experts sur une décision | demande seulement |
| `/prototype` | Trancher une question de design avant de l'intégrer | demande ou auto |
| `tdd` | Toute logique non triviale de `src/game/` | auto |
| `diagnostic` | Bug signalé, rapport `?debug=1`, lenteur | auto |
| `/livrer` | Mettre en ligne (vérifs → merge → Pages → rapport) | auto à la fin de chaque développement, ou demande |
| `/passation` | Repartir dans une nouvelle session | demande seulement |
| `rules/simplicite.md` | Tout code | toujours |
- Personas de `/conseil` dans `.claude/agents/` : `game-designer`, `ux-mobile`, `tech-lead`, `directeur-artistique`, `joueur-critique` (consultatifs, lecture seule). Un persona demandé qui n'existe pas est créé sur le même modèle. Comptes rendus : `docs/conseils/`.
- Skills intégrés à Claude Code utiles ici : `code-review` (utilisé par `/livrer`), `simplify`, `security-review`.
- Skill tiers : copie adaptée et figée dans le dépôt, lue en entier avant intégration, licence compatible, provenance dans `.claude/CREDITS.md`. Pas de plugin avec hooks ou scripts non lus.

## 10. Workflow Git
- Branche de travail → PR vers `main` → CI de la PR verte → merge = déploiement automatique. Le skill `.claude/skills/livrer/` fait tout ce trajet (vérifs, PR, attente de la CI, merge, suivi du déploiement, contrôle en ligne, rapport). **Livraison automatique** (décidée par le propriétaire le 2026-12-25, à partir du merge de la PR qui installe cette méthode ; celle-ci attend son accord) : à la fin de chaque développement qu'il a demandé, l'agent lance `/livrer` lui-même, sans attendre. Le skill s'arrête sans merger si une vérification échoue (lint, tests, build, e2e, revue de code, captures, CI de la PR, déploiement) et l'agent explique ce qui bloque. Hors de ce cas (travail exploratoire, question, prototype jetable), ne pas merger sans demande explicite.
- Commits courts, en français (`Ajoute le tri des armes`).
- Décision d'architecture ou de design non triviale → une ligne datée dans `docs/DECISIONS.md`.
- Vérifier le jeu en vrai (Playwright / capture d'écran) avant d'annoncer une feature terminée ; signaler honnêtement ce qui n'a pas été testé.

## 11. Definition of Done
1. Conforme au GDD (ou GDD mis à jour).
2. Lint, tests, build verts en CI.
3. Testé par Playwright (mobile + desktop), aucune erreur console.
4. Déployé sur `https://krazykays.github.io/krazytroopers/`, points à tester sur téléphone fournis au propriétaire.
