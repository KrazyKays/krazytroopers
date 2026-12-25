---
name: passation
description: Résume la discussion en cours en un document de passation à coller dans une nouvelle session. À lancer quand le propriétaire tape /passation (contexte trop long, changement de sujet).
argument-hint: "[à quoi servira la prochaine session]"
disable-model-invocation: true
---

Adapté de `handoff` de Matt Pocock (voir `.claude/CREDITS.md`).

Les sessions cloud ne partagent pas de fichiers temporaires et la nouvelle session part de `main` : le document est donc donné **dans le chat**, en un seul bloc de code facile à copier sur téléphone. Rien n'est écrit sur disque.

Contenu :
- Date et heure ; prévenir que tout était vrai à ce moment-là et qu'il faut revérifier l'état (branches, PR, déploiement) avant d'agir.
- Objectif de la prochaine session (d'après `$ARGUMENTS` s'il est fourni) et ce qui est fait / en cours / bloqué.
- Décisions prises dans la discussion qui ne sont **pas encore** dans le dépôt. Ce qui est déjà dans `docs/GDD.md`, `docs/DECISIONS.md`, une PR ou un commit est seulement référencé (chemin, numéro de PR), pas recopié.
- Branche ou PR en cours, s'il y en a.
- Skills conseillés pour la suite (`/grilling`, `/prototype`, `/livrer`…).
- Aucune information sensible.

Si des décisions importantes ne sont que dans le chat, proposer d'abord de les écrire dans `docs/DECISIONS.md` ou le GDD : c'est plus fiable qu'une passation.
