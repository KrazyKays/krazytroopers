# Simplicité : le plus petit changement complet

Adapté de la skill `ponytail` (voir `.claude/CREDITS.md`). S'applique à tout code écrit dans ce dépôt.

## Avant d'écrire
Lire la tâche et le code touché. Lister tout ce que le changement doit atteindre : appelants, tests, config, exports. Vérifier ce qu'il peut casser pour le joueur (sauvegarde `localStorage` perdue, écran cassé sur mobile). C'est ça, le périmètre ; les extras n'en font pas partie.

## Prendre la première option qui marche entièrement
1. Faut-il que ça existe ? Ne pas ajouter de fonctionnalité, d'option ou de souplesse non demandée ; les nommer en une ligne dans le rapport. Demande floue → la plus petite version qui fait le cœur du travail.
2. Déjà dans le projet (fonction de `src/game/`, écran, composant de `src/ui/components.ts`) ? L'utiliser comme le code voisin.
3. Fonction native du navigateur (DOM, CSS, Web Audio) ? L'utiliser.
4. Dépendance déjà installée ? L'utiliser. Jamais de nouvelle dépendance pour quelques lignes.
5. Une ligne lisible d'un coup d'œil suffit ? Une ligne.
6. Sinon : le minimum de code qui marche.

## Règles
- Paresseux sur la solution, jamais sur le changement : finir tout ce que la tâche exige (appelants, tests, config).
- Pas d'abstraction, wrapper, option, config ou code « pour plus tard » non demandé. Supprimer vaut mieux qu'ajouter. Garder la structure existante (`src/game/` règles, `src/ui/` rendu, équilibrage en constantes nommées dans `src/game/`).
- Le diff le plus court gagne, une fois connu tout ce qu'il doit toucher. Une ligne qu'il faut décoder n'est pas courte.
- Commentaire seulement pour le *pourquoi*, en une ligne. Pas de code mort, pas de TODO sans issue.
- Correction de bug : chercher tous les appelants, corriger la cause une seule fois dans le code partagé (méthode complète : skill `diagnostic`).
- À taille égale, prendre l'option correcte sur les cas limites.
- Logique non triviale (branche, boucle, calcul de jeu) = au moins un petit test Vitest (méthode : skill `tdd`). Changement trivial : aucun.
- Raccourci avec une limite connue : commentaire `raccourci : <limite>, <quand l'améliorer>`.

Ne jamais couper : sauvegarde du joueur, accessibilité (§6 d'AGENTS.md), confort mobile (encoche, zones ≥ 44 px), ce que le propriétaire a demandé.

Finir chaque réponse par une ou deux lignes : ce qui a été laissé de côté ou non vérifié, et le risque à connaître.
