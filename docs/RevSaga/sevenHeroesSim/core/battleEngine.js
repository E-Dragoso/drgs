import {
  ORIGINAL_BOSS_DATA,
  SEVEN_HEROES_DATA,
  SEVEN_HEROES_CHAIN_ACTIONS,
  BOSS_CORE_HERO,
  BOSS_CORE_ACTIONS,
  getEnemyAttackPower
} from "../data/enemies.js";
import { generateTurnTimeline, getWeightedRandomOffset } from "./timeline.js";
import { calculateWeaponDamage, calculateSpellDamage, calculateHealAmount } from "./damageCalc.js";
import { WEAPON_SKILLS, EVASIONS, getEvasionSparkRate } from "../data/skills.js";

// =========================================================================
// 定数定義
// =========================================================================

const EMPTY_SEGMENTS = Object.freeze([]);
const TWO_HANDED_WEAPONS = ["greatsword", "spear", "bow", "martial_arts"];

const SLASH_ATTACK_KEYS = new Set([
  "stun_slash", "double_cut", "cross_cut", "mince", "fillet", "slice",
  "mach_blade", "prism_blade", "vacuum_slash", "mirage_blade", "still_blade",
  "swarm", "moonfall_slash", "moonfall_slash_gs", "prominence_slash",
  "windwolf_blade", "dragonfang_blade", "fujin_sword", "cyclone", "lightning_slash",
  "rosario_impale", "hard_slash", "blunt_strike", "smash", "vertical_strike",
  "swallow_reversal", "waterfowl_blade", "empty_blade", "flowing_slash",
  "still_stream", "scattered_petals", "dark_blade", "exorcism_blade",
  "jolting_slash", "dancing_sword", "pesticide_blade", "killing_blade",
  "lunar_blade", "surging_slice", "life_sprinkler",
  "カマイタチ", "月影", "流し斬り", "水鳥剣", "つむじ風", "終わりなき人形劇"
]);

const MISSILE_ATTACK_KEYS = new Set([
  "whirlwind", "moonfall_slash", "moonfall_slash_gs", "swarm", "cyclone",
  "skewer", "snake_shot", "id_break", "rapid_volley", "twin_arrows",
  "beast_slayer", "falling_phoenix", "instant_shot", "rain_of_arrows",
  "shadow_shot", "barrage_shot", "izuna", "execution_arrows", "starlight_arrows",
  "ki_blast", "crescent_kick", "blades_of_wind",
  "つむじ風", "落月破斬", "スウォーム", "カマイタチ", "くし刺し",
  "スネークショット", "気弾", "カポエラキック", "ウインドカッター",
  "ボーンダート", "毒針", "ブレードネット", "アローレイン", "バラージシュート"
]);

const BLESSING_DEFINITIONS = Object.freeze([
  { attr: "pyrology", ability: "pyrology_blessing", icon: "🔥", name: "火神の恩寵" },
  { attr: "hydrology", ability: "hydrology_blessing", icon: "💧", name: "水神の恩寵" },
  { attr: "terrology", ability: "terrology_blessing", icon: "🌍", name: "地神の恩寵" },
  { attr: "aerology", ability: "aerology_blessing", icon: "🌪️", name: "風神の恩寵" },
  { attr: "umbrology", ability: "umbrology_blessing", icon: "🌑", name: "冥神の恩寵" }
]);

const STAT_DEFINITIONS = Object.freeze({
  str: { key: "strMod", prop: "str", label: "腕力", minVal: 1 },
  dex: { key: "dexMod", prop: "dex", label: "器用さ", minVal: 1 },
  mag: { key: "magMod", prop: "mag", label: "魔力", minVal: 1 },
  vit: { key: "vitMod", prop: "vit", label: "体力", minVal: 0 },
  spd: { key: "spdMod", prop: "baseSpeed", label: "素早さ", minVal: 0 }
});

const STATUS_LABELS = Object.freeze({
  poison: "毒",
  paralyze: "麻痺",
  charm_male: "魅了",
  charm: "魅了",
  confuse: "混乱",
  berserk: "狂戦士",
  blind: "暗闇",
  sleep: "眠り",
  puppet_target: "狙われ",
  marionette_controlled: "操られ"
});

const MENTAL_STATUSES = Object.freeze(["charm", "charm_male", "confuse", "berserk"]);
const PHYSICAL_STATUSES = Object.freeze(["poison", "blind", "paralyze", "sleep"]);

const SHADOW_COPYABLE_SPELL_TYPES = new Set([
  "magic_dmg", "magic_heal", "magic_heal_all", "magic_cure",
  "buff_str", "buff_ryuumyaku", "buff_spd",
  "buff_water_dance", "buff_air_screen", "buff_shield_kongou",
  "buff_self_burning", "buff_sword_barrier", "buff_missile_guard"
]);

const SPELL_CREATED_WEAPONS = Object.freeze({
  buff_equip_fuujinken: {
    id: "fujin_blade",
    name: "風神剣",
    icon: "🌪️",
    weaponType: "sword",
    skillIds: ["fujin_sword", "lightning_slash", "cyclone"],
    statMode: "mag", // 魔力依存・武器攻撃力70
    isSpellTech: true
  },
  buff_heat_hand: {
    id: "heat_hand",
    name: "ヒートハンド",
    icon: "🔥",
    weaponType: "martial_arts",
    skillIds: ["heat_hand_atk", "salamander_claw", "red_drake_wave"],
    statMode: "str_spd", // 腕力+速度依存・武器攻撃力70（damageCalcの標準体術式）
    isSpellTech: true
  },
  buff_claw_extend: {
    id: "claw_extend",
    name: "クロウエクステンド",
    icon: "🌑",
    weaponType: "martial_arts",
    skillIds: ["claw_attack", "hells_fury"],
    statMode: "mag_spd", // 魔力+速度依存・武器攻撃力70
    isSpellTech: true
  }
});

// =========================================================================
// モジュール共通ヘルパー
// =========================================================================

/**
 * 属性情報（配列・単一文字列・attrs/attr プロパティを持つオブジェクト）を文字列配列に正規化する
 */
function normalizeAttrs(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  if (typeof input === "string") return [input];
  if (Array.isArray(input.attrs)) return input.attrs;
  return input.attr ? [input.attr] : [];
}

/**
 * 陣形・アビリティを考慮した最終的な標的率（重み）を算出する共通関数
 * （battleEngine.js の抽選と app.js のプレビュー表示の両方で使用）
 */
export function calculateAggroWeights(pool, formationSlots, isFormationActive, { assumeProvokeActive = false } = {}) {
  const baseWeights = pool.map(m => {
    const slot = formationSlots?.[m.slotIndex];
    return (isFormationActive && slot) ? slot.aggro : 0.2;
  });
  const totalBase = baseWeights.reduce((a, b) => a + b, 0);

  const checkProvoke = (m) =>
    m.abilities.includes("provoke") && (assumeProvokeActive || Boolean(m.counterStance) || m.isDefending);

  const flags = pool.map(m => ({
    hasAggro: m.abilities.includes("aggro_up"),
    hasProvoke: checkProvoke(m)
  }));

  const otherScale = flags.reduce((acc, { hasAggro, hasProvoke }) => {
    if (hasAggro && hasProvoke) return acc * 0.5 * 0.8;
    if (hasProvoke) return acc * 0.5;
    if (hasAggro) return acc * 0.8;
    return acc;
  }, 1);

  const absorbShares = flags.map(({ hasAggro, hasProvoke }) => {
    if (hasAggro && hasProvoke) return 5 / 9;
    if (hasProvoke) return 0.5;
    if (hasAggro) return 0.2;
    return 0;
  });
  const totalAbsorbShare = absorbShares.reduce((a, b) => a + b, 0);

  return pool.map((m, i) => {
    if (m.abilities.includes("hide_stance")) return 0;
    const normBase = totalBase > 0 ? baseWeights[i] / totalBase : 1 / pool.length;
    let weight;
    if (absorbShares[i] > 0) {
      const otherPool = Math.max(0, 1 - normBase);
      const absorbed = otherPool * (1 - otherScale) * (absorbShares[i] / totalAbsorbShare);
      weight = normBase + absorbed;
    } else {
      weight = normBase * otherScale;
    }
    if (m.abilities.includes("aggro_down")) {
      weight *= 0.5;
    }
    return weight;
  });
}

// =========================================================================
// バトルエンジン本体
// =========================================================================

export class BattleEngine {
  /**
   * パーティと陣形を受け取り、バトル状態および初期タイムラインを構築する
   */
  constructor(partyMembers, formation, { silent = false } = {}) {
    this.silent = Boolean(silent);
    this.party = partyMembers;
    this.partyMap = new Map();
    for (const m of this.party) {
      this.partyMap.set(m.id, m);
      m._abilitySet = new Set(m.abilities || []);
      if (m._abilitySet.has("phoenix_blessing")) {
        m.hasReviver = true;
      }
    }
    this.formation = formation;
    this.turn = 1;
    this.enemyHp = ORIGINAL_BOSS_DATA.maxHp;
    this.enemyMaxHp = ORIGINAL_BOSS_DATA.maxHp;
    this.enemyDef = ORIGINAL_BOSS_DATA.def;
    this.enemyDebuffs = {
      physAtk: { rate: 0, turns: 0 },
      magAtk: { rate: 0, turns: 0 },
      def: { value: 0, turns: 0 },
      spd: { value: 0, turns: 0 }
    };
    this.appearedHeroIds = new Set();
    this.leyline = "weak";
    this.leylineUpgradeChance = 0.2;
    this.odUsedCount = 0;
    this.logs = [];
    this.recentHits = [];
    this.recentHeals = [];
    this.recentDefenses = [];
    this.recentEnemyHit = null;
    this.recentEnemyHeal = 0;
    this.pendingEnemyAction = null;
    this.soulStealEvadedOnce = false;
    this.sevenChainTriggered = false;
    this.isAbyssGateOpened = false;
    this.pendingBarrierChange = false;
    this.status = "ONGOING";
    this.initialEquippedEvasions = new Set(
      partyMembers.flatMap(m => m.evasions || [])
    );
    this.quickTimeTurns = 0;
    this.delayedActions = [];
    this.currentTimeline = this.buildTurnTimeline(1);
    this.nextTimeline = this.buildTurnTimeline(2);
    if (!this.silent) this.log(`${this.turn}ターン目`);
    const hasOdCharger = partyMembers.some(m => m._abilitySet.has("united_attack_charger"));
    this.odGauge = Math.min(100, 100 + (hasOdCharger ? 50 : 0));
  }

  // -----------------------------------------------------------------------
  // ログ・基礎状態判定
  // -----------------------------------------------------------------------

  /**
   * バトルログに1行追記する
   */
  log(msg) {
    if (this.silent) return;
    this.logs.push(msg);
  }

  /**
   * 直前のバトルログ末尾にテキストを連結する（敵の宣言行に対象一覧を追記する用途）
   */
  appendToLastLog(suffix) {
    if (this.silent) return;
    if (this.logs.length > 0) {
      this.logs[this.logs.length - 1] += ` ${suffix}`;
      this.lastEnemyActionLog = this.logs[this.logs.length - 1];
    } else {
      this.log(suffix);
      this.lastEnemyActionLog = suffix;
    }
  }

  /**
   * 陣形効果が有効かどうか（戦闘不能・石化中のメンバーがいなければ有効）
   */
  isFormationActive() {
    return this.party.every(m => !m.isDead && !m.isPetrified);
  }

  /**
   * タイムライン生成・参加から除外すべき状態（死亡・石化・LP0）かを判定する
   */
  isTimelineIncapacitated(member) {
    return !member || member.isDead || member.isPetrified || member.lp <= 0;
  }

  /**
   * 敵HPが30%以下（瀕死状態）かどうかを判定する
   */
  isEnemyLowHp() {
    return this.enemyHp > 0 && this.enemyHp <= this.enemyMaxHp * 0.3;
  }

  /**
   * 現在ターンの七英雄の弱点配列を返す（8ターン目以降は弱点切替）
   */
  getWeaknesses() {
    return this.turn <= 7
      ? ORIGINAL_BOSS_DATA.weaknesses.turn1to7
      : ORIGINAL_BOSS_DATA.weaknesses.turn8plus;
  }

  /**
   * 現ターンの未行動アクターから先頭の1人を返す
   */
  getNextActor() {
    return this.currentTimeline.find(a => !a.done) || null;
  }

  /**
   * 10ターン目以降かつHP40%以下で未発動なら、敵7連携を発動すべきかを判定する
   */
  shouldUseSevenChain(turnNumber) {
    if (turnNumber < 10 || this.sevenChainTriggered) return false;
    return this.enemyHp <= this.enemyMaxHp * 0.4;
  }

  /**
   * 指定ターンのタイムラインを生成する
   */
  buildTurnTimeline(turnNumber) {
    const activeParty = this.party.filter(m => !this.isTimelineIncapacitated(m));
    const useChain = this.shouldUseSevenChain(turnNumber);
    const isQuickTimeForTurn = turnNumber === this.turn
      ? this.quickTimeTurns > 0
      : this.quickTimeTurns > 1;
    return generateTurnTimeline(
      turnNumber,
      activeParty,
      this.isFormationActive(),
      useChain,
      this.sevenChainTriggered,
      this.formation,
      isQuickTimeForTurn,
      this.enemyDebuffs?.spd?.value || 0
    );
  }

  /**
   * 次ターンのタイムラインを最新状態（蘇生・戦闘不能・7連携条件）で再生成する
   */
  refreshNextTimeline() {
    this.nextTimeline = this.buildTurnTimeline(this.turn + 1);
  }

  /**
   * 敵HP変化時に、次ターンが7連携条件を跨いだかを確認してタイムラインを更新する
   */
  onEnemyHpChanged() {
    if (this.enemyHp <= 0 || this.status !== "ONGOING") return;
    const nextTurn = this.turn + 1;
    if (nextTurn < 10) return;

    const shouldChain = this.shouldUseSevenChain(nextTurn);
    const hasChainNow = this.nextTimeline.some(a => a.chainStepIndex != null);
    if (shouldChain !== hasChainNow) {
      this.refreshNextTimeline();
    }
  }

  /**
   * 敵HPが0以下になった場合に勝利状態へ遷移させる
   */
  checkVictory() {
    if (this.enemyHp <= 0) {
      this.enemyHp = 0;
      this.status = "WIN";
      this.log("🎉 七英雄との戦いにピリオドを打つ！");
    }
  }

  /**
   * 味方全員が戦闘不能または石化している場合に敗北状態へ遷移させる
   */
  checkWipeout() {
    if (this.status !== "ONGOING") return true;
    if (this.party.every(m => m.isDead || m.isPetrified)) {
      this.status = "LOSE";
      this.log("❌ パーティが全滅した……敗北！");
      return true;
    }
    return false;
  }

  // -----------------------------------------------------------------------
  // 攻撃種別・弱点・BPコスト・陣形補正
  // -----------------------------------------------------------------------

  /**
   * 斬撃ダメージとして扱う攻撃（ソードバリア無効対象）かどうかを判定する
   */
  isSlashAttack(action, actionKeys = []) {
    if (action?.damageType === "slash" || action?.weaponType === "sword" || action?.weaponType === "greatsword") {
      return true;
    }
    return actionKeys.some(k => SLASH_ATTACK_KEYS.has(k));
  }

  /**
   * 射撃ダメージとして扱う攻撃（ミサイルガード無効対象）かどうかを判定する
   */
  isMissileAttack(action, actionKeys = []) {
    if (action?.damageType === "missile" || action?.weaponType === "bow") {
      return action.id !== "stunner" && action.name !== "影ぬい" && action.id !== "lifesteal" && action.name !== "ライフスティール";
    }
    return actionKeys.some(k => MISSILE_ATTACK_KEYS.has(k));
  }

  /**
   * 指定キー群が現在の弱点に一致するか（または「すべてに弱点」アビリティ所持）を判定する
   */
  hasWeaknessMatch(member, keys) {
    const weaknesses = this.getWeaknesses();
    return this.hasAbility(member, "all_weak") || keys.some(k => k && weaknesses.includes(k));
  }

  hasAbility(member, abilityId) {
    if (!member) return false;
    return member._abilitySet ? member._abilitySet.has(abilityId) : Boolean(member.abilities?.includes(abilityId));
  }

  getMemberById(id) {
    return this.partyMap ? this.partyMap.get(id) : this.party.find(m => m.id === id);
  }

  /**
   * 武器技・通常攻撃が弱点に該当するかを判定する
   */
  isSkillWeak(member, weaponType, attr) {
    return this.hasWeaknessMatch(member, [weaponType, attr]);
  }

  /**
   * 術攻撃が弱点に該当するかを判定する
   */
  isSpellWeak(member, spellAttrs) {
    return this.hasWeaknessMatch(member, spellAttrs);
  }

  /**
   * 使用技が参照する武器スロット（メイン/サブ）と武器パラメータを返す
   */
  getSkillWeaponParams(member, skill) {
    if (skill.isArmorSkill) {
      return {
        isSecondWeapon: false,
        weaponSlot: 1,
        weaponType: "martial_arts",
        weaponAtk: 0,
        skillLevel: member.skillLevel
      };
    }
    const isSecondWeapon = skill.weaponSlot === 2;
    return {
      isSecondWeapon,
      weaponSlot: isSecondWeapon ? 2 : 1,
      weaponType: skill.skillWeaponType || (isSecondWeapon ? member.weapon2Type : member.weaponType),
      weaponAtk: isSecondWeapon ? (member.weapon2Atk || 0) : member.weaponAtk,
      skillLevel: isSecondWeapon ? (member.weapon2SkillLevel || 10) : member.skillLevel
    };
  }

  /**
   * 技の最終ヒット数（ヨーヨーのスキルレベル依存含む）を返す
   */
  getSkillHitCount(skill, skillLevel) {
    if (!skill?.multiHitByLevel) return skill?.count || 1;
    if (skillLevel >= 35) return 4;
    if (skillLevel >= 25) return 3;
    if (skillLevel >= 15) return 2;
    return 1;
  }

  /**
   * BP節約アビリティを適用した消費BPを算出する共通ヘルパー
   */
  getActionBpCost(member, action, abilityId) {
    const baseBp = action?.bp || 0;
    if (baseBp <= 0) return 0;
    return member?.abilities?.includes(abilityId)
      ? Math.floor(baseBp * 0.8)
      : baseBp;
  }

  /**
   * 武器技の消費BPを算出する（app.js からも参照）
   */
  getSkillBpCost(member, skill) {
    return this.getActionBpCost(member, skill, "tech_bp_saver");
  }

  /**
   * 術の消費BPを算出する（app.js からも参照）
   */
  getSpellBpCost(member, spell) {
    return this.getActionBpCost(member, spell, "spell_bp_saver");
  }

  /**
   * 陣形スロットによる物理攻撃力補正（近接・遠距離含む）を返す
   */
  getFormationAttackBonus(member, skillRange) {
    if (!this.isFormationActive()) return 0;
    const slot = this.formation?.slots?.[member.slotIndex];
    if (!slot) return 0;
    let bonus = slot.physAtkBonus || 0;
    if (skillRange === "melee" && slot.meleeBonus) bonus += slot.meleeBonus;
    if (skillRange === "ranged" && slot.rangedBonus) bonus += slot.rangedBonus;
    return bonus;
  }

  /**
   * 陣形スロットによる術攻撃力補正を返す
   */
  getFormationSpellAttackBonus(member) {
    if (!this.isFormationActive()) return 0;
    return this.formation?.slots?.[member.slotIndex]?.magAtkBonus || 0;
  }

  /**
   * 陣形スロットの属性攻撃・属性防御ボーナス（複数属性時は最大値）を取得する共通ヘルパー
   */
  getFormationElemBonus(member, attrs, bonusKey) {
    const attrList = normalizeAttrs(attrs);
    if (!this.isFormationActive() || attrList.length === 0) return 0;
    const bonusMap = this.formation?.slots?.[member.slotIndex]?.[bonusKey];
    if (!bonusMap) return 0;
    let maxVal = 0;
    for (const a of attrList) {
      if (a && bonusMap[a]) {
        maxVal = Math.max(maxVal, bonusMap[a]);
      }
    }
    return maxVal;
  }

  // -----------------------------------------------------------------------
  // ステータス・バフ・耐性・状態異常管理
  // -----------------------------------------------------------------------

  /**
   * 基礎能力値にバフ/デバフ補正および竜脈ボーナス（上限100）を加味した実効値を返す
   */
  getStatWithRyuumyaku(member, baseVal, modVal = 0, minVal = 1) {
    const ryuu = member.ryuumyakuBonus || 0;
    const total = baseVal + modVal + ryuu;
    if (ryuu > 0) {
      return Math.max(minVal, Math.min(100, total));
    }
    return Math.max(minVal, total);
  }

  /**
   * 指定キー（str/dex/mag/vit）の実効能力値を算出する共通ヘルパー
   */
  getEffectiveStat(member, statType) {
    const def = STAT_DEFINITIONS[statType];
    if (!def) return 0;
    const baseVal = member[def.prop] ?? 0;
    const modVal = member[def.key]?.value || 0;
    return this.getStatWithRyuumyaku(member, baseVal, modVal, def.minVal);
  }

  /**
   * 装備重量と陣形素早さ補正を含めた実効行動速度を返す
   */
  getEffectiveSpeed(member) {
    const effectiveBaseSpd = this.getEffectiveStat(member, "spd");
    let spd = effectiveBaseSpd - member.equipWeight;
    if (this.isFormationActive()) {
      spd += member.formationSpeedBonus || 0;
    }
    return Math.max(0, spd);
  }

  /**
   * 陣形が有効か否かに応じて参照する防御力（現在値 or 素の防御力）を返す
   */
  getEffectiveDefense(member, type) {
    const isPhys = type === "pDef";
    const currentKey = isPhys ? "pDef" : "mDef";
    const baseKey = isPhys ? "basePDef" : "baseMDef";
    const base = (!this.isFormationActive() && member[baseKey] != null)
      ? member[baseKey]
      : member[currentKey];
    if (isPhys && member.magicShield && !member.isDead && !member.isPetrified) {
      return base + (member.magicShield.pDefBonus || 0);
    }
    return base;
  }

  /**
   * 変身系状態（リバイヴァ・透明・シャドウサーバント）を排他的に切り替える
   */
  setTransformationState(member, type) {
    if (!member) return;
    member.hasReviver = type === "reviver";
    member.isInvisible = type === "invisible";
    member.hasShadowServant = type === "shadow";
    member.isWraith = type === "wraith";
  }

  /**
   * 攻撃行動後に透明状態を解除しログ出力する
   */
  clearInvisibility(member) {
    if (member?.isInvisible) {
      member.isInvisible = false;
      this.log(`👤 ${member.name}の透明状態が解除された！`);
    }
  }

  /**
   * メンバーが行動不能系の状態にあるかを判定する（includeMarionette=false で見切り判定用）
   */
  hasIncapacitatingStatus(member, { includeMarionette = true } = {}) {
    return Boolean(
      !member ||
      member.isDead ||
      member.isPetrified ||
      member.isParalyzed ||
      member.isCharmed ||
      member.isConfused ||
      (includeMarionette && member.isMarionette) ||
      member.isIncapacitated
    );
  }

  /**
   * メンバーが通常行動・見切り閃き・カウンター等を行えるかを判定する
   */
  canAct(member) {
    return !this.hasIncapacitatingStatus(member, { includeMarionette: true });
  }

  /**
   * メンバーが見切りによる回避を行えるかを判定する（操られ中でも回避可）
   */
  canEvade(member) {
    return !this.hasIncapacitatingStatus(member, { includeMarionette: false });
  }

  /**
   * 装備耐性によって指定の状態異常を無効化できるかを判定する
   */
  hasStatusImmunity(member, statusType) {
    const res = member.resistances || [];
    if (MENTAL_STATUSES.includes(statusType) && res.includes("mental")) return true;
    if (PHYSICAL_STATUSES.includes(statusType) && res.includes("physical")) return true;
    if (res.includes(statusType)) return true;
    if (statusType === "paralyze" && res.includes("paralysis")) return true;
    return false;
  }

  /**
   * 攻撃属性に対応する「〜神の恩寵」アビリティを所持しているか判定し、該当定義を返す
   */
  checkElementalBlessing(target, attrs) {
    const attrList = normalizeAttrs(attrs);
    if (!target || attrList.length === 0) return null;
    for (const entry of BLESSING_DEFINITIONS) {
      if (attrList.some(a => a && a.includes(entry.attr)) && target.abilities.includes(entry.ability)) {
        return entry;
      }
    }
    return null;
  }

  /**
   * メンバーに能力値バフ/デバフを付与する（エクステンション延長・ポーカーフェイス無効化対応）
   */
  applyStatModifier(member, statType, value, duration = 3, silent = false, sourceMember = null) {
    const meta = STAT_DEFINITIONS[statType];
    if (!meta) return "";

    if (value < 0 && member.abilities?.includes("poker_face")) {
      if (this.silent) return "";
      const msg = `🃏 ${member.name}は「ポーカーフェイス」で${meta.label}低下を無効化した！`;
      if (!silent) this.log(msg);
      return msg;
    }
    const finalDuration = duration + (sourceMember?.abilities?.includes("extension") ? 2 : 0);
    const { key, label } = meta;
    const prev = member[key]?.value || 0;
    const isBuff = value > 0;
    const wasOpposite = (isBuff && prev < 0) || (!isBuff && prev > 0);
    member[key] = {
      value,
      turns: finalDuration
    };
    if (this.silent) return "";
    const actionText = isBuff ? "上がった" : "下がった";
    const overwriteNote = wasOpposite
      ? `（従来の${label}${prev > 0 ? `+${prev}` : prev} 効果を打ち消した）`
      : "";
    const msg = `${isBuff ? "⬆️" : "⬇️"} ${member.name}の${label}が${actionText}！（${finalDuration}ターン継続）${overwriteNote}`;
    if (!silent) {
      this.log(msg);
    }
    return msg;
  }

  /**
   * 対象メンバーの行動順到来時に能力値バフ/デバフの残りターンを減算し、切れた場合に解除する
   */
  tickStatModifier(member, key, label) {
    if (!member[key] || member[key].value === 0) return;
    member[key].turns--;
    if (member[key].turns <= 0) {
      const wasBuff = member[key].value > 0;
      member[key] = { value: 0, turns: 0 };
      this.log(`⌛ ${member.name}の${label}${wasBuff ? "上昇" : "低下"}効果が切れた。`);
    }
  }

  /**
   * メンバーに術結界（マジックシールド）を上書き付与する
   */
  applyMagicShield(member, { id, name, turns = 1, permanent = false, turnEndOnly = false, ...extra }) {
    if (!member || member.isDead || member.isPetrified) return;
    member.magicShield = {
      id,
      name,
      turns,
      permanent,
      turnEndOnly,
      ...extra
    };
  }

  /**
   * 術法技（風神剣・ヒートハンド・クロウエクステンド）による一時武器を付与する
   */
  equipCreatedWeapon(member, spellType) {
    const spec = SPELL_CREATED_WEAPONS[spellType];
    if (!spec || !member) return;

    const pool = WEAPON_SKILLS[spec.weaponType] || [];
    const createdSkills = spec.skillIds
      .map(id => pool.find(s => s.id === id))
      .filter(Boolean)
      .map(s => ({
        ...s,
        isCreatedWeaponSkill: true,
        createdWeaponType: spec.weaponType,
        statMode: spec.statMode,
        isSpellTech: spec.isSpellTech,
        weaponSlot: 1
      }));

    member.createdWeapon = {
      id: spec.id,
      name: spec.name,
      icon: spec.icon,
      weaponType: spec.weaponType,
      skills: createdSkills
    };
  }

  /**
   * 対象メンバーの行動順到来時（行動不能時含む）に能力変化・ターン制結界の残りターンを減算する
   */
  tickMemberTurnEffects(member) {
    if (!member || member.isDead || member.isPetrified) return;
    for (const { key, label } of Object.values(STAT_DEFINITIONS)) {
      this.tickStatModifier(member, key, label);
    }
    if (member.magicShield && !member.magicShield.permanent && !member.magicShield.turnEndOnly) {
      member.magicShield.turns--;
      if (member.magicShield.turns <= 0) {
        const shieldName = member.magicShield.name;
        member.magicShield = null;
        this.log(`⌛ ${member.name}の${shieldName}の効果が切れた。`);
      }
    }
  }

  /**
   * 敵（七英雄）のデバフ込み実効防御力を返す
   */
  getEffectiveEnemyDef() {
    const defMod = this.enemyDebuffs?.def?.turns > 0 ? this.enemyDebuffs.def.value : 0;
    return Math.max(0, this.enemyDef + defMod);
  }

  // ターン終了時発動系
  resolveDelayedSkillAction(delayed) {
    const member = this.getMemberById(delayed.memberId);
    const actionName = delayed.kind === "SPELL" ? delayed.spell.name : delayed.skill.name;
    if (!member || !this.canAct(member) || member.isBerserk) {
      if (!this.silent) {
        this.lastPlayerActionLog = `${delayed.memberName}は行動不能のため「${actionName}」の追撃は発動しなかった！`;
        this.log(`⚠️ ${this.lastPlayerActionLog}`);
      }
      return;
    }

    if (delayed.kind === "SPELL") {
      const spell = delayed.spell;
      const spellAttrs = normalizeAttrs(spell);
      const isWeak = this.isSpellWeak(member, spellAttrs);
      const isCritical = this.rollCritical(member);
      const dmg = this.computeAllySpellDamage(member, spell, spellAttrs, { isWeak, isCritical });

      this.applyDamageToEnemy(member, dmg, { isWeak, isCritical });
      if (!this.silent) {
        const tags = this.formatDamageTags(isCritical, isWeak);
        this.lastPlayerActionLog = `${member.name}の「${spell.name}」の追撃が発動！`;
        this.log(`⚡ ${this.lastPlayerActionLog} ${dmg.toLocaleString()}ダメージ！${tags ? `（${tags}）` : ""}`);
      }

      spellAttrs.forEach(a => this.updateLeyline(a, false));
      this.clearInvisibility(member);
      if ((member.ryuumyakuBonus || 0) > 0) {
        member.ryuumyakuBonus = 0;
        if (!this.silent) this.log(`🐉 ${member.name}の竜脈効果が切れた。`);
      }
      this.checkVictory();
      return;
    }

    const effectiveSkill = delayed.bonusPower > 0
      ? { ...delayed.skill, power: delayed.skill.power + delayed.bonusPower }
      : delayed.skill;
    if (this.rollBlindMiss(member, effectiveSkill.name)) {
      if (!this.silent) this.lastPlayerActionLog = `${member.name}は暗闇で「${effectiveSkill.name}」を外した！`;
      this.clearInvisibility(member);
      return;
    }
    const wp = delayed.wp;
    const isWeak = this.isSkillWeak(member, wp.weaponType, effectiveSkill.attr);
    const isCritical = this.rollCritical(member);
    const dmg = this.computeAllyWeaponDamage(member, effectiveSkill, wp, { isWeak, isCritical });

    this.applyDamageToEnemy(member, dmg, { isWeak, isCritical });
    if (!this.silent) {
      const tags = this.formatDamageTags(isCritical, isWeak);
      const bonusNote = delayed.bonusPower > 0 ? `【威力+${delayed.bonusPower}】` : "";
      this.lastPlayerActionLog = `${member.name}の「${effectiveSkill.name}」が発動！`;
      this.log(`⚡ ${this.lastPlayerActionLog}${bonusNote} ${dmg.toLocaleString()}ダメージ！${tags ? `（${tags}）` : ""}`);
    }

    this.updateLeyline(effectiveSkill.attr, false);
    this.clearInvisibility(member);
    if ((member.ryuumyakuBonus || 0) > 0) {
      member.ryuumyakuBonus = 0;
      if (!this.silent) this.log(`🐉 ${member.name}の竜脈効果が切れた。`);
    }
    this.checkVictory();
  }

  /**
   * ヴォーテクス等により味方全員の強化・結界・能力上昇・変身効果を解除する
   */
  dispelAllBuffs(silent = false) {
    let dispelledAny = false;
    for (const m of this.party) {
      if (m.magicShield) { m.magicShield = null; dispelledAny = true; }
      if (m.hasReviver) { m.hasReviver = false; dispelledAny = true; }
      for (const { key } of Object.values(STAT_DEFINITIONS)) {
        if (m[key]?.value > 0) {
          m[key] = { value: 0, turns: 0, skipDecay: false };
          dispelledAny = true;
        }
      }
      if ((m.ryuumyakuBonus || 0) > 0) { m.ryuumyakuBonus = 0; dispelledAny = true; }
      if (m.hasShadowServant) { m.hasShadowServant = false; dispelledAny = true; }
      if (m.isPhantom) { m.isPhantom = false; m.phantomHp = 0; dispelledAny = true; }
      m.createdWeapon = null;
    }
    if (dispelledAny && !this.silent) {
      const msg = "🌪️ ヴォーテクスにより味方のバフ効果がすべて解除された！";
      if (!silent) this.log(msg);
      return msg;
    }
    return "";
  }

  /**
   * 対象メンバーの状態異常を治療し、治療した状態名配列を返す
   */
  cureMemberStatuses(target, { cureAll = false, cureList = [], cureExcept = [] } = {}) {
    if (!target || target.isPetrified || target.lp <= 0) return [];
    const STATUS_CURE_MAP = [
      { key: "poison", flag: "isPoisoned", label: "毒" },
      { key: "blind", flag: "isBlinded", label: "暗闇" },
      { key: "paralyze", flag: "isParalyzed", label: "麻痺", extraReset: () => { target.paralyzeTurns = 0; } },
      { key: "charm", flag: "isCharmed", label: "魅了" },
      { key: "confuse", flag: "isConfused", label: "混乱" },
      { key: "berserk", flag: "isBerserk", label: "狂戦士" }
    ];
    const cured = [];
    for (const entry of STATUS_CURE_MAP) {
      if (cureExcept.includes(entry.key)) continue;
      if ((cureAll || cureList.includes(entry.key)) && target[entry.flag]) {
        target[entry.flag] = false;
        if (entry.extraReset) entry.extraReset();
        cured.push(entry.label);
      }
    }
    return cured;
  }

  /**
   * 対象メンバーに狂戦士状態を付与する（ポーカーフェイス・耐性判定込み）
   */
  applyBerserkStatus(target) {
    if (!target || target.isDead || target.isPetrified) return "";
    if (target.abilities?.includes("poker_face")) {
      return this.silent ? "" : `🃏 ${target.name}は「ポーカーフェイス」で狂戦士を無効化した！`;
    }
    if (this.hasStatusImmunity(target, "berserk")) {
      return this.silent ? "" : `🛡️ ${target.name}は装備の耐性で狂戦士を無効化した！`;
    }
    if (!target.isBerserk) {
      target.isBerserk = true;
      target.counterStance = null;
      return this.silent ? "" : `💢 ${target.name}は狂戦士状態になった！`;
    }
    return "";
  }

  /**
   * 暗闇状態による命中判定（50%の確率でミス）を行う
   */
  rollBlindMiss(member, actionName) {
    if (!member?.isBlinded) return false;
    if (Math.random() < 0.5) {
      if (!this.silent) this.log(`🕶️ ${member.name}は暗闇で目が見えず「${actionName}」を外した！`);
      return true;
    }
    return false;
  }

  /**
   * 敵攻撃による状態異常付与を耐性・陣形・狂戦士無効を含めて適用し、結果ログ文字列を返す
   */
  applyStatusEffectToMember(target, status) {
    if (target.isDead || !status) return "";

    const silent = this.silent;
    const isMarionetteStatus = status === "puppet_target" || status === "marionette_controlled";
    const slot = this.isFormationActive() ? this.formation?.slots?.[target.slotIndex] : null;
    const formationStatusRes = !isMarionetteStatus ? (slot?.statusResBonus || 0) : 0;
    const label = silent ? "" : (STATUS_LABELS[status] || "状態異常");

    let message = "";
    if (target.abilities.includes("poker_face")) {
      if (!silent) message = `🃏 ${target.name}は「ポーカーフェイス」で${label}を無効化した！`;
    } else if (target.isBerserk && (status === "charm_male" || status === "charm" || status === "confuse")) {
      if (!silent) message = `💢 ${target.name}は狂戦士状態のため${STATUS_LABELS[status] || "精神異常"}を受け付けない！`;
    } else if (status === "charm_male" && target.female) {
      // 女性には無効
    } else if (this.hasStatusImmunity(target, status)) {
      if (!silent) message = `🛡️ ${target.name}は装備の耐性で${label}を無効化した！`;
    } else if (formationStatusRes > 0 && Math.random() < formationStatusRes) {
      if (!silent) message = `🛡️ ${target.name}は陣形効果で${label}を無効化した！`;
    } else if (status === "poison" && !target.isPoisoned) {
      target.isPoisoned = true;
      if (!silent) message = `🧪 ${target.name}は毒状態になった！`;
    } else if (status === "blind" && !target.isBlinded) {
      target.isBlinded = true;
      if (!silent) message = `🕶️ ${target.name}は暗闇状態になった！`;
    } else if (status === "stun") {
      const targetEntry = this.currentTimeline.find(a => a.side === "ALLY" && a.id === target.id && !a.done);
      if (targetEntry) {
        targetEntry.done = true;
        target.actedThisTurn = true;
        if (!silent) message = `💫 ${target.name}はスタンして行動不能になった！`;
      }
    } else if (status === "paralyze") {
      target.isParalyzed = true;
      target.paralyzeTurns = 3;
      if (!silent) message = `⚡ ${target.name}は麻痺状態になった！（3ターン継続）`;
    } else if ((status === "charm_male" || status === "charm") && !target.isCharmed) {
      target.isCharmed = true;
      if (!silent) message = `💕 ${target.name}は魅了状態になった！`;
    } else if (status === "confuse" && !target.isConfused) {
      target.isConfused = true;
      if (!silent) message = `🌀 ${target.name}は混乱状態になった！`;
    } else if (status === "puppet_target") {
      this.party.forEach(m => { m.isPuppetTarget = false; });
      target.isPuppetTarget = true;
      if (!silent) message = `🎯 ${target.name}は狙われ状態になった！`;
    } else if (status === "marionette_controlled" && !target.isMarionette) {
      target.isMarionette = true;
      if (!silent) message = `🧵 ${target.name}は操られ状態になった！`;
    }

    if (!this.canAct(target)) {
      target.counterStance = null;
    }
    return message;
  }

  // -----------------------------------------------------------------------
  // 回復・BP操作・戦闘不能・タイムライン操作
  // -----------------------------------------------------------------------

  /**
   * オーバーヒール対応時のHP回復上限を返す
   */
  getHealCap(member, allowOverheal = true) {
    if (!member) return 0;
    return (allowOverheal && member.abilities?.includes("overheal"))
      ? Math.floor(member.maxHp * 2)
      : member.maxHp;
  }

  /**
   * メンバー（幻体含む）のHPを回復し、必要なら戦闘不能から蘇生させ、実回復量を返す
   */
  healMember(member, amount, { allowOverheal = true, fullHeal = false } = {}) {
    if (!member || member.isPetrified || member.lp <= 0) return 0;
    if (member.isPhantom) {
      const prevPhantom = member.phantomHp || 0;
      member.phantomHp = fullHeal
        ? member.maxHp
        : Math.min(member.maxHp, prevPhantom + Math.max(0, amount));
      const healed = Math.max(0, member.phantomHp - prevPhantom);
      if (healed > 0 && !this.silent) {
        this.recentHeals.push({ memberId: member.id, amount: healed });
      }
      return healed;
    }
    const cap = this.getHealCap(member, allowOverheal);
    const prevHp = member.hp;
    if (fullHeal) {
      member.hp = Math.max(prevHp, member.maxHp);
    } else {
      if (amount <= 0) return 0;
      member.hp = Math.min(cap, prevHp + amount);
    }
    const healed = Math.max(0, member.hp - prevHp);
    if (healed > 0 && !this.silent) {
      this.recentHeals.push({ memberId: member.id, amount: healed });
    }
    this.reviveMember(member);
    return healed;
  }

  /**
   * メンバーのBPを割合で回復し、回復が発生した場合にログ出力する共通ヘルパー
   */
  gainMemberBpByRate(member, rate, label) {
    if (!member || member.bp >= member.maxBp) return 0;
    const bpGain = Math.max(1, Math.floor(member.maxBp * rate));
    const prevBp = member.bp;
    member.bp = Math.min(member.maxBp, member.bp + bpGain);
    const actual = member.bp - prevBp;
    if (actual > 0 && !this.silent) {
      this.log(`🔷 ${member.name}は「${label}」でBPが${actual}回復した！`);
    }
    return actual;
  }

  /**
   * メンバーを戦闘不能（または不死鳥の加護による即時復活）にし、通知メッセージを返す
   */
  knockOutMember(member, reason = "", lpLoss = 1, silent = false) {
    const isImmortal = member.abilities?.includes("immortal");
    const actualLpLoss = isImmortal ? 0 : lpLoss;
    const nextLp = Math.max(0, member.lp - actualLpLoss);
    if (member.hasReviver && nextLp > 0 && !member.isPetrified) {
      member.hasReviver = false;
      member.hp = member.maxHp;
      member.isDead = false;
      if (this.silent) return "";
      const msg = `🔥 ${member.name}は倒れたが「不死鳥の加護」で即座に復活した！`;
      if (!silent) this.log(msg);
      return msg;
    }
    member.hp = 0;
    member.isDead = true;
    member.isParalyzed = false;
    member.paralyzeTurns = 0;
    member.isCharmed = false;
    member.isConfused = false;
    member.isBerserk = false;
    member.isMarionette = false;
    member.isPuppetTarget = false;
    member.isPoisoned = false;
    member.isBlinded = false;
    member.isInvisible = false;
    member.isWraith = false;
    member.magicShield = null;
    member.createdWeapon = null;
    member.hasShadowServant = false;
    member.isPhantom = false;
    member.phantomHp = 0;
    for (const { key } of Object.values(STAT_DEFINITIONS)) {
      member[key] = { value: 0, turns: 0, skipDecay: false };
    }
    member.ryuumyakuBonus = 0;
    member.lp = nextLp;
    member.counterStance = null;
    this.currentTimeline.forEach(a => {
      if (a.side === "ALLY" && a.id === member.id) {
        a.done = true;
      }
    });
    this.refreshNextTimeline();
    if (this.silent) return "";
    const lpNote = isImmortal
      ? `（不老不死によりLP消費なし・残LP: ${member.lp}）`
      : `（残LP: ${member.lp}）`;
    const msg = member.lp === 0
      ? `🪦 ${member.name}は${reason}LPが0になり死亡した！（回復不能）`
      : `💀 ${member.name}は${reason} 戦闘不能になった！${lpNote}`;
    if (!silent) this.log(msg);
    return msg;
  }

  /**
   * 戦闘不能状態の味方を蘇生可能条件を満たしている場合に復帰させる
   */
  reviveMember(member) {
    if (!member || !member.isDead) return false;
    if (member.lp <= 0 || member.isPetrified || member.hp <= 0) return false;
    member.isDead = false;
    this.refreshNextTimeline();
    return true;
  }

  /**
   * タイムライン先頭（FIRSTグループ）内の速度順位置にアクターを挿入する
   */
  insertActorIntoFirstGroup(timeline, entry) {
    entry.priorityType = "FIRST";
    entry.priorityRank = 1;
    if (entry.finalSpeed == null) {
      entry.finalSpeed = (entry.baseSpeed ?? 0) + getWeightedRandomOffset();
    }
    if (entry.tieBreaker == null) {
      entry.tieBreaker = Math.random();
    }

    let insertIdx = 0;
    while (insertIdx < timeline.length) {
      const other = timeline[insertIdx];
      if (other.priorityType !== "FIRST") break;

      if (other.chainStepIndex != null && other.chainStepIndex > 0) {
        insertIdx++;
        continue;
      }

      const otherSpeed = other.finalSpeed ?? other.baseSpeed ?? 0;
      const otherTie = other.tieBreaker ?? 0;
      const isFaster =
        entry.finalSpeed !== otherSpeed
          ? entry.finalSpeed > otherSpeed
          : entry.tieBreaker > otherTie;

      if (isFaster) break;
      insertIdx++;
    }

    timeline.splice(insertIdx, 0, entry);
  }

  /**
   * 次ターン先制技（瞬速の矢等）使用時にメンバーを次ターンの先制グループへ移動する
   */
  moveMemberToNextTimelineFront(member) {
    if (!member) return;
    member.nextFirst = true;

    const idx = this.nextTimeline.findIndex(a => a.side === "ALLY" && a.id === member.id);
    if (idx === -1) return;

    const [entry] = this.nextTimeline.splice(idx, 1);
    const effectiveSpeed = this.getEffectiveSpeed(member);
    entry.baseSpeed = effectiveSpeed;
    entry.finalSpeed = effectiveSpeed + getWeightedRandomOffset();
    entry.tieBreaker = Math.random();

    this.insertActorIntoFirstGroup(this.nextTimeline, entry);
  }

  /**
   * 8ターン目の弱点切替時、先頭の敵アクターをタイムライン最前線に押し上げる
   */
  promoteFirstEnemyToTop(timeline) {
    const idx = timeline.findIndex(a => a.side === "ENEMY");
    if (idx === -1) return;

    const [enemyEntry] = timeline.splice(idx, 1);
    this.insertActorIntoFirstGroup(timeline, enemyEntry);
  }

  // -----------------------------------------------------------------------
  // ダメージ・回復算出 ＆ 連携管理
  // -----------------------------------------------------------------------

  /**
   * クリティカル発生判定（20%）を行う共通ヘルパー
   */
  rollCritical(member) {
    return Boolean(member?.abilities?.includes("critical")) && Math.random() < 0.2;
  }

  /**
   * Critical! / Weak! のログ装飾タグを整形する
   */
  formatDamageTags(isCritical, isWeak) {
    return [isCritical ? "Critical!" : "", isWeak ? "Weak!" : ""].filter(Boolean).join("・");
  }

  /**
   * 技・術の回復量を共通式で算出する
   */
  computeActionHealAmount(member, action, {
    isSpell,
    level,
    statOverride = null,
    rndMin = action.rndMin ?? 0,
    rndMax = action.rndMin != null ? (action.rnd ?? 0) : (action.rnd || 10),
    attr = normalizeAttrs(action).join("・") || "none"
  }) {
    return calculateHealAmount({
      magic: this.getEffectiveStat(member, "mag"),
      dexterity: this.getEffectiveStat(member, "dex"),
      statOverride,
      effect: action.effect ?? action.power ?? 0,
      healPower: action.healPower ?? 15,
      level,
      rndMin,
      rndMax,
      abilities: member.abilities,
      isSpell,
      leylineState: this.leyline,
      attr
    });
  }

  /**
   * 味方側の武器ダメージを計算する共通ヘルパー
   */
  computeAllyWeaponDamage(member, skill, wp, {
    enemyDef = this.getEffectiveEnemyDef(),
    count = this.getSkillHitCount(skill, wp.skillLevel),
    isWeak = false,
    isOverdrive = false,
    hasUnitedDamageBoost = false,
    isCritical = false,
    elemAttr = skill.attr
  } = {}) {
    let statOverride = null;
    if (wp.statMode === "mag") {
      statOverride = this.getEffectiveStat(member, "mag");
    } else if (wp.statMode === "mag_spd") {
      const effMag = this.getEffectiveStat(member, "mag");
      const safeSpd = Math.max(0, this.getEffectiveSpeed(member));
      statOverride = Math.floor(effMag * 0.7) + Math.min(Math.floor(safeSpd * 0.5), 30);
    }

    return calculateWeaponDamage({
      weaponType: wp.weaponType,
      strength: this.getEffectiveStat(member, "str"),
      dexterity: this.getEffectiveStat(member, "dex"),
      speed: this.getEffectiveSpeed(member),
      statOverride,
      weaponVal: wp.weaponAtk,
      power: skill.power,
      count,
      level: wp.skillLevel,
      rnd: skill.rnd ?? 5,
      rndMin: skill.rndMin ?? null,
      enemyDef,
      abilities: member.abilities,
      isWeak,
      isOverdrive,
      hasUnitedDamageBoost,
      isCritical,
      formationAttackBonus: this.getFormationAttackBonus(member, skill.range),
      formationElemAtkBonus: this.getFormationElemBonus(member, elemAttr, "elemAtkBonus"),
      isFullHp: member.hp === member.maxHp,
      hpRatio: member.maxHp > 0 ? member.hp / member.maxHp : 1,
      scaleWithHp: Boolean(skill.scaleWithHp),
      isEnemyLowHp: this.isEnemyLowHp(),
      isSpellTech: Boolean(skill.isSpellTech),
      leylineState: this.leyline,
      skillAttr: skill.attr
    });
  }

  /**
   * 味方側の術ダメージを計算する共通ヘルパー
   */
  computeAllySpellDamage(member, spell, spellAttrs, {
    enemyDef = this.getEffectiveEnemyDef(),
    count = spell.count || 1,
    isWeak = false,
    isOverdrive = false,
    hasUnitedDamageBoost = false,
    isCritical = false
  } = {}) {
    return calculateSpellDamage({
      magic: this.getEffectiveStat(member, "mag"),
      power: spell.power,
      count,
      rnd: spell.rnd || 5,
      rndMin: spell.rndMin ?? null,
      enemyDef,
      abilities: member.abilities,
      isWeak,
      isOverdrive,
      hasUnitedDamageBoost,
      isCritical,
      formationAttackBonus: this.getFormationSpellAttackBonus(member),
      formationElemAtkBonus: this.getFormationElemBonus(member, spellAttrs, "elemAtkBonus"),
      isFullHp: member.hp === member.maxHp,
      isEnemyLowHp: this.isEnemyLowHp(),
      leylineState: this.leyline,
      spellAttr: spellAttrs.join("・")
    });
  }

  /**
   * 敵にダメージを反映し、ヒット演出データ・7連携チェック・弱点時ODゲージ増加を更新する
   */
  applyDamageToEnemy(member, dmg, { isWeak = false, isCritical = false, isOverdrive = false, gainOd = true } = {}) {
    this.enemyHp = Math.max(0, this.enemyHp - dmg);
    if (dmg > 0) {
      if (!this.silent) {
        this.recentEnemyHit = {
          damage: dmg,
          isWeak,
          isCritical,
          ...(isOverdrive ? { isOverdrive: true } : {})
        };
      }
      this.onEnemyHpChanged();
    }
    if (gainOd && isWeak && member) {
      const baseGain = this.hasAbility(member, "overdrive_gauge_boost") ? 15 : 10;
      const slot = this.isFormationActive() ? this.formation?.slots?.[member.slotIndex] : null;
      const odBonus = slot?.overdriveBonus || 0;
      const gain = Math.floor(baseGain * (1 + odBonus));
      this.odGauge = Math.min(100, this.odGauge + gain);
    }
  }

  /**
   * 連携攻撃に参加可能な攻撃技または攻撃術を所持しているかを判定する
   */
  hasAvailableOverdriveAction(member) {
    if (!member) return false;
    const isAttackSkill = (s) => s.power > 0 && !s.healAll && !s.buff && !s.breaksWeapon;
    const hasSkill1 = !member.weapon1Broken && (member.skills || []).some(s => s.weaponSlot !== 2 && isAttackSkill(s));
    const hasSkill2 = !member.weapon2Broken && (member.skills || []).some(s => s.weaponSlot === 2 && isAttackSkill(s));
    const hasAttackSpell = (member.spells || []).some(sp => sp.type === "magic_dmg" && sp.power > 0);
    const hasCreatedSkill = (member.createdWeapon?.skills || []).some(isAttackSkill);
    return hasSkill1 || hasSkill2 || hasCreatedSkill || hasAttackSpell;
  }

  /**
   * 現タイムラインで未行動かつ連携に参加できる味方アクター一覧を返す
   */
  getAvailableOverdriveAllies() {
    const delayedIds = new Set(this.delayedActions.map(d => d.memberId));
    return this.currentTimeline.filter(a => {
      if (a.side !== "ALLY" || a.done || delayedIds.has(a.id)) return false;
      const m = this.getMemberById(a.id);
      return this.canAct(m) && !m.isBerserk && !m.isWraith && this.hasAvailableOverdriveAction(m);
    });
  }

  /**
   * 現在の連携解放上限と参加可能人数から実行可能な最大連携数を返す
   */
  getMaxOverdriveChain() {
    const unlockedMax = Math.min(5, this.odUsedCount + 2);
    const availableCount = this.getAvailableOverdriveAllies().length;
    return Math.min(unlockedMax, availableCount);
  }

  // -----------------------------------------------------------------------
  // バトル進行・プレイヤーコマンド実行
  // -----------------------------------------------------------------------

  /**
   * 次のプレイヤー入力待ち、敵宣言/解決フェーズ、または勝敗確定までターンを進行させる
   */
  advanceUntilPlayerOrEnd() {
    while (this.status === "ONGOING") {
      if (this.checkWipeout()) return null;
      if (this.pendingEnemyAction) {
        const { actor, heroData, action, logText } = this.pendingEnemyAction;
        this.pendingEnemyAction = null;
        this.lastEnemyActionLog = logText;
        this.resolveEnemyAction(heroData, action);
        this.tickEnemyDebuffs();
        actor.done = true;
        if (this.status !== "ONGOING") return null;
        return { ...actor, phase: "RESOLVE" };
      }
      if (this.pendingBarrierChange) {
        this.pendingBarrierChange = false;
        if (!this.silent) {
          const logText = "七英雄の弱点が切り替わった！";
          this.lastEnemyActionLog = logText;
          this.log(logText);
        }
        return {
          uid: "8_barrier_change",
          id: "shinagawa",
          name: "七英雄",
          side: "ENEMY",
          phase: "BARRIER_CHANGE"
        };
      }
      const nextActor = this.getNextActor();
      if (!nextActor) {
        if (this.delayedActions.length > 0) {
          const delayed = this.delayedActions.shift();
          this.resolveDelayedSkillAction(delayed);
          if (this.status !== "ONGOING") return null;
          if (this.checkWipeout()) return null;
          return {
            uid: `${this.turn}_delayed_${delayed.memberId}`,
            id: delayed.memberId,
            name: delayed.memberName,
            side: "ALLY",
            phase: "ALLY_RESOLVE"
          };
        }
        this.endTurn();
        if (this.status !== "ONGOING") return null;
        continue;
      }
      if (nextActor.side === "ENEMY") {
        const prepared = this.prepareEnemyAction(nextActor);
        if (!prepared) {
          nextActor.done = true;
          continue;
        }
        this.pendingEnemyAction = {
          actor: nextActor,
          ...prepared
        };
        return { ...nextActor, phase: "DECLARE" };
      }

      const member = this.getMemberById(nextActor.id);
      if (!member || member.isDead || member.isPetrified) {
        nextActor.done = true;
        continue;
      }
      member.counterStance = null;
      this.tickMemberTurnEffects(member);

      if (this.hasAbility(member, "per_turn_hp_recovery") && member.hp < member.maxHp) {
        const actualHpGain = this.healMember(member, Math.floor(member.maxHp * 0.25));
        if (actualHpGain > 0 && !this.silent) {
          this.log(`💚 ${member.name}は「毎ターンHP回復」でHPが${actualHpGain}回復した！`);
        }
      }
      if (this.hasAbility(member, "per_turn_bp_recovery")) {
        this.gainMemberBpByRate(member, 0.02, "毎ターンBP回復");
      }
      if (member.isParalyzed) {
        if (!this.silent) {
          this.lastPlayerActionLog = `⚡ ${member.name} は麻痺して動けない！`;
          this.log(this.lastPlayerActionLog);
        }
        nextActor.done = true;
        member.actedThisTurn = true;
        return { ...nextActor, phase: "ALLY_RESOLVE" };
      }
      if (member.isMarionette) {
        this.executeMarionetteAction(member);
        nextActor.done = true;
        member.actedThisTurn = true;
        if (this.checkWipeout()) return null;
        return { ...nextActor, phase: "ALLY_RESOLVE" };
      }
      if (member.isCharmed || member.isConfused) {
        this.executeConfusedAllyAction(member);
        nextActor.done = true;
        member.actedThisTurn = true;
        if (this.checkWipeout()) return null;
        return { ...nextActor, phase: "ALLY_RESOLVE" };
      }
      return nextActor;
    }
    return null;
  }

  /**
   * プレイヤー行動終了時の共通後処理（竜脈の解除・行動済みフラグ・勝利判定）を行う
   */
  finishPlayerAction(actor, member, { keepRyuumyaku = false, checkVictory = false } = {}) {
    if (!keepRyuumyaku && member && (member.ryuumyakuBonus || 0) > 0) {
      member.ryuumyakuBonus = 0;
      if (!this.silent) {
        this.log(`🐉 ${member.name}の竜脈効果が切れた。`);
      }
    }
    if (actor) actor.done = true;
    if (member) member.actedThisTurn = true;
    if (checkVictory) {
      this.checkVictory();
    }
  }

  /**
   * プレイヤーが選択したコマンド（防御・道具・技・術・連携・通常攻撃）を実行する
   */
  executePlayerAction(actorUid, command, { isShadowClone = false } = {}) {
    const actor = this.currentTimeline.find(a => a.uid === actorUid);
    if (!actor) return;
    const member = this.getMemberById(actor.id);
    if (!member) return;
    if (!isShadowClone && !this.silent) {
      this.lastPlayerActionLog = "";
    }

    const shouldCopyWithShadow = !isShadowClone && member.hasShadowServant && (
      command.type === "BASIC_ATTACK" ||
      (command.type === "SKILL" && !command.skill?.isCounter && !command.skill?.isStance && !command.skill?.stealth && !command.skill?.phantom && !command.skill?.delayTurn) ||
      (command.type === "SPELL" && SHADOW_COPYABLE_SPELL_TYPES.has(command.spell?.type))
    );

    let outcome = { keepRyuumyaku: false, checkVictory: true, allowShadowClone: true };

    switch (command.type) {
      case "DEFEND":
        outcome = this.executeDefendAction(member);
        break;
      case "POTION":
        outcome = this.executePotionAction(member, command);
        break;
      case "SKILL":
        outcome = this.executeSkillAction(member, command, isShadowClone);
        break;
      case "SPELL":
        outcome = this.executeSpellAction(member, command, isShadowClone);
        break;
      case "OVERDRIVE":
        this.executeOverdriveAction(command);
        return;
      case "BASIC_ATTACK":
        outcome = this.executeBasicAttackAction(member);
        break;
      default:
        break;
    }

    this.finishPlayerAction(actor, member, {
      keepRyuumyaku: outcome.keepRyuumyaku,
      checkVictory: outcome.checkVictory
    });

    if (
      shouldCopyWithShadow &&
      outcome.allowShadowClone &&
      this.status === "ONGOING" &&
      !member.isDead &&
      !member.isPetrified &&
      member.hasShadowServant
    ) {
      if (!this.silent) {
        this.log(`👥 ${member.name}の影分身が同じ行動を繰り返した！`);
      }
      this.executePlayerAction(actorUid, command, { isShadowClone: true });
    }
  }

  /**
   * 防御コマンドを実行する
   */
  executeDefendAction(member) {
    member.isDefending = true;
    member.usedTwoHandedAttack = false;
    if (!this.silent) {
      this.lastPlayerActionLog = `${member.name} は防御している。`;
      this.log(this.lastPlayerActionLog);
    }
    return { keepRyuumyaku: true, checkVictory: true, allowShadowClone: true };
  }

  /**
   * 最高傷薬の使用（全体化アビリティ対応）を実行する
   */
  executePotionAction(member, command) {
    member.usedTwoHandedAttack = false;
    if (member.potions > 0) {
      member.potions--;
      const baseHeal = 500;
      const healAmount = this.hasAbility(member, "herbal_knowledge") ? baseHeal * 5 : baseHeal;
      if (this.hasAbility(member, "aoe_healing")) {
        const targets = this.party.filter(m => m.lp > 0 && !m.isPetrified);
        for (const t of targets) {
          this.healMember(t, healAmount);
        }
        if (!this.silent) {
          this.lastPlayerActionLog = `${member.name} は最高傷薬（全体化）を使用！`;
          this.log(`🧪 ${member.name}は傷薬全体化で最高傷薬を使用！ LPが残っている味方全員のHPが${healAmount}回復！（残り${member.potions}個）`);
        }
      } else {
        const target = this.getMemberById(command.targetId || member.id);
        if (target && target.lp > 0 && !target.isPetrified) {
          this.healMember(target, healAmount);
          if (!this.silent) {
            this.lastPlayerActionLog = `${member.name}は${target.name} に最高傷薬を使用！`;
            this.log(`🧪 ${member.name}は${target.name}に最高傷薬を使用！ HPが${healAmount}回復！（残り${member.potions}個）`);
          }
        }
      }
    }
    return { keepRyuumyaku: false, checkVictory: true, allowShadowClone: true };
  }

  /**
   * 武器破損フラグ付き技の使用時に該当スロットの武器破損処理を行う
   */
  breakWeaponIfNeeded(member, skill, wp) {
    if (!skill?.breaksWeapon) return;
    if (wp.isSecondWeapon && !member.weapon2Broken) {
      member.weapon2Broken = true;
      if (!this.silent) {
        this.log(`💥 ${member.name}の${member.weapon2Name}は砕け散った！`);
      }
    } else if (!wp.isSecondWeapon && !member.weapon1Broken) {
      member.weapon1Broken = true;
      if (!this.silent) {
        this.log(`💥 ${member.name}の${member.weaponName}は砕け散った！`);
      }
    }
  }

  /**
   * 武器技コマンド（構え・自己回復・全体回復・バフ・ステルス・幻体・攻撃技）を実行する
   */
  executeSkillAction(member, command, isShadowClone) {
    const skill = command.skill;
    const wp = this.getSkillWeaponParams(member, skill);
    if (!isShadowClone) {
      member.bp = Math.max(0, member.bp - this.getSkillBpCost(member, skill));
    }
    member.usedTwoHandedAttack = TWO_HANDED_WEAPONS.includes(wp.weaponType);
    if (!this.silent) {
      this.lastPlayerActionLog = `${member.name} の「${skill.name}」！`;
    }

    if (skill.isCounter || skill.isStance) {
      member.usedTwoHandedAttack = false;
      member.counterStance = {
        skill,
        weaponSlot: wp.weaponSlot,
        weaponType: wp.weaponType,
        weaponAtk: wp.weaponAtk,
        skillLevel: wp.skillLevel
      };
      if (!this.silent) {
        this.log(`🛡️ ${member.name}は「${skill.name}」の構えをとった！`);
      }
      return { keepRyuumyaku: false, checkVictory: false, allowShadowClone: false };
    }

    member.counterStance = null;

    if (skill.healSelf) {
      const isBerserkSkill = skill.id === "berserk_skill" || skill.name === "ベルセルク";
      const statOverride = isBerserkSkill
        ? Math.floor(this.getEffectiveStat(member, "str") * 0.5) + Math.floor(this.getEffectiveSpeed(member) * 0.5)
        : null;
      const healAmount = this.computeActionHealAmount(member, skill, {
        isSpell: false,
        level: wp.skillLevel,
        statOverride
      });
      const actual = this.healMember(member, healAmount);
      const notes = this.silent ? null : [];
      if (isBerserkSkill) {
        const s1 = this.applyStatModifier(member, "str", 15, 3, true, member);
        const s2 = this.applyStatModifier(member, "vit", 15, 3, true, member);
        const s3 = this.applyStatModifier(member, "spd", 15, 3, true, member);
        if (notes) notes.push(s1, s2, s3);
      }
      if (skill.status === "berserk") {
        const bNote = this.applyBerserkStatus(member);
        if (notes && bNote) notes.push(bNote);
      }
      if (!this.silent) {
        const extra = notes.filter(Boolean).join(" ");
        this.log(`✨ ${member.name}の「${skill.name}」！ HPが${actual}回復した！${extra ? ` ${extra}` : ""}`);
      }
      this.breakWeaponIfNeeded(member, skill, wp);
      return { keepRyuumyaku: false, checkVictory: false, allowShadowClone: true };
    }

    if (skill.healAll) {
      const targets = this.party.filter(m => m.lp > 0 && !m.isPetrified);
      const isShutterStaff = skill.name.includes("シャッタースタッフ");
      const isKaryu = skill.name.includes("火龍出水");
      const rndMin = skill.rndMin ?? (isKaryu ? -90 : 0);
      const rndMax = isShutterStaff
        ? 50
        : (isKaryu || skill.rndMin != null ? (skill.rnd ?? 0) : (skill.rnd || 10));

      if (skill.fullHeal) {
        for (const t of targets) {
          this.healMember(t, 0, { fullHeal: true });
        }
        if (!this.silent) {
          this.log(`✨ ${member.name}の「${skill.name}」！ LPが残っている味方全員のHPが全回復した！`);
        }
      } else {
        const healResults = this.silent ? null : [];
        const statusNotes = this.silent ? null : [];
        for (const t of targets) {
          const healAmount = this.computeActionHealAmount(member, skill, {
            isSpell: false,
            level: wp.skillLevel,
            rndMin,
            rndMax
          });
          const actual = this.healMember(t, healAmount);
          if (healResults) healResults.push(`${t.name}:${actual}`);
          if (skill.status === "berserk" && !t.isDead) {
            const note = this.applyBerserkStatus(t);
            if (statusNotes && note) statusNotes.push(note);
          }
        }
        if (!this.silent) {
          const extraMsg = statusNotes.length > 0 ? ` ${statusNotes.join(" ")}` : "";
          this.log(`✨ ${member.name}の「${skill.name}」！ 味方全体のHPが回復！（${healResults.join(" / ")}）${extraMsg}`);
        }
      }
      this.breakWeaponIfNeeded(member, skill, wp);
      return { keepRyuumyaku: false, checkVictory: false, allowShadowClone: false };
    }

    if (skill.buff) {
      const target = this.getMemberById(command.targetId || member.id);
      if (target && !target.isDead && !target.isPetrified) {
        const modNotes = this.silent ? null : [];
        if (skill.buff === "mag") {
          const m = this.applyStatModifier(target, "mag", 5, 3, true, member);
          if (modNotes) modNotes.push(m);
        } else if (skill.buff === "str_mag") {
          const m1 = this.applyStatModifier(target, "str", 5, 3, true, member);
          const m2 = this.applyStatModifier(target, "mag", 5, 3, true, member);
          if (modNotes) modNotes.push(m1, m2);
        }
        if (!this.silent) {
          const suffix = modNotes.filter(Boolean).join(" ");
          this.log(`✨ ${member.name}の「${skill.name}」→ ${target.name}！${suffix ? ` ${suffix}` : ""}`);
        }
      }
      this.breakWeaponIfNeeded(member, skill, wp);
      return { keepRyuumyaku: false, checkVictory: false, allowShadowClone: false };
    }

    if (skill.stealth) {
      this.setTransformationState(member, "invisible");
      if (!this.silent) {
        this.log(`🪶 ${member.name}は「${skill.name}」で姿を隠した！`);
      }
      this.breakWeaponIfNeeded(member, skill, wp);
      return { keepRyuumyaku: false, checkVictory: false, allowShadowClone: false };
    }

    if (skill.phantom) {
      if (member.isPhantom) {
        if (!this.silent) {
          this.log(`💠 ${member.name}はすでに幻体状態のため「${skill.name}」は効果がなかった。`);
        }
      } else {
        member.isPhantom = true;
        member.phantomHp = member.maxHp;
        member.hasShadowServant = false;
        if ((member.ryuumyakuBonus || 0) > 0) {
          member.ryuumyakuBonus = 0;
        }
        if (!this.silent) {
          this.log(`💠 ${member.name}は「${skill.name}」で自身の幻体を作り出した！（幻体HP:${member.phantomHp}）`);
        }
      }
      this.breakWeaponIfNeeded(member, skill, wp);
      return { keepRyuumyaku: false, checkVictory: false, allowShadowClone: false };
    }

    if (skill.delayTurn) {
      this.delayedActions.push({
        memberId: member.id,
        memberName: member.name,
        skill,
        wp,
        bonusPower: 0
      });
      if (!this.silent) {
        this.lastPlayerActionLog = `${member.name}は「${skill.name}」の構えをとった！`;
        this.log(`⏳ ${this.lastPlayerActionLog}（ターン終了時に発動）`);
      }
      this.breakWeaponIfNeeded(member, skill, wp);
      return { keepRyuumyaku: true, checkVictory: false, allowShadowClone: false };
    }

    if (this.rollBlindMiss(member, skill.name)) {
      this.clearInvisibility(member);
      this.breakWeaponIfNeeded(member, skill, wp);
      return { keepRyuumyaku: false, checkVictory: false, allowShadowClone: true };
    }

    const isWeak = this.isSkillWeak(member, wp.weaponType, skill.attr);
    const isCritical = this.rollCritical(member);
    const dmg = this.computeAllyWeaponDamage(member, skill, wp, { isWeak, isCritical });
    this.applyDamageToEnemy(member, dmg, { isWeak, isCritical });
    if (skill.bp === 0 && dmg > 0 && this.hasAbility(member, "bp_charge")) {
      this.gainMemberBpByRate(member, 0.1, "BPチャージ");
    }
    const extraNotes = this.silent ? null : [];
    if (skill.defDown) {
      const m = this.applyEnemyDebuff("def", member, true);
      if (extraNotes) extraNotes.push(m);
    }
    if (skill.debuff) {
      const m = this.applyEnemyDebuff(skill.debuff, member, true);
      if (extraNotes) extraNotes.push(m);
    }
    if (skill.nextFirst) {
      this.moveMemberToNextTimelineFront(member);
    }
    const leylineMsg = this.updateLeyline(skill.attr, false, true);
    if (extraNotes && leylineMsg) extraNotes.push(leylineMsg);

    if (!this.silent) {
      const tags = this.formatDamageTags(isCritical, isWeak);
      const extraText = extraNotes.filter(Boolean).join(" ");
      const suffix = `${tags ? `（${tags}）` : ""}${extraText ? ` ${extraText}` : ""}`;
      if (skill.drainHp) {
        const healed = this.healMember(member, dmg);
        this.log(`${member.name}の「${skill.name}」！ ${dmg.toLocaleString()}ダメージ＆HPが${healed.toLocaleString()}回復！${suffix}`);
      } else {
        this.log(`${member.name}の「${skill.name}」！ ${dmg.toLocaleString()}ダメージ！${suffix}`);
      }
    } else if (skill.drainHp) {
      this.healMember(member, dmg);
    }
    this.clearInvisibility(member);
    this.breakWeaponIfNeeded(member, skill, wp);
    return { keepRyuumyaku: false, checkVictory: true, allowShadowClone: true };
  }

  /**
   * 味方全体へ結界（炎の壁・光の壁・ミサイルガード等）を展開する共通ヘルパー
   */
  applyPartyBarrierSpell(member, shieldConfig, logText) {
    for (const m of this.party) {
      this.applyMagicShield(m, shieldConfig);
    }
    if (!this.silent && logText) {
      this.log(logText);
    }
  }

  /**
   * 味方単体へ防御補助結界（水舞・エアスクリーン・金剛盾）を付与する共通ヘルパー
   */
  applyTargetDefenseShieldSpell(member, spell, command, shieldId, extraProps, buildLogText) {
    const target = this.getMemberById(command.targetId || member.id);
    if (!target || target.isDead || target.isPetrified) return;
    const duration = 3 + (member.abilities?.includes("extension") ? 2 : 0);
    this.applyMagicShield(target, {
      id: shieldId,
      name: spell.name,
      turns: duration,
      ...extraProps
    });
    if (!this.silent) {
      this.log(buildLogText(target, duration));
    }
  }

  /**
   * 術コマンド（結界・回復・状態異常治療・強化・攻撃術）を実行する
   */
  executeSpellAction(member, command, isShadowClone) {
    const spell = command.spell;
    member.actedThisTurn = true;
    if (!this.silent) {
      const LOG_WITH_TARGET_TYPES = new Set(["buff_str", "magic_heal", "magic_cure", "buff_stealth"]);
      const targetForLog = LOG_WITH_TARGET_TYPES.has(spell.type)
        ? this.getMemberById(command.targetId || member.id)
        : null;
      this.lastPlayerActionLog = targetForLog
        ? `${member.name}は${targetForLog.name} に「${spell.name}」！`
        : `${member.name} の「${spell.name}」！`;
    }

    if (!isShadowClone) {
      member.bp = Math.max(0, member.bp - this.getSpellBpCost(member, spell));
    }
    member.usedTwoHandedAttack = false;

    const extBonus = member.abilities?.includes("extension") ? 2 : 0;

    switch (spell.type) {
      case "buff_fire_wall":
      case "buff_fire_wall_lv2":
      case "buff_fire_water_null": {
        this.applyPartyBarrierSpell(
          member,
          { id: "fire_wall", name: spell.name, turns: 1, turnEndOnly: true },
          this.silent ? "" : `${member.name}は「${spell.name}」を展開した！`
        );
        normalizeAttrs(spell).forEach(a => this.updateLeyline(a, false));
        if (spell.endTurnAllDmg && !isShadowClone) {
          this.delayedActions.push({
            kind: "SPELL",
            memberId: member.id,
            memberName: member.name,
            spell
          });
        }
        break;
      }

      case "buff_light_wall":
      case "buff_light_wall_lv2": {
        this.applyPartyBarrierSpell(
          member,
          { id: "light_wall", name: spell.name, turns: 1, turnEndOnly: true },
          this.silent ? "" : `${member.name}は「${spell.name}」を展開した！`
        );
        normalizeAttrs(spell).forEach(a => this.updateLeyline(a, false));
        if (spell.endTurnAllDmg && !isShadowClone) {
          this.delayedActions.push({
            kind: "SPELL",
            memberId: member.id,
            memberName: member.name,
            spell
          });
        }
        break;
      }

      case "buff_missile_guard": {
        const duration = 3 + extBonus;
        this.applyPartyBarrierSpell(
          member,
          { id: "buff_missile_guard", name: spell.name, turns: duration },
          this.silent ? "" : `🌪️ ${member.name}は「${spell.name}」を唱えた！ 味方全体に射撃無効の風の結界を展開！（${duration}ターン継続）`
        );
        break;
      }

      case "buff_stealth": {
        const target = this.getMemberById(command.targetId || member.id);
        if (target && !target.isDead && !target.isPetrified && (!target.isInvisible || target.id === member.id)) {
          this.setTransformationState(target, "invisible");
          if (!this.silent) {
            this.log(`👻 ${member.name}は${target.name}に「${spell.name}」を唱えた！ ${target.name}は透明状態になった！`);
          }
        }
        break;
      }

      case "buff_wraith_form": {
        const lpCost = spell.lpCost || 1;
        const isImmortal = member.abilities?.includes("immortal");
        if (!isImmortal && member.lp <= lpCost) {
          if (!this.silent) {
            this.log(`⚠️ ${member.name}はLPが足りないため「${spell.name}」を使えない！`);
          }
          break;
        }
        if (member.isPhantom) {
          if (!this.silent) {
            this.log(`💠 ${member.name}は幻体状態のため「${spell.name}」と併用できない！`);
          }
          break;
        }
        if (!isImmortal) {
          member.lp = Math.max(1, member.lp - lpCost);
        }
        this.setTransformationState(member, "wraith");
        if (!this.silent) {
          const lpNote = isImmortal ? "（不老不死によりLP消費なし）" : `（LP-${lpCost} / 残LP:${member.lp}）`;
          this.log(`👻 ${member.name}は「${spell.name}」を唱え霊体化した！ 物理攻撃ダメージを無効化する！${lpNote}`);
        }
        break;
      }

      case "buff_shadow_servant":
        if (member.isPhantom) {
          if (!this.silent) {
            this.log(`💠 ${member.name}は幻体状態のため「${spell.name}」と併用できない！`);
          }
        } else {
          this.setTransformationState(member, "shadow");
          if (!this.silent) {
            this.log(`👥 ${member.name}は「${spell.name}」を唱えた！ 影分身が現れた！`);
          }
        }
        break;

      case "buff_equip_fuujinken":
      case "buff_heat_hand":
      case "buff_claw_extend": {
        const hadSame = member.createdWeapon?.id === SPELL_CREATED_WEAPONS[spell.type]?.id;
        this.equipCreatedWeapon(member, spell.type);
        const equipNote = (!this.silent && !hadSame)
          ? ` ${member.createdWeapon.icon}${member.name}は「${member.createdWeapon.name}」を生成した！`
          : "";

        if (this.rollBlindMiss(member, spell.name)) {
          if (!this.silent && equipNote) this.log(equipNote.trim());
          this.clearInvisibility(member);
          break;
        }
        const spellAttrs = normalizeAttrs(spell);
        const weakKeys = spell.extraWeakKey ? [...spellAttrs, spell.extraWeakKey] : spellAttrs;
        const isWeak = this.isSpellWeak(member, weakKeys);
        const isCritical = this.rollCritical(member);
        const dmg = this.computeAllySpellDamage(member, spell, spellAttrs, { isWeak, isCritical });
        this.applyDamageToEnemy(member, dmg, { isWeak, isCritical });

        this.equipCreatedWeapon(member, spell.type);
        if (!this.silent) {
          const tags = this.formatDamageTags(isCritical, isWeak);
          this.log(`${member.name}の「${spell.name}」！ ${dmg.toLocaleString()}ダメージ！${tags ? `（${tags}）` : ""}${equipNote}`);
        }

        spellAttrs.forEach(a => this.updateLeyline(a, false));
        this.clearInvisibility(member);
        break;
      }

      case "buff_str": {
        const target = this.getMemberById(command.targetId || member.id);
        if (target && !target.isDead && !target.isPetrified) {
          const modMsg = this.applyStatModifier(target, "str", 5, 3, true, member);
          if (!this.silent) {
            this.log(`✨ ${member.name}は${target.name}に「${spell.name}」を唱えた！ ${modMsg}`);
          }
        }
        break;
      }

      case "buff_ryuumyaku":
        if (member.isPhantom) {
          if (!this.silent) {
            this.log(`💠 ${member.name}は幻体状態のため「${spell.name}」と併用できない！`);
          }
          return { keepRyuumyaku: false, checkVictory: false, allowShadowClone: true };
        }
        member.ryuumyakuBonus = (member.ryuumyakuBonus || 0) + 5;
        if (!this.silent) {
          this.log(`🐉 ${member.name}は「${spell.name}」を唱えた！ 全能力が上昇！（累積+${member.ryuumyakuBonus} / 上限100）`);
        }
        return { keepRyuumyaku: true, checkVictory: false, allowShadowClone: true };

      case "buff_spd": {
        const modMsg = this.applyStatModifier(member, "spd", 3, 3, true, member);
        if (!this.silent) {
          this.log(`✨ ${member.name}は「${spell.name}」を唱えた！ ${modMsg}`);
        }
        break;
      }

      case "buff_water_dance":
        this.applyTargetDefenseShieldSpell(
          member, spell, command, "buff_water_dance",
          { pDefBonus: spell.pDefBonus || 40, waterMitigation: spell.waterMitigation || 0.2 },
          (t, d) => `💧 ${member.name}は${t.name}に「${spell.name}」を唱えた！ 物理防御+40＆水属性軽減！（${d}ターン継続）`
        );
        break;

      case "buff_air_screen":
        this.applyTargetDefenseShieldSpell(
          member, spell, command, "buff_air_screen",
          { pDefBonus: spell.pDefBonus || 40, windMitigation: spell.windMitigation || 0.2 },
          (t, d) => `🌪️ ${member.name}は${t.name}に「${spell.name}」を唱えた！ 物理防御+40＆風属性軽減！（${d}ターン継続）`
        );
        break;

      case "buff_shield_kongou":
        this.applyTargetDefenseShieldSpell(
          member, spell, command, "buff_shield_kongou",
          { physAndEarthMitigation: spell.physAndEarthMitigation || 0.7 },
          (t, d) => `🪨 ${member.name}は${t.name}に「${spell.name}」を唱えた！ 物理70%軽減＆地属性無効！（${d}ターン継続）`
        );
        break;

      case "buff_revive": {
        const target = this.getMemberById(command.targetId || member.id);
        if (target && !target.isDead && !target.isPetrified && target.lp > 0) {
          this.setTransformationState(target, "reviver");
          if (!this.silent) {
            this.log(`🔥 ${member.name}は${target.name}に「${spell.name}」を唱えた！ ${target.name}に不死鳥の加護が宿った！`);
          }
        }
        break;
      }

      case "buff_self_burning":
        this.applyMagicShield(member, {
          id: "buff_self_burning",
          name: spell.name,
          permanent: true,
          power: spell.power || 25
        });
        if (!this.silent) {
          this.log(`🔥 ${member.name}は「${spell.name}」を唱えた！ 炎の結界を纏った！`);
        }
        break;

      case "buff_sword_barrier": {
        const duration = (spell.duration || 4) + extBonus;
        this.applyMagicShield(member, {
          id: "buff_sword_barrier",
          name: spell.name,
          turns: duration
        });
        if (!this.silent) {
          this.log(`⚔️ ${member.name}は「${spell.name}」を唱えた！ 斬撃ダメージを無効化する！（${duration}ターン継続）`);
        }
        break;
      }

      case "buff_quick_time": {
        const wasActive = this.quickTimeTurns > 0;
        this.quickTimeTurns = 3; // 使用ターン + 次ターン + 翌々ターン
        this.refreshNextTimeline();
        if (!this.silent) {
          this.log(
            wasActive
              ? `⏱️ ${member.name}は「${spell.name}」を唱えた！ 時の加速効果が再設定された！`
              : `⏱️ ${member.name}は「${spell.name}」を唱えた！ 次ターンから味方全員が先制行動する！`
          );
        }
        break;
      }

      case "magic_heal": {
        const target = this.getMemberById(command.targetId || member.id);
        if (target && !target.isPetrified && target.lp > 0) {
          if (spell.fullHeal) {
            this.healMember(target, 0, { fullHeal: true });
            const curedList = this.cureMemberStatuses(target, { cureAll: true });
            if (!this.silent) {
              let healText = "HPが全回復";
              if (curedList.length > 0) {
                healText += `＆状態異常（${curedList.join("・")}）回復`;
              }
              this.log(`✨ ${member.name}は${target.name}に「${spell.name}」を唱えた！ ${healText}！`);
            }
          } else {
            const healAmount = this.computeActionHealAmount(member, spell, {
              isSpell: true,
              level: member.skillLevel,
              attr: normalizeAttrs(spell).join("・")
            });
            const actual = this.healMember(target, healAmount);
            const curedList = Array.isArray(spell.cureStatus) && spell.cureStatus.length > 0
              ? this.cureMemberStatuses(target, { cureList: spell.cureStatus })
              : [];
            if (!this.silent) {
              let healText = `HPが${actual}回復`;
              if (curedList.length > 0) {
                healText += `＆${curedList.join("・")}回復`;
              }
              this.log(`✨ ${member.name}は${target.name}に「${spell.name}」を唱えた！ ${healText}！`);
            }
          }
        }
        break;
      }

      case "magic_heal_all": {
        const targets = this.party.filter(m => !m.isDead && !m.isPetrified && m.lp > 0);
        const spellAttrStr = normalizeAttrs(spell).join("・");
        const results = this.silent ? null : [];
        for (const t of targets) {
          const healAmount = this.computeActionHealAmount(member, spell, {
            isSpell: true,
            level: member.skillLevel,
            attr: spellAttrStr
          });
          const actual = this.healMember(t, healAmount);
          const curedList = spell.cureAll ? this.cureMemberStatuses(t, { cureAll: true }) : [];
          if (results) {
            const cureSuffix = curedList.length > 0 ? `(治療:${curedList.join("・")})` : "";
            results.push(`${t.name}:${actual}${cureSuffix}`);
          }
        }
        if (!this.silent) {
          this.log(`✨ ${member.name}の「${spell.name}」！ 味方全体のHPが回復！（${results.join(" / ")}）`);
        }
        break;
      }

      case "magic_cure": {
        const target = this.getMemberById(command.targetId || member.id);
        if (target && !target.isDead && !target.isPetrified && target.lp > 0) {
          const curedList = this.cureMemberStatuses(target, {
            cureAll: true,
            cureExcept: spell.cureAllExcept || []
          });
          if (!this.silent) {
            const resultText = curedList.length > 0
              ? `状態異常（${curedList.join("・")}）が回復した！`
              : "しかし治す状態異常がなかった。";
            this.log(`✨ ${member.name}は${target.name}に「${spell.name}」を唱えた！ ${resultText}`);
          }
        }
        break;
      }

      case "magic_dmg": {
        const spellAttrs = normalizeAttrs(spell);
        const isWeak = this.isSpellWeak(member, spellAttrs);
        const isCritical = this.rollCritical(member);
        const dmg = this.computeAllySpellDamage(member, spell, spellAttrs, { isWeak, isCritical });
        this.applyDamageToEnemy(member, dmg, { isWeak, isCritical });

        const extraNotes = this.silent ? null : [];
        if (spell.clearLeyline) {
          this.leyline = "none";
        } else {
          spellAttrs.forEach(a => {
            const msg = this.updateLeyline(a, false, true);
            if (extraNotes) extraNotes.push(msg);
          });
        }
        if (spell.defDown) {
          const msg = this.applyEnemyDebuff("def", member, true);
          if (extraNotes) extraNotes.push(msg);
        }
        if (spell.debuff) {
          const msg = this.applyEnemyDebuff(spell.debuff, member, true);
          if (extraNotes) extraNotes.push(msg);
        }

        if (!this.silent) {
          const tags = this.formatDamageTags(isCritical, isWeak);
          const extraText = extraNotes.filter(Boolean).join(" ");
          const suffix = `${tags ? `（${tags}）` : ""}${extraText ? ` ${extraText}` : ""}`;
          if (spell.clearLeyline) {
            this.log(`${member.name}の「ファイアストーム」！ ${dmg.toLocaleString()}ダメージ＆地相消滅！${suffix}`);
          } else if (spell.drainHp) {
            const healed = this.healMember(member, dmg);
            this.log(`${member.name}の「${spell.name}」！ ${dmg.toLocaleString()}ダメージ＆HPが${healed.toLocaleString()}回復！${suffix}`);
          } else {
            this.log(`${member.name}の「${spell.name}」！ ${dmg.toLocaleString()}ダメージ！${suffix}`);
          }
        } else if (spell.drainHp) {
          this.healMember(member, dmg);
        }

        this.clearInvisibility(member);
        break;
      }

      case "magic_debuff": {
        const extraNotes = this.silent ? null : [];
        if (spell.debuff) {
          const msg = this.applyEnemyDebuff(spell.debuff, member, true);
          if (extraNotes) extraNotes.push(msg);
        }
        normalizeAttrs(spell).forEach(a => {
          const msg = this.updateLeyline(a, false, true);
          if (extraNotes) extraNotes.push(msg);
        });
        if (!this.silent) {
          const extraText = extraNotes.filter(Boolean).join(" ");
          this.log(`🌑 ${member.name}の「${spell.name}」！${extraText ? ` ${extraText}` : ""}`);
        }
        this.clearInvisibility(member);
        break;
      }

      default:
        break;
    }

    return { keepRyuumyaku: false, checkVictory: true, allowShadowClone: true };
  }

  /**
   * 連携（OVERDRIVE）攻撃を実行し、参加メンバー分の攻撃・ゲージ消費・勝利判定を処理する
   */
  executeOverdriveAction(command) {
    const availableAllies = this.getAvailableOverdriveAllies();
    const maxChain = Math.min(5, this.odUsedCount + 2, availableAllies.length);
    const chainCount = command.chainCount ? Math.min(maxChain, Math.max(2, command.chainCount)) : maxChain;
    const participants = availableAllies.slice(0, chainCount);
    if (participants.length < 2) return;

    const participantMembers = participants
      .map(pActor => this.getMemberById(pActor.id))
      .filter(Boolean);
    const hasUnitedDamageBoost = participantMembers.some(m => m.abilities.includes("united_attack_damage_boost"));
    const hasUnitedFreebie = participantMembers.some(m => m.abilities.includes("united_attack_freebie"));
    const hasCashback = participantMembers.some(m => m.abilities.includes("cashback"));

    let totalDmg = 0;
    const usedSkillLogs = this.silent ? null : [];
    const usedAttrs = [];
    const pickStrongest = (list) =>
      [...list].sort((a, b) => (b.power * (b.count || 1)) - (a.power * (a.count || 1)))[0];

    for (const pActor of participants) {
      const pMem = this.getMemberById(pActor.id);
      pMem.counterStance = null;
      const shadowHits = pMem.hasShadowServant ? 2 : 1;
      const shadowTag = (!this.silent && pMem.hasShadowServant) ? "×2" : "";
      const isOdSkill = (s) => s.power > 0 && !s.healAll && !s.buff && !s.breaksWeapon;
      const validSkills1 = pMem.weapon1Broken ? [] : pMem.skills.filter(s => s.weaponSlot !== 2 && isOdSkill(s));
      const validSkills2 = pMem.weapon2Broken ? [] : pMem.skills.filter(s => s.weaponSlot === 2 && isOdSkill(s));
      const validCreatedSkills = (pMem.createdWeapon?.skills || []).filter(isOdSkill);
      const candidateSkills = [
        ...(validSkills1.length > 0 ? validSkills1 : validSkills2),
        ...validCreatedSkills
      ];

      if (candidateSkills.length > 0) {
        const skill = pickStrongest(candidateSkills);
        const wp = this.getSkillWeaponParams(pMem, skill);
        pMem.usedTwoHandedAttack = TWO_HANDED_WEAPONS.includes(wp.weaponType);
        if (pMem.isBlinded && Math.random() < 0.5) {
          if (usedSkillLogs) usedSkillLogs.push(`${pMem.name}(${skill.name}:暗闇ミス)`);
        } else {
          for (let h = 0; h < shadowHits; h++) {
            const isWeak = this.isSkillWeak(pMem, wp.weaponType, skill.attr);
            const isCritical = this.rollCritical(pMem);
            const dmg = this.computeAllyWeaponDamage(pMem, skill, wp, {
              isWeak,
              isOverdrive: true,
              hasUnitedDamageBoost,
              isCritical
            });
            if (skill.defDown) this.applyEnemyDebuff("def", pMem);
            if (skill.debuff) this.applyEnemyDebuff(skill.debuff, pMem);
            if (skill.nextFirst) {
              this.moveMemberToNextTimelineFront(pMem);
            }
            totalDmg += dmg;
          }
          if (usedSkillLogs) usedSkillLogs.push(`${pMem.name}(${skill.name}${shadowTag})`);
          usedAttrs.push(skill.attr);
        }
      } else {
        pMem.usedTwoHandedAttack = false;
        const attackSpells = (pMem.spells || []).filter(sp => sp.type === "magic_dmg" && sp.power > 0);
        if (attackSpells.length > 0) {
          const spell = pickStrongest(attackSpells);
          const spellAttrs = normalizeAttrs(spell);
          if (pMem.isBlinded && Math.random() < 0.5) {
            if (usedSkillLogs) usedSkillLogs.push(`${pMem.name}(${spell.name}:暗闇ミス)`);
          } else {
            for (let h = 0; h < shadowHits; h++) {
              const isWeak = this.isSpellWeak(pMem, spellAttrs);
              const isCritical = this.rollCritical(pMem);
              const dmg = this.computeAllySpellDamage(pMem, spell, spellAttrs, {
                isWeak,
                isOverdrive: true,
                hasUnitedDamageBoost,
                isCritical
              });
              if (spell.clearLeyline) this.leyline = "none";
              if (spell.defDown) this.applyEnemyDebuff("def", pMem);
              if (spell.debuff) this.applyEnemyDebuff(spell.debuff, pMem);
              totalDmg += dmg;
            }
          }
          if (usedSkillLogs) usedSkillLogs.push(`${pMem.name}(${spell.name}${shadowTag})`);
          usedAttrs.push(spellAttrs.join("・"));
        }
      }

      pActor.done = true;
      pMem.actedThisTurn = true;
      this.clearInvisibility(pMem);
      this.finishPlayerAction(pActor, pMem, { keepRyuumyaku: false });
    }

    this.applyDamageToEnemy(null, totalDmg, { isOverdrive: true, gainOd: false });
    const isFreebieTriggered = hasUnitedFreebie && Math.random() < 0.2;
    let odNote = "";
    if (isFreebieTriggered) {
      this.odGauge = 100;
      if (!this.silent) odNote = "（たまに連携消費なしでゲージ維持！）";
    } else {
      this.odGauge = hasCashback ? 20 : 0;
      if (hasCashback && !this.silent) {
        odNote = "（キャッシュバックで連携ゲージ20返還！）";
      }
    }
    this.odUsedCount++;
    if (!this.silent) {
      this.lastPlayerActionLog = `⚡ ${participants.length} 連携発動（${usedSkillLogs.join(" → ")}）！`;
      this.log(`⚡ ${participants.length}連携発動（${usedSkillLogs.join(" → ")}）！ 合計 ${totalDmg.toLocaleString()}ダメージ！${odNote}`);
    }
    for (const attr of usedAttrs) {
      this.updateLeyline(attr, false);
    }
    this.checkVictory();
  }

  /**
   * 通常攻撃コマンド（破損していない武器または素手）を実行する
   */
  executeBasicAttackAction(member) {
    const useWeapon1 = member.weaponType !== "none" && member.weaponType !== "martial_arts" && !member.weapon1Broken;
    const useWeapon2 = !useWeapon1 && member.weapon2Type && member.weapon2Type !== "none" && member.weapon2Type !== "martial_arts" && !member.weapon2Broken;

    let wpnType = "martial_arts";
    let wpnAtk = 0;
    let wpnLv = member.skillLevel;
    let attackLabel = "パンチ";

    if (useWeapon1) {
      wpnType = member.weaponType;
      wpnAtk = member.weaponAtk;
      wpnLv = member.skillLevel;
      if (!this.silent) attackLabel = `通常攻撃（${member.weaponName}）`;
    } else if (useWeapon2) {
      wpnType = member.weapon2Type;
      wpnAtk = member.weapon2Atk;
      wpnLv = member.weapon2SkillLevel || 10;
      if (!this.silent) attackLabel = `通常攻撃（${member.weapon2Name}）`;
    }

    member.usedTwoHandedAttack = TWO_HANDED_WEAPONS.includes(wpnType);
    member.counterStance = null;
    if (this.rollBlindMiss(member, attackLabel)) {
      if (!this.silent) {
        this.lastPlayerActionLog = `${member.name}は暗闇で「${attackLabel}」を外した！`;
      }
      this.clearInvisibility(member);
      return { keepRyuumyaku: false, checkVictory: false, allowShadowClone: true };
    }
    const range = wpnType === "bow" ? "ranged" : "melee";
    const isWeak = this.isSkillWeak(member, wpnType, "none");
    const isCritical = this.rollCritical(member);
    const dmg = calculateWeaponDamage({
      weaponType: wpnType,
      strength: this.getEffectiveStat(member, "str"),
      dexterity: this.getEffectiveStat(member, "dex"),
      speed: this.getEffectiveSpeed(member),
      weaponVal: wpnAtk,
      power: 10,
      count: 1,
      level: wpnLv,
      rnd: 5,
      rndMin: null,
      enemyDef: this.getEffectiveEnemyDef(),
      abilities: member.abilities,
      isWeak,
      isCritical,
      formationAttackBonus: this.getFormationAttackBonus(member, range),
      isFullHp: member.hp === member.maxHp,
      isEnemyLowHp: this.isEnemyLowHp(),
      leylineState: this.leyline,
      skillAttr: "none"
    });
    this.applyDamageToEnemy(member, dmg, { isWeak, isCritical });
    if (!this.silent) {
      const tags = this.formatDamageTags(isCritical, isWeak);
      this.lastPlayerActionLog = `${member.name} の「${attackLabel}」！`;
      this.log(`${member.name}の「${attackLabel}」！ ${dmg.toLocaleString()}ダメージ！${tags ? `（${tags}）` : ""}`);
    }
    this.clearInvisibility(member);
    return { keepRyuumyaku: false, checkVictory: true, allowShadowClone: true };
  }

  // -----------------------------------------------------------------------
  // 敵行動・味方混乱攻撃・着弾共通処理
  // -----------------------------------------------------------------------

  /**
   * 敵アクターの次行動（7連携・アビスゲート・固定技・重み抽選）を決定し宣言ログを出力する
   */
  prepareEnemyAction(actor) {
    if (actor.chainStepIndex != null) {
      const heroData = SEVEN_HEROES_DATA.find(h => h.id === actor.id);
      const chainAction = SEVEN_HEROES_CHAIN_ACTIONS[actor.chainStepIndex];
      if (heroData && chainAction) {
        this.appearedHeroIds.add(actor.id);
        if (!this.sevenChainTriggered) {
          this.sevenChainTriggered = true;
          this.refreshNextTimeline();
        }
        const logText = this.silent ? "" : `七英雄の「${chainAction.chainDisplayName}」！`;
        if (!this.silent) this.log(logText);
        return { heroData, action: chainAction, logText };
      }
    }
    const heroData = actor.id === BOSS_CORE_HERO.id
      ? BOSS_CORE_HERO
      : SEVEN_HEROES_DATA.find(h => h.id === actor.id);
    if (!heroData) return null;
    if (heroData.id !== BOSS_CORE_HERO.id) {
      this.appearedHeroIds.add(actor.id);
    }
    let action;
    if (actor.forcedSkill === BOSS_CORE_ACTIONS.abyssGate.name) {
      action = BOSS_CORE_ACTIONS.abyssGate;
    } else if (actor.forcedSkill) {
      action = heroData.actions.find(a => a.name === actor.forcedSkill) || heroData.actions[0];
    } else {
      const totalWeight = heroData.actions.reduce((sum, a) => sum + a.weight, 0);
      let r = Math.random() * totalWeight;
      for (const a of heroData.actions) {
        r -= a.weight;
        if (r <= 0) { action = a; break; }
      }
      if (!action) action = heroData.actions[0];
    }
    const logText = this.silent ? "" : `${heroData.name}の「${action.name}」！`;
    if (!this.silent) this.log(logText);
    return { heroData, action, logText };
  }

  /**
   * 宣言済み敵行動を解決する（対象選定・範囲判定・各対象への着弾・地相更新）
   */
  resolveEnemyAction(heroData, action) {
    if (action.isAbyssGate) {
      this.isAbyssGateOpened = true;
      return;
    }
    if (action.dispel) {
      const dispelMsg = this.dispelAllBuffs(true);
      if (dispelMsg) this.appendToLastLog(dispelMsg);
      const leylineMsg = this.updateLeyline(action.attr, true, true);
      if (leylineMsg) this.appendToLastLog(leylineMsg);
      return;
    }
    const aliveMembers = this.party.filter(m => !m.isDead && !m.isPetrified);
    if (aliveMembers.length === 0) return;
    const hasDamage = getEnemyAttackPower(heroData, action) > 0;
    const targetableMembers = this.party.filter(
      m => !m.isPetrified && m.lp > 0 && (!m.isDead || hasDamage)
    );
    const isEnemyChain = Boolean(action.isEnemyChain);

    if (action.status === "marionette") {
      const puppetTarget = this.pickTargetByAggro(aliveMembers);
      const others = aliveMembers.filter(m => m.id !== puppetTarget.id);
      if (!this.silent) {
        const allTargets = [puppetTarget, ...others];
        this.appendToLastLog(`→ ${allTargets.map(m => m.name).join("、")}！`);
      }
      this.applyEnemyHit(heroData, { ...action, status: "puppet_target" }, puppetTarget, true);
      if (this.checkWipeout()) return;
      for (const m of others) {
        this.applyEnemyHit(heroData, { ...action, aoe: true, status: "marionette_controlled" }, m, true);
        if (this.checkWipeout()) return;
      }
    } else if (action.aoe || action.rangeType) {
      const targets = action.aoe
        ? targetableMembers
        : this.getAffectedTargets(targetableMembers, this.pickTargetByAggro(aliveMembers), action.rangeType);
      if (!this.silent) {
        this.appendToLastLog(`→ ${targets.map(m => m.name).join("、")}！`);
      }
      for (const m of targets) {
        this.applyEnemyHit(heroData, action, m, true, isEnemyChain);
        if (this.checkWipeout()) return;
      }
    } else {
      let target = null;
      if (action.soulSteal) {
        const impairedTargets = aliveMembers.filter(m => m.isParalyzed || m.isCharmed);
        if (impairedTargets.length > 0) {
          target = this.pickTargetByAggro(impairedTargets);
        }
      }
      if (!target) {
        target = this.pickTargetByAggro(aliveMembers);
      }
      if (!this.silent) {
        this.appendToLastLog(`→ ${target.name}！`);
      }
      this.applyEnemyHit(heroData, action, target, false, isEnemyChain);
      if (this.checkWipeout()) return;
    }
    const leylineMsg = this.updateLeyline(action.attr, true, true);
    if (leylineMsg) this.appendToLastLog(leylineMsg);
  }

  /**
   * 操られ状態の味方が狙われ対象に対して自動攻撃を実行する
   */
  executeMarionetteAction(attacker) {
    const puppetTarget = this.party.find(m => m.isPuppetTarget && !m.isDead && !m.isPetrified);
    if (!puppetTarget) {
      if (!this.silent) {
        this.lastPlayerActionLog = `🧵 操られ状態の${attacker.name} は対象がいないため何もしなかった。`;
        this.log(this.lastPlayerActionLog);
      }
      return;
    }
    this.performRandomAllyAttack(attacker, puppetTarget, "操られ");
  }

  /**
   * 魅了・混乱状態の味方が他の味方1名をランダムに選んで自動攻撃する
   */
  executeConfusedAllyAction(attacker) {
    const stateLabel = attacker.isCharmed ? "魅了" : "混乱";
    const otherAliveTargets = this.party.filter(
      m => m.id !== attacker.id && !m.isDead && !m.isPetrified
    );
    const otherDeadTargets = this.party.filter(
      m => m.id !== attacker.id && m.isDead && !m.isPetrified && m.lp > 0
    );
    const targetPool = otherAliveTargets.length > 0 ? otherAliveTargets : otherDeadTargets;
    if (targetPool.length > 0) {
      const target = targetPool[Math.floor(Math.random() * targetPool.length)];
      this.performRandomAllyAttack(attacker, target, stateLabel);
      return;
    }
    if (!this.silent) {
      this.lastPlayerActionLog = `💫 ${stateLabel}状態の${attacker.name} は攻撃対象がいないため何もしなかった。`;
      this.log(this.lastPlayerActionLog);
    }
  }

  /**
   * 混乱・魅了・操られ状態の味方が所持技/術/通常攻撃からランダムに選んで味方へ攻撃する
   */
  performRandomAllyAttack(attacker, primaryTarget, stateLabel) {
    const usableSkills = (attacker.skills || []).filter(s => {
      const isBroken = s.weaponSlot === 2 ? attacker.weapon2Broken : attacker.weapon1Broken;
      return (
        !isBroken &&
        !s.isCounter &&
        !s.isStance &&
        !s.healAll &&
        !s.buff &&
        (s.power || 0) > 0 &&
        attacker.bp >= this.getSkillBpCost(attacker, s)
      );
    });
    const usableSpells = (attacker.spells || []).filter(
      s => s.type === "magic_dmg" && (s.power || 0) > 0 && attacker.bp >= this.getSpellBpCost(attacker, s)
    );
    const allOptions = [
      ...usableSkills.map(s => ({ kind: "SKILL", data: s })),
      ...usableSpells.map(s => ({ kind: "SPELL", data: s }))
    ];

    let chosenAction = null;
    let actionId = null;
    let actionName = "通常攻撃";
    let area = null;
    let status = null;
    let hits = 1;
    let isPhys = true;
    let attr = "none";
    let drainHp = false;
    let calcHitDamageForTarget = () => 0;

    const getTargetAllyDef = (target, baseDef, isShieldActivated = false) => {
      const withShield = isShieldActivated
        ? Math.min(255, baseDef + (target.shieldDefBonus || 0) * 2)
        : baseDef;
      return Math.max(0, withShield);
    };

    if (allOptions.length > 0) {
      const chosen = allOptions[Math.floor(Math.random() * allOptions.length)];
      chosenAction = chosen.data;
      actionId = chosen.data.id || null;
      actionName = chosen.data.name;
      area = chosen.data.area || null;
      status = chosen.data.status || null;
      const chosenCost = chosen.kind === "SKILL"
        ? this.getSkillBpCost(attacker, chosen.data)
        : this.getSpellBpCost(attacker, chosen.data);
      attacker.bp = Math.max(0, attacker.bp - chosenCost);

      if (chosen.kind === "SKILL") {
        const skill = chosen.data;
        const wp = this.getSkillWeaponParams(attacker, skill);
        attacker.usedTwoHandedAttack = TWO_HANDED_WEAPONS.includes(wp.weaponType);
        isPhys = true;
        attr = skill.attr;
        hits = this.getSkillHitCount(skill, wp.skillLevel);
        calcHitDamageForTarget = (target, isShieldActivated = false) =>
          this.computeAllyWeaponDamage(attacker, skill, wp, {
            count: 1,
            enemyDef: getTargetAllyDef(target, this.getEffectiveDefense(target, "pDef"), isShieldActivated),
            isCritical: this.rollCritical(attacker),
            elemAttr: skill.range ? skill.attr : "none"
          });
      } else {
        const spell = chosen.data;
        const spellAttrs = normalizeAttrs(spell);
        attacker.usedTwoHandedAttack = false;
        isPhys = false;
        attr = spellAttrs.join("・");
        drainHp = Boolean(spell.drainHp);
        hits = spell.count || 1;
        calcHitDamageForTarget = (target, isShieldActivated = false) =>
          this.computeAllySpellDamage(attacker, spell, spellAttrs, {
            count: 1,
            enemyDef: getTargetAllyDef(target, this.getEffectiveDefense(target, "mDef"), isShieldActivated),
            isCritical: this.rollCritical(attacker)
          });
      }
    } else {
      attacker.usedTwoHandedAttack = TWO_HANDED_WEAPONS.includes(attacker.weaponType);
      const defaultRange = attacker.weaponType === "bow" ? "ranged" : "melee";
      hits = 1;
      calcHitDamageForTarget = (target, isShieldActivated = false) =>
        calculateWeaponDamage({
          weaponType: attacker.weaponType,
          strength: this.getEffectiveStat(attacker, "str"),
          dexterity: this.getEffectiveStat(attacker, "dex"),
          speed: this.getEffectiveSpeed(attacker),
          weaponVal: attacker.weaponAtk,
          power: 10,
          count: 1,
          level: attacker.skillLevel,
          rnd: 5,
          rndMin: null,
          enemyDef: getTargetAllyDef(target, this.getEffectiveDefense(target, "pDef"), isShieldActivated),
          formationAttackBonus: this.getFormationAttackBonus(attacker, defaultRange),
          abilities: attacker.abilities,
          isFullHp: attacker.hp === attacker.maxHp
        });
    }

    // 範囲対象リストの決定（行動者自身は除外）
    const otherAlive = this.party.filter(m => m.id !== attacker.id && !m.isDead && !m.isPetrified);
    const otherTargetable = otherAlive.length > 0
      ? otherAlive
      : this.party.filter(m => m.id !== attacker.id && m.isDead && !m.isPetrified && m.lp > 0);

    let targets = [primaryTarget];
    if (area === "all") {
      targets = otherTargetable;
    } else if (area === "random") {
      targets = otherTargetable.length > 0
        ? [otherTargetable[Math.floor(Math.random() * otherTargetable.length)]]
        : [primaryTarget];
    } else if (area) {
      targets = this.getAffectedTargets(otherTargetable, primaryTarget, area);
    }

    if (!this.silent) {
      const targetNamesText = targets.map(t => t.name).join("、");
      this.lastPlayerActionLog = `💫 ${stateLabel}状態の${attacker.name}が${targetNamesText} に「${actionName}」！`;
      this.log(this.lastPlayerActionLog);
    }

    for (const target of targets) {
      if (isPhys && attacker.isBlinded && Math.random() < 0.5) {
        if (!this.silent) {
          this.log(`🕶️ ${attacker.name}は暗闇で目が見えず${target.name}への「${actionName}」を外した！`);
        }
        continue;
      }
      this.applyDamageToAlly({
        attacker,
        attackerName: attacker.name,
        action: chosenAction,
        actionId,
        actionName,
        attr,
        isPhys,
        calcHitDamage: (isShieldActivated = false) => calcHitDamageForTarget(target, isShieldActivated),
        hits,
        target,
        drainHp,
        status,
        isMultiTarget: targets.length > 1
      });
      if (this.checkWipeout()) break;
    }

    // 地相変化の適用（ファイアストームの地相消滅含む）
    if (chosenAction?.clearLeyline) {
      if (this.leyline !== "none") {
        this.leyline = "none";
        if (!this.silent) {
          this.log("✨ ファイアストームにより地相が消滅した！");
        }
      }
    } else {
      for (const a of normalizeAttrs(chosenAction)) {
        const leylineMsg = this.updateLeyline(a, false, true);
        if (leylineMsg && !this.silent) this.appendToLastLog(leylineMsg);
      }
    }

    this.clearInvisibility(attacker);
    if ((attacker.ryuumyakuBonus || 0) > 0) {
      attacker.ryuumyakuBonus = 0;
      if (!this.silent) {
        this.log(`🐉 ${attacker.name}の竜脈効果が切れた。`);
      }
    }
  }

  /**
   * 生存メンバーからヘイト（標的率）重みに基づいて対象を1名抽選する
   */
  pickTargetByAggro(aliveMembers) {
    const visibleMembers = aliveMembers.filter(
      m => !m.isInvisible && !m.abilities.includes("hide_stance")
    );
    const pool = visibleMembers.length > 0 ? visibleMembers : aliveMembers;
    const finalWeights = calculateAggroWeights(pool, this.formation?.slots, this.isFormationActive());
    const sum = finalWeights.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum;
    for (let i = 0; i < pool.length; i++) {
      r -= finalWeights[i];
      if (r <= 0) return pool[i];
    }
    return pool[0];
  }

  /**
   * 範囲攻撃（circle / row / col）に巻き込まれる味方対象一覧を返す
   */
  getAffectedTargets(aliveMembers, primaryTarget, rangeType) {
    const originSlot = this.formation?.slots?.[primaryTarget.slotIndex];
    if (!originSlot) return [primaryTarget];
    return aliveMembers.filter(m => {
      if (m.id === primaryTarget.id) return true;
      const targetSlot = this.formation.slots[m.slotIndex];
      if (!targetSlot) return false;
      const dRow = Math.abs(targetSlot.row - originSlot.row);
      const dCol = Math.abs(targetSlot.col - originSlot.col);
      if (rangeType === "circle" || rangeType === "circle_medium") return Math.hypot(dRow, dCol) <= 2.1 + 1e-9;
      if (rangeType === "circle_large") return Math.hypot(dRow, dCol) <= 3.1 + 1e-9;
      if (rangeType === "row") return dRow <= 1.0 + 1e-9;
      if (rangeType === "col") return dCol <= 1.0 + 1e-9;
      return false;
    });
  }

  /**
   * 盾・ガーダーの発動抽選を行う（両手武器使用後は発動しない）
   */
  rollShieldBlock(target) {
    const canUseShield = target.shieldBlockRate > 0 && !target.usedTwoHandedAttack;
    if (!canUseShield) {
      return { isGarderBlocked: false, isShieldActivated: false };
    }
    const slot = this.formation?.slots?.[target.slotIndex];
    const shieldBonus = (this.isFormationActive() && slot?.shieldBonus) ? slot.shieldBonus : 0;
    const effectiveBlockRate = target.shieldBlockRate * (1 + shieldBonus);
    if (Math.random() < effectiveBlockRate) {
      if (target.shieldIsGarder) {
        if (!this.silent) {
          this.recentDefenses.push({ memberId: target.id, type: "garder", icon: "🛡️" });
        }
        return { isGarderBlocked: true, isShieldActivated: false };
      }
      return { isGarderBlocked: false, isShieldActivated: true };
    }
    return { isGarderBlocked: false, isShieldActivated: false };
  }

  /**
   * 1ヒット分のダメージを対象（または幻体）に適用し、サヴァイヴ・戦闘不能を判定する
   */
  applySingleHitToMember(target, hitDmg, surviveThreshold) {
    if (target.isDead) {
      return { survived: false, knockedOutMsg: "" };
    }
    if (target.isPhantom) {
      target.phantomHp = Math.max(0, (target.phantomHp || 0) - hitDmg);
      if (target.phantomHp === 0) {
        target.isPhantom = false;
        return {
          survived: false,
          knockedOutMsg: this.silent ? "" : `💠 ${target.name}の幻体が消滅し、本体に戻った！`
        };
      }
      return { survived: false, knockedOutMsg: "" };
    }
    const prevHp = target.hp;
    target.hp = Math.max(0, prevHp - hitDmg);
    if (target.hp === 0) {
      if (target.abilities.includes("survive") && prevHp >= surviveThreshold) {
        target.hp = 1;
        return { survived: true, knockedOutMsg: "" };
      }
      return {
        survived: false,
        knockedOutMsg: this.knockOutMember(target, "", 1, true)
      };
    }
    return { survived: false, knockedOutMsg: "" };
  }

  /**
   * 敵攻撃（applyEnemyHit）と味方同士の攻撃（applyDamageToAlly）の共通着弾処理
   */
  processIncomingAttack({
    target,
    attackerName,
    action = null,
    actionName,
    actionKeys,
    attrs,
    isPhys,
    hasDamage,
    hits = 1,
    calcHitDamage,
    isMultiTarget = false,
    isEnemyChain = false,
    drainHp = false,
    onDrainHp = null,
    onAfterMitigations = null,
    onDamageApplied = null
  }) {
    const silent = this.silent;
    const prefix = "";
    const attackSubject = silent ? "" : (isMultiTarget ? `「${actionName}」` : `${attackerName}の「${actionName}」`);
    const lineSegments = silent ? null : [];
    const emptyAborted = { lineSegments: EMPTY_SEGMENTS, aborted: true };
    const isAllyAttack = isMultiTarget === "ALLY_ATTACK";
    const emitImmediate = (msg) => {
      if (silent) return;
      if (isAllyAttack) {
        this.log(msg);
      } else {
        this.appendToLastLog(msg);
      }
    };

    // 戦闘不能中キャラクターの巻き込み処理
    if (target.isDead) {
      if (hasDamage && target.lp > 0) {
        if (target.abilities?.includes("immortal")) {
          if (!silent) emitImmediate(`🛡️ 戦闘不能中の${target.name}が巻き込まれたが「不老不死」でLPは減少しなかった！`);
          return emptyAborted;
        }
        target.lp = Math.max(0, target.lp - 1);
        if (!silent) {
          if (target.lp === 0) {
            emitImmediate(`🪦 戦闘不能中の${target.name}が巻き込まれLPが0になり死亡した！（回復不能）`);
          } else {
            emitImmediate(`💔 戦闘不能中の${target.name}が巻き込まれLPが1減少！（残LP: ${target.lp}）`);
          }
        }
      }
      return emptyAborted;
    }

    const attrList = normalizeAttrs(attrs);

    // シャドウサーバント（純粋な物理攻撃を1回だけ無効化して消滅）
    const isPurePhysical = isPhys && !action?.isSpellTech && attrList.every(a => !a || a === "none");
    if (hasDamage && target.hasShadowServant && isPurePhysical) {
      target.hasShadowServant = false;
      if (!silent) {
        this.recentDefenses.push({ memberId: target.id, type: "shadow", icon: "👥" });
        emitImmediate(`👥 ${target.name}の影分身が身代わりになり${attackSubject}を無効化して消滅した！`);
      }
      return emptyAborted;
    }

    // 見切り回避判定
    if (this.canEvade(target) && Array.isArray(target.evasions) && actionKeys.some(k => target.evasions.includes(k))) {
      if (!silent) {
        this.recentDefenses.push({ memberId: target.id, type: "evade", icon: "👁️" });
      }
      return emptyAborted;
    }

    // 見切り閃き・ソウルスティール・ライフスティール等の敵固有事前判定
    if (onAfterMitigations) {
      const earlyResult = onAfterMitigations();
      if (earlyResult?.aborted) return earlyResult;
    }

    // 恩寵・各種結界による無効化判定
    const blessing = this.checkElementalBlessing(target, attrList);
    if (blessing) {
      if (!silent) {
        this.recentDefenses.push({ memberId: target.id, type: "grace", icon: blessing.icon });
        emitImmediate(`${blessing.icon} ${target.name}は「${blessing.name}」で${attackSubject}を無効化した！`);
      }
      return emptyAborted;
    }
    const SHIELD_IMMUNITIES = [
      { id: "fire_wall", type: "firewall", icon: "🔥", label: "炎の壁", match: () => attrList.some(a => a && (a.includes("pyrology") || a.includes("hydrology"))) },
      { id: "buff_shield_kongou", type: "shield", icon: "🪨", label: "金剛盾", match: () => attrList.some(a => a && a.includes("terrology")) },
      { id: "buff_self_burning", type: "self_burning", icon: "🔥", label: "セルフバーニング", match: () => attrList.some(a => a && a.includes("pyrology")) },
      { id: "buff_missile_guard", type: "missile_guard", icon: "🌪️", label: "ミサイルガード", match: () => hasDamage && this.isMissileAttack(action, actionKeys) }
    ];
    for (const rule of SHIELD_IMMUNITIES) {
      if (target.magicShield?.id === rule.id && rule.match()) {
        if (!silent) {
          this.recentDefenses.push({ memberId: target.id, type: rule.type, icon: rule.icon });
          emitImmediate(`${rule.icon} ${target.name}は${rule.label}で${attackSubject}を無効化した！`);
        }
        return emptyAborted;
      }
    }

    // ソードバリア（斬撃ダメージのみ無効化・追加効果のデバフ等は防がない）
    let blockedBySwordBarrier = false;
    if (hasDamage && target.magicShield?.id === "buff_sword_barrier" && this.isSlashAttack(action, actionKeys)) {
      if (!silent) {
        this.recentDefenses.push({ memberId: target.id, type: "sword_barrier", icon: "⚔️" });
        lineSegments.push(`⚔️ ${target.name}はソードバリアで${attackSubject}の斬撃ダメージを無効化した！`);
      }
      hasDamage = false;
      blockedBySwordBarrier = true;
    }

    // レイスフォーム（あらゆる物理ダメージを無効化・追加効果の状態異常やデバフは防がない）
    let blockedByWraith = false;
    if (hasDamage && target.isWraith && isPhys) {
      if (!silent) {
        this.recentDefenses.push({ memberId: target.id, type: "wraith", icon: "👻" });
        lineSegments.push(`👻 ${target.name}はレイスフォームで${attackSubject}の物理ダメージを無効化した！`);
      }
      hasDamage = false;
      blockedByWraith = true;
    }

    // 構え技（カウンター状態）判定
    if (target.counterStance && this.canAct(target) && !isMultiTarget && !isEnemyChain && isPhys) {
      const stance = target.counterStance;
      const baseRate = stance.skill.counterRate ?? 0.5;
      const rate = target.abilities.includes("counter_boost") ? Math.min(1, baseRate * 1.5) : baseRate;
      if (Math.random() < rate) {
        if (!silent) {
          this.recentDefenses.push({ memberId: target.id, type: "counter", icon: "🤺" });
        }
        if (stance.skill.counterAttack && stance.skill.power > 0) {
          const isWeak = this.isSkillWeak(target, stance.weaponType, stance.skill.attr);
          const isCritical = this.rollCritical(target);
          const counterDmg = this.computeAllyWeaponDamage(target, stance.skill, stance, { isWeak, isCritical });
          this.applyDamageToEnemy(target, counterDmg, { isWeak, isCritical });
          if (!silent) {
            const tags = this.formatDamageTags(isCritical, isWeak);
            emitImmediate(`🤺 ${target.name}の「${stance.skill.name}」が発動！ ${attackerName}の「${actionName}」を無効化し ${counterDmg.toLocaleString()}ダメージの反撃！${tags ? `（${tags}）` : ""}`);
          }
          this.updateLeyline(stance.skill.attr, false);
          this.checkVictory();
        } else if (!silent) {
          emitImmediate(`🛡️ ${target.name}は「${stance.skill.name}」で${attackerName}の「${actionName}」を無効化した！`);
        }
        return emptyAborted;
      }
    }

    // オートパリイ判定
    if (!isEnemyChain && isPhys && !target.counterStance && target.abilities.includes("auto_parry") && target.hasSword && Math.random() < 0.4) {
      if (!silent) {
        this.recentDefenses.push({ memberId: target.id, type: "parry", icon: "⚔️" });
        emitImmediate(`${target.name}はオートパリイ！`);
      }
      return emptyAborted;
    }

    // 盾・ガーダー判定
    let shieldZeroNote = "";
    let shieldReduceNote = "";
    let isGarderBlocked = false;
    let isShieldActivated = false;
    if (!isEnemyChain && hasDamage && isPhys) {
      ({ isGarderBlocked, isShieldActivated } = this.rollShieldBlock(target));
      if (!silent) {
        if (isGarderBlocked) {
          shieldZeroNote = `🛡️ ${target.name}はガーダーで防いだ！`;
        } else if (isShieldActivated) {
          shieldReduceNote = `（盾発動：防御+${target.shieldDefBonus}）`;
        }
      }
    }

    for (const d of this.delayedActions) {
      if (d.memberId === target.id && d.skill?.id === "still_blade") {
        d.bonusPower += 2;
        if (!silent) {
          lineSegments.push(`🔥 ${target.name}の不動剣に力が溜まった！（威力+${d.bonusPower}）`);
        }
      }
    }

    // ダメージ計算＆1ヒットごとのダメージ適用
    if (hasDamage && !isGarderBlocked) {
      let totalDmg = 0;
      let cutCount = 0;
      let survived = false;
      let knockedOutMsg = "";
      const surviveThreshold = Math.ceil(target.maxHp * 0.3);
      const initialIsDefending = target.isDefending;
      const initialMagicShield = target.magicShield;
      for (let i = 0; i < hits; i++) {
        if (!target.isDead && target.abilities.includes("damage_nullifier") && Math.random() < 0.2) {
          cutCount++;
          continue;
        }
        const savedDefending = target.isDefending;
        const savedShield = target.magicShield;
        target.isDefending = initialIsDefending;
        target.magicShield = initialMagicShield;
        const hitDmg = calcHitDamage(isShieldActivated);
        target.isDefending = savedDefending;
        target.magicShield = savedShield;
        if (hitDmg <= 0) continue;
        totalDmg += hitDmg;
        const res = this.applySingleHitToMember(target, hitDmg, surviveThreshold);
        survived = res.survived;
        if (res.knockedOutMsg) knockedOutMsg = res.knockedOutMsg;
      }
      if (cutCount > 0) {
        if (hits === 1) {
          if (!silent) {
            this.recentDefenses.push({ memberId: target.id, type: "cut", icon: "✨" });
            emitImmediate(`${isMultiTarget ? "" : `${attackerName}の「${actionName}」を`}${target.name} はダメージカットで無効化！`);
          }
          return emptyAborted;
        }
        if (!silent) {
          lineSegments.push(`🛡️ ${target.name}は${isMultiTarget ? "" : `「${actionName}」`} (${hits}回攻撃)のうち${cutCount} 回をダメージカット！`);
        }
      }
      if (totalDmg > 0) {
        if (!silent) {
          this.recentHits.push({ memberId: target.id, damage: totalDmg, shieldMitigated: isShieldActivated });
          const hitPrefix = isMultiTarget === "ALLY_ATTACK"
            ? `${attackerName}の「${actionName}」→ ${target.name}に`
            : `${prefix}${target.name}に`;
          lineSegments.push(`${hitPrefix}${totalDmg}ダメージ！${shieldReduceNote}`);
        }
        if (onDamageApplied) onDamageApplied(totalDmg, lineSegments);
        if (drainHp && onDrainHp) onDrainHp(totalDmg, lineSegments);
        if (!silent) {
          if (knockedOutMsg) {
            lineSegments.push(knockedOutMsg);
          } else if (survived) {
            lineSegments.push(`🔥 ${target.name}はサヴァイヴでHP1で踏みとどまった！`);
          }
        }
      } else if (!silent) {
        if (isShieldActivated && isMultiTarget !== "ALLY_ATTACK") {
          shieldZeroNote = `🛡️ ${target.name} は盾でダメージを0に抑えた！`;
        }
        if (isMultiTarget === "ALLY_ATTACK") {
          lineSegments.push(`${attackerName}の「${actionName}」→ ${target.name}！`);
        } else if (!isMultiTarget && !blockedBySwordBarrier && !blockedByWraith) {
          lineSegments.push(`${prefix}${target.name}！`);
        }
      }
    } else if (!silent) {
      if (isMultiTarget === "ALLY_ATTACK") {
        lineSegments.push(`${attackerName}の「${actionName}」→ ${target.name}！`);
      } else if (!isMultiTarget && !blockedBySwordBarrier && !blockedByWraith) {
        lineSegments.push(`${prefix}${target.name}！`);
      }
    }

    if (!silent && shieldZeroNote) {
      lineSegments.push(shieldZeroNote);
    }

    // セルフバーニングの近接反撃（直接物理攻撃を受けた後に反撃して解除）
    const isDirectMelee = !isMultiTarget && !isEnemyChain && isPhys &&
      (action?.range ? action.range === "melee" : !this.isMissileAttack(action, actionKeys));
    if (!target.isDead && target.magicShield?.id === "buff_self_burning" && isDirectMelee) {
      const sbPower = target.magicShield.power || 25;
      target.magicShield = null;
      const isWeak = this.isSpellWeak(target, ["pyrology"]);
      const isCritical = this.rollCritical(target);
      const counterDmg = this.computeAllySpellDamage(
        target,
        { power: sbPower, count: 1, rnd: 5 },
        ["pyrology"],
        { isWeak, isCritical }
      );
      this.applyDamageToEnemy(target, counterDmg, { isWeak, isCritical });
      if (!silent) {
        const tags = this.formatDamageTags(isCritical, isWeak);
        lineSegments.push(`🔥 ${target.name}のセルフバーニングが炸裂！ ${counterDmg.toLocaleString()}ダメージの炎反撃！（結界消滅）${tags ? `（${tags}）` : ""}`);
      }
      this.updateLeyline("pyrology", false);
      this.checkVictory();
    }

    return { lineSegments: lineSegments || EMPTY_SEGMENTS, aborted: false };
  }

  /**
   * 味方から味方への攻撃（混乱・魅了・操られ時）の着弾・HP吸収を処理する
   */
  applyDamageToAlly({
    attacker,
    attackerName,
    action = null,
    actionId,
    actionName,
    attr,
    isPhys,
    calcHitDamage,
    hits = 1,
    target,
    drainHp = false,
    status = null,
    isMultiTarget = false
  }) {
    const sampleDmg = typeof calcHitDamage === "function" ? calcHitDamage() : 0;
    const actionKeys = actionId ? [actionId, actionName] : [actionName];
    const { lineSegments, aborted } = this.processIncomingAttack({
      target,
      attackerName,
      action,
      actionName,
      actionKeys,
      attrs: attr,
      isPhys,
      hasDamage: sampleDmg > 0,
      hits,
      calcHitDamage,
      isMultiTarget: isMultiTarget ? true : "ALLY_ATTACK",
      isEnemyChain: false,
      drainHp,
      onDrainHp: (totalDmg, segs) => {
        if (attacker && !attacker.isDead) {
          const healed = this.healMember(attacker, totalDmg);
          if (healed > 0 && segs) {
            segs.push(`💚 ${attacker.name}は体力を吸収しHPが${healed}回復した！`);
          }
        }
      }
    });
    if (!aborted) {
      if (!target.isDead && status) {
        const isLightBallBlind = (actionId === "light_ball" || actionName === "ライトボール") && status === "blind";
        if (!isLightBallBlind || Math.random() < 0.5) {
          const statusMsg = this.applyStatusEffectToMember(target, status);
          if (!this.silent && statusMsg) lineSegments.push(statusMsg);
        }
      }
      if (!this.silent && lineSegments.length > 0) {
        this.log(lineSegments.join(" "));
      }
    }
  }

  /**
   * 敵攻撃の1ヒットあたりダメージを、防御力・防御姿勢・各種軽減・連携倍率から算出する
   */
  calculateEnemyDamage(heroData, target, skill, isOverdrive = false, isShieldActivated = false) {
    const effectiveHero = skill.heroId
      ? (SEVEN_HEROES_DATA.find(h => h.id === skill.heroId) || heroData)
      : heroData;
    const attackPower = getEnemyAttackPower(effectiveHero, skill);
    if (!attackPower || attackPower <= 0) return 0;

    const defType = skill.defType || (skill.isPhys ? "physical" : "magical");
    const targetPDef = this.getEffectiveDefense(target, "pDef");
    const targetMDef = this.getEffectiveDefense(target, "mDef");
    let def = 0;
    if (defType === "physical") {
      def = targetPDef;
    } else if (defType === "magical") {
      def = targetMDef;
    } else if (defType === "composite") {
      def = Math.min(targetPDef, targetMDef);
    }
    if (isShieldActivated && target.shieldDefBonus) {
      def = Math.min(255, def + target.shieldDefBonus * 2);
    }

    const minVar = skill.varianceMin ?? 0.90;
    const maxVar = skill.varianceMax ?? 1.10;
    const randomFactor = minVar + Math.random() * (maxVar - minVar);
    let damage = ((attackPower * 15) / (def + 15)) * randomFactor;
    if (skill.isPhys && this.enemyDebuffs.physAtk.turns > 0) {
      damage *= (1 - this.enemyDebuffs.physAtk.rate);
    } else if (!skill.isPhys && this.enemyDebuffs.magAtk.turns > 0) {
      damage *= (1 - this.enemyDebuffs.magAtk.rate);
    }

    const slot = this.formation?.slots?.[target.slotIndex];
    const isGuardActive = target.isDefending || (this.isFormationActive() && slot?.postGuard && target.actedThisTurn);
    if (isGuardActive) {
      damage *= 0.5;
    }
    if (target.magicShield?.id === "light_wall") {
      damage *= 0.4;
    }

    const actionAttrs = normalizeAttrs(skill);
    if (target.magicShield) {
      if (target.magicShield.waterMitigation && actionAttrs.some(a => a && a.includes("hydrology"))) {
        damage *= (1 - target.magicShield.waterMitigation);
      }
      if (target.magicShield.windMitigation && actionAttrs.some(a => a && a.includes("aerology"))) {
        damage *= (1 - target.magicShield.windMitigation);
      }
      if (target.magicShield.physAndEarthMitigation && (skill.isPhys || actionAttrs.some(a => a && a.includes("terrology")))) {
        damage *= (1 - target.magicShield.physAndEarthMitigation);
      }
    }

    const elemDefBonus = this.getFormationElemBonus(target, actionAttrs, "elemDefBonus");
    if (elemDefBonus > 0) {
      damage *= Math.max(0, 1 - elemDefBonus);
    }
    if (isOverdrive) {
      damage *= (skill.odMultiplier ?? 2.0);
    }
    return Math.max(1, Math.floor(damage));
  }

  /**
   * 敵攻撃の1対象への命中処理（見切り閃き・特殊即死・ダメージ・状態異常・デバフ）を行う
   */
  applyEnemyHit(heroData, action, target, isMultiTarget = false, isOverdrive = false) {
    const silent = this.silent;
    const prefix = "";
    const hasDamage = getEnemyAttackPower(heroData, action) > 0;
    if (!target.isDead && action.soulSteal && !this.soulStealEvadedOnce) {
      this.soulStealEvadedOnce = true;
      if (!silent) this.appendToLastLog("LPが 0減った！※仕様");
      return;
    }

    const actionKey = action.id || action.name;
    const actionAttrs = normalizeAttrs(action);
    const { lineSegments, aborted } = this.processIncomingAttack({
      target,
      attackerName: heroData.name,
      action,
      actionName: action.name,
      actionKeys: [actionKey],
      attrs: actionAttrs,
      isPhys: Boolean(action.isPhys),
      hasDamage,
      hits: action.hits || 1,
      calcHitDamage: (isShieldActivated) => this.calculateEnemyDamage(heroData, target, action, isOverdrive, isShieldActivated),
      isMultiTarget,
      isEnemyChain: Boolean(action.isEnemyChain),
      drainHp: Boolean(action.drainHp),
      onAfterMitigations: () => {
        // 見切り閃き判定
        if (
          this.canAct(target) &&
          !target.isInvisible &&
          !target.isBerserk &&
          (target.sparkedEvasionCount || 0) < 1 &&
          !target.evasions.includes(actionKey)
        ) {
          const evDef = EVASIONS.find(e => e.targetSkill === actionKey && e.difficulty != null);
          const sparkRate = evDef ? getEvasionSparkRate(evDef, ORIGINAL_BOSS_DATA.skillLevel) : 0;
          if (sparkRate > 0 && !this.initialEquippedEvasions.has(actionKey) && Math.random() < sparkRate) {
            target.evasions.push(actionKey);
            if (!Array.isArray(target.sparkedEvasions)) {
              target.sparkedEvasions = [];
            }
            target.sparkedEvasions.push(action.name);
            target.sparkedEvasionCount = (target.sparkedEvasionCount || 0) + 1;
            if (!silent) {
              this.recentDefenses.push({ memberId: target.id, type: "spark", icon: "💡" });
              this.appendToLastLog(`💡 ${target.name}は「${action.name}」の見切りを閃いた！`);
            }
            return { lineSegments: EMPTY_SEGMENTS, aborted: true };
          }
        }
        // 全体状態異常攻撃の命中判定
        if (action.aoe && action.status && !hasDamage && Math.random() < 0.5) {
          return { lineSegments: EMPTY_SEGMENTS, aborted: true };
        }
        // ソウルスティール
        if (action.soulSteal) {
          const msg = this.knockOutMember(target, silent ? "" : "ソウルスティールでLPをすべて奪われ", target.lp, true);
          if (!silent && msg) this.appendToLastLog(msg);
          return { lineSegments: EMPTY_SEGMENTS, aborted: true };
        }
        // ライフスティール
        if (action.lpDmg) {
          if (target.abilities?.includes("immortal")) {
            if (!silent) this.appendToLastLog(`🛡️ ${prefix}${target.name}は「不老不死」でLP減少を無効化した！`);
            return { lineSegments: EMPTY_SEGMENTS, aborted: true };
          }
          const nextLp = Math.max(0, target.lp - action.lpDmg);
          if (nextLp === 0) {
            const msg = this.knockOutMember(target, silent ? "" : "ライフスティールで", action.lpDmg, true);
            if (!silent && msg) this.appendToLastLog(msg);
          } else {
            target.lp = nextLp;
            if (!silent) this.appendToLastLog(`🩸 ${prefix}${target.name}のLPが${action.lpDmg}減少！（残LP: ${target.lp}）`);
          }
          return { lineSegments: EMPTY_SEGMENTS, aborted: true };
        }
        return null;
      },
      onDamageApplied: (totalDmg, segs) => {
        if (target.abilities.includes("damage_converter") && this.odGauge < 100) {
          const prevOd = this.odGauge;
          this.odGauge = Math.min(100, this.odGauge + 5);
          if (!silent && this.odGauge > prevOd && segs) {
            segs.push(`⚡ ${target.name}の「ダメージコンバーター」で連携ゲージ + ${this.odGauge - prevOd}！`);
          }
        }
      },
      onDrainHp: (totalDmg, segs) => {
        const prevEnemyHp = this.enemyHp;
        this.enemyHp = Math.min(this.enemyMaxHp, this.enemyHp + totalDmg);
        const healed = this.enemyHp - prevEnemyHp;
        if (healed > 0) {
          this.recentEnemyHeal += healed;
          this.onEnemyHpChanged();
          if (!silent && segs) {
            segs.push(`💜 ${heroData.name}は体力を吸収しHPが${healed.toLocaleString()}回復！`);
          }
        }
      }
    });
    if (aborted) return;

    if (!target.isDead && action.status) {
      const statusMsg = this.applyStatusEffectToMember(target, action.status);
      if (!silent && statusMsg) lineSegments.push(statusMsg);
    }
    if (!target.isDead && action.addInvisible && !target.isInvisible) {
      this.setTransformationState(target, "invisible");
      if (!silent) lineSegments.push(`👻 ${target.name}は透明状態になった！`);
    }
    if (!target.isDead && action.debuff) {
      if (action.debuff === "str") {
        const msg = this.applyStatModifier(target, "str", -5, 3, true);
        if (!silent) lineSegments.push(msg);
      } else if (action.debuff === "str_spd") {
        const m1 = this.applyStatModifier(target, "str", -5, 3, true);
        const m2 = this.applyStatModifier(target, "spd", -5, 3, true);
        if (!silent) lineSegments.push(m1, m2);
      }
    }
    if (!silent && lineSegments.length > 0) {
      this.appendToLastLog(lineSegments.join(" "));
    }
  }

  /**
   * 敵（七英雄）にデバフ効果を付与する（エクステンションで持続+2回）
   */
  applyEnemyDebuff(debuffType, sourceMember = null, silent = false) {
    if (!debuffType) return "";
    const extBonus = sourceMember?.abilities?.includes("extension") ? 2 : 0;
    const duration = 3 + extBonus;
    const suppressLog = silent || this.silent;
    const logs = suppressLog ? null : [];

    if (debuffType === "def" || debuffType === "res") {
      this.enemyDebuffs.def = { value: -5, turns: duration };
      if (this.silent) return "";
      const msg = `⬇️ 七英雄の防御力が下がった！（${duration}回行動継続）`;
      if (!silent) this.log(msg);
      return msg;
    }

    if (debuffType === "str" || debuffType === "all") {
      this.enemyDebuffs.physAtk = { rate: 0.1, turns: duration };
      if (logs) logs.push(`物理攻撃力が下がった！（${duration}回行動継続）`);
    }
    if (debuffType === "mag" || debuffType === "all") {
      this.enemyDebuffs.magAtk = { rate: 0.1, turns: duration };
      if (logs) logs.push(`術攻撃力が下がった！（${duration}回行動継続）`);
    }
    if (debuffType === "spd" || debuffType === "all") {
      this.enemyDebuffs.spd = { value: -5, turns: duration };
      this.refreshNextTimeline();
      if (logs) logs.push(`行動速度が下がった！（${duration}回行動継続）`);
    }

    if (logs && logs.length > 0) {
      const msg = `⬇️ 七英雄の${logs.join(" ")}`;
      this.log(msg);
      return msg;
    }
    return "";
  }

  /**
   * 七英雄の1行動完了時に敵デバフの残り回数を減算し、切れた場合に解除する
   */
  tickEnemyDebuffs() {
    const entries = [
      { key: "physAtk", label: "物理攻撃力低下", reset: { rate: 0, turns: 0 } },
      { key: "magAtk", label: "術攻撃力低下", reset: { rate: 0, turns: 0 } },
      { key: "def", label: "防御力低下", reset: { value: 0, turns: 0 } },
      { key: "spd", label: "行動速度低下", reset: { value: 0, turns: 0 } }
    ];
    let spdExpired = false;
    for (const { key, label, reset } of entries) {
      const state = this.enemyDebuffs[key];
      if (state && state.turns > 0) {
        state.turns--;
        if (state.turns <= 0) {
          this.enemyDebuffs[key] = reset;
          if (key === "spd") spdExpired = true;
          if (!this.silent) {
            this.log(`⌛ 七英雄の${label}効果が切れた。`);
          }
        }
      }
    }
    if (spdExpired) {
      this.refreshNextTimeline();
    }
  }

  // -----------------------------------------------------------------------
  // 地相・ターン終了処理
  // -----------------------------------------------------------------------

  /**
   * 冥・天属性の攻撃に応じて地相（冥弱・冥強・なし）の発生・強化・弱体化を更新する
   */
  updateLeyline(attr, isEnemy, silent = false) {
    if (!attr || attr === "none") return "";
    if (attr.includes("umbrology")) {
      if (this.leyline === "none" || this.leyline === "weak") {
        const chance = isEnemy ? 0.2 : this.leylineUpgradeChance;
        if (Math.random() < chance) {
          const wasNone = this.leyline === "none";
          this.leyline = wasNone ? "weak" : "strong";
          this.leylineUpgradeChance = 0.2;
          if (this.silent) return "";
          const msg = wasNone
            ? "🌑 冥属性攻撃により地相「冥（弱）」が発生した！"
            : "🌑 冥属性攻撃により地相が「冥（強）」に変化した！";
          if (!silent) this.log(msg);
          return msg;
        } else if (!isEnemy) {
          this.leylineUpgradeChance = Math.min(1.0, Number((this.leylineUpgradeChance + 0.2).toFixed(2)));
        }
      }
    } else if (attr.includes("cosmology") && this.leyline !== "none") {
      if (Math.random() < 0.5) {
        const wasStrong = this.leyline === "strong";
        this.leyline = wasStrong ? "weak" : "none";
        if (this.silent) return "";
        const msg = wasStrong
          ? "✨ 天属性攻撃により地相が「冥（弱）」に弱体化した！"
          : "✨ 天属性攻撃により地相が解除された！";
        if (!silent) this.log(msg);
        return msg;
      }
    }
    return "";
  }

  /**
   * ターン終了処理（地相再生・毒・麻痺・能力変化/結界のターン経過・次ターン遷移）を行う
   */
  endTurn() {
    const silent = this.silent;
    if (this.leyline === "weak" || this.leyline === "strong") {
      const isWeak = this.leyline === "weak";
      const healAmount = isWeak ? ORIGINAL_BOSS_DATA.weakLeylineHeal : ORIGINAL_BOSS_DATA.strongLeylineHeal;
      const prevEnemyHp = this.enemyHp;
      this.enemyHp = Math.min(this.enemyMaxHp, this.enemyHp + healAmount);
      if (this.enemyHp > prevEnemyHp) {
        this.recentEnemyHeal = this.enemyHp - prevEnemyHp;
        this.onEnemyHpChanged();
      }
      if (!silent) {
        this.log(`🌑 冥地相（${isWeak ? "弱" : "強"}）により七英雄のHPが${healAmount.toLocaleString()}回復！`);
      }
      const regenRate = isWeak ? 0.1 : 0.2;
      for (const m of this.party) {
        if (m.isDead || m.isPetrified || !m.abilities.includes("umbrology_blessing")) continue;
        if (m.hp < m.maxHp) {
          const regenAmount = Math.max(1, Math.floor(m.maxHp * regenRate));
          const actualHeal = this.healMember(m, regenAmount);
          if (actualHeal > 0 && !silent) {
            this.log(`🌑 ${m.name}は「冥神の恩寵」によりHPが${actualHeal}回復した！`);
          }
        }
      }
    }

    for (const m of this.party) {
      if (m.isDead || m.isPetrified) continue;
      if (m.isPoisoned) {
        const poisonDmg = Math.floor(m.maxHp * 0.1);
        const prevHp = m.hp;
        m.hp = Math.max(0, prevHp - poisonDmg);
        if (!silent) {
          const actualPoisonDmg = prevHp - m.hp;
          if (actualPoisonDmg > 0) {
            this.recentHits.push({ memberId: m.id, damage: actualPoisonDmg });
          }
          this.log(`🧪 ${m.name}は毒のダメージを受けた！（${poisonDmg}ダメージ）`);
        }
        if (m.hp === 0) {
          this.knockOutMember(m, silent ? "" : "毒により");
          if (this.checkWipeout()) return;
          continue;
        }
      }
      if (m.isParalyzed) {
        m.paralyzeTurns = Math.max(0, (m.paralyzeTurns || 0) - 1);
        if (m.paralyzeTurns === 0) {
          m.isParalyzed = false;
          if (!silent) {
            this.log(`✨ ${m.name}の麻痺が治った！`);
          }
        }
      }
    }

    for (const m of this.party) {
      if (m.magicShield && m.magicShield.turnEndOnly) {
        m.magicShield.turns--;
        if (m.magicShield.turns <= 0) {
          m.magicShield = null;
        }
      }
      m.isDefending = false;
      m.counterStance = null;
      m.actedThisTurn = false;
      m.usedTwoHandedAttack = false;
      m.isMarionette = false;
      m.isPuppetTarget = false;
    }

    if (this.checkWipeout()) return;
    this.delayedActions = [];
    if (this.quickTimeTurns > 0) {
      this.quickTimeTurns--;
      if (this.quickTimeTurns === 0 && !silent) {
        this.log("⌛ クイックタイムの効果が切れた。");
      }
    }
    this.turn++;
    if (!silent) {
      this.log(`${this.turn}ターン目`);
    }
    this.currentTimeline = this.nextTimeline;
    if (this.turn === 8) {
      this.promoteFirstEnemyToTop(this.currentTimeline);
      this.pendingBarrierChange = true;
    }
    for (const m of this.party) {
      m.nextFirst = false;
    }
    this.nextTimeline = this.buildTurnTimeline(this.turn + 1);
  }
}