---
name: grilling
description: Interroge le propriétaire, question par question, jusqu'à une compréhension partagée d'un plan, d'une idée de jeu ou d'une décision (GDD, nouvelle mécanique, refonte). À utiliser quand il demande d'être « cuisiné » / « grillé », pour écrire ou compléter docs/GDD.md, ou avant une grosse feature floue.
argument-hint: "<sujet à creuser>"
---

Adapté de `grilling` de Matt Pocock (voir `.claude/CREDITS.md`).

Interroger le propriétaire sans relâche jusqu'à une compréhension partagée. Représenter le sujet comme un **arbre de décisions** : chaque décision ouvre celles qui en dépendent.

Avancer par **tours**. La **frontière** = toutes les décisions dont les prérequis sont réglés, donc posables maintenant sans deviner. Poser toute la frontière en un tour : numéroter, donner sa réponse recommandée, puis attendre.

Format (il lit sur téléphone : questions courtes, choix concrets ; il est développeur, le vocabulaire technique est permis, mais les questions portent sur ses décisions, pas sur l'implémentation) :

```
❓ **Q1 - <titre>** : <question, avec les options possibles>

➡️ <réponse recommandée et pourquoi, en une phrase>
```

Formuler chaque question pour que « oui » accepte la recommandation. Il peut répondre « Q1 oui, Q2 B, Q3 … ».

Chaque réponse redessine l'arbre : recalculer la frontière et poser le tour suivant. Une question qui dépend d'une autre encore ouverte attend le tour d'après.

Trouver les *faits* est ton travail (code, docs, web), jamais le sien. Les *décisions* sont à lui. Pour un avis d'expert sur une question délicate, proposer `/conseil` plutôt que trancher seul.

C'est fini quand la frontière est vide. Alors : résumer, faire valider, puis seulement écrire le résultat (`docs/GDD.md`, ligne dans `docs/DECISIONS.md`). Rien n'est implémenté sans sa confirmation.
