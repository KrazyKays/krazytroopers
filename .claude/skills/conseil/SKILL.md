---
name: conseil
description: Réunit un conseil de sous-agents à personas (game designer, UX mobile, tech lead, DA, joueur…) pour éclairer une décision du projet. À lancer seulement quand l'utilisateur demande un conseil.
disable-model-invocation: true
argument-hint: "<question> [avec <persona>, <persona>…]"
---

# Conseil de personas

## 1. Cadrer
- Reformuler la question en une phrase, avec le contexte utile (`docs/GDD.md`, état du jeu, `docs/DECISIONS.md`).
- Membres : ceux que l'utilisateur nomme. Sinon, choisir 3 à 5 personas pertinents dans `.claude/agents/` (game-designer, ux-mobile, tech-lead, directeur-artistique, joueur-critique) et dire lesquels.
- Persona demandé mais inexistant : créer `.claude/agents/<nom>.md` en copiant la structure d'un persona existant (même format de réponse, outils en lecture seule), puis l'utiliser. Il reste disponible pour les conseils suivants.

## 2. Consulter
- Si le jeu tourne déjà et que la question touche à l'expérience (UX, DA, ressenti) : faire d'abord des captures Playwright (iPhone portrait + desktop) dans `test-results/conseil/` et passer leurs chemins aux membres.
- Lancer **tous les membres en parallèle** avec l'outil Agent (`subagent_type` = nom du persona), chacun avec la même question et le même contexte, sans leur montrer les avis des autres (pour éviter qu'ils s'alignent).
- Si les avis s'opposent sur un point décisif : un seul tour de réplique, où chaque membre concerné reçoit les arguments adverses.

## 3. Synthétiser (dans le chat, court)
- Accords, désaccords et arbitrage proposé.
- 1 à 3 recommandations classées par impact / effort.
- La décision revient à l'utilisateur : ne rien implémenter avant sa validation.

## 4. Archiver
- `docs/conseils/AAAA-MM-JJ-<sujet>.md` : question, membres, avis bruts, synthèse.
- Après décision : une ligne dans `docs/DECISIONS.md`, et mise à jour du GDD si besoin.
