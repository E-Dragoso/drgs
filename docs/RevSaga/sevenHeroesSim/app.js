import { CHARACTERS, CLASS_ABILITIES, SPECIAL_ABILITIES, getInnateAbility } from "./data/characters.js";
import { WEAPONS, ARMORS } from "./data/items.js";
import { WEAPON_SKILLS, getAvailableSpells, FORMATIONS, EVASIONS } from "./data/skills.js";
import { BattleEngine } from "./core/battleEngine.js";
import { getPresetForWeapon } from "./data/presets.js";
import { SEVEN_HEROES_DATA } from "./data/enemies.js";

let engine = null;
let currentActiveActor = null;
let partyConfig = [];
let activeCommandTab = "SKILL"; // "SKILL" | "SPELL" | "ITEM" | "OVERDRIVE"
let enemyChainTimer = null;
let defeatSequenceTimer = null;
let defeatSequenceDone = false;
let sharedEvasions = ["soul_steal", "temptation", "none_ev", "none_ev"];

const weaponTypeSelect = document.getElementById("weapon-type-select");
const formationSelect = document.getElementById("formation-select");
const emperorNameInput = document.getElementById("emperor-name-input");
const emperorNameControl = document.getElementById("emperor-name-control");
const slotsContainer = document.getElementById("party-slots-container");
const allowAllEquipsCheckbox = document.getElementById("allow-all-equips-checkbox");
const unlockAllSkillsCheckbox = document.getElementById("unlock-all-skills-checkbox");

let customEmperorName = "てつお";

function getDefaultEmperorName(char) {
  if (!char || char.class !== "皇帝") return "";
  return char.female ? "てつこ" : "てつお";
}

function getSlotDisplayName(slot) {
  const char = getCharacterForSlot(slot);
  if (!char) return "";
  if (char.class === "皇帝") {
    return (customEmperorName ?? "").trim() || getDefaultEmperorName(char);
  }
  return char.name;
}

function getCharacterForSlot(slot) {
  return CHARACTERS.find(c => c.id === slot?.charId);
}

function getEmperorSlot() {
  return partyConfig.find(slot => getCharacterForSlot(slot)?.class === "皇帝");
}

function getEmperorCharacter() {
  const emperorSlot = getEmperorSlot();
  return emperorSlot ? getCharacterForSlot(emperorSlot) : null;
}

function hasEmperorInParty() {
  return Boolean(getEmperorCharacter());
}

function normalizeEquipBaseName(name) {
  return name.replace(/・改$/, "");
}

function clearAllyActionTimer() {
  if (allyActionTimer) {
    clearTimeout(allyActionTimer);
    allyActionTimer = null;
  }
}

function clearEnemyChainTimer() {
  if (enemyChainTimer) {
    clearTimeout(enemyChainTimer);
    enemyChainTimer = null;
  }
}

function clearDefeatSequenceTimer() {
  if (defeatSequenceTimer) {
    clearTimeout(defeatSequenceTimer);
    defeatSequenceTimer = null;
  }
}

function clearBattleTimers() {
  clearAllyActionTimer();
  clearEnemyChainTimer();
  clearDefeatSequenceTimer();
}

function convertLegacySpellSet(m) {
  if (m.magicLightDark !== undefined) return m;
  if (m.spellSet === "offense") {
    return { ...m, magicLightDark: "冥", magicFireWater: "火", magicEarthWind: "風" };
  }
  return { ...m, magicLightDark: "天", magicFireWater: "水", magicEarthWind: "地" };
}

function getDefaultHpForChar(charId) {
  const char = CHARACTERS.find(c => c.id === charId);
  const vit = char?.vit ?? 15;
  const rawHp = 330 + vit * 11;
  return Math.min(2000, Math.max(5, Math.round(rawHp / 5) * 5));
}

function applyWeaponPreset(weaponType) {
  const preset = getPresetForWeapon(weaponType);
  if (!preset) return;
  formationSelect.value = preset.formation;
  sharedEvasions = ["soul_steal", "temptation", "none_ev", "none_ev"];
  partyConfig = preset.members.map(m => {
    const converted = convertLegacySpellSet(m);
    return {
      hp: getDefaultHpForChar(converted.charId),
      skillLevel: 50,
      weapon2Id: "none_weapon",
      ...converted,
      evasions: [...sharedEvasions]
    };
  });

  const empChar = getEmperorCharacter();
  customEmperorName = empChar ? getDefaultEmperorName(empChar) : "てつお";
  if (emperorNameInput) {
    emperorNameInput.value = customEmperorName;
  }
}

function getEligibleCharacters(weaponType) {
  if (weaponType === "体術") return CHARACTERS;
  return CHARACTERS.filter(c => {
    if (c.class === "皇帝") return true;
    const lv = c.skills[weaponType] ?? 0;
    return lv === "±0" || (typeof lv === "number" && (lv >= 1 || lv <= -1));
  });
}

function renderPartySetup() {
  const empChar = getEmperorCharacter();
  if (emperorNameControl && emperorNameInput) {
    emperorNameControl.style.display = empChar ? "inline-flex" : "none";
    if (empChar) {
      if (!customEmperorName) {
        customEmperorName = getDefaultEmperorName(empChar);
      }
      emperorNameInput.value = customEmperorName;
    }
  }
  const empGender = empChar ? (empChar.female ? "female" : "male") : null;
  const weaponType = weaponTypeSelect.value;
  const eligibleChars = getEligibleCharacters(weaponType);
  const nonEmperorEligible = eligibleChars.filter(c => c.class !== "皇帝");
  const emperors = CHARACTERS.filter(c => c.class === "皇帝");
  const allowAllEquips = Boolean(allowAllEquipsCheckbox?.checked);
  const canUseItem = (item) => {
    if (item.emperorGender && item.emperorGender !== empGender) return false;
    return allowAllEquips || item.limit !== 0;
  };

  const eligibleWeapons = WEAPONS.filter(w => w.type === weaponType && canUseItem(w));
  const eligibleWeapons2 = WEAPONS.filter(w => w.id === "none_weapon" || (w.type !== "体術" && canUseItem(w)));
  const eligibleShields = ARMORS.shield.filter(canUseItem);
  const eligibleBodies = ARMORS.body.filter(canUseItem);
  const eligibleHeads = ARMORS.head.filter(canUseItem);
  const eligibleArms = ARMORS.arm.filter(canUseItem);
  const eligibleLegs = ARMORS.leg.filter(canUseItem);
  const eligibleAccs = ARMORS.accessory.filter(canUseItem);

  const eligibleClasses = [...new Set(nonEmperorEligible.map(c => c.class))];


  // 現在パーティに編成されているクラス一覧を取得
  const activeClasses = new Set(
    partyConfig.map(slot => getCharacterForSlot(slot)?.class).filter(Boolean)
  );

  // 編成していないクラスの固有アビリティ ＋ 特殊アビリティを選択肢として構築
  const selectableAbilities = [
    ...Object.entries(CLASS_ABILITIES)
      .filter(([clsName]) => clsName !== "皇帝" && !activeClasses.has(clsName))
      .map(([, ab]) => ab),
    ...SPECIAL_ABILITIES
  ];

  slotsContainer.innerHTML = "";

  const hasAnyEmperor = hasEmperorInParty();
  const labelRows = [
    "クラス", "キャラ", "武器1", "武器2", "盾", "体防具", "頭防具", "腕防具", "足防具", "装飾", "術系統", "固有アビ",
    hasAnyEmperor ? "任意アビ1" : "任意アビ",
    ...(hasAnyEmperor ? ["任意アビ2", "任意アビ3"] : [])
  ];
  const labelCol = document.createElement("div");
  labelCol.className = "member-card label-column";
  labelCol.innerHTML = `
    <div class="label-row header-spacer"></div>
    ${labelRows.map(text => `<div class="label-row">${text}</div>`).join("")}
  `;
  slotsContainer.appendChild(labelCol);

  partyConfig.forEach((slot, idx) => {
    let charOptions = [];
    let classOptions = [];

    const allSelectableChars = [...emperors, ...nonEmperorEligible];
    let currentChar = allSelectableChars.find(c => c.id === slot.charId);
    if (!currentChar) {
      currentChar = nonEmperorEligible[0];
      slot.charId = currentChar.id;
    }

    const isEmperorSlot = currentChar.class === "皇帝";
    classOptions = ["皇帝", ...eligibleClasses];
    charOptions = isEmperorSlot
      ? emperors
      : nonEmperorEligible.filter(c => c.class === currentChar.class);

    // チェックボックスOFF時などに選択不可装備(limit: 0)を初期値へ戻す（描画・計算の前に実行）
    if (!eligibleWeapons.some(w => w.id === slot.weaponId) && eligibleWeapons.length > 0) {
      slot.weaponId = eligibleWeapons[0].id;
    }
    if (!eligibleWeapons2.some(w => w.id === slot.weapon2Id)) slot.weapon2Id = "none_weapon";
    if (!eligibleShields.some(a => a.id === slot.shieldId)) slot.shieldId = "none_shield";
    if (!eligibleBodies.some(a => a.id === slot.bodyId)) slot.bodyId = "none_body";
    if (!eligibleHeads.some(a => a.id === slot.headId)) slot.headId = "none_head";
    if (!eligibleArms.some(a => a.id === slot.armId)) slot.armId = "none_arm";
    if (!eligibleLegs.some(a => a.id === slot.legId)) slot.legId = "none_leg";
    if (!eligibleAccs.some(a => a.id === slot.accId)) slot.accId = "none_acc";

    const currentSelectedChar = CHARACTERS.find(c => c.id === slot.charId);
    const currentClass = currentSelectedChar ? currentSelectedChar.class : classOptions[0];
    const innateAbility = getInnateAbility(currentSelectedChar);
    const bodyItem = ARMORS.body.find(b => b.id === slot.bodyId);
    const isFullBody = Boolean(bodyItem?.isFullBody);

    slot.evasions = [...sharedEvasions];

    // 皇帝は3枠、それ以外は1枠
    const extraSlotCount = isEmperorSlot ? 3 : 1;
    while (slot.extraAbilities.length < extraSlotCount) {
      slot.extraAbilities.push("none_ab");
    }
    slot.extraAbilities = slot.extraAbilities.slice(0, extraSlotCount);

    // 編成変更により選択肢から外れたアビリティは未選択へリセット
    slot.extraAbilities = slot.extraAbilities.map(abId =>
      abId !== "none_ab" && !selectableAbilities.some(a => a.id === abId) ? "none_ab" : abId
    );

    // オートパリィ所持時：武器1が剣でなく武器2が未装備ならレオンの剣を自動セット
    const slotAllAbilities = [innateAbility.id, ...slot.extraAbilities];
    const hasAutoParry = slotAllAbilities.includes("auto_parry");
    const wpn1Obj = WEAPONS.find(w => w.id === slot.weaponId);
    if (hasAutoParry && !slot._autoParryInitialized) {
      if (wpn1Obj?.type !== "剣" && (!slot.weapon2Id || slot.weapon2Id === "none_weapon")) {
        slot.weapon2Id = "leon_sword";
      }
      slot._autoParryInitialized = true;
    } else if (!hasAutoParry) {
      slot._autoParryInitialized = false;
    }

    const abilitySelectsHtml = slot.extraAbilities.map((abId, abIdx) => `
      <select data-idx="${idx}" data-field="extraAbility" data-ab-idx="${abIdx}">
        <option value="none_ab" ${abId === "none_ab" ? "selected" : ""}>なし</option>
        ${selectableAbilities.map(ab => `<option value="${ab.id}" ${ab.id === abId ? "selected" : ""} title="${ab.desc}">${ab.name}</option>`).join("")}
      </select>
    `).join("");

    // 皇帝以外は任意アビ2・3の行の高さを揃えるためのスペーサーを追加
    const abilitySpacersHtml = (!isEmperorSlot && hasAnyEmperor)
      ? `<div class="ability-spacer"></div><div class="ability-spacer"></div>`
      : "";

    const card = document.createElement("div");
    card.className = "member-card";
    card.innerHTML = `
      <strong>配置 ${idx + 1} ${isEmperorSlot ? "(最終皇帝)" : ""}</strong>
      <select data-idx="${idx}" data-field="classSelect" title="クラス">
        ${classOptions.map(cls => `<option value="${cls}" ${cls === currentClass ? "selected" : ""}>${cls}</option>`).join("")}
      </select>
      <select data-idx="${idx}" data-field="charId" title="キャラ">
        ${charOptions.map(c => `<option value="${c.id}" ${c.id === slot.charId ? "selected" : ""}>${c.name}</option>`).join("")}
      </select>
      <select data-idx="${idx}" data-field="weaponId" title="武器1">
        ${eligibleWeapons.map(w => `<option value="${w.id}" ${w.id === slot.weaponId ? "selected" : ""}>${w.name} (攻${w.atk})</option>`).join("")}
      </select>
      <select data-idx="${idx}" data-field="weapon2Id" title="武器2">
        ${eligibleWeapons2.map(w => `<option value="${w.id}" ${w.id === slot.weapon2Id ? "selected" : ""}>${w.id === "none_weapon" ? "なし" : `${w.name} (攻${w.atk})`}</option>`).join("")}
      </select>
      <select data-idx="${idx}" data-field="shieldId" title="盾">
        ${eligibleShields.map(a => `<option value="${a.id}" ${a.id === slot.shieldId ? "selected" : ""}>${a.name}</option>`).join("")}
      </select>
      <select data-idx="${idx}" data-field="bodyId" title="体防具">
        ${eligibleBodies.map(a => `<option value="${a.id}" ${a.id === slot.bodyId ? "selected" : ""}>${a.name}</option>`).join("")}
      </select>
      <select data-idx="${idx}" data-field="headId" title="頭防具" ${isFullBody ? "disabled" : ""}>
        ${eligibleHeads.map(a => `<option value="${a.id}" ${a.id === slot.headId ? "selected" : ""}>${a.name}</option>`).join("")}
      </select>
      <select data-idx="${idx}" data-field="armId" title="腕防具" ${isFullBody ? "disabled" : ""}>
        ${eligibleArms.map(a => `<option value="${a.id}" ${a.id === slot.armId ? "selected" : ""}>${a.name}</option>`).join("")}
      </select>
      <select data-idx="${idx}" data-field="legId" title="足防具" ${isFullBody ? "disabled" : ""}>
        ${eligibleLegs.map(a => `<option value="${a.id}" ${a.id === slot.legId ? "selected" : ""}>${a.name}</option>`).join("")}
      </select>
      <select data-idx="${idx}" data-field="accId" title="装飾">
        ${eligibleAccs.map(a => `<option value="${a.id}" ${a.id === slot.accId ? "selected" : ""}>${a.name}</option>`).join("")}
      </select>
      <div style="display:flex; gap:4px;">
          <select data-idx="${idx}" data-field="magicLightDark" title="天/冥">
            <option value="" ${!slot.magicLightDark ? "selected" : ""}>天/冥なし</option>
            <option value="天" ${slot.magicLightDark === "天" ? "selected" : ""}>天</option>
            <option value="冥" ${slot.magicLightDark === "冥" ? "selected" : ""}>冥</option>
          </select>
          <select data-idx="${idx}" data-field="magicFireWater" title="火/水">
            <option value="" ${!slot.magicFireWater ? "selected" : ""}>火/水なし</option>
            <option value="火" ${slot.magicFireWater === "火" ? "selected" : ""}>火</option>
            <option value="水" ${slot.magicFireWater === "水" ? "selected" : ""}>水</option>
          </select>
          <select data-idx="${idx}" data-field="magicEarthWind" title="地/風">
            <option value="" ${!slot.magicEarthWind ? "selected" : ""}>地/風なし</option>
            <option value="地" ${slot.magicEarthWind === "地" ? "selected" : ""}>地</option>
            <option value="風" ${slot.magicEarthWind === "風" ? "selected" : ""}>風</option>
          </select>
        </div>
      <input type="text" value="${innateAbility.name}" title="${innateAbility.desc}" disabled>
      ${abilitySelectsHtml}
      ${abilitySpacersHtml}
    `;
    slotsContainer.appendChild(card);
    if (isEmperorSlot && !slot.customName) {
      slot.customName = getDefaultEmperorName(currentChar);
    }
  });

  const allEquipItems = [
    ...WEAPONS, ...ARMORS.shield, ...ARMORS.body, ...ARMORS.head, ...ARMORS.arm, ...ARMORS.leg, ...ARMORS.accessory
  ];
  const equipFields = ["weaponId", "weapon2Id", "shieldId", "bodyId", "headId", "armId", "legId", "accId"];
  const noneMap = {
    weaponId: eligibleWeapons[0]?.id || "martial_arts",
    weapon2Id: "none_weapon",
    shieldId: "none_shield",
    bodyId: "none_body",
    headId: "none_head",
    armId: "none_arm",
    legId: "none_leg",
    accId: "none_acc"
  };

  function enforceSharedEquipLimit(changedIdx, changedField, newItemId) {
    if (!newItemId || newItemId.startsWith("none_")) return;
    const newItem = allEquipItems.find(i => i.id === newItemId);
    if (!newItem || newItem.limit === 0 || newItem.limit >= 99) return;

    const targetBaseName = normalizeEquipBaseName(newItem.name);

    // 同一ベース名（・改含む）を装備している全スロットを収集（今回変更したスロットを優先して残す）
    const equippedRefs = [];
    let sharedLimit = newItem.limit;

    partyConfig.forEach((s, pIdx) => {
      equipFields.forEach(f => {
        const id = s[f];
        if (!id || id.startsWith("none_")) return;
        const item = allEquipItems.find(i => i.id === id);
        if (item && normalizeEquipBaseName(item.name) === targetBaseName) {
          sharedLimit = Math.max(sharedLimit, item.limit);
          equippedRefs.push({ pIdx, field: f, isCurrent: pIdx === changedIdx && f === changedField });
        }
      });
    });

    // 上限を超えている分だけ、他メンバー（変更対象以外）の装備を古い順から解除する
    let excess = equippedRefs.length - sharedLimit;
    for (const ref of equippedRefs) {
      if (excess <= 0) break;
      if (!ref.isCurrent) {
        partyConfig[ref.pIdx][ref.field] = noneMap[ref.field];
        excess--;
      }
    }
  }

  slotsContainer.querySelectorAll("select").forEach(sel => {
    sel.addEventListener("change", (e) => {
      const idx = Number(e.target.dataset.idx);
      const field = e.target.dataset.field;
      if (field === "classSelect") {
        const selectedClass = e.target.value;
        const firstInClass = selectedClass === "皇帝"
          ? emperors[0]
          : nonEmperorEligible.find(c => c.class === selectedClass);
        if (firstInClass) {
          partyConfig[idx].charId = firstInClass.id;
          partyConfig[idx].hp = getDefaultHpForChar(firstInClass.id);
        }
      } else if (field === "charId") {
        const prevChar = CHARACTERS.find(c => c.id === partyConfig[idx].charId);
        const nextChar = CHARACTERS.find(c => c.id === e.target.value);
        partyConfig[idx].charId = e.target.value;
        partyConfig[idx].hp = getDefaultHpForChar(e.target.value);
        if (nextChar?.class === "皇帝") {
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
        if (equipFields.includes(field)) {
          enforceSharedEquipLimit(idx, field, e.target.value);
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
  renderFormationPreview();
}

function renderFormationPreview() {
  const container = document.getElementById("formation-preview-area");
  if (!container) return;

  const formation = FORMATIONS[formationSelect.value] || Object.values(FORMATIONS)[0];
  const circledNums = ["①", "②", "③", "④", "⑤"];

  // 5x5 背景マス生成 ＋ 小数座標対応マーカー配置
  let cellsHtml = "";
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const isDark = (r + c) % 2 === 1;
      cellsHtml += `<div class="f-cell ${isDark ? "checker-dark" : "checker-light"}"></div>`;
    }
  }

  const markersHtml = formation.slots.map((s, idx) => {
    const assignedName = getSlotDisplayName(partyConfig[idx]);
    const topPct = (s.row + 0.5) * 20;
    const leftPct = (s.col + 0.5) * 20;
    return `
    <div class="f-marker-wrap" style="top: ${topPct}%; left: ${leftPct}%;">
      <span class="f-marker">${circledNums[idx]}</span>
      <span class="f-assigned-tag">${assignedName.slice(0, 3)}</span>
    </div>
  `;
  }).join("");

  const gridHtml = `<div class="formation-grid-5x5" title="上側が敵陣（前衛）">${cellsHtml}${markersHtml}</div>`;

  const memberStatsList = formation.slots.map((_, idx) => calcMemberStats(partyConfig[idx], idx));

  // 狙われ率アップ(aggro_up)＋挑発の構え(provoke：発動想定)込みの最終標的率を算出
  const baseAggros = formation.slots.map(s => s.aggro);
  const totalBaseAggro = baseAggros.reduce((a, b) => a + b, 0);
  const aggroMultipliers = memberStatsList.map(st => {
    const hasAggro = st.abilities.includes("aggro_up");
    const hasProvoke = st.abilities.includes("provoke");
    if (hasAggro && hasProvoke) return 0.5 * 0.8;
    if (hasProvoke) return 0.5;
    if (hasAggro) return 0.8;
    return 1.0;
  });
  const otherAggroScale = aggroMultipliers.reduce((acc, v) => acc * v, 1);

  const absorbShares = memberStatsList.map(st => {
    const hasAggro = st.abilities.includes("aggro_up");
    const hasProvoke = st.abilities.includes("provoke");
    if (hasAggro && hasProvoke) return 5 / 9;
    if (hasProvoke) return 0.5;
    if (hasAggro) return 0.2;
    return 0;
  });
  const totalAbsorbShare = absorbShares.reduce((a, b) => a + b, 0);

  const effectiveAggros = memberStatsList.map((_, i) => {
    const normBase = totalBaseAggro > 0 ? baseAggros[i] / totalBaseAggro : 1 / formation.slots.length;
    if (absorbShares[i] > 0) {
      const otherPool = Math.max(0, 1 - normBase);
      const absorbed = otherPool * (1 - otherAggroScale) * (absorbShares[i] / totalAbsorbShare);
      return normBase + absorbed;
    }
    return normBase * otherAggroScale;
  });

  // 右側の配置・標的率・陣形効果・担当メンバー選択テーブル
  const tableHtml = `
    <table class="formation-table">
      <thead>
        <tr>
          <th>位置</th>
          <th>担当メンバー</th>
          <th class="col-hp">HP</th>
          <th class="col-lv">スキルLv</th>
          <th title="補正後腕力">腕力</th>
          <th title="補正後器用さ">器用</th>
          <th title="補正後魔力">魔力</th>
          <th title="補正後体力">体力</th>
          <th title="補正後素早さ">素早</th>
          <th title="装備性能・陣形補正後の実効ガード率">ガード率</th>
          <th>物防</th>
          <th>術防</th>
          <th title="装備重量・陣形補正後の行動速度">速度</th>
          <th title="アビリティ（狙われ率アップ・挑発の構え発動時）込みの標的率">標的率</th>
          <th>陣形効果</th>
        </tr>
      </thead>
      <tbody>
        ${formation.slots.map((s, idx) => {
    const memberCfg = partyConfig[idx];
    const hpVal = memberCfg.hp ?? getDefaultHpForChar(memberCfg.charId);
    const lvVal = memberCfg.skillLevel ?? 50;
    const stats = memberStatsList[idx];
    const getStatClass = (curr, base) => {
      if (curr > base) return "stat-up";
      if (curr < base) return "stat-down";
      return "";
    };
    const displayBlockRate = stats.effectiveBlockRate <= 1 && stats.effectiveBlockRate > 0
      ? Math.round(stats.effectiveBlockRate * 1000) / 10
      : stats.effectiveBlockRate;
    const guardClass = getStatClass(stats.effectiveBlockRate, stats.baseBlockRate);
    const guardText = `${displayBlockRate}%`;

    const baseAggroPct = Math.round(s.aggro * 1000) / 10;
    const effAggroPct = Math.round(effectiveAggros[idx] * 1000) / 10;
    const aggroClass = getStatClass(effAggroPct, baseAggroPct);
    return `
          <tr>
            <td><span class="f-marker" style="display:inline-flex;width:20px;height:20px;font-size:0.75rem;">${circledNums[idx]}</span></td>
            <td>
              <select class="formation-assign-select" data-pos-idx="${idx}">
                ${partyConfig.map((p, pIdx) => {
      const dispName = getSlotDisplayName(p);
      return `<option value="${pIdx}" ${pIdx === idx ? "selected" : ""}>枠${pIdx + 1}: ${dispName}</option>`;
    }).join("")}
              </select>
            </td>
            <td class="col-hp">
              <input type="number" class="formation-hp-input" data-pos-idx="${idx}" value="${hpVal}" min="5" max="2000" step="5">
            </td>
            <td class="col-lv">
              <input type="number" class="formation-lv-input" data-pos-idx="${idx}" value="${lvVal}" min="1" max="100" step="1">
            </td>
            <td><span class="${getStatClass(stats.str, stats.rawStats.str)}">${stats.str}</span></td>
            <td><span class="${getStatClass(stats.dex, stats.rawStats.dex)}">${stats.dex}</span></td>
            <td><span class="${getStatClass(stats.mag, stats.rawStats.mag)}">${stats.mag}</span></td>
            <td><span class="${getStatClass(stats.vit, stats.rawStats.vit)}">${stats.vit}</span></td>
            <td><span class="${getStatClass(stats.baseSpeed, stats.rawStats.spd)}">${stats.baseSpeed}</span></td>
            <td title="基礎${Math.round(stats.baseBlockRate * 100)}%${stats.formationShieldBonus ? ` × 陣形(1+${Math.round(stats.formationShieldBonus * 100)}%)` : ""}"><span class="${guardClass}">${guardText}</span></td>
            <td><span class="${stats.pDef > 50 ? "def-ok" : "def-warn"}">${stats.pDef}</span></td>
            <td><span class="${stats.mDef > 50 ? "stat-mdef" : "def-warn"}">${stats.mDef}</span></td>
            <td title="素早さ${stats.baseSpeed} - 重量${stats.equipWeight}${stats.formationSpeedBonus ? ` + 陣形${stats.formationSpeedBonus}` : ""}"><span class="stat-speed">${stats.effectiveSpeed}</span></td>
            <td title="陣形基本値: ${baseAggroPct}%"><span class="${aggroClass}">${effAggroPct}%</span></td>
            <td>${s.effectText}</td>
          </tr>
        `;
  }).join("")}
      </tbody>
    </table>
  `;

  // 全員一括の見切り1〜4（テーブル直下に横並び表示・他枠で選択済みの見切りは非表示）
  while (sharedEvasions.length < 4) {
    sharedEvasions.push("none_ev");
  }
  sharedEvasions = sharedEvasions.slice(0, 4);
  const selectableEvasions = EVASIONS.filter(ev => ev.selectable);

  const evasionBarHtml = `
    <div class="shared-evasion-bar">
      <span class="shared-evasion-title">👁️ 見切り(全員一括)：</span>
      ${sharedEvasions.map((evId, evIdx) => {
    const otherSelectedIds = new Set(
      sharedEvasions.filter((id, i) => i !== evIdx && id && id !== "none_ev")
    );
    const optionsForSlot = selectableEvasions.filter(
      ev => ev.id === "none_ev" || ev.id === evId || !otherSelectedIds.has(ev.id)
    );
    return `
        <label class="shared-evasion-item">
          <span>${evIdx + 1}:</span>
          <select class="shared-evasion-select" data-ev-idx="${evIdx}" title="見切り${evIdx + 1}（全員一括）">
            ${optionsForSlot.map(ev => `<option value="${ev.id}" ${ev.id === evId ? "selected" : ""}>${ev.name}</option>`).join("")}
          </select>
        </label>
      `;
  }).join("")}
    </div>
  `;

  container.innerHTML = `${gridHtml}<div class="formation-right-col">${tableHtml}${evasionBarHtml}</div>`;

  // 配置入れ替えイベント（選択したメンバーと現在の位置のメンバーをスワップ）
  container.querySelectorAll(".formation-assign-select").forEach(sel => {
    sel.addEventListener("change", (e) => {
      const targetPosIdx = Number(e.target.dataset.posIdx);
      const selectedMemberIdx = Number(e.target.value);
      if (targetPosIdx !== selectedMemberIdx) {
        const temp = partyConfig[targetPosIdx];
        partyConfig[targetPosIdx] = partyConfig[selectedMemberIdx];
        partyConfig[selectedMemberIdx] = temp;
        renderPartySetup();
      }
    });
  });

  // HP個別変更イベント（5〜2000の範囲に制限）
  container.querySelectorAll(".formation-hp-input").forEach(inp => {
    inp.addEventListener("input", (e) => {
      const posIdx = Number(e.target.dataset.posIdx);
      let val = Number(e.target.value);
      if (!Number.isNaN(val) && val > 0) {
        if (val > 2000) {
          val = 2000;
          e.target.value = 2000;
        }
        partyConfig[posIdx].hp = val;
      }
    });
    inp.addEventListener("change", (e) => {
      const posIdx = Number(e.target.dataset.posIdx);
      let val = Number(e.target.value);
      val = Number.isNaN(val) ? 500 : Math.min(2000, Math.max(5, val));
      e.target.value = val;
      partyConfig[posIdx].hp = val;
    });
  });

  // スキルレベル個別変更イベント（1〜100の範囲に制限）
  container.querySelectorAll(".formation-lv-input").forEach(inp => {
    inp.addEventListener("input", (e) => {
      const posIdx = Number(e.target.dataset.posIdx);
      let val = Number(e.target.value);
      if (!Number.isNaN(val) && val > 0) {
        if (val > 100) {
          val = 100;
          e.target.value = 100;
        }
        partyConfig[posIdx].skillLevel = val;
      }
    });
    inp.addEventListener("change", (e) => {
      const posIdx = Number(e.target.dataset.posIdx);
      let val = Number(e.target.value);
      val = Number.isNaN(val) ? 50 : Math.min(100, Math.max(1, val));
      e.target.value = val;
      partyConfig[posIdx].skillLevel = val;
    });
  });

  // 全員一括見切り変更イベント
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

function calcMemberStats(slot, slotIndex) {
  const char = CHARACTERS.find(c => c.id === slot.charId);
  const weapon = WEAPONS.find(w => w.id === slot.weaponId);
  const weapon2 = WEAPONS.find(w => w.id === slot.weapon2Id && w.id !== "none_weapon") || null;
  const shield = ARMORS.shield.find(a => a.id === slot.shieldId);
  const body = ARMORS.body.find(a => a.id === slot.bodyId);
  const head = ARMORS.head.find(a => a.id === slot.headId);
  const arm = ARMORS.arm.find(a => a.id === slot.armId);
  const leg = ARMORS.leg.find(a => a.id === slot.legId);
  const acc = ARMORS.accessory.find(a => a.id === slot.accId);

  const armors = [shield, body, head, arm, leg, acc].filter(Boolean);
  const nonShieldArmors = [body, head, arm, leg, acc].filter(Boolean);
  const innate = getInnateAbility(char);
  const abilities = [innate.id, ...slot.extraAbilities];
  const hasEquipUp = abilities.includes("equip_up");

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

  // 防御力計算用の能力値（ボス戦限定のジャイアントキラー・全基礎能力+1を反映）
  const statBonus = abilities.includes("giant_killer") ? 5 : (abilities.includes("all_stats_1") ? 1 : 0);
  const finalStr = str + statBonus;
  const finalDex = dex + statBonus;
  const finalMag = mag + statBonus;
  const finalSpd = spd + statBonus;
  const finalVit = vit + statBonus;

  // 装備防御力合計（装備性能アップ時は防具防御力1.1倍）
  const equipScale = hasEquipUp ? 1.1 : 1.0;
  const sumPDef = nonShieldArmors.reduce((s, a) => s + (a.pDef || 0), 0);
  const sumMDef = nonShieldArmors.reduce((s, a) => s + (a.mDef || 0), 0);

  // 最終防御力（体力%・魔力%補正を適用）
  const pDef = Math.floor(sumPDef * equipScale * (1 + finalVit / 100));
  const mDef = Math.floor(sumMDef * equipScale * (1 + finalMag / 100));

  const baseHp = Math.min(2000, Math.max(1, Number(slot.hp) || getDefaultHpForChar(slot.charId)));
  const skillLevel = Math.min(100, Math.max(1, Number(slot.skillLevel) || 50));
  const maxHp = abilities.includes("max_hp_up") ? Math.floor(baseHp * 1.3) : baseHp;
  const baseBp = skillLevel * 4;
  const maxBp = abilities.includes("max_bp_up") ? Math.floor(baseBp * 1.2) : baseBp;
  const formation = FORMATIONS[formationSelect.value] || Object.values(FORMATIONS)[0];
  const resistances = [...new Set(armors.flatMap(a => a.resistances || []))];
  const unlockAllSkills = Boolean(unlockAllSkillsCheckbox?.checked);

  // 武器ごとのスキル生成ヘルパー（weaponSlot: 1 | 2）
  const buildSkillsForWeapon = (wpn, weaponSlot) => {
    if (!wpn) return [];
    const isSecond = weaponSlot === 2;
    const skillSources = isSecond ? [wpn] : [wpn, ...armors];
    const wpnSkillIds = new Set(
      skillSources.flatMap(item =>
        Array.isArray(item?.weaponSkill) ? item.weaponSkill : (item?.weaponSkill ? [item.weaponSkill] : [])
      )
    );

    const canUseNormalSkill = (s) => {
      if (isSecond) return Boolean(s.allowSecondWeapon);
      return unlockAllSkills || Boolean(s.playable);
    };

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

  const skills1 = buildSkillsForWeapon(weapon, 1);
  const skills2 = buildSkillsForWeapon(weapon2, 2);
  const availableSkills = [...skills1, ...skills2];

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
    pDef, mDef,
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
    hasSword: weapon.type === "剣" || weapon2?.type === "剣",
    abilities,
    evasions: (slot.evasions || [])
      .map(id => EVASIONS.find(e => e.id === id)?.targetSkill)
      .filter(Boolean),
    sparkedEvasionCount: 0,
    skills: availableSkills,
    spells: getAvailableSpells(
      [slot.magicLightDark, slot.magicFireWater, slot.magicEarthWind],
      [weapon, weapon2, ...armors].filter(Boolean)
    ),
    potions: 2,
    isDead: false,
    isPetrified: false,
    isParalyzed: false,
    paralyzeTurns: 0,
    isCharmed: false,
    isConfused: false,
    isMarionette: false,
    isPuppetTarget: false,
    isPoisoned: false,
    isInvisible: false,
    magicShield: null,
    isDefending: false,
    isCounterStance: null,
    actedThisTurn: false,
    usedTwoHandedAttack: false,
    nextFirst: false,
    strMod: { value: 0, turns: 0, skipDecay: false }, // +5: 腕力バフ, -5: 腕力デバフ
    spdMod: { value: 0, turns: 0, skipDecay: false }  // +5: 素早さバフ, -5: 素早さデバフ
  };
}

function validateParty() {
  const errors = [];
  const warnings = [];
  const classes = new Set();
  const itemGroups = {};
  const usedExtraAbilities = new Set();
  const allItems = [
    ...WEAPONS, ...ARMORS.shield, ...ARMORS.body, ...ARMORS.head, ...ARMORS.arm, ...ARMORS.leg, ...ARMORS.accessory
  ];

  partyConfig.forEach((slot, idx) => {
    const char = CHARACTERS.find(c => c.id === slot.charId);
    if (classes.has(char.class)) {
      errors.push(`クラス「${char.class}」が重複しています。`);
    }
    classes.add(char.class);

    // 任意アビリティ重複チェック
    slot.extraAbilities.forEach(abId => {
      if (abId && abId !== "none_ab") {
        if (usedExtraAbilities.has(abId)) {
          const abObj = [...Object.values(CLASS_ABILITIES), ...SPECIAL_ABILITIES].find(a => a.id === abId);
          errors.push(`任意アビリティ「${abObj ? abObj.name : abId}」がPT内で重複しています。`);
        }
        usedExtraAbilities.add(abId);
      }
    });

    // 見切り重複チェック（全員共通）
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

    // 防御力50以下は警告として扱う（開始ブロックはしない）
    const stats = calcMemberStats(slot, idx);
    if (stats.pDef <= 50 || stats.mDef <= 50) {
      warnings.push(`${getSlotDisplayName(slot)}の物理防御(${stats.pDef})または術法防御(${stats.mDef})が50以下です（目安未達）。`);
    }

    const checkEquipIds = [
      slot.weaponId,
      slot.weapon2Id,
      slot.shieldId, slot.bodyId, slot.headId, slot.armId, slot.legId, slot.accId
    ];
    checkEquipIds.forEach(id => {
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
  const emperorCount = partyConfig.filter(slot => getCharacterForSlot(slot)?.class === "皇帝").length;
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

function startBattle() {
  const { errors, warnings } = validateParty();
  const errorBox = document.getElementById("validation-errors");

  clearAllyActionTimer();
  clearEnemyChainTimer();

  if (errors.length > 0) {
    errorBox.innerHTML = [
      ...errors.map(e => `<div>❌ ${e}</div>`),
      ...warnings.map(w => `<div class="warn-text">⚠️ ${w}</div>`)
    ].join("");
    return;
  }

  errorBox.innerHTML = warnings.map(w => `<div class="warn-text">⚠️ ${w}</div>`).join("");

  const members = partyConfig.map((slot, idx) => calcMemberStats(slot, idx));
  const formation = FORMATIONS[formationSelect.value] || Object.values(FORMATIONS)[0];
  engine = new BattleEngine(members, formation);
  clearDefeatSequenceTimer();
  defeatSequenceDone = false;
  document.getElementById("setup-view").classList.remove("active");
  document.getElementById("battle-view").classList.add("active");
  stepBattle();
}

function stepBattle() {
  clearAllyActionTimer();
  clearEnemyChainTimer();

  currentActiveActor = engine.advanceUntilPlayerOrEnd();
  activeCommandTab = "SKILL";
  renderBattleView();

  // 七英雄の行動中（DECLARE: 宣言ウェイト / RESOLVE: 着弾エフェクト後ウェイト）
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
    enemyChainTimer = setTimeout(() => {
      enemyChainTimer = null;
      stepBattle();
    }, waitMs);
  } else if (engine.status === "ONGOING" && currentActiveActor?.phase === "ALLY_RESOLVE") {
    // 味方の状態異常行動（麻痺・混乱・魅了・操られ）後のウェイト
    allyActionTimer = setTimeout(() => {
      allyActionTimer = null;
      stepBattle();
    }, 650);
  }
}

let allyActionTimer = null;

function runPlayerActionWithDelay(command) {
  clearAllyActionTimer();
  const actingActor = currentActiveActor;
  engine.executePlayerAction(actingActor.uid, command);

  // ダメージ・回復ポップアップや行動表示を見せるためのウェイト状態へ移行
  currentActiveActor = { ...actingActor, phase: "ALLY_RESOLVE" };
  renderBattleView();

  allyActionTimer = setTimeout(() => {
    allyActionTimer = null;
    stepBattle();
  }, 650);
}

function renderBattleView() {
  const formationBtn = document.getElementById("battle-formation-btn");
  if (formationBtn && engine.formation) {
    const activeSuffix = engine.isFormationActive() ? "" : "（崩壊）";
    formationBtn.textContent = "陣形";
    formationBtn.title = `陣形：${engine.formation.name}${activeSuffix}`;
  }
  const leylineEl = document.getElementById("leyline-display");
  const leylineEmojiMap = {
    weak: "🌑",
    strong: "🌑",
    none: "➖"
  };
  const leylineTitleMap = {
    weak: "地相：冥（弱）",
    strong: "地相：冥（強）",
    none: "地相：なし"
  };
  leylineEl.textContent = leylineEmojiMap[engine.leyline] || "➖";
  leylineEl.title = leylineTitleMap[engine.leyline] || "地相：なし";
  leylineEl.classList.toggle("active", engine.leyline !== "none");
  leylineEl.classList.toggle("strong", engine.leyline === "strong");

  // 円形レール上の七英雄描画
  const enemyPanel = document.querySelector(".rs2-enemy-panel");
  if (enemyPanel) {
    enemyPanel.classList.toggle("is-abyss-opened", Boolean(engine.isAbyssGateOpened));
  }
  const railLayer = document.getElementById("rail-heroes-layer");
  if (railLayer) {
    const YAMANOTE_ANGLES = {
      "上野": -35,
      "池袋": -120,
      "新大久保": 202,
      "新宿": 172,
      "恵比寿": 135,
      "五反田": 96,
      "品川": 56
    };
    const appearedHeroes = SEVEN_HEROES_DATA.filter(h => engine.appearedHeroIds?.has(h.id));
    const radiusPct = 36;

    // すでに描画済みの駅IDを管理（リセット時のみクリア）
    const existingNodes = new Map(
      Array.from(railLayer.querySelectorAll(".rail-hero-node")).map(el => [el.dataset.heroId, el])
    );

    // 戦闘開始時などで出現済みリストが空になった場合はDOMをクリア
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
        // 初出現時は必ず元の駅位置（1倍）でDOMに追加し、次フレームで中央3倍へアニメーションさせる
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

  const railArena = document.getElementById("rail-arena");
  if (railArena) {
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

    // 七英雄撃破演出（1回目フラッシュ → 1拍 → 2・3回目フラッシュ → 2秒停止 → 5秒かけて粒子化消滅）
    if (engine.status === "WIN") {
      if (!railArena.dataset.defeatPlayed) {
        railArena.dataset.defeatPlayed = "1";
        defeatSequenceDone = false;
        railArena.classList.remove("is-enemy-damaged");
        void railArena.offsetWidth;
        railArena.classList.add("is-enemy-defeated");

        const particleLayer = document.createElement("div");
        particleLayer.className = "defeat-particles-layer";
        const particleCount = 110;
        for (let i = 0; i < particleCount; i++) {
          const p = document.createElement("span");
          p.className = "defeat-particle";
          const r = Math.sqrt(Math.random()) * 45;
          const theta = Math.random() * Math.PI * 2;
          const startX = 50 + r * Math.cos(theta);
          const startY = 50 + r * Math.sin(theta);

          // 上方向へ舞い上がりつつ四方へ散る軌道
          const scatterAngle = theta + (Math.random() - 0.5) * 0.8;
          const dist = 35 + Math.random() * 85;
          const dx = Math.cos(scatterAngle) * dist;
          const dy = Math.sin(scatterAngle) * dist - (25 + Math.random() * 35);
          const size = 2.2 + Math.random() * 4.2;

          // 4.65s〜7.35sの間に発生し、1.4〜1.8sかけて消滅（9.15sまでにすべて霧散）
          const delay = 4.65 + Math.random() * 2.7;
          const duration = 1.4 + Math.random() * 0.4;

          p.style.left = `${startX}%`;
          p.style.top = `${startY}%`;
          p.style.width = `${size}px`;
          p.style.height = `${size}px`;
          p.style.setProperty("--dx", `${dx.toFixed(1)}px`);
          p.style.setProperty("--dy", `${dy.toFixed(1)}px`);
          p.style.animationDelay = `${delay.toFixed(2)}s`;
          p.style.animationDuration = `${duration.toFixed(2)}s`;
          particleLayer.appendChild(p);
        }
        railArena.appendChild(particleLayer);

        // 消滅演出完了後（9.8秒後）に勝利ログ・終了ボタンを解放
        defeatSequenceTimer = setTimeout(() => {
          defeatSequenceDone = true;
          renderBattleView();
        }, 10200);
      }
    } else {
      clearDefeatSequenceTimer();
      defeatSequenceDone = false;
      delete railArena.dataset.defeatPlayed;
      railArena.classList.remove("is-enemy-defeated");
      railArena.querySelectorAll(".defeat-particles-layer").forEach(el => el.remove());
    }
  }

  document.getElementById("weakness-display").textContent = `Weak：${engine.getWeaknesses().join("・")}`;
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

  // タイムライン描画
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

    return `
      <div class="timeline-card ${a.side === "ALLY" ? "ally" : "enemy"} ${isCurrent ? "current" : ""} ${!isCurrentTurn ? "next-turn" : ""}" data-uid="${a.uid}" title="${tooltip}">
        <div class="tl-name">${displayName}</div>
        ${displaySkill}
      </div>
    `;
  };

  tlContainer.innerHTML = `
    <div class="timeline-turn-badge">T${engine.turn} ▶</div>
    ${remainingCurrent.map(a => renderTlCard(a, true)).join("")}
    ${nextTurnItems.length > 0 ? `<div class="timeline-turn-badge next">T${engine.turn + 1} ▶</div>` : ""}
    ${nextTurnItems.map(a => renderTlCard(a, false)).join("")}
  `;

  // PTカード描画
  const partyContainer = document.getElementById("battle-party-cards");
  partyContainer.innerHTML = engine.party.map(m => {
    const isAlive = !m.isDead && !m.isPetrified;
    const isActing = currentActiveActor?.side === "ALLY" && currentActiveActor?.id === m.id;
    const MAGIC_SHIELD_LABELS = {
      fire_wall: "🔥炎の壁",
      light_wall: "🛡️光の壁",
      missile_guard: "🌪️ミサイルガード",
      sword_barrier: "⚔️ソードバリア"
    };
    const magicShieldText = (m.magicShield && isAlive)
      ? (MAGIC_SHIELD_LABELS[m.magicShield.id] || `🔮${m.magicShield.name}`)
      : "";
    const statuses = [
      m.lp <= 0 ? "🪦死亡" : (m.isDead ? "💀戦闘不能" : ""),
      magicShieldText,
      m.isParalyzed ? `⚡麻痺(${m.paralyzeTurns})` : "",
      m.isCharmed ? "💕魅了" : "",
      m.isConfused ? "🌀混乱" : "",
      m.isMarionette ? "🧵操られ" : "",
      m.isPuppetTarget ? "🎯狙われ" : "",
      m.isPoisoned ? "🧪毒" : "",
      m.isInvisible ? "👻透明" : "",
      m.counterStance ? `🤺${m.counterStance.skill.name}` : "",
      m.strMod?.value > 0 ? `💪腕力+${m.strMod.value}(${m.strMod.turns})` : "",
      m.strMod?.value < 0 ? `📉腕力${m.strMod.value}(${m.strMod.turns})` : "",
      m.spdMod?.value > 0 ? `👟素早さ+${m.spdMod.value}(${m.spdMod.turns})` : "",
      m.spdMod?.value < 0 ? `🐌素早さ${m.spdMod.value}(${m.spdMod.turns})` : ""
    ].filter(Boolean).join(" ");

    const sparkedSet = new Set(m.sparkedEvasions || []);
    const evasionItemsHtml = (m.evasions && m.evasions.length > 0)
      ? m.evasions.map(evName => {
        const isSparked = sparkedSet.has(evName);
        return `<div class="b-evasion-item ${isSparked ? "sparked" : ""}">${isSparked ? `💡${evName}` : evName}</div>`;
      }).join("")
      : `<div class="b-evasion-empty">なし</div>`;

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

    return `
      <div class="b-card battle-member-card ${hitClass} ${evadeClass} ${m.isDead ? "dead" : ""} ${isActing ? "is-acting" : ""}">
        ${popupHtml}
        <strong class="b-card-name ${hpColorClass}">${m.name}</strong>
        <span class="stat-line">LP <b>${m.lp}</b></span>
        <span class="stat-line ${hpColorClass}">HP <b>${m.hp}</b>/${m.maxHp}</span>
        <span class="stat-line">BP <b>${m.bp}</b>/${m.maxBp}</span>
        <span class="stat-line">傷薬 ${m.potions}個</span>
        <div class="b-status-slot">${statuses ? `[${statuses}]` : "&nbsp;"}</div>
        <div class="b-evasion-box">
          <div class="b-evasion-title">👁️ 見切り</div>
          ${evasionItemsHtml}
        </div>
      </div>
    `;
  }).join("");
  engine.recentHits = [];
  engine.recentHeals = [];
  engine.recentDefenses = [];

  // コマンドタブ＆リスト描画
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
    } else {
      if (engine.status === "WIN") {
        const now = new Date();
        const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
        const emperorMember = engine.party.find(m => m.class === "皇帝");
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
    }
  } else if (currentActiveActor?.side === "ENEMY") {
    const enemyActionText = currentActiveActor.phase === "RESOLVE"
      ? (engine.lastEnemyActionLog || engine.pendingEnemyAction?.logText)
      : (engine.pendingEnemyAction?.logText || engine.lastEnemyActionLog);
    promptEl.textContent = `⚠️ ${enemyActionText || `${currentActiveActor.name}の行動中…`}`;
    if (descBar) descBar.textContent = "七英雄の行動を処理しています";
  } else if (currentActiveActor?.phase === "ALLY_RESOLVE") {
    promptEl.textContent = `▶ ${engine.lastPlayerActionLog || `${currentActiveActor.name}の行動中…`}`;
    if (descBar) descBar.textContent = "味方の行動を処理しています";
  } else if (currentActiveActor) {
    const member = engine.party.find(m => m.id === currentActiveActor.id);
    promptEl.textContent = `▶ ${member.name} の行動（BP: ${member.bp}/${member.maxBp}）`;

    if (!canOverdrive && activeCommandTab === "OVERDRIVE") {
      activeCommandTab = "SKILL";
    }

    const tabs = [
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

    const renderTargetSelector = (headerText, filterFn, onSelect) => {
      promptEl.textContent = headerText;
      cmdContainer.innerHTML = "";
      if (descBar) descBar.textContent = "対象を選択してください";
      engine.party.forEach(t => {
        const { canTarget, statusNote } = filterFn(t);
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
      member.skills.forEach(skill => {
        const isWeaponBroken = skill.weaponSlot === 2 ? member.weapon2Broken : member.weapon1Broken;
        const wType = skill.skillWeaponType || (skill.weaponSlot === 2 ? member.weapon2Type : member.weaponType);
        const attrLabel = skill.attr ? `${wType}・${skill.attr}` : wType;
        const countStr = (skill.count || 1) > 1 ? `×${skill.count}` : "";
        const slotTag = skill.weaponSlot === 2 ? "[第二武器/Lv10]" : "";
        const desc = isWeaponBroken
          ? `【破損】武器が破損しているため使用できません`
          : `【${attrLabel}】${slotTag}威力:${skill.power}${countStr} / 消費BP:${skill.bp}`;
        addCommandRow({
          icon: skill.weaponSlot === 2 ? "🗡️" : "⚔️",
          name: isWeaponBroken ? `${skill.name}（破損）` : skill.name,
          costText: `${skill.bp}`,
          descText: desc,
          disabled: isWeaponBroken || member.bp < skill.bp,
          onClick: () => {
            runPlayerActionWithDelay({ type: "SKILL", skill });
          }
        });
      });
      addCommandRow({
        icon: "🛡️",
        name: "防御",
        costText: "0",
        descText: "ターン終了まで防御力を2倍にして受けるダメージを軽減する",
        onClick: () => {
          runPlayerActionWithDelay({ type: "DEFEND" });
        }
      });
    } else if (activeCommandTab === "SPELL") {
      if (descBar) descBar.textContent = "使用する術を選択（右端は消費BP）";
      if (member.spells.length === 0) {
        if (descBar) descBar.textContent = "使用可能な術がありません";
      }
      member.spells.forEach(spell => {
        const attrText = spell.attrs ? spell.attrs.join("・") : spell.attr;
        const powerText = spell.power > 0 ? `威力:${spell.power} / ` : "";
        const desc = `【${attrText}】${powerText}消費BP:${spell.bp}`;
        addCommandRow({
          icon: "✨",
          name: spell.name,
          costText: `${spell.bp}`,
          descText: desc,
          disabled: member.bp < spell.bp,
          onClick: () => {
            if (spell.type === "buff_str" || spell.type === "magic_heal" || spell.type === "buff_stealth") {
              renderTargetSelector(
                `✨ ${member.name}の${spell.name}：対象を選択`,
                (t) => {
                  const blockedByInvis = t.isInvisible && t.id !== member.id;
                  const canTarget = !blockedByInvis && (spell.type === "magic_heal"
                    ? (!t.isPetrified && t.lp > 0)
                    : (!t.isDead && !t.isPetrified && t.lp > 0));
                  const statusNote = t.lp <= 0 ? " [死亡]" : (t.isDead ? " [戦闘不能]" : (blockedByInvis ? " [透明]" : ""));
                  return { canTarget, statusNote };
                },
                (t) => {
                  runPlayerActionWithDelay({ type: "SPELL", spell, targetId: t.id });
                }
              );
            } else {
              runPlayerActionWithDelay({ type: "SPELL", spell });
            }
          }
        });
      });
    } else if (activeCommandTab === "ITEM") {
      const isAoePotion = member.abilities.includes("aoe_potion");
      const healVal = member.abilities.includes("herb_knowledge") ? 2500 : 500;
      if (descBar) descBar.textContent = `最高傷薬：HPを${healVal}回復（戦闘不能も回復）`;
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
              (t) => {
                const blockedByInvis = t.isInvisible && t.id !== member.id;
                const canTarget = !blockedByInvis && t.lp > 0 && !t.isPetrified;
                const statusNote = t.isDead ? " [戦闘不能]" : (blockedByInvis ? " [透明]" : "");
                return { canTarget, statusNote };
              },
              (t) => {
                runPlayerActionWithDelay({ type: "POTION", targetId: t.id });
              }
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

  // ログ描画（勝利時は消滅演出完了後に勝利ログを表示）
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

function openBattleFormationModal() {
  if (!engine || !engine.formation) return;
  const modal = document.getElementById("formation-modal");
  const titleEl = document.getElementById("formation-modal-title");
  const container = document.getElementById("battle-formation-preview-area");
  if (!modal || !container) return;

  const isActive = engine.isFormationActive();
  titleEl.innerHTML = `現在の陣形：${engine.formation.name}${isActive ? "" : ` <span class="stat-down">（※戦闘不能・石化により陣形効果無効）</span>`}`;

  const circledNums = ["①", "②", "③", "④", "⑤"];
  let cellsHtml = "";
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const isDark = (r + c) % 2 === 1;
      cellsHtml += `<div class="f-cell ${isDark ? "checker-dark" : "checker-light"}"></div>`;
    }
  }

  const markersHtml = engine.formation.slots.map((s, idx) => {
    const m = engine.party[idx];
    const topPct = (s.row + 0.5) * 20;
    const leftPct = (s.col + 0.5) * 20;
    return `
      <div class="f-marker-wrap" style="top: ${topPct}%; left: ${leftPct}%; opacity: ${m?.isDead ? 0.45 : 1};">
        <span class="f-marker">${circledNums[idx]}</span>
        <span class="f-assigned-tag">${m ? m.name.slice(0, 3) : ""}</span>
      </div>
    `;
  }).join("");

  const gridHtml = `<div class="formation-grid-5x5" title="上側が敵陣（前衛）">${cellsHtml}${markersHtml}</div>`;

  const tableHtml = `
    <table class="formation-table">
      <thead>
        <tr>
          <th>位置</th>
          <th>メンバー</th>
          <th>状態</th>
          <th>標的率</th>
          <th>陣形効果</th>
        </tr>
      </thead>
      <tbody>
        ${engine.formation.slots.map((s, idx) => {
    const m = engine.party[idx];
    const stateText = !m ? "-" : (m.lp <= 0 ? "死亡" : (m.isDead ? "戦闘不能" : "生存"));
    const stateClass = (!m || m.isDead || m.lp <= 0) ? "stat-down" : "def-ok";
    return `
            <tr>
              <td><span class="f-marker" style="display:inline-flex;width:20px;height:20px;font-size:0.75rem;">${circledNums[idx]}</span></td>
              <td>${m ? m.name : "-"}</td>
              <td><span class="${stateClass}">${stateText}</span></td>
              <td>${isActive ? `${Math.round(s.aggro * 100)}%` : `<span class="def-warn">均等</span>`}</td>
              <td>${isActive ? (s.effectText || "なし") : `<span class="stat-down">無効</span>`}</td>
            </tr>
          `;
  }).join("")}
      </tbody>
    </table>
  `;

  container.innerHTML = gridHtml + tableHtml;
  modal.classList.remove("hidden");
}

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

if (allowAllEquipsCheckbox) {
  allowAllEquipsCheckbox.addEventListener("change", renderPartySetup);
}

if (unlockAllSkillsCheckbox) {
  unlockAllSkillsCheckbox.addEventListener("change", renderPartySetup);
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

applyWeaponPreset(weaponTypeSelect.value);
renderPartySetup();
