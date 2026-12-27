import { type Page, expect, test } from '@playwright/test';
import { mulberry32 } from '../../src/game/rng';
import { createSoldier } from '../../src/game/roster';
import { createInitialState } from '../../src/game/state';

/** Relève toute erreur console ou exception JS pendant le test. */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/** Partie sans tutoriel : il bloque la navigation libre entre les onglets. */
async function skipTutorial(page: Page): Promise<void> {
  const save = JSON.stringify({ ...createInitialState(), tutorial: null });
  await page.addInitScript((s) => localStorage.setItem('krazy-troopers-save-v1', s), save);
}

test('une nouvelle partie démarre sur le tutoriel, sans erreur console', async ({ page }, info) => {
  const errors = watchErrors(page);
  await page.goto('./');
  await expect(page.getByText('Bienvenue, commandant !')).toBeVisible();
  await expect(page.locator('#debug')).toHaveCount(0);
  await page.screenshot({ path: `test-results/captures/${info.project.name}-accueil.png` });
  expect(errors).toEqual([]);
});

test('chaque onglet s’ouvre sans erreur et les Options affichent la version', async ({ page }, info) => {
  const errors = watchErrors(page);
  await skipTutorial(page);
  await page.goto('./');
  for (const tab of ['QG', 'Combat', 'Soldats', 'Armes', 'Tirages', 'Aide', 'Options']) {
    await page.locator('.nav-item', { hasText: tab }).click();
    await expect(page.getByRole('heading', { level: 1, name: tab })).toBeVisible();
  }
  const version = page.getByText(/^Version [0-9a-f]{7}$/);
  await version.scrollIntoViewIfNeeded();
  await expect(version).toBeInViewport();
  await page.screenshot({ path: `test-results/captures/${info.project.name}-options.png` });
  expect(errors).toEqual([]);
});

test('?debug=1 affiche les erreurs et copie le rapport, même pendant le tutoriel', async ({ page, context }, info) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./?debug=1');
  await expect(page.locator('#debug')).toContainText('FPS');
  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error('erreur de test');
    });
  });
  await expect(page.locator('#debug')).toContainText('erreur de test');
  await page.getByRole('button', { name: 'Copier le rapport' }).click();
  await expect(page.getByRole('button', { name: 'Copié !' })).toBeVisible();
  const report = await page.evaluate(() => navigator.clipboard.readText());
  expect(report).toMatch(/^Krazy Troopers [0-9a-f]{7}\nAppareil : .+\nÉcran : \d+×\d+ @[\d.]+x\nErreurs \(1\) :\n- .*erreur de test/);
  await page.screenshot({ path: `test-results/captures/${info.project.name}-debug.png` });
});

test('une défaite rapporte de l’XP et mène au conseil le plus utile', async ({ page }, info) => {
  const errors = watchErrors(page);
  // Trois recrues à mains nues au niveau 4, avec la bonne tactique, une quatrième place libre et de quoi recruter
  const st = { ...createInitialState(), tutorial: null, campaignLevel: 3, tactic: 'assault' as const, gold: 200, freePulls: 0, weapons: [] };
  const rng = mulberry32(1);
  for (let i = 0; i < 3; i++) st.soldiers.push(createSoldier(st, 'common', rng));
  await page.addInitScript((s) => localStorage.setItem('krazy-troopers-save-v1', s), JSON.stringify(st));
  await page.goto('./');
  await page.locator('.nav-item', { hasText: 'Combat' }).click();
  await page.getByRole('button', { name: 'Lancer le niveau 4' }).click();
  await page.getByRole('button', { name: 'Passer' }).click();
  await expect(page.getByRole('heading', { name: 'Défaite' })).toBeVisible();
  await expect(page.getByText(/^✨ \+\d+ XP pour l’escouade$/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Rejouer le niveau 4' })).toBeVisible();
  const advice = page.getByRole('button', { name: 'Recruter un soldat' });
  await advice.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `test-results/captures/${info.project.name}-defaite.png` });
  await advice.click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tirages' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('l’escouade est reprise au retour dans le jeu et s’équipe en un geste', async ({ page }, info) => {
  const errors = watchErrors(page);
  const st = { ...createInitialState(), tutorial: null, campaignLevel: 2, weapons: ['rifle', 'smg', 'shotgun'].map((defId) => ({ uid: defId, defId })) };
  const rng = mulberry32(1);
  for (let i = 0; i < 4; i++) st.soldiers.push(createSoldier(st, 'common', rng));
  // L'escouade enregistrée n'est pas celle que « Auto » choisirait
  st.squad = st.soldiers.slice(1).map((s) => s.id);
  await page.addInitScript((s) => localStorage.setItem('krazy-troopers-save-v1', s), JSON.stringify(st));
  await page.goto('./');
  await page.locator('.nav-item', { hasText: 'Combat' }).click();
  const names = page.locator('.slot-name');
  await expect(names).toHaveText(st.soldiers.slice(1).map((s) => s.name.split(' ')[0]));
  await expect(page.getByText(/mains nues/).first()).toBeAttached();
  await page.getByRole('button', { name: 'Équiper au mieux' }).click();
  await expect(page.getByText('3 armes changées dans l’escouade.')).toBeVisible();
  await expect(page.locator('.slot-sub', { hasText: 'mains nues' })).toHaveCount(0);
  await page.screenshot({ path: `test-results/captures/${info.project.name}-preparation.png`, fullPage: true });
  // Un soldat retiré laisse une case « + » qui se complète d'un toucher
  await page.locator('.slot').first().click();
  await page.locator('.slot.empty').click();
  await expect(page.locator('.slot.empty')).toHaveCount(0);
  // Une composition non encore lancée survit à un détour par l'entraînement
  const composed = await names.allTextContents();
  await page.locator('.mode-tab', { hasText: 'Entraînement' }).click();
  await page.locator('.slot').first().click();
  await page.locator('.mode-tab', { hasText: 'Campagne' }).click();
  await expect(names).toHaveText(composed);
  expect(errors).toEqual([]);
});

test('le style de l’armée s’affiche et la défaite conseille la bonne tactique', async ({ page }, info) => {
  const errors = watchErrors(page);
  // Niveau 9, troupe d'élite : trois recrues à mains nues perdent à coup sûr, places restantes sans remplaçant
  const st = { ...createInitialState(), tutorial: null, campaignLevel: 8, gold: 0, freePulls: 0, weapons: [] };
  const rng = mulberry32(1);
  for (let i = 0; i < 3; i++) st.soldiers.push(createSoldier(st, 'common', rng));
  await page.addInitScript((s) => localStorage.setItem('krazy-troopers-save-v1', s), JSON.stringify(st));
  await page.goto('./');
  await page.locator('.nav-item', { hasText: 'Combat' }).click();
  await expect(page.getByText('Craint 🎯 Chasse aux blessés')).toBeVisible();
  await expect(page.locator('.tactic', { hasText: 'Bonus ici' })).toContainText('Chasse aux blessés');
  await page.screenshot({ path: `test-results/captures/${info.project.name}-tactique.png`, fullPage: true });
  await page.getByRole('button', { name: 'Lancer le niveau 9' }).click();
  await page.getByRole('button', { name: 'Passer' }).click();
  // Nouveau niveau perdu : il faut d'abord désigner le soldat perdu
  await page.locator('.battle-overlay .loss-choice').first().click();
  await page.locator('.battle-overlay .btn-danger').click();
  await page.getByRole('button', { name: 'Passer en Chasse aux blessés' }).click();
  await expect(page.locator('.tactic.active')).toContainText('Chasse aux blessés');
  expect(errors).toEqual([]);
});

test('après une victoire, un nouveau style d’armée passe par la préparation', async ({ page }) => {
  const errors = watchErrors(page);
  // Niveau 3 (Ruée) gagné d'avance ; le niveau 4 (Ligne de tir) craint une autre tactique
  const st = { ...createInitialState(), tutorial: null, campaignLevel: 2, tactic: 'bulwark' as const, weapons: ['a', 'b', 'c'].map((uid) => ({ uid, defId: 'rifle' })) };
  const rng = mulberry32(1);
  for (const w of st.weapons) st.soldiers.push({ ...createSoldier(st, 'common', rng), level: 20, weaponUid: w.uid });
  await page.addInitScript((s) => localStorage.setItem('krazy-troopers-save-v1', s), JSON.stringify(st));
  await page.goto('./');
  await page.locator('.nav-item', { hasText: 'Combat' }).click();
  await page.getByRole('button', { name: 'Lancer le niveau 3' }).click();
  await page.getByRole('button', { name: 'Passer' }).click();
  await page.getByRole('button', { name: 'Préparer le niveau 4' }).click();
  await expect(page.locator('.battle-overlay')).toHaveCount(0);
  await expect(page.locator('.doctrine')).toContainText('Ligne de tir');
  await expect(page.locator('.doctrine')).toBeInViewport();
  await page.locator('.tactic', { hasText: 'Assaut' }).click();
  await expect(page.locator('.tactic.active')).toContainText('Assaut');
  expect(errors).toEqual([]);
});
