# Bons et mauvais tests (Vitest)

Adapté de Matt Pocock (voir `.claude/CREDITS.md`).

## Bon : comportement observable
```ts
test('la première recrue de la partie est toujours Épique', () => {
  const st = createInitialState();
  recruit(st, 'free', mulberry32(1));
  expect(st.soldiers[0].rarity).toBe('epic');
});
```
Interface publique uniquement, décrit le QUOI, une assertion logique.

## Mauvais : détail d'implémentation
```ts
test('recruit appelle weightedPick', () => {
  const spy = vi.spyOn(interne, 'weightedPick');
  recruit(st, 'free');
  expect(spy).toHaveBeenCalled();
});
```
Signaux : mock d'un module interne, nombre ou ordre d'appels, nom qui décrit le COMMENT.

## Mauvais : tautologique
```ts
test("la caserne grandit avec la campagne", () => {
  const st = { ...createInitialState(), campaignLevel: 8 };
  expect(barracksCap(st)).toBe(BARRACKS.filter(([l]) => l <= 8).at(-1)![1]); // recalcule comme le code
});
```
## Bon : attendu indépendant
```ts
test('la caserne offre 8 places après le niveau 8', () => {
  const st = { ...createInitialState(), campaignLevel: 8 };
  expect(barracksCap(st)).toBe(8);
});
```

## Hasard et temps
Injecter un générateur à graine (`mulberry32(42)`) plutôt que `Math.random()` : les fonctions tirant au sort acceptent un `rng` en paramètre, et `simulate(units, seed)` rejoue le même combat pour la même graine.
