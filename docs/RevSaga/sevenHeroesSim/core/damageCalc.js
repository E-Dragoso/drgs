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

  if (abilities.includes("giant_killer")) {
    strength += 5;
    dexterity += 5;
    speed += 5;
  } else if (abilities.includes("all_stats_1")) {
    strength += 1;
    dexterity += 1;
    speed += 1;
  }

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

  let geographyMultiplier = 0;
  if (skillAttr === "冥") {
    if (leylineState === "weak") geographyMultiplier = 0.1;
    if (leylineState === "strong") geographyMultiplier = 0.3;
  }

  let damageMultiplier = 1.0;
  if (abilities.includes("tech_mastery")) damageMultiplier += 0.1;
  if (isFullHp && abilities.includes("fine_attack")) damageMultiplier += 0.2;

  let dmg;
  if (isOverdrive) {
    // 連携時は基本2.0倍＋弱点時はウィークヒッター有効
    if (isWeak && abilities.includes("weak_hitter")) damageMultiplier += 0.2;
    dmg = Math.floor(Math.floor(baseDamage * damageMultiplier * 2.0) * (1 + (geographyMultiplier + formationAttackBonus) / 2));
  } else if (isCritical) {
    // クリティカル発生時は弱点(1.4倍)の代わりに2.0倍で置き換え（弱点同時ならウィークヒッター加算）
    if (isWeak && abilities.includes("weak_hitter")) damageMultiplier += 0.2;
    dmg = Math.floor(Math.floor(baseDamage * damageMultiplier * 2.0) * (1 + geographyMultiplier + formationAttackBonus));
  } else if (isWeak) {
    if (abilities.includes("weak_hitter")) damageMultiplier += 0.2;
    dmg = Math.floor(Math.floor(baseDamage * damageMultiplier * 1.4) * (1 + geographyMultiplier + formationAttackBonus));
  } else {
    dmg = Math.floor(baseDamage * damageMultiplier * (1 + geographyMultiplier + formationAttackBonus));
  }

  const baseMin = rndMin ?? -rnd;
  const dexRatio = Math.min(1, Math.max(0, dexterity * 0.02));
  const randomMin = baseMin + (rnd - baseMin) * dexRatio;
  const rolledPct = randomMin + Math.random() * (rnd - randomMin);
  const finalDmg = Math.floor(dmg * (1 + rolledPct * 0.01)) * count;

  return Math.max(1, finalDmg);
}

export function calculateSpellDamage({
  magic,
  power,
  count = 1,
  rnd = 5,
  enemyDef = 5,
  abilities = [],
  isWeak = false,
  isOverdrive = false,
  isCritical = false,
  isFullHp = false,
  leylineState = "none", // "none" | "weak" | "strong"
  spellAttr = "無"
}) {
  // 術スキルレベルは内部的に10で固定
  const SPELL_LEVEL = 10;

  if (abilities.includes("giant_killer")) {
    magic += 5;
  } else if (abilities.includes("all_stats_1")) {
    magic += 1;
  }

  // 武器技と同様のダメージ基礎式（weaponValに相当する係数を50基準とし、spell.powerで威力スケーリング）
  const attack = (magic * 50 * (SPELL_LEVEL + 3)) / 300;
  const baseDamage = (attack * power * 15) / (enemyDef + 15);

  let geographyMultiplier = 0;
  if (spellAttr === "冥") {
    if (leylineState === "weak") geographyMultiplier = 0.1;
    if (leylineState === "strong") geographyMultiplier = 0.3;
  }

  let damageMultiplier = 1.0;
  if (abilities.includes("tech_mastery")) damageMultiplier += 0.1;
  if (isFullHp && abilities.includes("fine_attack")) damageMultiplier += 0.2;

  let dmg;
  if (isOverdrive) {
    if (isWeak && abilities.includes("weak_hitter")) damageMultiplier += 0.2;
    dmg = Math.floor(Math.floor(baseDamage * damageMultiplier * 2.0) * (1 + geographyMultiplier / 2));
  } else if (isCritical) {
    if (isWeak && abilities.includes("weak_hitter")) damageMultiplier += 0.2;
    dmg = Math.floor(Math.floor(baseDamage * damageMultiplier * 2.0) * (1 + geographyMultiplier));
  } else if (isWeak) {
    if (abilities.includes("weak_hitter")) damageMultiplier += 0.2;
    dmg = Math.floor(Math.floor(baseDamage * damageMultiplier * 1.4) * (1 + geographyMultiplier));
  } else {
    dmg = Math.floor(baseDamage * damageMultiplier * (1 + geographyMultiplier));
  }

  const randomMin = rnd - rnd * 0.02 * Math.max(0, 100 - magic * 2);
  const rolledPct = randomMin + Math.random() * (rnd - randomMin);
  const finalDmg = Math.floor(dmg * (1 + rolledPct * 0.01)) * count;

  return Math.max(1, finalDmg);
}

