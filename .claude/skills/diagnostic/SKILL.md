---
name: diagnostic
description: Méthode de diagnostic pour les bugs difficiles et les baisses de performance (saccades, écran noir, crash sur téléphone). À utiliser quand le propriétaire signale un bug, colle un rapport ?debug=1, ou que quelque chose casse ou rame.
---

Adapté de `diagnosing-bugs` de Matt Pocock (voir `.claude/CREDITS.md`). Ne pas sauter d'étape sans raison explicite.

## 1. Construire une boucle de vérification (l'essentiel)
Avant toute hypothèse : **une commande** qui passe au rouge sur CE bug, déjà lancée au moins une fois. Par ordre de préférence :
1. Test Vitest qui échoue sur la logique de `src/game/`.
2. Test Playwright (profil iPhone/Pixel/desktop) qui reproduit le symptôme : erreur console, élément absent, mauvais état, capture.
3. Mesure de perf scriptée : FPS ou durée de frame relevés par Playwright, `performance.now()`.
4. Rejeu : fichier de sauvegarde (Options → Exporter) ou séquence d'entrées enregistrée, rejoués isolément.
5. Bissection : `git bisect run <commande>` si le bug est apparu entre deux versions.

La boucle doit être : **rouge sur le symptôme exact**, **déterministe** (graine du hasard : `mulberry32` de `src/game/rng.ts`), **rapide** (secondes), **lançable sans humain**.

Si c'est impossible (bug visible seulement sur son téléphone) : le dire, lister ce qui a été tenté, et lui demander, en étapes simples, de reproduire avec `?debug=1` puis de coller le rapport (bouton « Copier le rapport »). Pas d'hypothèse sans boucle.

## 2. Reproduire et réduire
Vérifier que la boucle montre le symptôme décrit par le propriétaire (pas un bug voisin). Réduire au plus petit scénario encore rouge, en retirant un élément à la fois.

## 3. Hypothèses
3 à 5 hypothèses classées, chacune réfutable : « si X est la cause, changer Y fait disparaître le bug ».

## 4. Instrumenter
Une sonde par prédiction, une variable à la fois. Logs préfixés `[DEBUG-xxxx]` pour les retirer d'un seul grep. Perf : mesurer d'abord, corriger ensuite.

## 5. Corriger + test de non-régression
Test qui échoue d'abord (skill `tdd`), puis correction, puis relancer la boucle d'origine. Si aucun bon point d'entrée de test n'existe, le noter : c'est un problème d'architecture à signaler.

## 6. Nettoyer
Plus de reproduction, test vert, aucun `[DEBUG-` restant, prototypes de debug supprimés. La cause trouvée figure dans le message de commit / la PR.
