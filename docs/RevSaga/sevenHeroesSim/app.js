import { CHARACTERS, CLASS_ABILITIES, SPECIAL_ABILITIES, getInnateAbility } from "./data/characters.js";
import { WEAPONS, ARMORS } from "./data/items.js";
import { WEAPON_SKILLS, getAvailableSpells, FORMATIONS, EVASIONS } from "./data/skills.js";
import { BattleEngine, calculateAggroWeights } from "./core/battleEngine.js";
import { getPresetForWeapon } from "./data/presets.js";
import { SEVEN_HEROES_DATA, getEnemyAttackPower } from "./data/enemies.js";

// =========================================================================
// 定数・マスタマッピング定義
// =========================================================================

const CLASS_LABELS = Object.freeze({
  final_emperor: "皇帝",
  heavy_infantry: "帝国重装歩兵",
  light_infantry_m: "帝国軽装歩兵(男)",
  light_infantry_f: "帝国軽装歩兵(女)",
  ranger_m: "帝国猟兵(男)",
  ranger_f: "帝国猟兵(女)",
  court_mage_m: "宮廷魔術士(男)",
  court_mage_f: "宮廷魔術士(女)",
  mercenary_m: "フリーファイター(男)",
  mercenary_f: "フリーファイター(女)",
  freelance_mage_m: "フリーメイジ(男)",
  freelance_mage_f: "フリーメイジ(女)",
  imperial_guard_m: "インペリアルガード(男)",
  imperial_guard_f: "インペリアルガード(女)",
  strategist: "軍師",
  levante_guard: "イーストガード",
  desert_guard: "デザートガード",
  amazon: "アマゾネス",
  nomad_m: "ノーマッド(男)",
  nomad_f: "ノーマッド(女)",
  crusader_m: "ホーリーオーダー(男)",
  crusader_f: "ホーリーオーダー(女)",
  hunter: "ハンター",
  diver: "海女",
  corsair: "武装商船団",
  saigo_clansman: "サイゴ族",
  martial_artist: "格闘家",
  vagabond_m: "シティシーフ(男)",
  vagabond_f: "シティシーフ(女)",
  salamander: "サラマンダー",
  mole: "モール",
  nereid: "ネレイド",
  iris: "イーリス",
  ninja: "忍者",
  diviner: "陰陽師",
  dancer: "踊り子",
  imperial_blacksmith: "帝国鍛冶職人"
});

const WEAPON_LABELS = Object.freeze({
  sword: "剣",
  greatsword: "大剣",
  axe: "斧",
  club: "棍棒",
  spear: "槍",
  shortsword: "小剣",
  bow: "弓",
  martial_arts: "体術",
  none: "なし"
});

const ATTR_LABELS = Object.freeze({
  pyrology: "火",
  hydrology: "水",
  terrology: "地",
  aerology: "風",
  cosmology: "天",
  umbrology: "冥",
  none: "無"
});

const WEAKNESS_SHORT_LABELS = Object.freeze({
  sword: "剣",
  greatsword: "大剣",
  axe: "斧",
  club: "棍",
  spear: "槍",
  shortsword: "小",
  bow: "弓",
  martial_arts: "体",
  pyrology: "火",
  hydrology: "水",
  terrology: "地",
  aerology: "風",
  cosmology: "天",
  umbrology: "冥"
});

const MAGIC_SHIELD_LABELS = Object.freeze({
  buff_self_burning: "🔥セルフバーニング",
  fire_wall: "🔥炎の壁",
  buff_water_dance: "💧水舞い",
  buff_air_screen: "🌪️エアスクリーン",
  buff_missile_guard: "🌪️ミサイルガード",
  missile_guard: "🌪️ミサイルガード",
  buff_shield_kongou: "🪨金剛盾",
  buff_sword_barrier: "⚔️ソードバリア",
  sword_barrier: "⚔️ソードバリア",
  light_wall: "🛡️光の壁"
});

const YAMANOTE_ANGLES = Object.freeze({
  "上野": -35,
  "池袋": -120,
  "新大久保": 202,
  "新宿": 172,
  "恵比寿": 135,
  "五反田": 96,
  "品川": 56
});

const EQUIP_FIELDS = Object.freeze([
  "weaponId", "weapon2Id", "shieldId", "bodyId", "headId", "armId", "legId", "accId"
]);

const DEFAULT_EQUIP_VALUES = Object.freeze({
  weaponId: "martial_arts",
  weapon2Id: "none_weapon",
  shieldId: "none_shield",
  bodyId: "none_body",
  headId: "none_head",
  armId: "none_arm",
  legId: "none_leg",
  accId: "none_acc"
});

const DEFAULT_SKILL_LEVEL = 55;

const CIRCLED_NUMS = Object.freeze(["①", "②", "③", "④", "⑤"]);

// =========================================================================
// アプリケーション状態 & DOMキャッシュ
// =========================================================================

let engine = null;
let currentActiveActor = null;
let partyConfig = [];
let activeCommandTab = "SKILL"; // "SKILL" | "SPELL" | "ITEM" | "OVERDRIVE"
const timers = {
  ally: null,
  enemy: null,
  defeat: null
};
let defeatSequenceDone = false;
let sharedEvasions = ["soulsteal_ev", "temptation", "none_ev", "none_ev"];
let customEmperorName = "てつお";

const weaponTypeSelect = document.getElementById("weapon-type-select");
const formationSelect = document.getElementById("formation-select");
const emperorNameInput = document.getElementById("emperor-name-input");
const emperorNameControl = document.getElementById("emperor-name-control");
const slotsContainer = document.getElementById("party-slots-container");
const allowAllEquipsCheckbox = document.getElementById("allow-all-equips-checkbox");
const unlockAllCharsCheckbox = document.getElementById("unlock-all-chars-checkbox");
const unlockAllAbilitiesCheckbox = document.getElementById("unlock-all-abilities-checkbox");
const unlockAllSkillsCheckbox = document.getElementById("unlock-all-skills-checkbox");
const unlockAllSpellsCheckbox = document.getElementById("unlock-all-spells-checkbox");

// =========================================================================
// 共通ユーティリティ・ラベル・計算補助
// =========================================================================

/**
 * 全武器・全防具（盾・ガーダー・体・頭・腕・足・装飾）の統合配列を返す
 */
function getAllEquipItems() {
  return [
    ...WEAPONS,
    ...ARMORS.shield,
    ...(ARMORS.buckler || []),
    ...ARMORS.body,
    ...ARMORS.head,
    ...ARMORS.arm,
    ...ARMORS.leg,
    ...ARMORS.accessory
  ];
}

/**
 * クラスIDから表示用の日本語クラス名を取得する
 */
function getClassLabel(cls) {
  return CLASS_LABELS[cls] || cls;
}

/**
 * 武器系統IDから表示用の日本語名を取得する
 */
function getWeaponLabel(wType) {
  return WEAPON_LABELS[wType] || wType;
}

/**
 * 属性IDから表示用の日本語名を取得する
 */
function getAttrLabel(attr) {
  return ATTR_LABELS[attr] || attr;
}

/**
 * 最終皇帝の性別に応じたデフォルト皇帝名（てつお / てつこ）を返す
 */
function getDefaultEmperorName(char) {
  if (!char || char.class !== "final_emperor") return "";
  return char.female ? "てつこ" : "てつお";
}

/**
 * 現在の主軸武器系統および「キャラ全解禁」設定に応じた選択可能キャラクター一覧を返す
 */
function getEligibleCharacters(weaponType, unlockAllChars) {
  const isSelectableByFlag = (char) => {
    if (char.selectable === false) return false;
    if (CLASS_ABILITIES[char.class]?.selectable === false) return false;
    return true;
  };

  const isEligible = (char) => {
    if (unlockAllChars) return true;
    if (!isSelectableByFlag(char)) return false;
    if (char.class === "final_emperor") return true;
    return Array.isArray(char.skills) && char.skills.includes(weaponType);
  };

  const emperors = CHARACTERS.filter(
    c => c.class === "final_emperor" && (unlockAllChars || isSelectableByFlag(c))
  );
  const nonEmperorEligible = CHARACTERS.filter(
    c => c.class !== "final_emperor" && isEligible(c)
  );
  return { emperors, nonEmperorEligible };
}

/**
 * パーティスロットに対応するキャラクター定義オブジェクトを取得する
 */
function getCharacterForSlot(slot) {
  return CHARACTERS.find(c => c.id === slot?.charId);
}

/**
 * スロットの表示名を取得する（最終皇帝の場合はカスタム皇帝名を使用）
 */
function getSlotDisplayName(slot) {
  const char = getCharacterForSlot(slot);
  if (!char) return "";
  if (char.class === "final_emperor") {
    return (customEmperorName ?? "").trim() || getDefaultEmperorName(char);
  }
  return char.name;
}

/**
 * 現在のパーティに編成されている最終皇帝キャラクター定義を返す（未編成なら null）
 */
function getEmperorCharacter() {
  const emperorSlot = partyConfig.find(slot => getCharacterForSlot(slot)?.class === "final_emperor");
  return emperorSlot ? getCharacterForSlot(emperorSlot) : null;
}

/**
 * パーティ内に最終皇帝が編成されているかを判定する
 */
function hasEmperorInParty() {
  return Boolean(getEmperorCharacter());
}

/**
 * 装備名の末尾「・改」を除去し、同系統装備の所持上限共有判定用ベース名を返す
 */
function normalizeEquipBaseName(name) {
  return name.replace(/・改$/, "");
}

/**
 * 指定キーの進行用タイマーをクリアする
 */
function clearTimer(key) {
  if (timers[key]) {
    clearTimeout(timers[key]);
    timers[key] = null;
  }
}

/**
 * バトル進行・撃破演出に使用する全タイマーをクリアする
 */
function clearBattleTimers() {
  clearTimer("ally");
  clearTimer("enemy");
  clearTimer("defeat");
}

/**
 * 旧形式の術セット（spellSet）を3系統プロパティ形式へ変換する
 */
function convertLegacySpellSet(m) {
  if (m.magicLightDark !== undefined) return m;
  if (m.spellSet === "offense") {
    return { ...m, magicLightDark: "umbrology", magicFireWater: "pyrology", magicEarthWind: "aerology" };
  }
  return { ...m, magicLightDark: "cosmology", magicFireWater: "hydrology", magicEarthWind: "terrology" };
}

/**
 * キャラクターの体力(vit)から初期HP（5刻み・5〜2000）を算出する
 */
function getDefaultHpForChar(charId) {
  const char = CHARACTERS.find(c => c.id === charId);
  const vit = char?.vit ?? 15;
  const rawHp = 330 + vit * 11;
  return Math.min(2000, Math.max(5, Math.round(rawHp / 5) * 5));
}

/**
 * 1ターン目の上野「月影」を受けた際の生存確率（0〜100%）を算出する
 */
function getTsukikageSurvivalRate(stats) {
  const ueno = SEVEN_HEROES_DATA.find(h => h.id === "ueno");
  const tsukikage = ueno?.actions?.find(a => a.name === "月影");
  const attackPower = getEnemyAttackPower(ueno, tsukikage);

  if (!tsukikage || !attackPower) return 100;

  let refDef = stats.pDef;
  if (tsukikage.defType === "magical") {
    refDef = stats.mDef;
  } else if (tsukikage.defType === "composite") {
    refDef = Math.min(stats.pDef, stats.mDef);
  }

  if (stats.maxHp <= 1) return 0;
  const baseDamage = (attackPower * 15) / (refDef + 15);
  const limitFactor = stats.maxHp / baseDamage;

  if (limitFactor <= tsukikage.varianceMin) return 0;
  if (limitFactor >= tsukikage.varianceMax) return 100;

  const rate = ((limitFactor - tsukikage.varianceMin) / (tsukikage.varianceMax - tsukikage.varianceMin)) * 100;
  return Math.max(0, Math.min(99.9, Math.round(rate * 10) / 10));
}

/**
 * 5×5陣形グリッドのHTML（プレビュー・戦闘中モーダル共通）を生成する
 */
function buildFormationGridHtml(slots, items, { isBattle = false } = {}) {
  let cellsHtml = "";
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const isDark = (r + c) % 2 === 1;
      cellsHtml += `<div class="f-cell ${isDark ? "checker-dark" : "checker-light"}"></div>`;
    }
  }

  const markersHtml = slots.map((s, idx) => {
    const item = items[idx];
    const name = isBattle ? (item?.name || "") : getSlotDisplayName(item);
    const opacityStyle = isBattle && item?.isDead ? "opacity: 0.45;" : "";
    const topPct = (s.row + 0.5) * 20;
    const leftPct = (s.col + 0.5) * 20;
    return `
      <div class="f-marker-wrap" style="top: ${topPct}%; left: ${leftPct}%; ${opacityStyle}">
        <span class="f-marker">${CIRCLED_NUMS[idx]}</span>
        <span class="f-assigned-tag">${name.slice(0, 3)}</span>
      </div>
    `;
  }).join("");

  return `<div class="formation-grid-5x5" title="上側が敵陣（前衛）">${cellsHtml}${markersHtml}</div>`;
}

/**
 * 編成画面のエラー・警告メッセージ表示欄を最新状態へ更新する
 */
function updateSetupValidationDisplay() {
  const errorBox = document.getElementById("validation-errors");
  if (!errorBox) return;
  const { errors, warnings } = validateParty();
  errorBox.innerHTML = [
    ...errors.map(e => `<div>❌ ${e}</div>`),
    ...warnings.map(w => `<div class="warn-text">⚠️ ${w}</div>`)
  ].join("");
}

// =========================================================================
// プリセット適用・PT編成UI・陣形プレビュー
// =========================================================================

/**
 * 主軸武器系統に対応する初期プリセットを読み込み、partyConfig と皇帝名を初期化する
 */
function applyWeaponPreset(weaponType) {
  const preset = getPresetForWeapon(weaponType);
  if (!preset) return;
  formationSelect.value = preset.formation;
  sharedEvasions = ["soulsteal_ev", "temptation", "none_ev", "none_ev"];
  partyConfig = preset.members.map(m => {
    const converted = convertLegacySpellSet(m);
    return {
      weapon2Id: "none_weapon",
      ...converted,
      hp: converted.hp ?? getDefaultHpForChar(converted.charId),
      skillLevel: converted.skillLevel ?? DEFAULT_SKILL_LEVEL,
      evasions: [...sharedEvasions]
    };
  });

  const empChar = getEmperorCharacter();
  customEmperorName = empChar ? getDefaultEmperorName(empChar) : "てつお";
  if (emperorNameInput) {
    emperorNameInput.value = customEmperorName;
  }
}

/**
 * 最終皇帝の編成有無に応じて皇帝名入力欄の表示状態と値を同期する
 */
function syncEmperorNameControls(empChar) {
  if (!emperorNameControl || !emperorNameInput) return;
  emperorNameControl.style.display = empChar ? "inline-flex" : "none";
  if (empChar) {
    if (!customEmperorName) {
      customEmperorName = getDefaultEmperorName(empChar);
    }
    emperorNameInput.value = customEmperorName;
  }
}

/**
 * 主軸武器・皇帝性別・全解放オプションに応じた装備可能アイテム一覧を構築する
 */
function getSetupItemPools(weaponType, empGender, allowAllEquips) {
  const canUseItem = (item) => {
    if (item.emperorGender && item.emperorGender !== empGender) return false;
    return allowAllEquips || item.limit !== 0;
  };
  return {
    weaponId: WEAPONS.filter(w => w.type === weaponType && canUseItem(w)),
    weapon2Id: WEAPONS.filter(w => w.id === "none_weapon" || (w.type !== "martial_arts" && canUseItem(w))),
    shieldId: [...ARMORS.shield, ...(ARMORS.buckler || [])].filter(canUseItem),
    bodyId: ARMORS.body.filter(canUseItem),
    headId: ARMORS.head.filter(canUseItem),
    armId: ARMORS.arm.filter(canUseItem),
    legId: ARMORS.leg.filter(canUseItem),
    accId: ARMORS.accessory.filter(canUseItem)
  };
}

/**
 * 他枠で未編成のクラス固有アビリティと選択可能な特殊アビリティの一覧を返す
 */
function getSelectableExtraAbilities() {
  const unlockAllAbilities = Boolean(unlockAllAbilitiesCheckbox?.checked);
  const activeClasses = new Set(
    partyConfig.map(slot => getCharacterForSlot(slot)?.class).filter(Boolean)
  );
  return [
    ...Object.entries(CLASS_ABILITIES)
      .filter(([clsName, ab]) =>
        clsName !== "final_emperor" &&
        !activeClasses.has(clsName) &&
        (unlockAllAbilities || ab.selectable !== false)
      )
      .map(([, ab]) => ab),
    ...SPECIAL_ABILITIES.filter(ab => unlockAllAbilities || ab.selectable)
  ];
}

/**
 * スロット内のキャラ・装備・アビリティ・見切り・オートパリイ初期化を整合性のある状態に整える
 */
function normalizeSlotSelections(slot, pools, selectableAbilities, nonEmperorEligible, allSelectableChars, slotIndex) {
  let currentChar = allSelectableChars.find(c => c.id === slot.charId);
  if (!currentChar) {
    currentChar = nonEmperorEligible[0];
    slot.charId = currentChar.id;
  }

  for (const field of EQUIP_FIELDS) {
    const pool = pools[field];
    if (!pool.some(item => item.id === slot[field])) {
      slot[field] = field === "weaponId"
        ? (pool[0]?.id || DEFAULT_EQUIP_VALUES.weaponId)
        : DEFAULT_EQUIP_VALUES[field];
    }
  }

  slot.evasions = [...sharedEvasions];

  const isEmperorSlot = currentChar.class === "final_emperor";
  const extraSlotCount = isEmperorSlot ? 3 : 1;
  while (slot.extraAbilities.length < extraSlotCount) {
    slot.extraAbilities.push("none_ab");
  }
  slot.extraAbilities = slot.extraAbilities
    .slice(0, extraSlotCount)
    .map(abId => (abId !== "none_ab" && !selectableAbilities.some(a => a.id === abId) ? "none_ab" : abId));

  const innateAbility = getInnateAbility(currentChar);
  const hasAutoParry = [innateAbility.id, ...slot.extraAbilities].includes("auto_parry");
  const wpn1Obj = WEAPONS.find(w => w.id === slot.weaponId);

  if (hasAutoParry && !slot._autoParryInitialized) {
    const isLeonsSwordAlreadyEquipped = partyConfig.some((s, idx) =>
      idx !== slotIndex && (s.weaponId === "leons_sword" || s.weapon2Id === "leons_sword")
    );
    if (
      !isLeonsSwordAlreadyEquipped &&
      wpn1Obj?.type !== "sword" &&
      (!slot.weapon2Id || slot.weapon2Id === "none_weapon")
    ) {
      slot.weapon2Id = "leons_sword";
    }
    slot._autoParryInitialized = true;
  } else if (!hasAutoParry) {
    if (slot._autoParryInitialized && slot.weapon2Id === "leons_sword") {
      slot.weapon2Id = "none_weapon";
    }
    slot._autoParryInitialized = false;
  }

  return { currentChar, isEmperorSlot, innateAbility };
}

/**
 * PTメンバー1枠分の編成カードHTML文字列を生成する
 */
function buildMemberCardHtml(slot, idx, {
  currentChar,
  isEmperorSlot,
  innateAbility,
  pools,
  classOptions,
  charOptions,
  selectableAbilities,
  hasAnyEmperor
}) {
  const bodyItem = ARMORS.body.find(b => b.id === slot.bodyId);
  const isFullBody = Boolean(bodyItem?.isFullBody);

  const buildSelect = (field, title, optionsHtml, extraAttrs = "") =>
    `<select data-idx="${idx}" data-field="${field}" title="${title}" ${extraAttrs}>${optionsHtml}</select>`;

  const buildArmorOptions = (list, selectedId) =>
    list.map(a => `<option value="${a.id}" ${a.id === selectedId ? "selected" : ""}>${a.name}</option>`).join("");

  const abilitySelectsHtml = slot.extraAbilities.map((abId, abIdx) => {
    const opts = `<option value="none_ab" ${abId === "none_ab" ? "selected" : ""}>なし</option>` +
      selectableAbilities.map(ab => `<option value="${ab.id}" ${ab.id === abId ? "selected" : ""} title="${ab.desc}">${ab.name}</option>`).join("");
    return buildSelect("extraAbility", "任意アビ", opts, `data-ab-idx="${abIdx}"`);
  }).join("");

  const abilitySpacersHtml = (!isEmperorSlot && hasAnyEmperor)
    ? '<div class="ability-spacer"></div><div class="ability-spacer"></div>'
    : "";

  const magicSelectsHtml = [
    buildSelect("magicLightDark", "天/冥", `<option value="" ${!slot.magicLightDark ? "selected" : ""}>天/冥なし</option><option value="cosmology" ${slot.magicLightDark === "cosmology" ? "selected" : ""}>天</option><option value="umbrology" ${slot.magicLightDark === "umbrology" ? "selected" : ""}>冥</option>`),
    buildSelect("magicFireWater", "火/水", `<option value="" ${!slot.magicFireWater ? "selected" : ""}>火/水なし</option><option value="pyrology" ${slot.magicFireWater === "pyrology" ? "selected" : ""}>火</option><option value="hydrology" ${slot.magicFireWater === "hydrology" ? "selected" : ""}>水</option>`),
    buildSelect("magicEarthWind", "地/風", `<option value="" ${!slot.magicEarthWind ? "selected" : ""}>地/風なし</option><option value="terrology" ${slot.magicEarthWind === "terrology" ? "selected" : ""}>地</option><option value="aerology" ${slot.magicEarthWind === "aerology" ? "selected" : ""}>風</option>`)
  ].join("");

  const armorDisabledAttr = isFullBody ? "disabled" : "";

  return [
    `<strong>配置 ${idx + 1} ${isEmperorSlot ? "(最終皇帝)" : ""}</strong>`,
    buildSelect("classSelect", "クラス", classOptions.map(cls => `<option value="${cls}" ${cls === currentChar.class ? "selected" : ""}>${getClassLabel(cls)}</option>`).join("")),
    buildSelect("charId", "キャラ", charOptions.map(c => `<option value="${c.id}" ${c.id === slot.charId ? "selected" : ""}>${c.name}</option>`).join("")),
    buildSelect("weaponId", "武器1", pools.weaponId.map(w => `<option value="${w.id}" ${w.id === slot.weaponId ? "selected" : ""}>${w.name} (攻${w.atk})</option>`).join("")),
    buildSelect("weapon2Id", "武器2", pools.weapon2Id.map(w => `<option value="${w.id}" ${w.id === slot.weapon2Id ? "selected" : ""}>${w.id === "none_weapon" ? "なし" : `${w.name} (攻${w.atk})`}</option>`).join("")),
    buildSelect("shieldId", "盾", buildArmorOptions(pools.shieldId, slot.shieldId)),
    buildSelect("bodyId", "体防具", buildArmorOptions(pools.bodyId, slot.bodyId)),
    buildSelect("headId", "頭防具", buildArmorOptions(pools.headId, slot.headId), armorDisabledAttr),
    buildSelect("armId", "腕防具", buildArmorOptions(pools.armId, slot.armId), armorDisabledAttr),
    buildSelect("legId", "足防具", buildArmorOptions(pools.legId, slot.legId), armorDisabledAttr),
    buildSelect("accId", "装飾", buildArmorOptions(pools.accId, slot.accId)),
    `<div style="display:flex; gap:4px;">${magicSelectsHtml}</div>`,
    `<input type="text" value="${innateAbility.name}" title="${innateAbility.desc}" disabled>`,
    abilitySelectsHtml,
    abilitySpacersHtml
  ].join("");
}

/**
 * 同名（・改含む）限定装備のPT内共有上限を超えた場合に、他の枠の該当装備を外す
 */
function enforceSharedEquipLimit(changedIdx, changedField, newItemId, allEquipItems, noneMap) {
  if (!newItemId || newItemId.startsWith("none_")) return;
  const newItem = allEquipItems.find(i => i.id === newItemId);
  if (!newItem || newItem.limit === 0 || newItem.limit >= 99) return;

  const targetBaseName = normalizeEquipBaseName(newItem.name);
  const equippedRefs = [];
  let sharedLimit = newItem.limit;

  partyConfig.forEach((s, pIdx) => {
    EQUIP_FIELDS.forEach(f => {
      const id = s[f];
      if (!id || id.startsWith("none_")) return;
      const item = allEquipItems.find(i => i.id === id);
      if (item && normalizeEquipBaseName(item.name) === targetBaseName) {
        sharedLimit = Math.max(sharedLimit, item.limit);
        equippedRefs.push({ pIdx, field: f, isCurrent: pIdx === changedIdx && f === changedField });
      }
    });
  });

  let excess = equippedRefs.length - sharedLimit;
  for (const ref of equippedRefs) {
    if (excess <= 0) break;
    if (!ref.isCurrent) {
      partyConfig[ref.pIdx][ref.field] = noneMap[ref.field];
      excess--;
    }
  }
}

/**
 * 編成カード内の各セレクトボックス変更イベント（クラス・キャラ・アビ・装備変更）をバインドする
 */
function bindPartySetupEvents({ emperors, nonEmperorEligible, weaponType, pools }) {
  const allEquipItems = getAllEquipItems();
  const noneMap = {
    ...DEFAULT_EQUIP_VALUES,
    weaponId: pools.weaponId[0]?.id || DEFAULT_EQUIP_VALUES.weaponId
  };

  slotsContainer.querySelectorAll("select").forEach(sel => {
    sel.addEventListener("change", (e) => {
      const idx = Number(e.target.dataset.idx);
      const field = e.target.dataset.field;
      if (field === "classSelect") {
        const selectedClass = e.target.value;
        const firstInClass = selectedClass === "final_emperor"
          ? emperors[0]
          : nonEmperorEligible.find(c => c.class === selectedClass);
        if (firstInClass) {
          partyConfig[idx].charId = firstInClass.id;
          partyConfig[idx].hp = getDefaultHpForChar(firstInClass.id);
          partyConfig[idx].skillLevel = DEFAULT_SKILL_LEVEL;
        }
      } else if (field === "charId") {
        const prevChar = CHARACTERS.find(c => c.id === partyConfig[idx].charId);
        const nextChar = CHARACTERS.find(c => c.id === e.target.value);
        partyConfig[idx].charId = e.target.value;
        partyConfig[idx].hp = getDefaultHpForChar(e.target.value);
        partyConfig[idx].skillLevel = DEFAULT_SKILL_LEVEL;
        if (nextChar?.class === "final_emperor") {
          const prevDefault = getDefaultEmperorName(prevChar);
          if (!customEmperorName || customEmperorName === prevDefault) {
            customEmperorName = getDefaultEmperorName(nextChar);
            if (emperorNameInput) emperorNameInput.value = customEmperorName;
          }
        }
      } else if (field === "extraAbility") {
        const abIdx = Number(e.target.dataset.abIdx);
        const selectedAbId = e.target.value;
        partyConfig[idx].extraAbilities[abIdx] = selectedAbId;
        if (selectedAbId && selectedAbId !== "none_ab") {
          partyConfig.forEach((s, pIdx) => {
            s.extraAbilities.forEach((id, sAbIdx) => {
              if ((pIdx !== idx || sAbIdx !== abIdx) && id === selectedAbId) {
                s.extraAbilities[sAbIdx] = "none_ab";
              }
            });
          });
        }
      } else {
        partyConfig[idx][field] = e.target.value;
        if (EQUIP_FIELDS.includes(field)) {
          enforceSharedEquipLimit(idx, field, e.target.value, allEquipItems, noneMap);
        }
      }

      if (field === "bodyId") {
        const b = ARMORS.body.find(x => x.id === e.target.value);
        if (b?.isFullBody) {
          partyConfig[idx].headId = "none_head";
          partyConfig[idx].armId = "none_arm";
          partyConfig[idx].legId = "none_leg";
        }
      }
      renderPartySetup();
    });
  });
}

/**
 * PT編成画面全体（ラベル列・5枠カード・陣形プレビュー）を再描画する
 */
function renderPartySetup() {
  const empChar = getEmperorCharacter();
  syncEmperorNameControls(empChar);

  const empGender = empChar ? (empChar.female ? "female" : "male") : null;
  const weaponType = weaponTypeSelect.value;
  const unlockAllChars = Boolean(unlockAllCharsCheckbox?.checked);
  const { emperors, nonEmperorEligible } = getEligibleCharacters(weaponType, unlockAllChars);
  const allowAllEquips = Boolean(allowAllEquipsCheckbox?.checked);

  const pools = getSetupItemPools(weaponType, empGender, allowAllEquips);
  const eligibleClasses = [...new Set(nonEmperorEligible.map(c => c.class))];
  const selectableAbilities = getSelectableExtraAbilities();

  slotsContainer.innerHTML = "";

  const hasAnyEmperor = hasEmperorInParty();
  const labelRows = [
    "クラス", "キャラ", "武器1", "武器2", "盾", "体防具", "頭防具", "腕防具", "足防具", "装飾", "術系統", "固有アビ",
    hasAnyEmperor ? "任意アビ1" : "任意アビ",
    ...(hasAnyEmperor ? ["任意アビ2", "任意アビ3"] : [])
  ];
  const labelCol = document.createElement("div");
  labelCol.className = "member-card label-column";
  labelCol.innerHTML = '<div class="label-row header-spacer"></div>' +
    labelRows.map(text => `<div class="label-row">${text}</div>`).join("");
  slotsContainer.appendChild(labelCol);

  const allSelectableChars = [...emperors, ...nonEmperorEligible];
  const classOptions = ["final_emperor", ...eligibleClasses];

  const normalizedResults = partyConfig.map((slot, idx) =>
    normalizeSlotSelections(
      slot,
      pools,
      selectableAbilities,
      nonEmperorEligible,
      allSelectableChars,
      idx
    )
  );

  partyConfig.forEach((slot, idx) => {
    const { currentChar, isEmperorSlot, innateAbility } = normalizedResults[idx];
    const charOptions = isEmperorSlot
      ? emperors
      : nonEmperorEligible.filter(c => c.class === currentChar.class);

    const card = document.createElement("div");
    card.className = "member-card";
    card.innerHTML = buildMemberCardHtml(slot, idx, {
      currentChar,
      isEmperorSlot,
      innateAbility,
      pools,
      classOptions,
      charOptions,
      selectableAbilities,
      hasAnyEmperor
    });
    slotsContainer.appendChild(card);

    if (isEmperorSlot && !slot.customName) {
      slot.customName = getDefaultEmperorName(currentChar);
    }
  });

  bindPartySetupEvents({ emperors, nonEmperorEligible, weaponType, pools });
  renderFormationPreview();
}

/**
 * 陣形プレビュー右側のステータス・標的率・陣形効果テーブルHTMLを生成する
 */
function buildFormationPreviewTableHtml(formation, memberStatsList, effectiveAggros) {
  const theadHtml = [
    "<thead><tr>",
    "<th>位置</th>",
    "<th>担当メンバー</th>",
    '<th class="col-hp">HP</th>',
    '<th class="col-lv">スキルLv</th>',
    '<th title="補正後腕力">腕力</th>',
    '<th title="補正後器用さ">器用</th>',
    '<th title="補正後魔力">魔力</th>',
    '<th title="補正後体力">体力</th>',
    '<th title="補正後素早さ">素早</th>',
    '<th title="装備性能・陣形補正後の実効ガード率">ガード率</th>',
    '<th title="体力・陣形補正後の実効物理防御力">物防</th>',
    '<th title="魔力・陣形補正後の実効術法防御力">術防</th>',
    '<th title="装備重量・陣形補正後の行動速度">速度</th>',
    '<th title="アビリティ（狙われ率アップ・挑発の構え発動時）込みの標的率">標的率</th>',
    '<th class="col-effect">陣形効果</th>',
    "</tr></thead>"
  ].join("");

  const getStatClass = (curr, base) => (curr > base ? "stat-up" : curr < base ? "stat-down" : "");

  const tbodyRowsHtml = formation.slots.map((s, idx) => {
    const memberCfg = partyConfig[idx];
    const hpVal = memberCfg.hp ?? getDefaultHpForChar(memberCfg.charId);
    const lvVal = memberCfg.skillLevel ?? 50;
    const stats = memberStatsList[idx];
    const displayBlockRate = stats.effectiveBlockRate <= 1 && stats.effectiveBlockRate > 0
      ? Math.round(stats.effectiveBlockRate * 1000) / 10
      : stats.effectiveBlockRate;
    const baseAggroPct = Math.round(s.aggro * 1000) / 10;
    const effAggroPct = Math.round(effectiveAggros[idx] * 1000) / 10;
    const memberOptions = partyConfig.map((p, pIdx) =>
      `<option value="${pIdx}" ${pIdx === idx ? "selected" : ""}>枠${pIdx + 1}: ${getSlotDisplayName(p)}</option>`
    ).join("");
    const shieldTitle = `基礎${Math.round(stats.baseBlockRate * 100)}%` +
      (stats.formationShieldBonus ? ` × 陣形(1+${Math.round(stats.formationShieldBonus * 100)}%)` : "");
    const spdTitle = `素早さ${stats.baseSpeed} - 重量${stats.equipWeight}` +
      (stats.formationSpeedBonus ? ` + 陣形${stats.formationSpeedBonus}` : "");

    return [
      "<tr>",
      `<td><span class="f-marker" style="display:inline-flex;width:20px;height:20px;font-size:0.75rem;">${CIRCLED_NUMS[idx]}</span></td>`,
      `<td><select class="formation-assign-select" data-pos-idx="${idx}">${memberOptions}</select></td>`,
      `<td class="col-hp"><input type="number" class="formation-hp-input" data-pos-idx="${idx}" value="${hpVal}" min="5" max="2000" step="5"></td>`,
      `<td class="col-lv"><input type="number" class="formation-lv-input" data-pos-idx="${idx}" value="${lvVal}" min="1" max="100" step="1"></td>`,
      `<td><span class="${getStatClass(stats.str, stats.rawStats.str)}">${stats.str}</span></td>`,
      `<td><span class="${getStatClass(stats.dex, stats.rawStats.dex)}">${stats.dex}</span></td>`,
      `<td><span class="${getStatClass(stats.mag, stats.rawStats.mag)}">${stats.mag}</span></td>`,
      `<td><span class="${getStatClass(stats.vit, stats.rawStats.vit)}">${stats.vit}</span></td>`,
      `<td><span class="${getStatClass(stats.baseSpeed, stats.rawStats.spd)}">${stats.baseSpeed}</span></td>`,
      `<td title="${shieldTitle}"><span class="${getStatClass(stats.effectiveBlockRate, stats.baseBlockRate)}">${displayBlockRate}%</span></td>`,
      `<td class="col-def"><span class="${getStatClass(stats.pDef, stats.basePDef)}">${stats.pDef}</span></td>`,
      `<td class="col-def"><span class="${getStatClass(stats.mDef, stats.baseMDef)}">${stats.mDef}</span></td>`,
      `<td title="${spdTitle}"><span class="stat-speed">${stats.effectiveSpeed}</span></td>`,
      `<td title="陣形基本値: ${baseAggroPct}%"><span class="${getStatClass(effAggroPct, baseAggroPct)}">${effAggroPct}%</span></td>`,
      `<td class="col-effect">${s.effectText}</td>`,
      "</tr>"
    ].join("");
  }).join("");

  return `<table class="formation-table">${theadHtml}<tbody>${tbodyRowsHtml}</tbody></table>`;
}

/**
 * 全員一括見切り設定バーのHTMLを生成する
 */
function buildSharedEvasionBarHtml() {
  while (sharedEvasions.length < 4) {
    sharedEvasions.push("none_ev");
  }
  sharedEvasions = sharedEvasions.slice(0, 4);
  const selectableEvasions = EVASIONS.filter(ev => ev.selectable);

  const evasionItemsHtml = sharedEvasions.map((evId, evIdx) => {
    const otherSelectedIds = new Set(
      sharedEvasions.filter((id, i) => i !== evIdx && id && id !== "none_ev")
    );
    const optionsForSlot = selectableEvasions.filter(
      ev => ev.id === "none_ev" || ev.id === evId || !otherSelectedIds.has(ev.id)
    );
    const optsHtml = optionsForSlot.map(ev =>
      `<option value="${ev.id}" ${ev.id === evId ? "selected" : ""}>${ev.name}</option>`
    ).join("");
    return `<label class="shared-evasion-item"><span>${evIdx + 1}:</span>` +
      `<select class="shared-evasion-select" data-ev-idx="${evIdx}" title="見切り${evIdx + 1}（全員一括）">${optsHtml}</select></label>`;
  }).join("");

  return `<div class="shared-evasion-bar"><span class="shared-evasion-title">👁️ 見切り(全員一括)：</span>${evasionItemsHtml}</div>`;
}

/**
 * 陣形プレビュー内のメンバー入替・HP/スキルLv入力・見切り一括変更イベントをバインドする
 */
function bindFormationPreviewEvents(container) {
  container.querySelectorAll(".formation-assign-select").forEach(sel => {
    sel.addEventListener("change", (e) => {
      const targetPosIdx = Number(e.target.dataset.posIdx);
      const selectedMemberIdx = Number(e.target.value);
      if (targetPosIdx !== selectedMemberIdx) {
        [partyConfig[targetPosIdx], partyConfig[selectedMemberIdx]] = [partyConfig[selectedMemberIdx], partyConfig[targetPosIdx]];
        renderPartySetup();
      }
    });
  });

  const bindClampedNumericInput = (selector, field, { min, max, fallback, onAfter }) => {
    container.querySelectorAll(selector).forEach(inp => {
      inp.addEventListener("input", (e) => {
        const posIdx = Number(e.target.dataset.posIdx);
        let val = Number(e.target.value);
        if (!Number.isNaN(val) && val > 0) {
          if (val > max) {
            val = max;
            e.target.value = max;
          }
          partyConfig[posIdx][field] = val;
        }
        if (onAfter) onAfter();
      });
      inp.addEventListener("change", (e) => {
        const posIdx = Number(e.target.dataset.posIdx);
        let val = Number(e.target.value);
        val = Number.isNaN(val) ? fallback : Math.min(max, Math.max(min, val));
        e.target.value = val;
        partyConfig[posIdx][field] = val;
        if (onAfter) onAfter();
      });
    });
  };

  bindClampedNumericInput(".formation-hp-input", "hp", {
    min: 5,
    max: 2000,
    fallback: 500,
    onAfter: updateSetupValidationDisplay
  });
  bindClampedNumericInput(".formation-lv-input", "skillLevel", {
    min: 1,
    max: 100,
    fallback: 50
  });

  container.querySelectorAll(".shared-evasion-select").forEach(sel => {
    sel.addEventListener("change", (e) => {
      const evIdx = Number(e.target.dataset.evIdx);
      sharedEvasions[evIdx] = e.target.value;
      partyConfig.forEach(slot => {
        slot.evasions = [...sharedEvasions];
      });
      renderFormationPreview();
    });
  });
}

/**
 * 陣形プレビューエリア（5×5配置図・ステータス表・全員見切り設定）を描画する
 */
function renderFormationPreview() {
  const container = document.getElementById("formation-preview-area");
  if (!container) return;

  const formation = FORMATIONS[formationSelect.value] || Object.values(FORMATIONS)[0];
  const gridHtml = buildFormationGridHtml(formation.slots, partyConfig, { isBattle: false });

  const memberStatsList = formation.slots.map((_, idx) => calcMemberStats(partyConfig[idx], idx));
  const rawWeights = calculateAggroWeights(memberStatsList, formation.slots, true, { assumeProvokeActive: true });
  const totalRawWeight = rawWeights.reduce((a, b) => a + b, 0);
  const effectiveAggros = rawWeights.map(w =>
    totalRawWeight > 0 ? w / totalRawWeight : 1 / formation.slots.length
  );

  const tableHtml = buildFormationPreviewTableHtml(formation, memberStatsList, effectiveAggros);
  const evasionBarHtml = buildSharedEvasionBarHtml();

  container.innerHTML = `${gridHtml}<div class="formation-right-col">${tableHtml}${evasionBarHtml}</div>`;
  bindFormationPreviewEvents(container);
  updateSetupValidationDisplay();
}

// =========================================================================
// メンバー実効ステータス構築・パーティバリデーション
// =========================================================================

/**
 * スロットの装備ID群から武器1/武器2および各防具オブジェクトを解決して返す
 */
function collectEquippedItems(slot) {
  const weapon = WEAPONS.find(w => w.id === slot.weaponId);
  const weapon2 = WEAPONS.find(w => w.id === slot.weapon2Id && w.id !== "none_weapon") || null;
  const shield = [...ARMORS.shield, ...(ARMORS.buckler || [])].find(a => a.id === slot.shieldId);
  const body = ARMORS.body.find(a => a.id === slot.bodyId);
  const head = ARMORS.head.find(a => a.id === slot.headId);
  const arm = ARMORS.arm.find(a => a.id === slot.armId);
  const leg = ARMORS.leg.find(a => a.id === slot.legId);
  const acc = ARMORS.accessory.find(a => a.id === slot.accId);
  const nonShieldArmors = [body, head, arm, leg, acc].filter(Boolean);
  const armors = [shield, ...nonShieldArmors].filter(Boolean);
  return { weapon, weapon2, shield, armors, nonShieldArmors };
}

/**
 * 装備中の武器1/武器2および防具固有技・閃き設定から使用可能な武器技一覧を構築する
 */
function buildWeaponSkillList(weapon, weapon2, armors, unlockAllSkills) {
  const buildForSlot = (wpn, weaponSlot) => {
    if (!wpn) return [];
    const isSecond = weaponSlot === 2;
    const wpnSkillIds = new Set(
      Array.isArray(wpn.weaponSkill) ? wpn.weaponSkill : (wpn.weaponSkill ? [wpn.weaponSkill] : [])
    );
    const canUseNormalSkill = (s) => (isSecond ? Boolean(s.allowSecondWeapon) : (unlockAllSkills || Boolean(s.playable)));

    const primary = (WEAPON_SKILLS[wpn.type] || [])
      .filter(s => (s.isWeaponSkill ? wpnSkillIds.has(s.id) : canUseNormalSkill(s)))
      .map(s => ({ ...s, skillWeaponType: wpn.type, weaponSlot }));

    const extra = wpn.extraSkillType
      ? (WEAPON_SKILLS[wpn.extraSkillType] || [])
        .filter(s => !s.isWeaponSkill && canUseNormalSkill(s))
        .filter(s => !primary.some(ps => ps.name === s.name))
        .map(s => ({ ...s, skillWeaponType: wpn.extraSkillType, weaponSlot }))
      : [];
    return [...primary, ...extra];
  };

  // 防具固有技（百獣の小手・ヒールのサンダル等）は体術扱いとして抽出
  const armorSkillIds = new Set(
    armors.flatMap(item =>
      Array.isArray(item?.weaponSkill) ? item.weaponSkill : (item?.weaponSkill ? [item.weaponSkill] : [])
    )
  );
  const armorSkills = (WEAPON_SKILLS.martial_arts || [])
    .filter(s => s.isWeaponSkill && armorSkillIds.has(s.id))
    .map(s => ({ ...s, skillWeaponType: "martial_arts", weaponSlot: 1, isArmorSkill: true }));

  return [...buildForSlot(weapon, 1), ...buildForSlot(weapon2, 2), ...armorSkills];
}

/**
 * 編成スロットからバトル投入・プレビュー表示用のメンバー実効ステータス一式を生成する
 */
function calcMemberStats(slot, slotIndex) {
  const char = CHARACTERS.find(c => c.id === slot.charId);
  const { weapon, weapon2, shield, armors, nonShieldArmors } = collectEquippedItems(slot);
  const innate = getInnateAbility(char);
  const abilities = [innate.id, ...slot.extraAbilities];
  const hasEquipUp = abilities.includes("gear_performance_boost");

  let equipWeight = armors.reduce((s, a) => s + (a.weight || 0), 0);
  if (abilities.includes("weight_purge")) equipWeight = 0;

  let str = char.str, dex = char.dex, mag = char.mag, spd = char.spd, vit = char.vit ?? 0;
  for (const a of armors) {
    if (a.bonus?.str) str += a.bonus.str;
    if (a.bonus?.dex) dex += a.bonus.dex;
    if (a.bonus?.mag) mag += a.bonus.mag;
    if (a.bonus?.spd) spd += a.bonus.spd;
    if (a.bonus?.vit) vit += a.bonus.vit;
  }

  let statBonus = 0;
  if (abilities.includes("giant_killer")) statBonus += 5;
  if (abilities.includes("all_stats_1")) statBonus += 1;
  const finalStr = str + statBonus;
  const finalDex = dex + statBonus;
  const finalMag = mag + statBonus;
  const finalSpd = spd + statBonus;
  const finalVit = vit + statBonus;

  const formation = FORMATIONS[formationSelect.value] || Object.values(FORMATIONS)[0];
  const formationSlot = formation.slots[slotIndex];
  const formationPDefBonus = formationSlot?.pDefBonus ?? formationSlot?.defBonus ?? 0;
  const formationMDefBonus = formationSlot?.mDefBonus ?? formationSlot?.defBonus ?? 0;

  const equipScale = hasEquipUp ? 1.1 : 1.0;
  const sumPDef = nonShieldArmors.reduce((s, a) => s + (a.pDef || 0), 0);
  const sumMDef = nonShieldArmors.reduce((s, a) => s + (a.mDef || 0), 0);

  const equipPDef = Math.floor(sumPDef * equipScale);
  const equipMDef = Math.floor(sumMDef * equipScale);
  const basePDef = Math.floor(sumPDef * equipScale * (1 + finalVit / 100));
  const baseMDef = Math.floor(sumMDef * equipScale * (1 + finalMag / 100));
  const pDef = Math.floor(basePDef * (1 + formationPDefBonus));
  const mDef = Math.floor(baseMDef * (1 + formationMDefBonus));

  const baseHp = Math.min(2000, Math.max(1, Number(slot.hp) || getDefaultHpForChar(slot.charId)));
  const skillLevel = Math.min(100, Math.max(1, Number(slot.skillLevel) || 50));
  const maxHp = abilities.includes("max_hp_up") ? Math.floor(baseHp * 1.3) : baseHp;
  const baseBp = skillLevel * 4;
  const maxBp = abilities.includes("max_bp_up") ? Math.floor(baseBp * 1.2) : baseBp;
  const resistances = [...new Set(armors.flatMap(a => a.resistances || []))];
  const unlockAllSkills = Boolean(unlockAllSkillsCheckbox?.checked);

  const availableSkills = buildWeaponSkillList(weapon, weapon2, armors, unlockAllSkills);

  const baseBlockRate = shield?.blockRate || 0;
  const shieldBlockRate = hasEquipUp
    ? Math.min(1, Number((baseBlockRate * 1.1).toFixed(4)))
    : baseBlockRate;
  const formationShieldBonus = formation.slots[slotIndex]?.shieldBonus || 0;
  const effectiveBlockRate = Math.min(1, Number((shieldBlockRate * (1 + formationShieldBonus)).toFixed(4)));

  const formationSpeedBonus = formation.slots[slotIndex].spdBonus || 0;
  const effectiveSpeed = Math.max(0, finalSpd - equipWeight + formationSpeedBonus);

  return {
    id: char.id,
    name: getSlotDisplayName(slot),
    class: char.class,
    female: Boolean(char.female),
    slotIndex,
    skillLevel,
    hp: maxHp,
    maxHp,
    bp: maxBp,
    maxBp,
    lp: char.lp,
    str: finalStr,
    dex: finalDex,
    mag: finalMag,
    vit: finalVit,
    baseSpeed: finalSpd,
    equipWeight,
    formationSpeedBonus,
    effectiveSpeed,
    rawStats: {
      str: char.str,
      dex: char.dex,
      mag: char.mag,
      vit: char.vit ?? 0,
      spd: char.spd
    },
    baseBlockRate,
    effectiveBlockRate,
    formationShieldBonus,
    basePDef,
    baseMDef,
    pDef,
    mDef,
    equipPDef,
    equipMDef,
    resistances,
    shieldBlockRate,
    shieldIsGarder: Boolean(shield?.fullBlock),
    shieldDefBonus: Math.floor((shield?.pDef || 0) * equipScale),
    weaponType: weapon.type,
    weaponAtk: weapon.atk,
    weaponName: weapon.name,
    weapon1Broken: false,
    weapon2Type: weapon2?.type || null,
    weapon2Atk: weapon2?.atk || 0,
    weapon2Name: weapon2?.name || "",
    weapon2Broken: false,
    weapon2SkillLevel: 10,
    hasSword: weapon.type === "sword" || weapon2?.type === "sword",
    abilities,
    evasions: (slot.evasions || [])
      .map(id => EVASIONS.find(e => e.id === id)?.targetSkill)
      .filter(Boolean),
    sparkedEvasionCount: 0,
    skills: availableSkills,
    spells: getAvailableSpells(
      [slot.magicLightDark, slot.magicFireWater, slot.magicEarthWind],
      [weapon, weapon2, ...armors].filter(Boolean),
      Boolean(unlockAllSpellsCheckbox?.checked)
    ),
    potions: 2,
    isDead: false,
    isPetrified: false,
    isParalyzed: false,
    paralyzeTurns: 0,
    isCharmed: false,
    isConfused: false,
    isBerserk: false,
    isMarionette: false,
    isPuppetTarget: false,
    isPoisoned: false,
    isBlinded: false,
    isInvisible: false,
    magicShield: null,
    hasShadowServant: false,
    isPhantom: false,
    phantomHp: 0,
    isDefending: false,
    counterStance: null,
    actedThisTurn: false,
    usedTwoHandedAttack: false,
    nextFirst: false,
    strMod: { value: 0, turns: 0, skipDecay: false },
    dexMod: { value: 0, turns: 0, skipDecay: false },
    magMod: { value: 0, turns: 0, skipDecay: false },
    vitMod: { value: 0, turns: 0, skipDecay: false },
    ryuumyakuBonus: 0,
    spdMod: { value: 0, turns: 0, skipDecay: false }
  };
}

/**
 * 現在のパーティ編成（クラス重複・アビ重複・見切り重複・限定装備数・皇帝条件・月影警告）を検証する
 */
function validateParty() {
  const errors = [];
  const warnings = [];
  const classes = new Set();
  const itemGroups = {};
  const usedExtraAbilities = new Set();
  const allItems = getAllEquipItems();

  const usedEvasions = new Set();
  sharedEvasions.forEach(evId => {
    if (evId && evId !== "none_ev") {
      if (usedEvasions.has(evId)) {
        const evObj = EVASIONS.find(e => e.id === evId);
        errors.push(`見切り「${evObj ? evObj.name : evId}」が重複しています。`);
      }
      usedEvasions.add(evId);
    }
  });

  partyConfig.forEach((slot, idx) => {
    const char = CHARACTERS.find(c => c.id === slot.charId);
    if (classes.has(char.class)) {
      errors.push(`クラス「${getClassLabel(char.class)}」が重複しています。`);
    }
    classes.add(char.class);

    slot.extraAbilities.forEach(abId => {
      if (abId && abId !== "none_ab") {
        if (usedExtraAbilities.has(abId)) {
          const abObj = [...Object.values(CLASS_ABILITIES), ...SPECIAL_ABILITIES].find(a => a.id === abId);
          errors.push(`任意アビリティ「${abObj ? abObj.name : abId}」がPT内で重複しています。`);
        }
        usedExtraAbilities.add(abId);
      }
    });

    const stats = calcMemberStats(slot, idx);
    const survivalRate = getTsukikageSurvivalRate(stats);
    if (survivalRate < 100) {
      const defeatRate = Math.round((100 - survivalRate) * 10) / 10;
      const resultText = defeatRate >= 100
        ? "確実に倒されます。"
        : `${defeatRate}%の確率で倒されます。`;
      warnings.push(
        `${getSlotDisplayName(slot)}のHP(${stats.maxHp})と防御力(物防：${stats.pDef}/術防：${stats.mDef})で月影を受けると${resultText}`
      );
    }

    EQUIP_FIELDS.forEach(field => {
      const id = slot[field];
      if (id && !id.startsWith("none_")) {
        const item = allItems.find(i => i.id === id);
        if (item) {
          const baseName = normalizeEquipBaseName(item.name);
          if (!itemGroups[baseName]) {
            itemGroups[baseName] = { count: 0, limit: item.limit };
          }
          itemGroups[baseName].count += 1;
          itemGroups[baseName].limit = Math.max(itemGroups[baseName].limit, item.limit);
        }
      }
    });
  });

  for (const [baseName, info] of Object.entries(itemGroups)) {
    if (info.limit > 0 && info.count > info.limit) {
      errors.push(`限定装備「${baseName}」（・改含む）の合計装備数が上限(${info.limit})を超えています。`);
    }
  }

  const empChar = getEmperorCharacter();
  const emperorCount = partyConfig.filter(slot => getCharacterForSlot(slot)?.class === "final_emperor").length;
  if (emperorCount !== 1) {
    errors.push("最終皇帝（男または女）をパーティに1名編成してください。");
  } else if (empChar) {
    const empGender = empChar.female ? "female" : "male";
    partyConfig.forEach(slot => {
      [slot.weaponId, slot.weapon2Id].forEach(wId => {
        const w = WEAPONS.find(item => item.id === wId);
        if (w?.emperorGender && w.emperorGender !== empGender) {
          const genderLabel = w.emperorGender === "male" ? "男" : "女";
          errors.push(`「${w.name}」は最終皇帝（${genderLabel}）編成時のみ装備可能です。`);
        }
      });
    });
  }

  return { errors, warnings };
}

// =========================================================================
// バトル進行・画面描画
// =========================================================================

/**
 * バリデーション通過後にバトルエンジンを初期化し、戦闘画面へ遷移する
 */
function startBattle() {
  const { errors } = validateParty();
  updateSetupValidationDisplay();
  clearBattleTimers();

  if (errors.length > 0) return;

  const members = partyConfig.map((slot, idx) => calcMemberStats(slot, idx));
  const formation = FORMATIONS[formationSelect.value] || Object.values(FORMATIONS)[0];
  engine = new BattleEngine(members, formation);
  defeatSequenceDone = false;
  document.getElementById("setup-view").classList.remove("active");
  document.getElementById("battle-view").classList.add("active");
  stepBattle();
}

/**
 * バトルを次の入力待ちまたは演出ステップまで進め、画面を再描画・自動遷移タイマーを設定する
 */
function stepBattle() {
  clearTimer("ally");
  clearTimer("enemy");

  currentActiveActor = engine.advanceUntilPlayerOrEnd();
  activeCommandTab = "SKILL";
  renderBattleView();

  if (engine.status === "ONGOING" && currentActiveActor?.side === "ENEMY") {
    const isAbyssStep = currentActiveActor.forcedSkill === "アビスゲート";
    const isShinagawaAppear = currentActiveActor.id === "shinagawa" && engine.turn === 7;
    let waitMs = currentActiveActor.phase === "DECLARE" ? 550 : 700;
    if (currentActiveActor.phase === "BARRIER_CHANGE") {
      waitMs = 950;
    } else if (isAbyssStep) {
      waitMs = currentActiveActor.phase === "DECLARE" ? 750 : 1500;
    } else if (isShinagawaAppear) {
      waitMs = currentActiveActor.phase === "DECLARE" ? 700 : 1050;
    }
    timers.enemy = setTimeout(() => {
      timers.enemy = null;
      stepBattle();
    }, waitMs);
  } else if (engine.status === "ONGOING" && currentActiveActor?.phase === "ALLY_RESOLVE") {
    timers.ally = setTimeout(() => {
      timers.ally = null;
      stepBattle();
    }, 650);
  }
}

/**
 * プレイヤー行動を実行し、解決フェーズの表示ウェイト後に次ステップへ進める
 */
function runPlayerActionWithDelay(command) {
  clearTimer("ally");
  const actingActor = currentActiveActor;
  engine.executePlayerAction(actingActor.uid, command);

  currentActiveActor = { ...actingActor, phase: "ALLY_RESOLVE" };
  renderBattleView();

  timers.ally = setTimeout(() => {
    timers.ally = null;
    stepBattle();
  }, 650);
}

/**
 * 陣形ボタン・地相バッジ・アビスゲート状態・弱点・HPバー・連携ゲージを描画する
 */
function renderEnemyStatusHud() {
  const formationBtn = document.getElementById("battle-formation-btn");
  if (formationBtn && engine.formation) {
    const activeSuffix = engine.isFormationActive() ? "" : "（崩壊）";
    formationBtn.textContent = "陣形";
    formationBtn.title = `陣形：${engine.formation.name}${activeSuffix}`;
  }

  const leylineEl = document.getElementById("leyline-display");
  const leylineEmojiMap = { weak: "🌑", strong: "🌑", none: "➖" };
  const leylineTitleMap = { weak: "地相：冥（弱）", strong: "地相：冥（強）", none: "地相：なし" };
  leylineEl.textContent = leylineEmojiMap[engine.leyline] || "➖";
  leylineEl.title = leylineTitleMap[engine.leyline] || "地相：なし";
  leylineEl.classList.toggle("active", engine.leyline !== "none");
  leylineEl.classList.toggle("strong", engine.leyline === "strong");

  const enemyPanel = document.querySelector(".rs2-enemy-panel");
  if (enemyPanel) {
    enemyPanel.classList.toggle("is-abyss-opened", Boolean(engine.isAbyssGateOpened));
  }

  const weaknessLabels = engine.getWeaknesses().map(w => WEAKNESS_SHORT_LABELS[w] || getAttrLabel(w) || getWeaponLabel(w));
  document.getElementById("weakness-display").textContent = `Weak：${weaknessLabels.join("・")}`;
  const hpPct = (engine.enemyHp / engine.enemyMaxHp) * 100;
  document.getElementById("enemy-hp-text").textContent = `${engine.enemyHp.toLocaleString()} / ${engine.enemyMaxHp.toLocaleString()}`;
  document.getElementById("enemy-hp-bar").style.width = `${hpPct}%`;

  const unlockedChain = Math.min(5, engine.odUsedCount + 2);
  const availableChain = engine.getMaxOverdriveChain();
  const canOverdrive = engine.odGauge >= 100 && availableChain >= 2;
  document.getElementById("od-gauge-text").textContent = `${engine.odGauge} / 100`;
  const odBar = document.getElementById("od-gauge-bar");
  if (odBar) {
    odBar.style.width = `${Math.min(100, Math.max(0, engine.odGauge))}%`;
    odBar.classList.toggle("ready", engine.odGauge >= 100);
  }
  document.getElementById("od-count-text").textContent = canOverdrive
    ? `最大${availableChain}連携（解放:${unlockedChain}）`
    : `解放上限:${unlockedChain}連携`;

  return { availableChain, canOverdrive };
}

/**
 * 七英雄円形レール上の出現済みヒーローノード配置と行動中ズーム演出を更新する
 */
function renderRailHeroesLayer() {
  const railLayer = document.getElementById("rail-heroes-layer");
  if (!railLayer) return;

  const appearedHeroes = SEVEN_HEROES_DATA.filter(h => engine.appearedHeroIds?.has(h.id));
  const radiusPct = 36;
  const existingNodes = new Map(
    Array.from(railLayer.querySelectorAll(".rail-hero-node")).map(el => [el.dataset.heroId, el])
  );

  if (appearedHeroes.length === 0 && existingNodes.size > 0) {
    railLayer.innerHTML = "";
    existingNodes.clear();
  }

  appearedHeroes.forEach((h, i) => {
    const deg = YAMANOTE_ANGLES[h.name] ?? (90 + (360 * i) / appearedHeroes.length);
    const angle = (deg * Math.PI) / 180;
    const baseLeft = 50 + radiusPct * Math.cos(angle);
    const baseTop = 50 + radiusPct * Math.sin(angle);
    const isActing =
      currentActiveActor?.side === "ENEMY" &&
      currentActiveActor?.phase !== "BARRIER_CHANGE" &&
      currentActiveActor?.id === h.id;
    const isEnlarged = isActing && (currentActiveActor?.phase === "DECLARE" || currentActiveActor?.phase === "RESOLVE");

    let node = existingNodes.get(h.id);
    if (!node) {
      node = document.createElement("div");
      node.className = "rail-hero-node";
      node.dataset.heroId = h.id;
      node.textContent = h.name;
      node.style.left = `${baseLeft}%`;
      node.style.top = `${baseTop}%`;
      railLayer.appendChild(node);

      if (isEnlarged) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            node.classList.add("active", "is-enlarged");
            node.style.left = "50%";
            node.style.top = "50%";
          });
        });
        return;
      }
    }

    node.classList.toggle("active", isActing);
    node.classList.toggle("is-enlarged", isEnlarged);
    node.style.left = isEnlarged ? "50%" : `${baseLeft}%`;
    node.style.top = isEnlarged ? "50%" : `${baseTop}%`;
  });
}

/**
 * 敵ダメージ/回復ポップアップおよび撃破時パーティクル演出を更新する
 */
function renderRailArenaEffects() {
  const railArena = document.getElementById("rail-arena");
  if (!railArena) return;

  railArena.querySelectorAll(".enemy-dmg-popup, .enemy-heal-popup").forEach(el => el.remove());
  railArena.classList.remove("is-enemy-damaged");
  if (engine.recentEnemyHit && engine.recentEnemyHit.damage > 0) {
    void railArena.offsetWidth;
    railArena.classList.add("is-enemy-damaged");
    const popup = document.createElement("div");
    const isHighlight = engine.recentEnemyHit.isWeak || engine.recentEnemyHit.isCritical || engine.recentEnemyHit.isOverdrive;
    popup.className = `enemy-dmg-popup ${isHighlight ? "is-weak" : ""}`;
    popup.textContent = engine.recentEnemyHit.damage.toLocaleString();
    railArena.appendChild(popup);
  } else if (engine.recentEnemyHeal > 0) {
    const healPopup = document.createElement("div");
    healPopup.className = "enemy-heal-popup";
    healPopup.textContent = `+${engine.recentEnemyHeal.toLocaleString()}`;
    railArena.appendChild(healPopup);
  }
  engine.recentEnemyHit = null;
  engine.recentEnemyHeal = 0;

  if (engine.status === "WIN") {
    if (!railArena.dataset.defeatPlayed) {
      railArena.dataset.defeatPlayed = "1";
      defeatSequenceDone = false;
      railArena.classList.remove("is-enemy-damaged");
      void railArena.offsetWidth;
      railArena.classList.add("is-enemy-defeated");

      const particleLayer = document.createElement("div");
      particleLayer.className = "defeat-particles-layer";
      for (let i = 0; i < 110; i++) {
        const p = document.createElement("span");
        p.className = "defeat-particle";
        const r = Math.sqrt(Math.random()) * 45;
        const theta = Math.random() * Math.PI * 2;
        const scatterAngle = theta + (Math.random() - 0.5) * 0.8;
        const dist = 35 + Math.random() * 85;
        const size = 2.2 + Math.random() * 4.2;
        const delay = 4.65 + Math.random() * 2.7;
        const duration = 1.4 + Math.random() * 0.4;

        p.style.left = `${50 + r * Math.cos(theta)}%`;
        p.style.top = `${50 + r * Math.sin(theta)}%`;
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;
        p.style.setProperty("--dx", `${(Math.cos(scatterAngle) * dist).toFixed(1)}px`);
        p.style.setProperty("--dy", `${(Math.sin(scatterAngle) * dist - (25 + Math.random() * 35)).toFixed(1)}px`);
        p.style.animationDelay = `${delay.toFixed(2)}s`;
        p.style.animationDuration = `${duration.toFixed(2)}s`;
        particleLayer.appendChild(p);
      }
      railArena.appendChild(particleLayer);

      timers.defeat = setTimeout(() => {
        timers.defeat = null;
        defeatSequenceDone = true;
        renderBattleView();
      }, 10200);
    }
  } else {
    clearTimer("defeat");
    defeatSequenceDone = false;
    delete railArena.dataset.defeatPlayed;
    railArena.classList.remove("is-enemy-defeated");
    railArena.querySelectorAll(".defeat-particles-layer").forEach(el => el.remove());
  }
}

/**
 * 画面上部の横並び行動タイムライン（現在ターン・次ターン）を描画する
 */
function renderBattleTimeline() {
  const tlContainer = document.getElementById("timeline-container");
  const remainingCurrent = engine.currentTimeline.filter(a => !a.done);
  const nextTurnItems = engine.nextTimeline || [];

  const renderTlCard = (a, isCurrentTurn) => {
    const isCurrent = isCurrentTurn && currentActiveActor?.uid === a.uid;
    const isNextEnemy = !isCurrentTurn && a.side === "ENEMY";
    const isUnrevealedEnemy = a.side === "ENEMY" && !engine.appearedHeroIds?.has(a.id);

    let displayName = a.name;
    if (!isCurrentTurn) {
      displayName = isNextEnemy ? "&nbsp;" : a.name.slice(0, 1);
    } else if (isUnrevealedEnemy) {
      displayName = "？";
    }

    const displaySkill = (isCurrentTurn && a.forcedSkill && !isUnrevealedEnemy)
      ? `<div class="tl-skill">${a.forcedSkill}</div>`
      : "";
    const tooltip = isNextEnemy
      ? "七英雄（次ターン行動）"
      : (isUnrevealedEnemy ? "？？？" : a.name);

    return [
      `<div class="timeline-card ${a.side === "ALLY" ? "ally" : "enemy"} ${isCurrent ? "current" : ""} ${!isCurrentTurn ? "next-turn" : ""}" data-uid="${a.uid}" title="${tooltip}">`,
      `<div class="tl-name">${displayName}</div>`,
      displaySkill,
      "</div>"
    ].join("");
  };

  tlContainer.innerHTML = [
    `<div class="timeline-turn-badge">T${engine.turn} ▶</div>`,
    ...remainingCurrent.map(a => renderTlCard(a, true)),
    nextTurnItems.length > 0 ? `<div class="timeline-turn-badge next">T${engine.turn + 1} ▶</div>` : "",
    ...nextTurnItems.map(a => renderTlCard(a, false))
  ].join("");
}

/**
 * 味方メンバーの現在状態・結界・能力バフ/デバフをカード表示用文字列へ整形する
 */
function formatMemberStatusText(member, isAlive) {
  const magicShieldText = (member.magicShield && isAlive)
    ? (MAGIC_SHIELD_LABELS[member.magicShield.id] || `🔮${member.magicShield.name}`)
    : "";

  return [
    member.lp <= 0 ? "🪦死亡" : (member.isDead ? "💀戦闘不能" : ""),
    (member.hasReviver && isAlive) ? "🔥リヴァイヴァ" : "",
    magicShieldText,
    member.isParalyzed ? `⚡麻痺(${member.paralyzeTurns})` : "",
    member.isCharmed ? "💕魅了" : "",
    member.isConfused ? "🌀混乱" : "",
    member.isBerserk ? "💢狂戦士" : "",
    member.isMarionette ? "🧵操られ" : "",
    member.isPuppetTarget ? "🎯狙われ" : "",
    member.isPoisoned ? "🧪毒" : "",
    member.isBlinded ? "🕶️暗闇" : "",
    member.isInvisible ? "👻透明" : "",
    (member.isWraith && isAlive) ? "👻レイス" : "",
    (member.hasShadowServant && isAlive) ? "👥シャドウサーバント" : "",
    (member.createdWeapon && isAlive) ? `${member.createdWeapon.icon}${member.createdWeapon.name}` : "",
    (member.isPhantom && isAlive) ? `💠幻体(${member.phantomHp})` : "",
    member.counterStance ? `🤺${member.counterStance.skill.name}` : "",
    (member.ryuumyakuBonus || 0) > 0 ? `🐉竜脈(+${member.ryuumyakuBonus})` : "",
    (engine.quickTimeTurns > 0 && isAlive) ? `⏱️QT(${engine.quickTimeTurns})` : "",
    (engine.delayedActions?.some(d => d.memberId === member.id) && isAlive) ? "⏳時間差待機" : "",
    member.strMod?.value > 0 ? `💪腕力+${member.strMod.value}(${member.strMod.turns})` : "",
    member.strMod?.value < 0 ? `📉腕力${member.strMod.value}(${member.strMod.turns})` : "",
    member.dexMod?.value > 0 ? `🏹器用+${member.dexMod.value}(${member.dexMod.turns})` : "",
    member.magMod?.value > 0 ? `🔮魔力+${member.magMod.value}(${member.magMod.turns})` : "",
    member.vitMod?.value > 0 ? `🛡️体力+${member.vitMod.value}(${member.vitMod.turns})` : "",
    member.spdMod?.value > 0 ? `👟素早さ+${member.spdMod.value}(${member.spdMod.turns})` : "",
    member.spdMod?.value < 0 ? `🐌素早さ${member.spdMod.value}(${member.spdMod.turns})` : ""
  ].filter(Boolean).join(" ");
}

/**
 * 味方カードの見切り一覧HTML（閃き済み強調含む）を生成する
 */
function buildMemberEvasionsHtml(member) {
  if (!member.evasions || member.evasions.length === 0) {
    return '<div class="b-evasion-empty">なし</div>';
  }
  const sparkedSet = new Set(member.sparkedEvasions || []);
  return member.evasions.map(evSkillKey => {
    const evObj = EVASIONS.find(e => e.targetSkill === evSkillKey || e.name === evSkillKey);
    const evLabel = evObj ? evObj.name : evSkillKey;
    const isSparked = sparkedSet.has(evLabel) || sparkedSet.has(evSkillKey);
    return `<div class="b-evasion-item ${isSparked ? "sparked" : ""}">${isSparked ? `💡${evLabel}` : evLabel}</div>`;
  }).join("");
}

/**
 * バトル中の味方PT5名ステータスカードおよび被弾/回復/防御ポップアップを描画する
 */
function renderBattlePartyCards() {
  const partyContainer = document.getElementById("battle-party-cards");
  partyContainer.innerHTML = engine.party.map(m => {
    const isAlive = !m.isDead && !m.isPetrified;
    const isActing = currentActiveActor?.side === "ALLY" && currentActiveActor?.id === m.id;
    const statuses = formatMemberStatusText(m, isAlive);
    const evasionItemsHtml = buildMemberEvasionsHtml(m);

    const hitsForMember = (engine.recentHits || []).filter(h => h.memberId === m.id);
    const totalHitDmg = hitsForMember.reduce((sum, h) => sum + h.damage, 0);
    const hasShieldMitigated = hitsForMember.some(h => h.shieldMitigated);
    const hitClass = hitsForMember.length > 0 ? "is-damaged" : "";

    const defensesForMember = (engine.recentDefenses || []).filter(d => d.memberId === m.id);
    const evadeClass = (hitsForMember.length === 0 && defensesForMember.length > 0) ? "is-evaded" : "";
    const latestDefenseIcon = defensesForMember.length > 0
      ? defensesForMember[defensesForMember.length - 1].icon
      : "";

    const healsForMember = (engine.recentHeals || []).filter(h => h.memberId === m.id);
    const totalHealAmt = healsForMember.reduce((sum, h) => sum + h.amount, 0);

    const popupHtml = [
      hitsForMember.length > 0
        ? `<div class="dmg-popup ${hasShieldMitigated ? "is-shielded" : ""}">${hasShieldMitigated ? "🛡️ " : ""}-${totalHitDmg.toLocaleString()}</div>`
        : "",
      healsForMember.length > 0 ? `<div class="heal-popup">+${totalHealAmt.toLocaleString()}</div>` : "",
      latestDefenseIcon ? `<div class="defense-popup">${latestDefenseIcon}</div>` : ""
    ].join("");

    const hpRatio = m.maxHp > 0 ? m.hp / m.maxHp : 0;
    const hpColorClass = hpRatio < 0.25 ? "hp-quarter" : (hpRatio < 0.5 ? "hp-half" : "");

    return [
      `<div class="b-card battle-member-card ${hitClass} ${evadeClass} ${m.isDead ? "dead" : ""} ${isActing ? "is-acting" : ""}">`,
      popupHtml,
      `<strong class="b-card-name ${hpColorClass}">${m.name}</strong>`,
      `<span class="stat-line">LP <b>${m.lp}</b></span>`,
      `<span class="stat-line ${hpColorClass}">HP <b>${m.hp}</b>/${m.maxHp}</span>`,
      `<span class="stat-line">BP <b>${m.bp}</b>/${m.maxBp}</span>`,
      `<span class="stat-line">傷薬 ${m.potions}個</span>`,
      `<div class="b-status-slot">${statuses ? `[${statuses}]` : "&nbsp;"}</div>`,
      '<div class="b-evasion-box"><div class="b-evasion-title">👁️ 見切り</div>',
      evasionItemsHtml,
      "</div></div>"
    ].join("");
  }).join("");

  engine.recentHits = [];
  engine.recentHeals = [];
  engine.recentDefenses = [];
}

/**
 * 狂戦士時の通常攻撃ボタンに表示する武器名ラベルを返す
 */
function getBasicAttackLabel(member) {
  const useWeapon1 = member.weaponType !== "none" && member.weaponType !== "martial_arts" && !member.weapon1Broken;
  const useWeapon2 = !useWeapon1 && member.weapon2Type && member.weapon2Type !== "none" && member.weapon2Type !== "martial_arts" && !member.weapon2Broken;
  if (useWeapon1) return `通常攻撃（${member.weaponName}）`;
  if (useWeapon2) return `通常攻撃（${member.weapon2Name}）`;
  return "パンチ";
}

/**
 * 単体補助・回復・道具コマンドに対する味方ターゲットの選択可否と状態タグを返す
 */
function evaluateTargetChoice(actorMember, target, { allowDead = false } = {}) {
  const blockedByInvis = target.isInvisible && target.id !== actorMember.id;
  const canTarget = !blockedByInvis && !target.isPetrified && target.lp > 0 && (allowDead || !target.isDead);
  const statusNote = target.lp <= 0
    ? " [死亡]"
    : (target.isDead ? " [戦闘不能]" : (blockedByInvis ? " [透明]" : ""));
  return { canTarget, statusNote };
}

/**
 * コマンドウィンドウ（勝敗終了画面・敵/味方演出待ち・技/術/道具/連携選択）を描画する
 */
function renderBattleCommandPanel(availableChain, canOverdrive) {
  const promptEl = document.getElementById("active-actor-prompt");
  const tabsContainer = document.getElementById("command-tabs");
  const cmdContainer = document.getElementById("command-buttons");
  const descBar = document.getElementById("command-desc-bar");
  tabsContainer.innerHTML = "";
  cmdContainer.innerHTML = "";

  const clearOdPreview = () => {
    document.querySelectorAll("#timeline-container .timeline-card.od-preview").forEach(card => {
      card.classList.remove("od-preview");
    });
  };

  promptEl.classList.remove("is-victory");

  if (engine.status !== "ONGOING") {
    if (engine.status === "WIN" && !defeatSequenceDone) {
      promptEl.textContent = "……";
      if (descBar) descBar.textContent = "";
      return;
    }
    if (engine.status === "WIN") {
      const now = new Date();
      const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
      const emperorMember = engine.party.find(m => m.class === "final_emperor");
      const emperorName = emperorMember ? emperorMember.name : customEmperorName;
      promptEl.classList.add("is-victory");
      promptEl.innerHTML = `${dateStr}<br>皇帝<br>${emperorName}<br>七英雄との戦いに<br>ピリオドを打つ！`;
    } else {
      promptEl.textContent = "💀 敗北…";
    }
    if (descBar) descBar.textContent = "戦闘終了";
    const retryBtn = document.createElement("button");
    retryBtn.className = "primary-btn";
    retryBtn.textContent = "編成画面に戻る";
    retryBtn.onclick = () => {
      document.getElementById("battle-view").classList.remove("active");
      document.getElementById("setup-view").classList.add("active");
    };
    cmdContainer.appendChild(retryBtn);
    return;
  }

  if (currentActiveActor?.side === "ENEMY") {
    const enemyActionText = currentActiveActor.phase === "RESOLVE"
      ? (engine.lastEnemyActionLog || engine.pendingEnemyAction?.logText)
      : (engine.pendingEnemyAction?.logText || engine.lastEnemyActionLog);
    promptEl.textContent = `⚠️ ${enemyActionText || `${currentActiveActor.name}の行動中…`}`;
    if (descBar) descBar.textContent = "七英雄の行動を処理しています";
    return;
  }

  if (currentActiveActor?.phase === "ALLY_RESOLVE") {
    promptEl.textContent = `▶ ${engine.lastPlayerActionLog || `${currentActiveActor.name}の行動中…`}`;
    if (descBar) descBar.textContent = "味方の行動を処理しています";
    return;
  }

  if (!currentActiveActor) return;

  const member = engine.party.find(m => m.id === currentActiveActor.id);
  const addCommandRow = ({ icon, name, costText, descText, disabled = false, isOd = false, onClick, onHover, onLeave }) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `rs2-cmd-row ${isOd ? "od-row" : ""}`;
    btn.disabled = disabled;
    btn.innerHTML = `<span class="cmd-left"><span class="cmd-icon">${icon}</span>${name}</span> <span class="cmd-right">${costText}</span>`;
    btn.addEventListener("mouseenter", () => {
      if (descBar) descBar.textContent = descText || name;
      if (onHover) onHover();
    });
    btn.addEventListener("mouseleave", () => {
      if (onLeave) onLeave();
    });
    btn.onclick = onClick;
    cmdContainer.appendChild(btn);
  };

  if (member.isBerserk) {
    const attackName = getBasicAttackLabel(member);
    promptEl.textContent = `💢 ${member.name} の行動【狂戦士】（通常攻撃のみ）`;
    if (descBar) descBar.textContent = "狂戦士状態のため技・術・道具・防御・連携は使用できません";
    addCommandRow({
      icon: "💢",
      name: attackName,
      costText: "0",
      descText: `狂戦士状態：${attackName}で攻撃する`,
      onClick: () => runPlayerActionWithDelay({ type: "BASIC_ATTACK" })
    });
    return;
  }

  promptEl.textContent = `▶ ${member.name} の行動（BP: ${member.bp}/${member.maxBp}）`;

  if (!canOverdrive && activeCommandTab === "OVERDRIVE") {
    activeCommandTab = "SKILL";
  }

  if (member.isWraith) {
    activeCommandTab = "SPELL";
  }

  const tabs = member.isWraith
    ? [{ id: "SPELL", label: "術" }]
    : [
      { id: "SKILL", label: "技" },
      { id: "SPELL", label: "術" },
      { id: "ITEM", label: "道具" },
      ...(canOverdrive ? [{ id: "OVERDRIVE", label: "連携", isOverdrive: true }] : [])
    ];

  tabs.forEach(tab => {
    const tBtn = document.createElement("button");
    tBtn.type = "button";
    tBtn.className = `rs2-tab-btn ${tab.isOverdrive ? "tab-overdrive" : ""} ${activeCommandTab === tab.id ? "active" : ""}`;
    tBtn.textContent = tab.label;
    tBtn.onclick = () => {
      activeCommandTab = tab.id;
      clearOdPreview();
      renderBattleView();
    };
    tabsContainer.appendChild(tBtn);
  });

  const renderTargetSelector = (headerText, allowDead, onSelect) => {
    promptEl.textContent = headerText;
    cmdContainer.innerHTML = "";
    if (descBar) descBar.textContent = "対象を選択してください";
    engine.party.forEach(t => {
      const { canTarget, statusNote } = evaluateTargetChoice(member, t, { allowDead });
      addCommandRow({
        icon: "🎯",
        name: `${t.name}${statusNote}`,
        costText: `HP ${t.hp}/${t.maxHp}`,
        descText: `${t.name}（LP:${t.lp} / HP:${t.hp}/${t.maxHp}）`,
        disabled: !canTarget,
        onClick: () => onSelect(t)
      });
    });
    addCommandRow({
      icon: "↩",
      name: "戻る",
      costText: "",
      descText: "コマンド選択に戻る",
      onClick: () => renderBattleView()
    });
  };

  if (activeCommandTab === "SKILL") {
    if (descBar) descBar.textContent = "使用する武器技を選択（右端は消費BP）";
    const allCommandSkills = [
      ...member.skills,
      ...(member.createdWeapon?.skills || [])
    ];
    allCommandSkills.forEach(skill => {
      const actualBp = engine.getSkillBpCost(member, skill);
      const isWeaponBroken = !skill.isCreatedWeaponSkill && (skill.weaponSlot === 2 ? member.weapon2Broken : member.weapon1Broken);
      const wType = skill.createdWeaponType || skill.skillWeaponType || (skill.weaponSlot === 2 ? member.weapon2Type : member.weaponType);
      const wTypeLabel = getWeaponLabel(wType);
      const attrLabel = skill.attr ? `${wTypeLabel}・${getAttrLabel(skill.attr)}` : wTypeLabel;
      const countStr = (skill.count || 1) > 1 ? `×${skill.count}` : "";
      const slotTag = skill.isCreatedWeaponSkill
        ? `[${member.createdWeapon.name}]`
        : (skill.weaponSlot === 2 ? "[第二武器/Lv10]" : "");
      const desc = isWeaponBroken
        ? "【破損】武器が破損しているため使用できません"
        : `【${attrLabel}】${slotTag}威力:${skill.power}${countStr} / 消費BP:${actualBp}`;
      addCommandRow({
        icon: skill.weaponSlot === 2 ? "🗡️" : "⚔️",
        name: isWeaponBroken ? `${skill.name}（破損）` : skill.name,
        costText: `${actualBp}`,
        descText: desc,
        disabled: isWeaponBroken || member.bp < actualBp,
        onClick: () => {
          if (skill.buff) {
            renderTargetSelector(
              `✨ ${member.name}の${skill.name}：対象を選択`,
              false,
              (t) => runPlayerActionWithDelay({ type: "SKILL", skill, targetId: t.id })
            );
          } else {
            runPlayerActionWithDelay({ type: "SKILL", skill });
          }
        }
      });
    });
    addCommandRow({
      icon: "🛡️",
      name: "防御",
      costText: "0",
      descText: "ターン終了まで防御力を2倍にして受けるダメージを軽減する",
      onClick: () => runPlayerActionWithDelay({ type: "DEFEND" })
    });
  } else if (activeCommandTab === "SPELL") {
    if (descBar) {
      descBar.textContent = member.spells.length === 0
        ? "使用可能な術がありません"
        : "使用する術を選択（右端は消費BP）";
    }
    const SINGLE_TARGET_SPELL_TYPES = new Set([
      "buff_str", "buff_revive", "buff_water_dance", "buff_air_screen",
      "buff_shield_kongou", "magic_heal", "magic_cure", "buff_stealth"
    ]);
    member.spells.forEach(spell => {
      const actualBp = engine.getSpellBpCost(member, spell);
      const attrText = spell.attrs
        ? spell.attrs.map(a => getAttrLabel(a)).join("・")
        : getAttrLabel(spell.attr);
      const isHealType = spell.type === "magic_heal" || spell.type === "magic_heal_all";
      const powerLabel = isHealType ? "効果" : "威力";
      const powerText = spell.power > 0 ? `${powerLabel}:${spell.power} / ` : "";
      const desc = `【${attrText}】${powerText}消費BP:${actualBp}`;
      const needsSingleTarget = SINGLE_TARGET_SPELL_TYPES.has(spell.type);
      const lacksLp = (spell.lpCost || 0) > 0 && !member.abilities.includes("immortal") && member.lp <= spell.lpCost;
      addCommandRow({
        icon: "✨",
        name: spell.name,
        costText: `${actualBp}`,
        descText: desc,
        disabled: member.bp < actualBp || lacksLp,
        onClick: () => {
          if (needsSingleTarget) {
            renderTargetSelector(
              `✨ ${member.name}の${spell.name}：対象を選択`,
              spell.type === "magic_heal",
              (t) => runPlayerActionWithDelay({ type: "SPELL", spell, targetId: t.id })
            );
          } else {
            runPlayerActionWithDelay({ type: "SPELL", spell });
          }
        }
      });
    });
  } else if (activeCommandTab === "ITEM") {
    const isAoePotion = member.abilities.includes("aoe_healing");
    const healVal = member.abilities.includes("herbal_knowledge") ? 2500 : 500;
    addCommandRow({
      icon: "🧪",
      name: isAoePotion ? "最高傷薬（全体化）" : "最高傷薬",
      costText: `残 ${member.potions}`,
      descText: isAoePotion ? `味方全体のHPを${healVal}回復` : `味方単体のHPを${healVal}回復`,
      disabled: member.potions <= 0,
      onClick: () => {
        if (isAoePotion) {
          runPlayerActionWithDelay({ type: "POTION" });
        } else {
          renderTargetSelector(
            `🧪 ${member.name}の最高傷薬：対象を選択`,
            true,
            (t) => runPlayerActionWithDelay({ type: "POTION", targetId: t.id })
          );
        }
      }
    });
  } else if (activeCommandTab === "OVERDRIVE" && canOverdrive) {
    const availableAllies = engine.getAvailableOverdriveAllies();
    if (descBar) descBar.textContent = "ホバーでタイムラインの参加メンバーを確認、クリックで連携発動";
    for (let count = 2; count <= availableChain; count++) {
      const previewMembers = availableAllies.slice(0, count);
      const previewUids = new Set(previewMembers.map(a => a.uid));
      const chainNames = previewMembers.map(a => a.name).join(" → ");
      addCommandRow({
        icon: "⚡",
        name: `${count}連携発動`,
        costText: "OD 100%",
        descText: `参加順: ${chainNames}`,
        isOd: true,
        onHover: () => {
          document.querySelectorAll("#timeline-container .timeline-card").forEach(card => {
            if (previewUids.has(card.dataset.uid)) {
              card.classList.add("od-preview");
            }
          });
        },
        onLeave: clearOdPreview,
        onClick: () => {
          clearOdPreview();
          runPlayerActionWithDelay({ type: "OVERDRIVE", chainCount: count });
        }
      });
    }
  }
}

/**
 * バトルログ一覧を描画し、最下部へ自動スクロールする
 */
function renderBattleLogBox() {
  const logBox = document.getElementById("battle-log");
  const visibleLogs = (engine.status === "WIN" && !defeatSequenceDone)
    ? engine.logs.filter(l => !/(撃破|勝利|討伐|倒した|ピリオド)/.test(l))
    : engine.logs;
  logBox.innerHTML = visibleLogs.map(l => {
    const isTurnHeader = /^\d+ターン目$/.test(l);
    return `<p class="${isTurnHeader ? "log-turn-divider" : ""}">${l}</p>`;
  }).join("");
  logBox.scrollTop = logBox.scrollHeight;
}

/**
 * バトル画面全体の表示（敵HUD・タイムライン・PTカード・コマンド・ログ）を最新化する
 */
function renderBattleView() {
  const { availableChain, canOverdrive } = renderEnemyStatusHud();
  renderRailHeroesLayer();
  renderRailArenaEffects();
  renderBattleTimeline();
  renderBattlePartyCards();
  renderBattleCommandPanel(availableChain, canOverdrive);
  renderBattleLogBox();
}

/**
 * 戦闘中の陣形確認モーダルを開き、現在の配置図と各メンバー状態を表示する
 */
function openBattleFormationModal() {
  if (!engine || !engine.formation) return;
  const modal = document.getElementById("formation-modal");
  const titleEl = document.getElementById("formation-modal-title");
  const container = document.getElementById("battle-formation-preview-area");
  if (!modal || !container) return;

  const isActive = engine.isFormationActive();
  titleEl.innerHTML = `現在の陣形：${engine.formation.name}` +
    (isActive ? "" : ' <span class="stat-down">（※戦闘不能・石化により陣形効果無効）</span>');

  const gridHtml = buildFormationGridHtml(engine.formation.slots, engine.party, { isBattle: true });

  const tbodyRows = engine.formation.slots.map((s, idx) => {
    const m = engine.party[idx];
    const stateText = !m ? "-" : (m.lp <= 0 ? "死亡" : (m.isDead ? "戦闘不能" : "生存"));
    const stateClass = (!m || m.isDead || m.lp <= 0) ? "stat-down" : "def-ok";
    const aggroCell = isActive ? `${Math.round(s.aggro * 100)}%` : '<span class="def-warn">均等</span>';
    const effectCell = isActive ? (s.effectText || "なし") : '<span class="stat-down">無効</span>';
    return [
      "<tr>",
      `<td><span class="f-marker" style="display:inline-flex;width:20px;height:20px;font-size:0.75rem;">${CIRCLED_NUMS[idx]}</span></td>`,
      `<td>${m ? m.name : "-"}</td>`,
      `<td><span class="${stateClass}">${stateText}</span></td>`,
      `<td>${aggroCell}</td>`,
      `<td>${effectCell}</td>`,
      "</tr>"
    ].join("");
  }).join("");

  const tableHtml = '<table class="formation-table">' +
    "<thead><tr><th>位置</th><th>メンバー</th><th>状態</th><th>標的率</th><th>陣形効果</th></tr></thead>" +
    `<tbody>${tbodyRows}</tbody></table>`;

  container.innerHTML = gridHtml + tableHtml;
  modal.classList.remove("hidden");
}

// =========================================================================
// JSONエクスポート / インポート
// =========================================================================

/**
 * 現在のPT編成・装備・見切り・オプション設定をJSON出力用オブジェクトとして構築する
 */
function buildPartyExportData() {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    weaponType: weaponTypeSelect?.value || "shortsword",
    formation: formationSelect?.value || "rising_phoenix",
    customEmperorName: customEmperorName || "",
    options: {
      unlockAllChars: Boolean(unlockAllCharsCheckbox?.checked),
      allowAllEquips: Boolean(allowAllEquipsCheckbox?.checked),
      unlockAllAbilities: Boolean(unlockAllAbilitiesCheckbox?.checked),
      unlockAllSkills: Boolean(unlockAllSkillsCheckbox?.checked),
      unlockAllSpells: Boolean(unlockAllSpellsCheckbox?.checked)
    },
    sharedEvasions: [...sharedEvasions],
    members: partyConfig.map(slot => ({
      charId: slot.charId,
      hp: slot.hp,
      skillLevel: slot.skillLevel,
      weaponId: slot.weaponId,
      weapon2Id: slot.weapon2Id || "none_weapon",
      shieldId: slot.shieldId,
      bodyId: slot.bodyId,
      headId: slot.headId,
      armId: slot.armId,
      legId: slot.legId,
      accId: slot.accId,
      magicLightDark: slot.magicLightDark || "",
      magicFireWater: slot.magicFireWater || "",
      magicEarthWind: slot.magicEarthWind || "",
      extraAbilities: [...(slot.extraAbilities || [])]
    }))
  };
}

/**
 * 読み込んだJSONデータを検証・正規化して現在のPT編成状態へ反映する
 */
function applyImportedPartyData(rawData) {
  if (!rawData || !Array.isArray(rawData.members) || rawData.members.length === 0) {
    throw new Error("編成メンバーデータが見つかりません。");
  }

  if (rawData.weaponType && weaponTypeSelect) {
    weaponTypeSelect.value = rawData.weaponType;
  }
  if (rawData.formation && FORMATIONS[rawData.formation] && formationSelect) {
    formationSelect.value = rawData.formation;
  }
  if (typeof rawData.customEmperorName === "string") {
    customEmperorName = rawData.customEmperorName;
    if (emperorNameInput) emperorNameInput.value = customEmperorName;
  }

  const savedUnlockAllChars = rawData.options?.unlockAllChars ?? rawData.unlockAllChars;
  const savedAllowAllEquips = rawData.options?.allowAllEquips ?? rawData.allowAllEquips;
  const savedUnlockAllAbilities = rawData.options?.unlockAllAbilities ?? rawData.unlockAllAbilities;
  const savedUnlockAllSkills = rawData.options?.unlockAllSkills ?? rawData.unlockAllSkills;
  const savedUnlockAllSpells = rawData.options?.unlockAllSpells ?? rawData.unlockAllSpells;

  if (unlockAllCharsCheckbox && typeof savedUnlockAllChars === "boolean") {
    unlockAllCharsCheckbox.checked = savedUnlockAllChars;
  }
  if (allowAllEquipsCheckbox && typeof savedAllowAllEquips === "boolean") {
    allowAllEquipsCheckbox.checked = savedAllowAllEquips;
  }
  if (unlockAllAbilitiesCheckbox && typeof savedUnlockAllAbilities === "boolean") {
    unlockAllAbilitiesCheckbox.checked = savedUnlockAllAbilities;
  }
  if (unlockAllSkillsCheckbox && typeof savedUnlockAllSkills === "boolean") {
    unlockAllSkillsCheckbox.checked = savedUnlockAllSkills;
  }
  if (unlockAllSpellsCheckbox && typeof savedUnlockAllSpells === "boolean") {
    unlockAllSpellsCheckbox.checked = savedUnlockAllSpells;
  }

  if (Array.isArray(rawData.sharedEvasions)) {
    const validEvIds = new Set(EVASIONS.map(e => e.id));
    sharedEvasions = [0, 1, 2, 3].map(i => {
      const id = rawData.sharedEvasions[i];
      return validEvIds.has(id) ? id : "none_ev";
    });
  }

  partyConfig = rawData.members.slice(0, 5).map(m => {
    const charId = CHARACTERS.some(c => c.id === m.charId) ? m.charId : CHARACTERS[0].id;
    return {
      charId,
      hp: Math.min(2000, Math.max(5, Number(m.hp) || getDefaultHpForChar(charId))),
      skillLevel: Math.min(100, Math.max(1, Number(m.skillLevel) || 50)),
      weaponId: m.weaponId || DEFAULT_EQUIP_VALUES.weaponId,
      weapon2Id: m.weapon2Id || DEFAULT_EQUIP_VALUES.weapon2Id,
      shieldId: m.shieldId || DEFAULT_EQUIP_VALUES.shieldId,
      bodyId: m.bodyId || DEFAULT_EQUIP_VALUES.bodyId,
      headId: m.headId || DEFAULT_EQUIP_VALUES.headId,
      armId: m.armId || DEFAULT_EQUIP_VALUES.armId,
      legId: m.legId || DEFAULT_EQUIP_VALUES.legId,
      accId: m.accId || DEFAULT_EQUIP_VALUES.accId,
      magicLightDark: m.magicLightDark || "",
      magicFireWater: m.magicFireWater || "",
      magicEarthWind: m.magicEarthWind || "",
      extraAbilities: Array.isArray(m.extraAbilities) ? [...m.extraAbilities] : [],
      evasions: [...sharedEvasions]
    };
  });

  const mainWeaponType = weaponTypeSelect?.value || "shortsword";
  const hasRestrictedChar = partyConfig.some(slot => {
    const ch = CHARACTERS.find(c => c.id === slot.charId);
    if (!ch) return false;
    const isFlagRestricted = ch.selectable === false || CLASS_ABILITIES[ch.class]?.selectable === false;
    if (ch.class === "final_emperor") return isFlagRestricted;
    const isSkillRestricted = !(Array.isArray(ch.skills) && ch.skills.includes(mainWeaponType));
    return isFlagRestricted || isSkillRestricted;
  });
  if (hasRestrictedChar && unlockAllCharsCheckbox) {
    unlockAllCharsCheckbox.checked = true;
  }
  const allEquipItems = getAllEquipItems();
  const hasRestrictedEquip = partyConfig.some(slot =>
    EQUIP_FIELDS.some(field => {
      const id = slot[field];
      return id && !id.startsWith("none_") && allEquipItems.find(item => item.id === id)?.limit === 0;
    })
  );
  const restrictedAbilityIds = new Set([
    ...Object.values(CLASS_ABILITIES).filter(ab => ab.selectable === false).map(ab => ab.id),
    ...SPECIAL_ABILITIES.filter(ab => !ab.selectable).map(ab => ab.id)
  ]);
  const hasRestrictedAbility = partyConfig.some(slot =>
    (slot.extraAbilities || []).some(abId => restrictedAbilityIds.has(abId))
  );
  if (hasRestrictedAbility && unlockAllAbilitiesCheckbox) {
    unlockAllAbilitiesCheckbox.checked = true;
  }
  if (hasRestrictedEquip && allowAllEquipsCheckbox) {
    allowAllEquipsCheckbox.checked = true;
  }

  renderPartySetup();
}

/**
 * 現在のPT編成をタイムスタンプ付きJSONファイルとしてダウンロード保存する
 */
function exportPartyToJson() {
  const data = buildPartyExportData();
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

  const a = document.createElement("a");
  a.href = url;
  a.download = `rs2r_party_${timestamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// =========================================================================
// グローバルイベントバインド & 初期化
// =========================================================================

document.getElementById("battle-formation-btn")?.addEventListener("click", openBattleFormationModal);
document.getElementById("close-formation-modal-btn")?.addEventListener("click", () => {
  document.getElementById("formation-modal")?.classList.add("hidden");
});
document.getElementById("formation-modal")?.addEventListener("click", (e) => {
  if (e.target.id === "formation-modal") {
    e.currentTarget.classList.add("hidden");
  }
});

weaponTypeSelect.addEventListener("change", () => {
  applyWeaponPreset(weaponTypeSelect.value);
  renderPartySetup();
});
formationSelect.addEventListener("change", renderPartySetup);
document.getElementById("start-battle-btn").addEventListener("click", startBattle);
document.getElementById("quit-battle-btn").addEventListener("click", () => {
  clearBattleTimers();
  document.getElementById("battle-view").classList.remove("active");
  document.getElementById("setup-view").classList.add("active");
});

if (unlockAllCharsCheckbox) {
  unlockAllCharsCheckbox.addEventListener("change", renderPartySetup);
}
if (allowAllEquipsCheckbox) {
  allowAllEquipsCheckbox.addEventListener("change", renderPartySetup);
}
if (unlockAllAbilitiesCheckbox) {
  unlockAllAbilitiesCheckbox.addEventListener("change", renderPartySetup);
}
if (unlockAllSkillsCheckbox) {
  unlockAllSkillsCheckbox.addEventListener("change", renderPartySetup);
}
if (unlockAllSpellsCheckbox) {
  unlockAllSpellsCheckbox.addEventListener("change", renderPartySetup);
}

if (emperorNameInput) {
  emperorNameInput.addEventListener("input", (e) => {
    customEmperorName = e.target.value;
    renderFormationPreview();
  });
  emperorNameInput.addEventListener("change", (e) => {
    const empChar = getEmperorCharacter();
    const trimmed = e.target.value.trim();
    customEmperorName = trimmed || getDefaultEmperorName(empChar) || "てつお";
    e.target.value = customEmperorName;
    renderFormationPreview();
  });
}

document.getElementById("export-party-btn")?.addEventListener("click", exportPartyToJson);

const importPartyFileInput = document.getElementById("import-party-file");
document.getElementById("import-party-btn")?.addEventListener("click", () => {
  if (importPartyFileInput) {
    importPartyFileInput.value = "";
    importPartyFileInput.click();
  }
});

importPartyFileInput?.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const parsed = JSON.parse(String(ev.target?.result || ""));
      applyImportedPartyData(parsed);
    } catch (err) {
      alert(`JSONの読み込みに失敗しました：${err.message}`);
    }
  };
  reader.readAsText(file, "UTF-8");
});

applyWeaponPreset(weaponTypeSelect.value);
renderPartySetup();
