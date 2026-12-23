import { SEVEN_HEROES_DATA, SEVEN_HEROES_CHAIN_ACTIONS, BOSS_CORE_HERO } from "../data/enemies.js";

const APPEAR_TURN_SPEED_PENALTY = -5;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 配列から指定個数をランダムに抽出・除外する共通関数
function extractRandomElements(arr, count) {
  const remaining = [...arr];
  const extracted = [];
  for (let i = 0; i < count && remaining.length > 0; i++) {
    extracted.push(remaining.splice(randomInt(0, remaining.length - 1), 1)[0]);
  }
  return { remaining, extracted };
}

export function getWeightedRandomOffset() {
  const pool = [-4, -3, -3, -2, -2, -2, -1, -1, -1, -1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 4];
  return pool[randomInt(0, pool.length - 1)];
}

export function generateTurnTimeline(
  turn,
  partyMembers,
  isFormationActive,
  useSevenChain = false,
  sevenChainUsed = false,
  formation = null,
  quickTimeActive = false,
  enemySpdMod = 0
) {
  const activeActors = [];
  const globalEffect = isFormationActive ? formation?.globalEffect : null;
  const fixedOrderList = globalEffect === "fixed_order"
    ? (formation?.actionOrder || [])
    : null;

  // 1. 味方キャラクター
  for (const member of partyMembers) {
    if (member.isDead || member.isPetrified) continue;

    let effectiveSpeed = member.baseSpeed - member.equipWeight + (member.spdMod?.value || 0);
    if (isFormationActive) {
      effectiveSpeed += member.formationSpeedBonus;
    }

    const isFirstStrike = turn === 1 && member.abilities?.includes("first_strike");
    const isQuickTurn = member.abilities?.includes("quick_turn") && Math.random() < 0.7;
    const hasPersonalFirst = Boolean(member.nextFirst || isFirstStrike || isQuickTurn || quickTimeActive);

    let priorityType = "NORMAL";
    if (hasPersonalFirst || globalEffect === "attacks_first") {
      priorityType = "FIRST";
    } else if (globalEffect === "attacks_last") {
      priorityType = "LAST";
    }

    const posNumber = (member.slotIndex ?? 0) + 1;
    const fixedOrderRank = (fixedOrderList && !hasPersonalFirst)
      ? fixedOrderList.indexOf(posNumber)
      : -1;

    activeActors.push({
      uid: `${turn}_ally_${member.id}`,
      id: member.id,
      name: member.name,
      side: "ALLY",
      baseSpeed: Math.max(0, effectiveSpeed),
      priorityType,
      fixedOrderRank,
      done: false
    });
  }

  // 2. 七英雄の出現・行動リスト作成
  const appendRandomRegularHeroes = () => {
    const candidatePool = sevenChainUsed
      ? SEVEN_HEROES_DATA
      : [...SEVEN_HEROES_DATA, BOSS_CORE_HERO];
    const { extracted: attackers } = extractRandomElements(candidatePool, 4);
    for (const hero of attackers) {
      activeActors.push({
        uid: `${turn}_enemy_${hero.id}`,
        id: hero.id,
        name: hero.name,
        side: "ENEMY",
        baseSpeed: Math.max(1, hero.speed + enemySpdMod),
        priorityType: "NORMAL",
        forcedSkill: null,
        done: false
      });
    }
  };

  if (turn <= 7) {
    let existingHeroes = SEVEN_HEROES_DATA.filter(h => h.appearTurn < turn);

    if (turn === 4 && existingHeroes.length > 0) {
      existingHeroes = extractRandomElements(existingHeroes, randomInt(0, 1)).remaining;
    } else if (turn >= 5 && turn <= 7 && existingHeroes.length > 0) {
      existingHeroes = extractRandomElements(existingHeroes, randomInt(1, 2)).remaining;
    }

    for (const hero of existingHeroes) {
      activeActors.push({
        uid: `${turn}_enemy_${hero.id}`,
        id: hero.id,
        name: hero.name,
        side: "ENEMY",
        baseSpeed: Math.max(1, hero.speed + enemySpdMod),
        priorityType: "NORMAL",
        forcedSkill: null,
        done: false
      });
    }

    const newHero = SEVEN_HEROES_DATA.find(h => h.appearTurn === turn);
    if (newHero) {
      if (newHero.id === "shinagawa") {
        activeActors.push({
          uid: `${turn}_enemy_shinagawa_0`,
          id: "shinagawa",
          name: "品川",
          side: "ENEMY",
          baseSpeed: newHero.speed,
          priorityType: "LAST",
          forcedSkill: "アビスゲート",
          appearStepIndex: 0,
          done: false
        });
        activeActors.push({
          uid: `${turn}_enemy_core_1`,
          id: BOSS_CORE_HERO.id,
          name: BOSS_CORE_HERO.name,
          side: "ENEMY",
          baseSpeed: BOSS_CORE_HERO.speed,
          priorityType: "LAST",
          forcedSkill: BOSS_CORE_HERO.actions[0].name,
          appearStepIndex: 1,
          done: false
        });
      } else {
        activeActors.push({
          uid: `${turn}_enemy_${newHero.id}`,
          id: newHero.id,
          name: newHero.name,
          side: "ENEMY",
          baseSpeed: Math.max(1, newHero.speed + APPEAR_TURN_SPEED_PENALTY + enemySpdMod),
          priorityType: "NORMAL",
          forcedSkill: newHero.fixedSkill,
          done: false
        });
      }
    }
  } else if (turn >= 10 && useSevenChain) {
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
    appendRandomRegularHeroes();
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
  const fixedActors = scoredActors.filter(a => a.side === "ALLY" && a.fixedOrderRank >= 0);
  if (fixedActors.length > 0) {
    const groupSpeed = fixedActors.reduce((sum, a) => sum + a.finalSpeed, 0) / fixedActors.length;
    const groupTieBreaker = Math.random();
    for (const a of fixedActors) {
      a.finalSpeed = groupSpeed;
      a.tieBreaker = groupTieBreaker;
    }
  }
  scoredActors.sort((a, b) => {
    if (a.priorityRank !== b.priorityRank) return a.priorityRank - b.priorityRank;
    if (a.chainStepIndex != null && b.chainStepIndex != null) {
      return a.chainStepIndex - b.chainStepIndex;
    }
    if (a.appearStepIndex != null && b.appearStepIndex != null) {
      return a.appearStepIndex - b.appearStepIndex;
    }
    if (a.side === "ALLY" && b.side === "ALLY" && a.fixedOrderRank >= 0 && b.fixedOrderRank >= 0) {
      return a.fixedOrderRank - b.fixedOrderRank;
    }
    if (b.finalSpeed !== a.finalSpeed) return b.finalSpeed - a.finalSpeed;
    return b.tieBreaker - a.tieBreaker;
  });
  return scoredActors;
}