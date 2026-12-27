import { beforeEach, describe, expect, it } from 'vitest';
import { defeatAdvice } from './advice';
import { MAX_LEVEL } from './data';
import { GOALS } from './goals';
import { doctrineOf } from './enemies';
import { mulberry32 } from './rng';
import { createSoldier } from './roster';
import { createInitialState } from './state';
import type { GameState, Soldier } from './types';

describe('conseil après une défaite', () => {
  let st: GameState;
  let squad: string[];

  /** Conseil avec la bonne tactique déjà choisie, pour observer les suivants. */
  const advise = (ids: string[], level = st.campaignLevel + 1) => {
    st.tactic = doctrineOf(level)?.counter ?? 'balanced';
    return defeatAdvice(st, { mode: 'campaign', squad: ids, level });
  };

  const addSoldier = (defId: string | null): Soldier => {
    const s = createSoldier(st, 'common', mulberry32(st.nextId));
    if (defId) {
      s.weaponUid = `t${st.nextId++}`;
      st.weapons.push({ uid: s.weaponUid, defId });
    }
    st.soldiers.push(s);
    return s;
  };

  // Escouade complète et armée, sans or, tirage ni objectif à réclamer : aucun conseil prioritaire
  beforeEach(() => {
    st = createInitialState();
    st.weapons = [];
    st.gold = 0;
    st.freePulls = 0;
    st.campaignLevel = 2;
    squad = ['rifle', 'rifle', 'rifle'].map((w) => addSoldier(w).id);
  });

  it('propose d’abord d’engager un soldat resté à la caserne', () => {
    st.gold = 1000;
    expect(advise(squad.slice(0, 2))).toEqual({ id: 'engage' });
  });

  it('propose la tactique que craint l’armée perdue, en campagne seulement', () => {
    expect(defeatAdvice(st, { mode: 'campaign', squad, level: 3 })).toEqual({ id: 'tactic', tactic: doctrineOf(3)!.counter });
    expect(defeatAdvice(st, { mode: 'campaign', squad, level: 2 })?.id).not.toBe('tactic');
    expect(defeatAdvice(st, { mode: 'tower', squad })?.id).not.toBe('tactic');
  });

  it('ne propose pas la tactique crainte si elle dessert l’escouade', () => {
    st.campaignLevel = 11;
    st.weapons = [];
    st.soldiers = [];
    squad = ['buckler', 'rifle', 'sniper', 'axe', 'smg'].map((w) => {
      const s = addSoldier(w);
      s.level = 11;
      return s.id;
    });
    st.tactic = 'bulwark';
    expect(doctrineOf(12)!.counter).toBe('assault');
    expect(defeatAdvice(st, { mode: 'campaign', squad, level: 12 })?.id).not.toBe('tactic');
  });

  it('signale une arme libre qui renforcerait l’escouade', () => {
    st.soldiers[1].weaponUid = null;
    expect(advise(squad)).toEqual({ id: 'weapon' });
  });

  it('ne propose ni une arme plus faible, ni une arme de soin, ni de retirer un bouclier', () => {
    st.weapons.push({ uid: 'faible', defId: 'pistol' }, { uid: 'soin', defId: 'medic' });
    expect(advise(squad)?.id).toBe('training');
    st.weapons = [{ uid: 'b', defId: 'buckler' }, { uid: 'm', defId: 'shotgun' }];
    for (const s of st.soldiers) s.weaponUid = 'b';
    expect(advise(squad)?.id).toBe('training');
  });

  it('propose de recruter seulement si une place d’escouade est libre et le tirage payable', () => {
    st.gold = 150;
    expect(advise(squad)?.id).toBe('training');
    st.campaignLevel = 3;
    expect(advise(squad)).toEqual({ id: 'recruit' });
    st.gold = 149;
    expect(advise(squad)?.id).toBe('training');
    st.freePulls = 1;
    expect(advise(squad)).toEqual({ id: 'recruit' });
  });

  it('rappelle une récompense à réclamer, puis une arme à acheter', () => {
    st.stats.won = 1;
    expect(advise(squad)).toEqual({ id: 'goal' });
    st.stats.won = 0;
    st.campaignLevel = 4;
    squad.push(addSoldier(null).id);
    st.gold = 120;
    expect(advise(squad)).toEqual({ id: 'armory' });
  });

  it('sinon, renvoie à l’entraînement gratuit, puis à un niveau déjà conquis sous celui perdu', () => {
    expect(advise(squad, 3)).toEqual({ id: 'training' });
    for (const s of st.soldiers) s.trainingsLeft = 0;
    expect(advise(squad, 3)).toEqual({ id: 'replay', level: 2 });
    expect(advise(squad, 2)).toEqual({ id: 'replay', level: 1 });
    expect(advise(squad, 1)).toBeNull();
  });

  it('ne conseille pas de gagner de l’XP à une escouade au niveau maximum', () => {
    for (const s of st.soldiers) s.level = MAX_LEVEL;
    st.claimedGoals = GOALS.map((g) => g.id);
    expect(advise(squad)).toBeNull();
  });
});
