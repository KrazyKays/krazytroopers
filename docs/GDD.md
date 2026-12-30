# Krazy Troopers — Game Design Document

Source de vérité du game design (cf. AGENTS.md §1). **Première version, déduite du code le 2026-12-25** (commit `56a3fa8`) : elle décrit ce que le jeu fait, pas ce que le propriétaire voulait. Les intentions inconnues sont au §10, à compléter via `/grilling`. Règles détaillées pour le joueur : Aide du jeu (`src/ui/wiki.ts`). Valeurs chiffrées : constantes de `src/game/`, qui font foi en cas d'écart.

## 1. Le jeu en bref
Recruter des soldats par tirages, choisir leurs améliorations, les équiper, puis les envoyer dans des combats qui se jouent seuls pour gagner XP, or et armes. Interface et textes en français, ton humoristique (Capitaine Moustache, Maréchal Bedaine). Navigateur, mobile et ordinateur.

## 2. Boucle de jeu
1. **Tirages** : recruter des soldats (or ou tirages gratuits), acheter des armes.
2. **Préparation** : améliorations, arme, position de chaque soldat, tactique de l'escouade. Un verdict (Danger, Risqué, Faisable, Aisé), issu de combats simulés, annonce les chances.
   La dernière escouade est mémorisée et « Équiper au mieux » propose un équipement correct en un geste ; composer soi-même reste nettement plus fort.
3. **Combat** automatique, à vitesse réglable (x0,5 à x4).
4. **Récompenses** : XP, or, butin, étoiles, puis déblocage de nouvelles mécaniques.

Un tutoriel guide la première partie, du premier tirage à la première victoire. Le QG propose ensuite toujours une « prochaine étape ».

## 3. Soldats
- Rareté : Commun, Rare, Épique, Légendaire (62 / 28 / 8 / 2 %). Première recrue toujours Épique ; Épique ou mieux garanti d'ici 20 tirages.
- Un trait de personnalité par soldat : petit bonus, parfois un défaut, et des répliques en combat.
- Niveau 1 à 30 ; 7 emplacements d'amélioration (niveaux 1, 3, 6, 10, 15, 20, 25), un choix parmi 3 à chaque fois.
- Au niveau 30 : titre de Légende, puis Légion d'honneur répétable (retour au niveau 1 en gardant ses améliorations, avec 3 emplacements de plus).
- La caserne passe de 4 à 30 places avec la campagne ; l'escouade engagée, de 3 à 6.
- **Mort** : une défaite coûte un seul soldat, choisi par le joueur parmi les tombés. Aucune mort sur les 5 premiers niveaux, les niveaux déjà conquis, l'entraînement, la simulation et la Tour. En Chair à canon, tous les soldats engagés sont perdus.

## 4. Armes
- Familles : mêlée, tir, précision, explosifs, bouclier, soin. Certaines combinaisons activent des synergies.
- Une cinquième rareté, Mythique, réservée aux armes : forgée ou gagnée dans la Tour, avec un effet unique.
- Préfixes aléatoires, forge (3 armes → 1 de rareté supérieure), atelier (+1 à +10, consomme une arme dès +5).

## 5. Combat
- Arène vue de côté, simulation à pas fixe de 0,1 s, 120 s au maximum (au-delà : défaite). Résultat déterminé par une graine, calculé avant l'affichage.
- Chaque soldat vise l'ennemi le plus proche ; tactique et position modifient ce comportement.
- En campagne, dès le niveau 3, chaque armée a un style visible avant le combat, qui craint une tactique : Ruée → Rempart, Ligne de tir → Assaut, Troupe d'élite (et tous les boss) → Chasse aux blessés. La bonne tactique donne +8 % PV et dégâts (`COUNTER_BONUS`), un peu plus d'un niveau de soldat ; les autres ne sont pas pénalisées.
- Ennemis : troupes de plus en plus variées, élites à affixe, boss tous les 5 niveaux.
- La force ennemie suit l'équipement attendu du joueur, qui monte progressivement jusqu'au niveau 14 (`FULL_GEAR_LEVEL`).
- Du niveau 15 au 20, elle monte moins vite, au rythme réel des soldats (`SLOW_PACE`), puis reprend sa pente.
- Un niveau de boss a le même budget de force que ses voisins : le boss prend sa part de l’armée, il ne s’y ajoute pas.
- Les niveaux 12, 13, 15 (boss), 16, 24, 28 et 30 (boss) ont un budget réduit de 8 %, 6 %, 4 %, 10 %, 13 %, 4 % et 5 % (`EASED_LEVELS`) : leur armée est bien plus dure que sa force calculée.

## 6. Modes
| Mode | Déblocage (niveau de campagne) | Principe |
|---|---|---|
| Campagne | départ | Mode principal, chapitres de 10 niveaux, 1 à 3 étoiles par niveau, sans fin |
| Entraînement | départ | XP sans danger, 3 gratuits par soldat puis payant |
| Simulation | 5 | Test libre, sans gain ni perte |
| Chair à canon | 6 | Sacrifier des soldats contre le Colosse pour avancer la garantie de tirage |
| Défi du jour | 7 | Une tentative par jour, règle spéciale, série de victoires |
| Survie | 13 | Vagues enchaînées, bonus parmi 3 à chaque vague, encaisser ou risquer le pot |
| Tour sans fin | 24 | Étages de plus en plus durs, malédictions cumulées, sans mort |

## 7. Progression
- La campagne débloque une mécanique à la fois (liste `UNLOCKS` de `data.ts`), jusqu'à la Forge mythique au niveau 30.
- L'XP des combats reçoit un supplément qui monte de 0 au niveau 5 à +50 % au niveau 10 (`XP_BOOST`), dans tous les modes ; à l'entraînement, selon le niveau moyen de l'escouade.
- Un niveau de campagne rejoué rapporte 40 % de l'XP de sa première victoire (`REPLAY_XP`).
- Une défaite n'est jamais stérile : l'escouade garde 20 % de l'XP d'une victoire (`DEFEAT_XP`). En campagne et dans la Tour, le bilan propose l'action la plus utile avant de retenter (`advice.ts`).
- Objectifs uniques à réclamer au QG, coffres d'étoiles, jauge de butin.
- Filet de sécurité : 2 tirages offerts à un joueur sans soldat ni or.

## 8. Économie
Une seule monnaie, l'or, et des tirages gratuits. Aucun paiement réel dans le code. Rythme et économie se mesurent avec `npm run playtest`.

## 9. Présentation
- Rendu DOM/CSS : interface claire, soldats et armes dessinés en SVG, icônes en emoji, six décors de campagne (du Bocage paisible à la Forteresse du Maréchal).
- Sons synthétisés pendant les tirages seulement, désactivables. Pas de musique.
- Sauvegarde automatique dans le navigateur, export et import par fichier.

## 10. Points inconnus (à traiter avec `/grilling`)
- Public visé et sensation principale recherchée.
- Durée de session et durée de vie attendues ; rythme souhaité pour atteindre le niveau 30.
- Place de la mort définitive : quelle tension veut-on, et jusqu'où la protéger ?
- Difficulté cible, notamment après le niveau 30.
- Direction artistique : le style actuel est-il définitif ? Des images sont-elles prévues ?
- Son : le combat doit-il rester muet ? Une musique est-elle voulue ?
- Orientation paysage sur téléphone et installation sur l'écran d'accueil : souhaitées ou non ?
- Prochaines fonctionnalités et priorités.
