function applyGiantOrAllStatsBonus(values, abilities) {
  if (abilities.includes("giant_killer")) {
    for (const key of Object.keys(values)) {
      values[key] += 5;
    }
  } if (abilities.includes("all_stats_1")) {
    for (const key of Object.keys(values)) {
      values[key] += 1;
    }
  }
}

function getGeographyMultiplier(attr, leylineState, attrMatchesWholeValue = false) {
  const hasDarkAttr = attrMatchesWholeValue
    ? attr === "冥"
    : attr?.includes("冥");
  if (!hasDarkAttr) return 0;
  if (leylineState === "weak") return 0.1;
  if (leylineState === "strong") return 0.3;
  return 0;
}

function getDamageMultiplier({ abilities, isFullHp, isWeak }) {
  let damageMultiplier = 1.0;
  if (abilities.includes("tech_mastery")) damageMultiplier += 0.1;
  if (isFullHp && abilities.includes("fine_attack")) damageMultiplier += 0.2;
  if (isWeak && abilities.includes("weak_hitter")) damageMultiplier += 0.2;
  return damageMultiplier;
}

function getTypeMultiplier({ isWeak, isOverdrive, isCritical }) {
  return (isOverdrive || isCritical) ? 2.0 : (isWeak ? 1.4 : 1.0);
}

function applyRandomDamage({ dmg, count, rnd, rndMin, statValue }) {
  const baseMin = rndMin ?? -rnd;
  const statRatio = Math.min(1, Math.max(0, statValue * 0.02));
  const randomMin = baseMin + (rnd - baseMin) * statRatio;
  const rolledPct = randomMin + Math.random() * (rnd - randomMin);
  const finalDmg = Math.floor(dmg * (1 + rolledPct * 0.01)) * count;
  return Math.max(0, finalDmg);
}

export function calculateWeaponDamage({
  weaponType = "大剣",
  strength,
  dexterity,
  speed = 0,
  weaponVal,
  power,
  count = 1,
  level = 50,
  rnd = 5,
  rndMin = null,
  enemyDef = 5,
  abilities = [],
  formationAttackBonus = 0,
  isWeak = false,
  isOverdrive = false,
  isCritical = false,
  isFullHp = false,
  isSpellTech = false,
  leylineState = "none", // "none" | "weak" | "strong"
  skillAttr = "無",
  reduceDef = false
}) {
  if (reduceDef) {
    enemyDef = Math.max(0, enemyDef - 5);
  }

  // 体術は術法技(isSpellTech)の場合のみ装備性能アップ有効、それ以外の武器は常時有効
  if (abilities.includes("equip_up")) {
    if (weaponType === "体術") {
      if (isSpellTech) {
        weaponVal = Math.round(70 * 1.1);
      }
    } else {
      weaponVal = Math.round(weaponVal * 1.1);
    }
  }

  const weaponStats = { strength, dexterity, speed };
  applyGiantOrAllStatsBonus(weaponStats, abilities);
  strength = weaponStats.strength;
  dexterity = weaponStats.dexterity;
  speed = weaponStats.speed;

  // 体術の武器攻撃力相当値を算出
  if (weaponType === "体術") {
    if (isSpellTech) {
      if (!abilities.includes("equip_up")) {
        weaponVal = 70;
      }
    } else {
      weaponVal = level < 10
        ? Math.floor(level * 0.5) + 10
        : Math.min(level + 5, Math.floor(level * 0.5) + 20, Math.floor(level * 0.2) + 35);
    }
  }

  // 基礎能力：体術は腕力×0.7＋行動速度×0.5(上限30)、小剣・弓は器用さ、それ以外は腕力
  let baseStat;
  if (weaponType === "体術") {
    const safeSpeed = Math.max(0, speed);
    baseStat = Math.floor(strength * 0.7) + Math.min(Math.floor(safeSpeed * 0.5), 30);
  } else if (weaponType === "小剣" || weaponType === "弓") {
    baseStat = dexterity;
  } else {
    baseStat = strength;
  }

  const attack = (baseStat * weaponVal * (level + 3)) / 300;
  const baseDamage = (attack * power * 15) / (enemyDef + 15);

  const geographyMultiplier = getGeographyMultiplier(skillAttr, leylineState, true);
  const damageMultiplier = getDamageMultiplier({ abilities, isFullHp, isWeak });

  // 連携・クリティカルは2.0倍（連携時は弱点でも基本2.0倍のまま）、通常弱点は1.4倍
  const typeMultiplier = getTypeMultiplier({ isWeak, isOverdrive, isCritical });
  const envMultiplier = 1 + geographyMultiplier + formationAttackBonus;
  const dmg = Math.floor(baseDamage * damageMultiplier * typeMultiplier * envMultiplier);
  return applyRandomDamage({ dmg, count, rnd, rndMin, statValue: dexterity });
}

export function calculateSpellDamage({
  magic,
  power,
  count = 1,
  rnd = 5,
  rndMin = null,
  enemyDef = 5,
  abilities = [],
  isWeak = false,
  isOverdrive = false,
  isCritical = false,
  isFullHp = false,
  leylineState = "none", // "none" | "weak" | "strong"
  spellAttr = "無"
}) {
  // 術スキルレベルは内部的に10で固定（Lv10時の武器攻撃力相当値は15）
  const SPELL_LEVEL = 10;
  const SPELL_WEAPON_VAL = 15;

  const spellStats = { magic };
  applyGiantOrAllStatsBonus(spellStats, abilities);
  magic = spellStats.magic;

  const attack = (magic * SPELL_WEAPON_VAL * (SPELL_LEVEL + 3)) / 300;
  const baseDamage = (attack * power * 15) / (enemyDef + 15);

  const geographyMultiplier = getGeographyMultiplier(spellAttr, leylineState);
  const damageMultiplier = getDamageMultiplier({ abilities, isFullHp, isWeak });
  const typeMultiplier = getTypeMultiplier({ isWeak, isOverdrive, isCritical });
  const envMultiplier = 1 + geographyMultiplier;
  const dmg = Math.floor(baseDamage * damageMultiplier * typeMultiplier * envMultiplier);
  return applyRandomDamage({ dmg, count, rnd, rndMin, statValue: magic });
}