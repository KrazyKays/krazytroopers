---
name: prototype
description: Construit un prototype jetable pour répondre à UNE question de design (« cette mécanique est-elle fun ? », « quelle disposition d'écran ? »), testable par le propriétaire sur son téléphone. À utiliser quand une idée est incertaine, avant de l'intégrer au vrai jeu.
argument-hint: "<la question à trancher>"
---

Adapté de `prototype` de Matt Pocock (voir `.claude/CREDITS.md`).

Un prototype est du **code jetable qui répond à une question**. La question décide de la forme. Écrire la question en une phrase, visible en haut du prototype.

## Choisir la forme
- **Règle / mécanique** (« ce système de synergies est-il clair ? ») → une page HTML autonome : `public/prototypes/<nom>.html`.
  - La logique dans un seul `<script>` sous forme de module pur (`(etat, action) => etat`, machine à états ou fonctions pures), sans DOM, pour pouvoir la reprendre telle quelle dans `src/game/`.
  - Autour : titre + question, panneau d'état lisible (mots du jeu, pas du JSON), un bouton par action, quelques scénarios guidés (cas normal, cas limite, action qui devrait être interdite).
  - Pas de framework, pas de build, tout dans le fichier. Boutons ≥ 44 px, lisible en portrait.
- **Ressenti / visuel** (« quelle disposition de la préparation du combat ? », « glisser ou toucher pour équiper ? ») → 2 ou 3 variantes **vraiment différentes** (structure, pas couleur) dans le vrai jeu, choisies par `?variant=A|B|C`.
  - Barre de changement de variante en bas, gros boutons ◀ ▶ (pouce), visible uniquement si `?variant` est présent.
  - Aucune trace sans `?variant` : le jeu normal reste intact.

## Règles
- Jetable dès le départ et nommé comme tel. Pas de tests, pas de finition, pas de sauvegarde (l'état reste en mémoire).
- Montrer l'état après chaque action pour que le propriétaire voie ce qui change.
- Le propriétaire teste sur téléphone, donc le prototype doit être en ligne : le livrer avec `/livrer` (les fichiers de `public/` sont publiés tels quels). Lui donner le lien exact (`…/krazytroopers/prototypes/<nom>.html` ou `…/krazytroopers/?variant=B`) et ce qu'il doit regarder.

## Après le verdict
- Noter la question et la réponse dans `docs/DECISIONS.md`.
- Intégrer proprement la solution retenue (logique dans `src/game/` avec tests, cf. skill `tdd`) et **supprimer** le prototype et les variantes perdantes de `main`. L'historique git garde la trace.
