---
name: livrer
description: Livre le travail en cours jusqu'au site en ligne (vérifications, PR, merge sur main, déploiement GitHub Pages, contrôle en ligne, rapport). À lancer à la fin de chaque développement demandé par le propriétaire (livraison automatique, AGENTS.md §10), ou quand il tape /livrer.
argument-hint: "[résumé de ce qui est livré]"
---

# Livrer

Le propriétaire a autorisé une fois pour toutes la livraison automatique à la fin de chaque développement qu'il a demandé (AGENTS.md §10), ou il tape `/livrer` : c'est son autorisation de merger sur `main` et de déployer. Il ne va ni sur GitHub ni dans le code : tout se fait ici, et il ne reçoit que le rapport final.
Dépôt : `KrazyKays/krazytroopers`. Site : `https://krazykays.github.io/krazytroopers/`. Résumé fourni : `$ARGUMENTS`.

Interdits, quoi qu'il arrive : pousser directement sur `main`, `push --force`, désactiver ou sauter un test pour passer au vert, merger un autre PR que celui de cette livraison.

## 0. Prérequis
- `package.json`, `package-lock.json` et `.github/workflows/deploy.yml` existent. Sinon : arrêter et le dire.
- Rien à livrer (aucun changement par rapport à `origin/main`) : le dire et s'arrêter.

## 1. Vérifier en local
- `npm run lint`, `npm test`, `npm run build`, `npm run e2e`. Corriger les échecs (au plus 3 tentatives, sinon s'arrêter et expliquer).
- Taille : JS initial de `dist/` < 150 Ko gzip (`gzip -c fichier | wc -c`). Dépassement = le signaler dans le rapport.
- Captures Playwright iPhone 15 portrait + desktop dans `test-results/livraison/`, les regarder (outil Read) : écran blanc, texte coupé, élément sous l'encoche = à corriger.
- Docs à jour : toute règle de jeu nouvelle ou changée est dans `docs/GDD.md` et dans l'Aide du jeu (`src/ui/wiki.ts`), et chaque décision non triviale a sa ligne dans `docs/DECISIONS.md`.
- Si le diff touche du code : lancer le skill `code-review` (niveau `medium`) sur `origin/main...HEAD` et corriger ce qui est confirmé.

## 2. Pousser et ouvrir la PR
- Commit(s) en français, impératif. Push sur la branche de travail de la session (`git push -u origin <branche>`).
- PR existante pour cette branche ? `gh api "repos/KrazyKays/krazytroopers/pulls?head=KrazyKays:<branche>&state=open"`. Sinon la créer (`gh api repos/KrazyKays/krazytroopers/pulls -X POST -f head=… -f base=main -f title=… -f body=…`), corps en français : ce qui change, ce qui a été vérifié, ce qui ne l'a pas été.

## 3. Attendre la CI de la PR, puis merger
- Le workflow tourne aussi sur la PR (lint, tests, build, e2e, sans déploiement). Run pour le dernier commit poussé : `gh api "repos/KrazyKays/krazytroopers/actions/runs?head_sha=<sha du commit>&event=pull_request"`.
- Attendre la fin avec l'outil Monitor (boucle `until`, intervalle ~20 s, limite 10 min). Échec : lire les logs (comme à l'étape 4), corriger, pousser, réattendre ; au 2e échec, s'arrêter et rapporter. **Jamais de merge sans CI verte.**
- CI verte : `gh api -X PUT repos/KrazyKays/krazytroopers/pulls/<n>/merge -f merge_method=squash`. Noter le `sha` renvoyé (= version qui sera déployée).
- Conflit ou `main` a bougé : `git fetch origin main && git merge --no-edit origin/main`, refaire l'étape 1, pousser, réattendre la CI, réessayer.
- Après le merge, la livraison suivante repart de `origin/main` sur la branche de travail désignée par la session (consignes Git de la session : redémarrer la branche du même nom, ou à défaut une nouvelle branche `claude/<sujet>-<horodatage>`) ; jamais de push forcé sur une branche non mergée.

## 4. Suivre le déploiement
- Run du workflow pour ce sha : `gh api "repos/KrazyKays/krazytroopers/actions/runs?head_sha=<sha>"`.
- Attendre la fin avec l'outil Monitor (boucle `until`, intervalle ~20 s, limite 10 min), pas de `sleep` en avant-plan.
- Échec : lire les jobs (`…/actions/runs/<id>/jobs`) et les logs du job en échec (`…/actions/jobs/<job_id>/logs`), corriger sur une nouvelle branche, puis reprendre à l'étape 1. Au 2e échec : s'arrêter et rapporter.
- Échec dû à la config Pages (« Pages not enabled », source incorrecte) : seul l'humain peut corriger, lui dire en une phrase : *Settings → Pages → Source : GitHub Actions*.

## 5. Contrôler en ligne
- Récupérer `https://krazykays.github.io/krazytroopers/`, puis le JS principal référencé, et y chercher le hash court du sha mergé (la version affichée dans le jeu). Pages peut mettre 1 à 2 min à servir la nouvelle version : réessayer quelques fois.
- Si l'hôte est bloqué par le réseau de la session : le dire, et noter « non vérifié en ligne » dans le rapport.

## 6. Rapport (court, en français, technique si utile)
- ✅/❌ Livré, version `<hash court>`, lien : https://krazykays.github.io/krazytroopers/
- Ce qui a changé (2-3 lignes, du point de vue du joueur).
- À tester sur téléphone : 2 à 5 points concrets (« ouvre le jeu, touche… tu dois voir… »).
- Pas vérifié : liste honnête (Safari iOS réel, son, perf réelle…).
- Si quelque chose bloque : la seule action attendue de l'utilisateur, en une phrase.
