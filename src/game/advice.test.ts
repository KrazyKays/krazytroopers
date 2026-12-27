import { beforeEach, describe, expect, it } from 'vitest';
import { defeatAdvice } from './advice';
import { MAX_LEVEL, WEAPONS_BY_ID } from './data';
import { GOALS } from './goals';
import { mulberry32 } from './rng';
import { createSoldier } from './roster';
import { createInitialState } from './state';
import type { GameState, Soldier } from './types';

describe('conseil après une défaite', () => {
  let st: GameState;
  let squad: string[];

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
    expect(defeatAdvice(st, squad.slice(0, 2))).toEqual({ id: 'engage' });
  });

  it('signale une arme libre nettement meilleure, et le soldat à qui elle profite le plus', () => {
    const unarmed = st.soldiers[1];
    unarmed.weaponUid = null;
    expect(defeatAdvice(st, squad)).toEqual({ id: 'weapon', soldier: unarmed, weapon: WEAPONS_BY_ID.rifle.name });
  });

  it('ne propose ni une arme plus faible, ni une arme de soin, ni de retirer un bouclier', () => {
    st.weapons.push({ uid: 'faible', defId: 'pistol' }, { uid: 'soin', defId: 'medic' });
    expect(defeatAdvice(st, squad)?.id).toBe('training');
    st.weapons = [{ uid: 'b', defId: 'buckler' }, { uid: 'm', defId: 'shotgun' }];
    for (const s of st.soldiers) s.weaponUid = 'b';
    expect(defeatAdvice(st, squad)?.id).toBe('training');
  });

  it('propose de recruter seulement si une place d’escouade est libre et le tirage payable', () => {
    st.gold = 150;
    expect(defeatAdvice(st, squad)?.id).toBe('training');
    st.campaignLevel = 3;
    expect(defeatAdvice(st, squad)).toEqual({ id: 'recruit' });
    st.gold = 149;
    expect(defeatAdvice(st, squad)?.id).toBe('training');
    st.freePulls = 1;
    expect(defeatAdvice(st, squad)).toEqual({ id: 'recruit' });
  });

  it('rappelle une récompense à réclamer, puis une arme à acheter', () => {
    st.stats.won = 1;
    expect(defeatAdvice(st, squad)).toEqual({ id: 'goal' });
    st.stats.won = 0;
    st.campaignLevel = 4;
    squad.push(addSoldier(null).id);
    st.gold = 120;
    expect(defeatAdvice(st, squad)).toEqual({ id: 'armory' });
  });

  it('sinon, renvoie à l’entraînement gratuit, puis à un niveau déjà conquis sous celui perdu', () => {
    expect(defeatAdvice(st, squad, 3)).toEqual({ id: 'training' });
    for (const s of st.soldiers) s.trainingsLeft = 0;
    expect(defeatAdvice(st, squad, 3)).toEqual({ id: 'replay', level: 2 });
    expect(defeatAdvice(st, squad, 2)).toEqual({ id: 'replay', level: 1 });
    expect(defeatAdvice(st, squad, 1)).toBeNull();
  });

  it('ne conseille pas de gagner de l’XP à une escouade au niveau maximum', () => {
    for (const s of st.soldiers) s.level = MAX_LEVEL;
    st.claimedGoals = GOALS.map((g) => g.id);
    expect(defeatAdvice(st, squad)).toBeNull();
  });
});
