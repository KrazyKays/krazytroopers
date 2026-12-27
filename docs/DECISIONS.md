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
- 2026-12-25 — Montée en force des ennemis étalée jusqu'au niveau 14 au lieu de 11 — le niveau 5 demandait 22 à 30 combats au bot (médianes par profil), 3 à 10 désormais ; écartés : boss 5 affaibli (déplace le mur aux niveaux 7-8) et XP de rejeu à 60 % (peu d'effet). Pics restants aux niveaux 8, 15, 16 et 19.
- 2026-12-25 — Force ennemie ralentie du niveau 15 au 20 et Tireur d'élite compté 30 % plus dangereux dans le budget — niveaux 15, 16 et 19 : 60 combats cumulés en moyenne au bot, 43 désormais (48 parties), surtout au 16 (24 → 13) ; écartés : corriger ces trois niveaux à la main (déplace le mur au 17), Tireur d'élite à +50 % (idem). Mur restant au boss 30.
- 2026-12-26 — Porte-étendard compté 2,5 au lieu de 1,5 dans le budget (son aura renforce toute l'armée ; poids juste mesuré : 2 à 2,5) et surcoût de 5 % des niveaux de boss supprimé — boss 30 : 89 combats en moyenne au bot, 31 désormais (32 parties) ; écartés : Porte-étendard à 3,5 (fausse les autres armées), pente ralentie jusqu'au 26 (niveaux 21 à 29 déjà faciles).
- 2026-12-27 — Défaite : 20 % de l'XP pour toute l'escouade (avant : 0 pour les soldats tombés, 40 % pour ceux restés debout) et conseil avec bouton sur le bilan ; une défaite sur un niveau neuf n'est plus comptée comme un niveau rejoué — un débutant simulé qui ne fait que rejouer restait bloqué au niveau 4 après 40 combats dans 155 parties sur 300, 5 désormais, 0 s'il suit les conseils ; 20 % reste sous les 40 % d'un niveau rejoué pour ne pas rendre l'échec volontaire rentable.
