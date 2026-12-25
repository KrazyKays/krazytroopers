# Décisions

Une ligne par décision non triviale : `AAAA-MM-JJ — décision — raison`. Les règles de jeu en vigueur sont dans `docs/GDD.md` et l'Aide du jeu ; ce fichier garde l'historique et les raisons.

- 2026-12-25 — Méthode de travail reprise de KrazyKays/krazyspell (commit `35d09a5`) : skills, agents, règle de simplicité, hook, permissions, AGENTS.md, CI et livraison automatique — même façon de travailler sur tous les jeux du propriétaire.
- 2026-12-25 — Oxlint au lieu d'ESLint — typescript-eslint n'accepte pas TypeScript 7 (`typescript <6.1`) et le jeu est déjà en TypeScript 7 ; une seule dépendance suffit.
- 2026-12-25 — Pas de Prettier — il réécrirait 42 fichiers (+7 240 / −1 206 lignes) sans bénéfice pour le jeu ; à réévaluer dans une PR à part si besoin.
- 2026-12-25 — `rules/phaser.md` écartée — le jeu est en DOM/CSS, sans moteur.
- 2026-12-25 — Base Vite relative (`./`) conservée ; Playwright sert le build sous `/krazytroopers/` — le chemin de Pages est testé sans figer le nom du dépôt.
- 2026-12-25 — Budget JS initial fixé à 150 Ko gzip (68 Ko ce jour) — repère pour détecter une dépendance trop lourde, pas une limite technique.
- 2026-12-25 — Clés `localStorage` existantes (`krazy-troopers-*`) inchangées, nouvelles clés préfixées `krazytroopers-` — tous les jeux partagent l'origine krazykays.github.io ; renommer ferait perdre les sauvegardes.
- 2026-12-25 — XP d'un niveau de campagne rejoué : 40 %, l'Aide (qui annonçait 50 %) est alignée sur le jeu — l'équilibrage actuel est conservé.
