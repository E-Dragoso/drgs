function getGeographyMultiplier(attr, leylineState, attrMatchesWholeValue = false) {
  const hasDarkAttr = attrMatchesWholeValue
    ? attr === "umbrology"
    : attr?.includes("umbrology");
  if (!hasDarkAttr) return 0;
  if (leylineState === "weak") return 0.1;
  if (leylineState === "strong") return 0.3;
  return 0;
}

function computeFinalDamage(
  baseStat,
  weaponVal,
  level,
  power,
  count,
  rnd,
  rndMin,
  statValue,
  enemyDef,
  abilities,
  formationAttackBonus,
  formationElemAtkBonus,
  isWeak,
  isOverdrive,
  hasUnitedDamageBoost,
  isCritical,
  isFullHp,
  isEnemyLowHp,
  isSpell,
  leylineState,
  attr,
  attrMatchesWholeValue = false
) {
  const attack = (baseStat * weaponVal * (level + 3)) / 300;
  const baseDamage = (attack * power * 15) / (enemyDef + 15);

  const geographyMultiplier = getGeographyMultiplier(attr, leylineState, attrMatchesWholeValue);
  let damageMultiplier = 1.0;
  for (let i = 0; i < abilities.length; i++) {
    const ab = abilities[i];
    if (!isSpell && ab === "tech_mastery") damageMultiplier += 0.1;
    else if (isSpell && ab === "spell_mastery") damageMultiplier += 0.1;
    else if (isFullHp && ab === "full_hp_damage_boost") damageMultiplier += 0.2;
    else if (isWeak && ab === "weak_point_exploiter") damageMultiplier += 0.2;
    else if (isEnemyLowHp && ab === "closer") damageMultiplier += 0.15;
  }
  if (isOverdrive && hasUnitedDamageBoost) damageMultiplier += 0.5;

  const typeMultiplier = (isOverdrive || isCritical) ? 2.0 : (isWeak ? 1.4 : 1.0);
  const envMultiplier = 1 + geographyMultiplier + formationAttackBonus + formationElemAtkBonus;
  const dmg = Math.floor(baseDamage * damageMultiplier * typeMultiplier * envMultiplier);

  const baseMin = rndMin ?? -rnd;
  const statRatio = Math.min(1, Math.max(0, statValue * 0.02));
  const randomMin = baseMin + (rnd - baseMin) * statRatio;
  const rolledPct = randomMin + Math.random() * (rnd - randomMin);
  const finalDmg = Math.floor(dmg * (1 + rolledPct * 0.01)) * count;
  return finalDmg > 0 ? finalDmg : 0;
}

export function calculateWeaponDamage({
  weaponType = "greatsword",
  strength,
  dexterity,
  speed = 0,
  statOverride = null,
  weaponVal,
  power,
  count = 1,
  level = 50,
  rnd = 5,
  rndMin = null,
  enemyDef = 5,
  abilities = [],
  formationAttackBonus = 0,
  formationElemAtkBonus = 0,
  isWeak = false,
  isOverdrive = false,
  hasUnitedDamageBoost = false,
  isCritical = false,
  isFullHp = false,
  hpRatio = 1,
  scaleWithHp = false,
  isEnemyLowHp = false,
  isSpellTech = false,
  leylineState = "none",
  skillAttr = "none",
  reduceDef = false
}) {
  if (reduceDef) {
    enemyDef = Math.max(0, enemyDef - 5);
  }

  if (abilities.includes("gear_performance_boost")) {
    if (weaponType === "martial_arts") {
      if (isSpellTech) weaponVal = Math.round(70 * 1.1);
    } else {
      weaponVal = Math.round(weaponVal * 1.1);
    }
  }

  if (abilities.includes("giant_killer")) {
    strength += 5;
    dexterity += 5;
    speed += 5;
  }
  if (abilities.includes("all_stats_1")) {
    strength += 1;
    dexterity += 1;
    speed += 1;
  }

  if (weaponType === "martial_arts") {
    if (isSpellTech) {
      if (!abilities.includes("gear_performance_boost")) weaponVal = 70;
    } else {
      weaponVal = level < 10
        ? Math.floor(level * 0.5) + 10
        : Math.min(level + 5, Math.floor(level * 0.5) + 20, Math.floor(level * 0.2) + 35);
    }
  }

  let baseStat;
  if (statOverride != null) {
    baseStat = statOverride;
  } else if (weaponType === "martial_arts") {
    const safeSpeed = Math.max(0, speed);
    baseStat = Math.floor(strength * 0.7) + Math.min(Math.floor(safeSpeed * 0.5), 30);
  } else if (weaponType === "shortsword" || weaponType === "bow") {
    baseStat = dexterity;
  } else {
    baseStat = strength;
  }

  const effectivePower = scaleWithHp
    ? Math.max(1, Math.floor(power * (0.5 + 0.5 * Math.max(0, Math.min(1, hpRatio)))))
    : power;

  return computeFinalDamage(
    baseStat,
    weaponVal,
    level,
    effectivePower,
    count,
    rnd,
    rndMin,
    dexterity,
    enemyDef,
    abilities,
    formationAttackBonus,
    formationElemAtkBonus,
    isWeak,
    isOverdrive,
    hasUnitedDamageBoost,
    isCritical,
    isFullHp,
    isEnemyLowHp,
    false,
    leylineState,
    skillAttr,
    true
  );
}

export function calculateSpellDamage({
  magic,
  power,
  count = 1,
  rnd = 5,
  rndMin = null,
  enemyDef = 5,
  abilities = [],
  formationAttackBonus = 0,
  formationElemAtkBonus = 0,
  isWeak = false,
  isOverdrive = false,
  hasUnitedDamageBoost = false,
  isCritical = false,
  isFullHp = false,
  isEnemyLowHp = false,
  leylineState = "none",
  spellAttr = "none"
}) {
  if (abilities.includes("giant_killer")) magic += 5;
  if (abilities.includes("all_stats_1")) magic += 1;

  return computeFinalDamage(
    magic,
    15,
    10,
    power,
    count,
    rnd,
    rndMin,
    magic,
    enemyDef,
    abilities,
    formationAttackBonus,
    formationElemAtkBonus,
    isWeak,
    isOverdrive,
    hasUnitedDamageBoost,
    isCritical,
    isFullHp,
    isEnemyLowHp,
    true,
    leylineState,
    spellAttr,
    false
  );
}

// 回復技・回復術の回復量計算（altoseal準拠）
export function calculateHealAmount({
  magic,
  dexterity = 0,
  statOverride = null,
  effect = 0,
  healPower = 15,
  level = 50,
  rndMin = 0,
  rndMax = 10,
  abilities = [],
  isSpell = true,
  leylineState = "none",
  attr = "none"
}) {
  if (abilities.includes("giant_killer")) {
    magic += 5;
    dexterity += 5;
  }
  if (abilities.includes("all_stats_1")) {
    magic += 1;
    dexterity += 1;
  }

  const refStat = statOverride != null ? statOverride : magic;

  // 基礎回復量（依存ステータス部分 + 効果の最低保証）
  const statHeal = (refStat * healPower * (level + 3)) / 100;
  const baseHeal = statHeal + effect;

  // 補正倍率（回復術の心得は術のみ適用、陣形攻撃補正は乗らない）
  const masteryMult = (isSpell && abilities.includes("healing_spell_mastery")) ? 1.2 : 1.0;
  const geographyMult = getGeographyMultiplier(attr, leylineState, false);
  const totalMult = masteryMult * (1 + geographyMult);

  // 乱数幅（器用さ×2%の割合で下限が上限側へ狭まる）
  const dexRatio = Math.min(1, Math.max(0, dexterity * 0.02));
  const effectiveMin = rndMin + (rndMax - rndMin) * dexRatio;
  const rolledPct = effectiveMin + Math.random() * (rndMax - effectiveMin);

  const finalHeal = Math.floor(baseHeal * totalMult * (1 + rolledPct * 0.01));
  return Math.max(1, finalHeal);
}