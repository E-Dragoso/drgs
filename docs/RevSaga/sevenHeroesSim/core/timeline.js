import { SEVEN_HEROES_DATA, SEVEN_HEROES_CHAIN_ACTIONS } from "../data/enemies.js";

const APPEAR_TURN_SPEED_PENALTY = -5;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function removeRandomElements(arr, count) {
  const copy = [...arr];
  for (let i = 0; i < count && copy.length > 0; i++) {
    copy.splice(randomInt(0, copy.length - 1), 1);
  }
  return copy;
}

function pickRandomElements(arr, count) {
  const copy = [...arr];
  const picked = [];
  for (let i = 0; i < count && copy.length > 0; i++) {
    picked.push(copy.splice(randomInt(0, copy.length - 1), 1)[0]);
  }
  return picked;
}

// 0に近いほど出やすく±4に離れるほど出にくい重み付け乱数
function getWeightedRandomOffset() {
  const pool = [-4, -3, -3, -2, -2, -2, -1, -1, -1, -1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 4];
  return pool[randomInt(0, pool.length - 1)];
}

export function generateTurnTimeline(turn, partyMembers, isFormationActive, useSevenChain = false) {
  const activeActors = [];

  // 1. 味方キャラクター
  for (const member of partyMembers) {
    if (member.isDead || member.isPetrified) continue;

    let effectiveSpeed = member.baseSpeed - member.equipWeight + (member.spdMod?.value || 0);
    if (isFormationActive) {
      effectiveSpeed += member.formationSpeedBonus;
    }

    // 先制判定：瞬速の矢など(nextFirst) / 先手必勝(1T目確定) / クイックターン(毎ターン70%)
    const isFirstStrike = turn === 1 && member.abilities?.includes("first_strike");
    const isQuickTurn = member.abilities?.includes("quick_turn") && Math.random() < 0.7;
    const priorityType = (member.nextFirst || isFirstStrike || isQuickTurn) ? "FIRST" : "NORMAL";

    activeActors.push({
      uid: `${turn}_ally_${member.id}`,
      id: member.id,
      name: member.name,
      side: "ALLY",
      baseSpeed: effectiveSpeed,
      priorityType,
      forcedSkill: null,
      done: false
    });
  }

  // 2. 七英雄の出現・行動リスト作成
  if (turn <= 7) {
    let existingHeroes = SEVEN_HEROES_DATA.filter(h => h.appearTurn < turn);

    if (turn === 4 && existingHeroes.length > 0) {
      existingHeroes = removeRandomElements(existingHeroes, randomInt(0, 1));
    } else if (turn >= 5 && turn <= 7 && existingHeroes.length > 0) {
      existingHeroes = removeRandomElements(existingHeroes, randomInt(1, 2));
    }

    for (const hero of existingHeroes) {
      activeActors.push({
        uid: `${turn}_enemy_${hero.id}`,
        id: hero.id,
        name: hero.name,
        side: "ENEMY",
        baseSpeed: hero.speed,
        priorityType: "NORMAL",
        forcedSkill: null,
        done: false
      });
    }

    const newHero = SEVEN_HEROES_DATA.find(h => h.appearTurn === turn);
    if (newHero) {
      if (newHero.id === "shinagawa") {
        activeActors.push({
          uid: `${turn}_enemy_${newHero.id}`,
          id: newHero.id,
          name: newHero.name,
          side: "ENEMY",
          baseSpeed: newHero.speed,
          priorityType: "LAST",
          forcedSkill: newHero.fixedSkill,
          done: false
        });
      } else {
        activeActors.push({
          uid: `${turn}_enemy_${newHero.id}`,
          id: newHero.id,
          name: newHero.name,
          side: "ENEMY",
          baseSpeed: newHero.speed + APPEAR_TURN_SPEED_PENALTY,
          priorityType: "NORMAL",
          forcedSkill: newHero.fixedSkill,
          done: false
        });
      }
    }
  } else if (turn === 8) {
    const firstStriker = pickRandomElements(SEVEN_HEROES_DATA, 1)[0];
    const remainingHeroes = SEVEN_HEROES_DATA.filter(h => h.id !== firstStriker.id);
    const normalAttackers = pickRandomElements(remainingHeroes, randomInt(2, 3));

    activeActors.push({
      uid: `${turn}_enemy_${firstStriker.id}`,
      id: firstStriker.id,
      name: firstStriker.name,
      side: "ENEMY",
      baseSpeed: firstStriker.speed,
      priorityType: "FIRST",
      forcedSkill: null,
      done: false
    });

    for (const hero of normalAttackers) {
      activeActors.push({
        uid: `${turn}_enemy_${hero.id}`,
        id: hero.id,
        name: hero.name,
        side: "ENEMY",
        baseSpeed: hero.speed,
        priorityType: "NORMAL",
        forcedSkill: null,
        done: false
      });
    }
  } else if (turn === 9) {
    const attackers = pickRandomElements(SEVEN_HEROES_DATA, 4);
    for (const hero of attackers) {
      activeActors.push({
        uid: `${turn}_enemy_${hero.id}`,
        id: hero.id,
        name: hero.name,
        side: "ENEMY",
        baseSpeed: hero.speed,
        priorityType: "NORMAL",
        forcedSkill: null,
        done: false
      });
    }
  } else if (turn >= 10) {
    if (useSevenChain) {
      SEVEN_HEROES_CHAIN_ACTIONS.forEach((step, idx) => {
        const hero = SEVEN_HEROES_DATA.find(h => h.id === step.heroId);
        if (!hero) return;
        activeActors.push({
          uid: `${turn}_enemy_${hero.id}_chain_${idx}`,
          id: hero.id,
          name: hero.name,
          side: "ENEMY",
          baseSpeed: hero.speed + 10,
          priorityType: "FIRST",
          forcedSkill: step.chainDisplayName,
          chainStepIndex: idx,
          done: false
        });
      });
    } else {
      const attackers = pickRandomElements(SEVEN_HEROES_DATA, 4);
      for (const hero of attackers) {
        activeActors.push({
          uid: `${turn}_enemy_${hero.id}`,
          id: hero.id,
          name: hero.name,
          side: "ENEMY",
          baseSpeed: hero.speed,
          priorityType: "NORMAL",
          forcedSkill: null,
          done: false
        });
      }
    }
  }

  return sortTimelineActors(activeActors);
}

export function sortTimelineActors(actors) {
  const PRIORITY_WEIGHT = { FIRST: 1, NORMAL: 2, LAST: 3 };

  const scoredActors = actors.map(actor => ({
    ...actor,
    priorityRank: PRIORITY_WEIGHT[actor.priorityType],
    finalSpeed: actor.baseSpeed + getWeightedRandomOffset(),
    tieBreaker: Math.random()
  }));

  scoredActors.sort((a, b) => {
    if (a.priorityRank !== b.priorityRank) return a.priorityRank - b.priorityRank;
    if (a.chainStepIndex != null && b.chainStepIndex != null) {
      return a.chainStepIndex - b.chainStepIndex;
    }
    if (b.finalSpeed !== a.finalSpeed) return b.finalSpeed - a.finalSpeed;
    return b.tieBreaker - a.tieBreaker;
  });

  return scoredActors;
}
