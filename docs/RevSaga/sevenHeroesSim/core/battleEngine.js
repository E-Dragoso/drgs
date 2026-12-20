import { ORIGINAL_BOSS_DATA, SEVEN_HEROES_DATA, SEVEN_HEROES_CHAIN_ACTIONS } from "../data/enemies.js";
import { generateTurnTimeline, getWeightedRandomOffset } from "./timeline.js";
import { calculateWeaponDamage, calculateSpellDamage } from "./damageCalc.js";
import { EVASIONS } from "../data/skills.js";

export class BattleEngine {
  constructor(partyMembers, formation) {
    this.party = partyMembers;
    this.formation = formation;
    this.turn = 1;
    this.enemyHp = ORIGINAL_BOSS_DATA.maxHp;
    this.enemyMaxHp = ORIGINAL_BOSS_DATA.maxHp;
    this.enemyDef = ORIGINAL_BOSS_DATA.def;
    this.appearedHeroIds = new Set();
    this.leyline = "weak"; // "weak" | "strong" | "none"
    this.leylineUpgradeChance = 0.2;
    this.odGauge = 100;
    this.odUsedCount = 0; // 0回目 -> 次は2連携
    this.logs = [];
    this.recentHits = []; // { memberId, damage }
    this.recentHeals = []; // { memberId, amount }
    this.recentDefenses = []; // { memberId, type, icon }
    this.recentEnemyHit = null; // { damage, isWeak, isCritical }
    this.recentEnemyHeal = 0;
    this.pendingEnemyAction = null;
    this.soulStealEvadedOnce = false;
    this.sevenChainTriggered = false;
    this.isAbyssGateOpened = false;
    this.pendingBarrierChange = false;
    this.status = "ONGOING"; // "ONGOING" | "WIN" | "LOSE"
    this.initialEquippedEvasions = new Set(
      partyMembers.flatMap(m => m.evasions || [])
    );
    this.currentTimeline = this.buildTurnTimeline(1);
    this.nextTimeline = this.buildTurnTimeline(2);
    this.log(`${this.turn}ターン目`);
  }

  log(msg) {
    this.logs.push(msg);
  }

  appendToLastLog(suffix) {
    if (this.logs.length > 0) {
      this.logs[this.logs.length - 1] += ` ${suffix}`;
      this.lastEnemyActionLog = this.logs[this.logs.length - 1];
    } else {
      this.log(suffix);
      this.lastEnemyActionLog = suffix;
    }
  }

  isFormationActive() {
    return this.party.every(m => !m.isDead && !m.isPetrified);
  }

  isTimelineIncapacitated(member) {
    return !member || member.isDead || member.isPetrified || member.lp <= 0;
  }

  shouldUseSevenChain(turnNumber) {
    if (turnNumber < 10) return false;
    if (this.sevenChainTriggered) return false;
    return this.enemyHp <= this.enemyMaxHp * 0.4;
  }

  buildTurnTimeline(turnNumber) {
    const activeParty = this.party.filter(m => !this.isTimelineIncapacitated(m));
    const useChain = this.shouldUseSevenChain(turnNumber);
    return generateTurnTimeline(turnNumber, activeParty, this.isFormationActive(), useChain);
  }

  refreshNextTimeline() {
    this.nextTimeline = this.buildTurnTimeline(this.turn + 1);
  }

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

      // 7連携（連続ステップ）の途中に割り込まないよう、先頭ステップのみで比較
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

  moveMemberToNextTimelineFront(member) {
    if (!member) return;
    member.nextFirst = true;

    const idx = this.nextTimeline.findIndex(
      a => a.side === "ALLY" && a.id === member.id
    );
    if (idx === -1) return;

    const [entry] = this.nextTimeline.splice(idx, 1);
    const effectiveSpeed = this.getEffectiveSpeed(member);
    entry.baseSpeed = effectiveSpeed;
    entry.finalSpeed = effectiveSpeed + getWeightedRandomOffset();
    entry.tieBreaker = Math.random();

    this.insertActorIntoFirstGroup(this.nextTimeline, entry);
  }

  promoteFirstEnemyToTop(timeline) {
    const idx = timeline.findIndex(a => a.side === "ENEMY");
    if (idx === -1) return;

    const [enemyEntry] = timeline.splice(idx, 1);
    this.insertActorIntoFirstGroup(timeline, enemyEntry);
  }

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

  getSkillWeaponParams(member, skill) {
    const isSecondWeapon = skill.weaponSlot === 2;
    return {
      isSecondWeapon,
      weaponSlot: isSecondWeapon ? 2 : 1,
      weaponType: skill.skillWeaponType || (isSecondWeapon ? member.weapon2Type : member.weaponType),
      weaponAtk: isSecondWeapon ? (member.weapon2Atk || 0) : member.weaponAtk,
      skillLevel: isSecondWeapon ? (member.weapon2SkillLevel || 10) : member.skillLevel
    };
  }

  applyDamageToEnemy(member, dmg, { isWeak = false, isCritical = false, isOverdrive = false, gainOd = true } = {}) {
    this.enemyHp = Math.max(0, this.enemyHp - dmg);
    if (dmg > 0) {
      this.recentEnemyHit = {
        damage: dmg,
        isWeak,
        isCritical,
        ...(isOverdrive ? { isOverdrive: true } : {})
      };
      this.onEnemyHpChanged();
    }
    if (gainOd && isWeak && member) {
      const gain = member.abilities.includes("od_gauge_up") ? 15 : 10;
      this.odGauge = Math.min(100, this.odGauge + gain);
    }
  }

  clearInvisibility(member) {
    if (member?.isInvisible) {
      member.isInvisible = false;
      this.log(`👤 ${member.name}の透明状態が解除された！`);
    }
  }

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
        this.recentDefenses.push({ memberId: target.id, type: "garder", icon: "🛡️" });
        return { isGarderBlocked: true, isShieldActivated: false };
      }
      return { isGarderBlocked: false, isShieldActivated: true };
    }
    return { isGarderBlocked: false, isShieldActivated: false };
  }

  applySingleHitToMember(target, hitDmg, surviveThreshold) {
    if (target.isDead) {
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

  canAct(member) {
    return Boolean(
      member &&
      !member.isDead &&
      !member.isPetrified &&
      !member.isParalyzed &&
      !member.isCharmed &&
      !member.isConfused &&
      !member.isMarionette &&
      !member.isIncapacitated
    );
  }

  canEvade(member) {
    return Boolean(
      member &&
      !member.isDead &&
      !member.isPetrified &&
      !member.isParalyzed &&
      !member.isCharmed &&
      !member.isConfused &&
      !member.isIncapacitated
    );
  }

  tickStatModifier(member, key, label) {
    if (!member[key] || member[key].value === 0) return;
    if (member[key].skipDecay) {
      member[key].skipDecay = false;
      return;
    }
    member[key].turns--;
    if (member[key].turns <= 0) {
      const wasBuff = member[key].value > 0;
      member[key] = { value: 0, turns: 0, skipDecay: false };
      this.log(`⌛ ${member.name}の${label}${wasBuff ? "上昇" : "低下"}効果が切れた。`);
    }
  }

  hasStatusImmunity(member, statusType) {
    const MENTAL_STATUSES = ["charm", "charm_male", "confuse", "berserk"];
    const PHYSICAL_STATUSES = ["poison", "blind", "paralyze", "sleep"];
    const res = member.resistances || [];

    if (MENTAL_STATUSES.includes(statusType) && res.includes("mental")) return true;
    if (PHYSICAL_STATUSES.includes(statusType) && res.includes("physical")) return true;
    if (res.includes(statusType)) return true;
    if (statusType === "paralyze" && res.includes("paralysis")) return true;
    return false;
  }

  getWeaknesses() {
    return this.turn <= 7
      ? ORIGINAL_BOSS_DATA.weaknesses.turn1to7
      : ORIGINAL_BOSS_DATA.weaknesses.turn8plus;
  }

  getNextActor() {
    return this.currentTimeline.find(a => !a.done) || null;
  }

  getEffectiveSpeed(member) {
    let spd = member.baseSpeed - member.equipWeight + (member.spdMod?.value || 0);
    if (this.isFormationActive()) {
      spd += member.formationSpeedBonus || 0;
    }
    return Math.max(0, spd);
  }

  advanceUntilPlayerOrEnd() {
    while (this.status === "ONGOING") {
      if (this.checkWipeout()) return null;

      // フェーズ2：宣言済みの敵行動を着弾・解決する
      if (this.pendingEnemyAction) {
        const { actor, heroData, action, logText } = this.pendingEnemyAction;
        this.pendingEnemyAction = null;
        this.lastEnemyActionLog = logText;
        this.resolveEnemyAction(heroData, action);
        actor.done = true;
        if (this.status !== "ONGOING") return null;

        // 着弾エフェクト・ダメージログを見せるため一度制御を返す
        // （残行動がない場合の endTurn() は、RESOLVE ウェイト明けの次ステップで実行する）
        return { ...actor, phase: "RESOLVE" };
      }

      // 8ターン目開幕のバリアチェンジ演出＆ウェイトステップ
      if (this.pendingBarrierChange) {
        this.pendingBarrierChange = false;
        const logText = "七英雄の弱点が切り替わった！";
        this.lastEnemyActionLog = logText;
        this.log(logText);
        return {
          uid: "8_barrier_change",
          id: "shinagawa",
          name: "七英雄",
          side: "ENEMY",
          phase: "BARRIER_CHANGE"
        };
      }

      const nextActor = this.currentTimeline.find(a => !a.done);
      if (!nextActor) {
        this.endTurn();
        if (this.status !== "ONGOING") return null;
        continue;
      }

      if (nextActor.side === "ENEMY") {
        // フェーズ1：行動駅名の出現登録・技決定・宣言ログ出力のみ行い、ウェイトを挟む
        const prepared = this.prepareEnemyAction(nextActor);
        if (prepared) {
          this.pendingEnemyAction = { actor: nextActor, ...prepared };
          return { ...nextActor, phase: "DECLARE" };
        }
        nextActor.done = true;
      } else {
        const member = this.party.find(m => m.id === nextActor.id);
        if (!member || member.isDead || member.isPetrified) {
          nextActor.done = true;
          continue;
        }
        // 次の行動時にカウンター状態を解除
        member.counterStance = null;
        if (member.isParalyzed) {
          this.lastPlayerActionLog = `⚡ ${member.name}は麻痺して動けない！`;
          this.log(this.lastPlayerActionLog);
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
    }
    return null;
  }

  executePlayerAction(actorUid, command) {
    const actor = this.currentTimeline.find(a => a.uid === actorUid);
    if (!actor) return;
    const member = this.party.find(m => m.id === actor.id);
    const TWO_HANDED_WEAPONS = ["大剣", "槍", "弓", "体術"];

    if (!member) return;
    this.lastPlayerActionLog = "";

    if (command.type === "DEFEND") {
      member.isDefending = true;
      member.usedTwoHandedAttack = false;
      this.lastPlayerActionLog = `${member.name}は防御している。`;
      this.log(this.lastPlayerActionLog);
    } else if (command.type === "POTION") {
      member.usedTwoHandedAttack = false;
      if (member.potions > 0) {
        member.potions--;
        const baseHeal = 500;
        const healAmount = member.abilities.includes("herb_knowledge") ? baseHeal * 5 : baseHeal;
        const isAoe = member.abilities.includes("aoe_potion");

        if (isAoe) {
          const targets = this.party.filter(m => m.lp > 0 && !m.isPetrified);
          for (const t of targets) {
            const prevHp = t.hp;
            t.hp = Math.min(t.maxHp, t.hp + healAmount);
            if (t.hp > prevHp) this.recentHeals.push({ memberId: t.id, amount: t.hp - prevHp });
            this.reviveMember(t);
          }
          this.lastPlayerActionLog = `${member.name}は最高傷薬（全体化）を使用！`;
          this.log(`🧪 ${member.name}は傷薬全体化で最高傷薬を使用！ LPが残っている味方全員のHPが${healAmount}回復！（残り${member.potions}個）`);
        } else {
          const target = this.party.find(m => m.id === (command.targetId || member.id));
          if (target && target.lp > 0 && !target.isPetrified) {
            const prevHp = target.hp;
            target.hp = Math.min(target.maxHp, target.hp + healAmount);
            if (target.hp > prevHp) this.recentHeals.push({ memberId: target.id, amount: target.hp - prevHp });
            this.reviveMember(target);
            this.lastPlayerActionLog = `${member.name}は${target.name}に最高傷薬を使用！`;
            this.log(`🧪 ${member.name}は${target.name}に最高傷薬を使用！ HPが${healAmount}回復！（残り${member.potions}個）`);
          }
        }
      }
    } else if (command.type === "SKILL") {
      const skill = command.skill;
      const wp = this.getSkillWeaponParams(member, skill);

      member.bp = Math.max(0, member.bp - skill.bp);
      member.usedTwoHandedAttack = TWO_HANDED_WEAPONS.includes(wp.weaponType);
      this.lastPlayerActionLog = `${member.name}の「${skill.name}」！`;

      // 破損判定用ヘルパー
      const handleWeaponBreak = () => {
        if (!skill.breaksWeapon) return;
        if (wp.isSecondWeapon && !member.weapon2Broken) {
          member.weapon2Broken = true;
          this.log(`💥 ${member.name}の${member.weapon2Name}は砕け散った！`);
        } else if (!wp.isSecondWeapon && !member.weapon1Broken) {
          member.weapon1Broken = true;
          this.log(`💥 ${member.name}の${member.weaponName}は砕け散った！`);
        }
      };

      if (skill.isCounter || skill.isStance) {
        member.usedTwoHandedAttack = false;
        member.counterStance = {
          skill,
          weaponSlot: wp.weaponSlot,
          weaponType: wp.weaponType,
          weaponAtk: wp.weaponAtk,
          skillLevel: wp.skillLevel
        };
        this.log(`🛡️ ${member.name}は「${skill.name}」の構えをとった！`);
        actor.done = true;
        member.actedThisTurn = true;
        return;
      }
      member.counterStance = null;

      // 武器固有技の全体回復（火龍出水・シャッタースタッフ[回復]など）
      if (skill.healAll) {
        const targets = this.party.filter(m => m.lp > 0 && !m.isPetrified);
        for (const t of targets) {
          const prevHp = t.hp;
          t.hp = t.maxHp;
          if (t.hp > prevHp) this.recentHeals.push({ memberId: t.id, amount: t.hp - prevHp });
          this.reviveMember(t);
        }
        this.log(`✨ ${member.name}の「${skill.name}」！ LPが残っている味方全員のHPが全回復した！`);
        handleWeaponBreak();
        actor.done = true;
        member.actedThisTurn = true;
        return;
      }

      const isWeak = this.getWeaknesses().includes(wp.weaponType) || this.getWeaknesses().includes(skill.attr);
      const isCritical = member.abilities.includes("critical") && Math.random() < 0.2;
      const dmg = calculateWeaponDamage({
        weaponType: wp.weaponType,
        strength: this.getEffectiveStr(member),
        dexterity: member.dex,
        speed: this.getEffectiveSpeed(member),
        weaponVal: wp.weaponAtk,
        power: skill.power,
        count: skill.count || 1,
        level: wp.skillLevel,
        rnd: skill.rnd ?? 5,
        rndMin: skill.rndMin ?? null,
        enemyDef: this.enemyDef,
        abilities: member.abilities,
        isWeak,
        isCritical,
        isFullHp: member.hp === member.maxHp,
        isSpellTech: Boolean(skill.isSpellTech),
        formationAttackBonus: this.getFormationAttackBonus(member, skill.range),
        leylineState: this.leyline,
        skillAttr: skill.attr
      });
      const tags = [isCritical ? "Critical!" : "", isWeak ? "Weak!" : ""].filter(Boolean).join("・");
      this.applyDamageToEnemy(member, dmg, { isWeak, isCritical });
      if (skill.defDown) this.enemyDef = Math.max(0, this.enemyDef - 5);
      if (skill.nextFirst) {
        this.moveMemberToNextTimelineFront(member);
      }

      if (skill.drainHp) {
        const prevHp = member.hp;
        member.hp = Math.min(member.maxHp, member.hp + dmg);
        const healed = member.hp - prevHp;
        if (healed > 0) this.recentHeals.push({ memberId: member.id, amount: healed }); // 誤爆時は attacker.id
        this.log(`${member.name}の「${skill.name}」！ ${dmg.toLocaleString()}ダメージ＆HPが${healed.toLocaleString()}回復！${tags ? `（${tags}）` : ""}`);
      } else {
        this.log(`${member.name}の「${skill.name}」！ ${dmg.toLocaleString()}ダメージ！${tags ? `（${tags}）` : ""}`);
      }
      this.updateLeyline(skill.attr, false);
      this.clearInvisibility(member);
      handleWeaponBreak();
    } else if (command.type === "SPELL") {
      const spell = command.spell;
      const targetForLog = (spell.type === "buff_str" || spell.type === "magic_heal" || spell.type === "buff_stealth")
        ? this.party.find(m => m.id === (command.targetId || member.id))
        : null;
      this.lastPlayerActionLog = targetForLog
        ? `${member.name}は${targetForLog.name}に「${spell.name}」！`
        : `${member.name}の「${spell.name}」！`;
      member.bp = Math.max(0, member.bp - spell.bp);
      member.usedTwoHandedAttack = false;
      if (
        spell.type === "buff_fire_wall" ||
        spell.type === "buff_fire_wall_lv2" ||
        spell.type === "buff_fire_water_null"
      ) {
        for (const m of this.party) {
          this.applyMagicShield(m, { id: "fire_wall", name: spell.name, turns: 1 });
        }
        this.log(`${member.name}は「${spell.name}」を展開した！`);
      } else if (
        spell.type === "buff_light_wall" ||
        spell.type === "buff_light_wall_lv2"
      ) {
        for (const m of this.party) {
          this.applyMagicShield(m, { id: "light_wall", name: spell.name, turns: 1 });
        }
        this.log(`${member.name}は「${spell.name}」を展開した！`);
      } else if (spell.type === "buff_stealth") {
        const target = this.party.find(m => m.id === (command.targetId || member.id));
        if (target && !target.isDead && !target.isPetrified && (!target.isInvisible || target.id === member.id)) {
          target.isInvisible = true;
          this.log(`👻 ${member.name}は${target.name}に「${spell.name}」を唱えた！ ${target.name}は透明状態になった！`);
        }
      } else if (spell.type === "buff_str") {
        // 自分自身にかける場合は先に actedThisTurn を true にして当ターンの消費をスキップさせる
        if (!command.targetId || command.targetId === member.id) {
          member.actedThisTurn = true;
        }
        const target = this.party.find(m => m.id === (command.targetId || member.id));
        if (target && !target.isDead && !target.isPetrified) {
          this.log(`✨ ${member.name}は${target.name}に「${spell.name}」を唱えた！`);
          this.applyStatModifier(target, "str", 5, 3);
        }
      } else if (spell.type === "magic_heal") {
        const target = this.party.find(m => m.id === (command.targetId || member.id));
        if (target && !target.isPetrified && target.lp > 0) {
          const prevTargetHp = target.hp;
          let healText = "";
          if (spell.fullHeal) {
            target.hp = target.maxHp;
            healText = "HPが全回復";

            // マリオネット状態（isMarionette / isPuppetTarget）を除く状態異常を回復
            const curedList = [];
            if (target.isPoisoned) { target.isPoisoned = false; curedList.push("毒"); }
            if (target.isParalyzed) { target.isParalyzed = false; target.paralyzeTurns = 0; curedList.push("麻痺"); }
            if (target.isCharmed) { target.isCharmed = false; curedList.push("魅了"); }
            if (target.isConfused) { target.isConfused = false; curedList.push("混乱"); }
            if (curedList.length > 0) {
              healText += `＆状態異常（${curedList.join("・")}）回復`;
            }
          } else {
            const healAmount = spell.power || 0;
            target.hp = Math.min(target.maxHp, target.hp + healAmount);
            healText = `HPが${healAmount}回復`;
          }
          if (target.hp > prevTargetHp) {
            this.recentHeals.push({ memberId: target.id, amount: target.hp - prevTargetHp });
          }
          this.reviveMember(target);
          this.log(`✨ ${member.name}は${target.name}に「${spell.name}」を唱えた！ ${healText}！`);
        }
      } else if (spell.type === "magic_dmg") {
        const spellAttrs = Array.isArray(spell.attrs) ? spell.attrs : (spell.attr ? [spell.attr] : []);
        const weaknesses = this.getWeaknesses();
        const isWeak = spellAttrs.some(a => weaknesses.includes(a));
        const isCritical = member.abilities.includes("critical") && Math.random() < 0.2;
        const dmg = calculateSpellDamage({
          magic: member.mag,
          power: spell.power,
          count: spell.count || 1,
          rnd: spell.rnd || 5,
          rndMin: spell.rndMin ?? null,
          enemyDef: this.enemyDef,
          abilities: member.abilities,
          isWeak,
          isOverdrive: false,
          isCritical,
          isFullHp: member.hp === member.maxHp,
          leylineState: this.leyline,
          spellAttr: spellAttrs.join("・")
        });
        const tags = [isCritical ? "Critical!" : "", isWeak ? "Weak!" : ""].filter(Boolean).join("・");
        this.applyDamageToEnemy(member, dmg, { isWeak, isCritical });

        if (spell.clearLeyline) {
          this.leyline = "none";
          this.log(`${member.name}の「ファイアストーム」！ ${dmg.toLocaleString()}ダメージ＆地相消滅！${tags ? `（${tags}）` : ""}`);
        } else if (spell.drainHp) {
          const prevHp = member.hp;
          member.hp = Math.min(member.maxHp, member.hp + dmg);
          const healed = member.hp - prevHp;
          if (healed > 0) this.recentHeals.push({ memberId: member.id, amount: healed });
          this.log(`${member.name}の「${spell.name}」！ ${dmg.toLocaleString()}ダメージ＆HPが${healed.toLocaleString()}回復！${tags ? `（${tags}）` : ""}`);
          spellAttrs.forEach(a => this.updateLeyline(a, false));
        } else {
          this.log(`${member.name}の「${spell.name}」！ ${dmg.toLocaleString()}ダメージ！${tags ? `（${tags}）` : ""}`);
          spellAttrs.forEach(a => this.updateLeyline(a, false));
        }
        this.clearInvisibility(member);
      }
    } else if (command.type === "OVERDRIVE") {
      const availableAllies = this.getAvailableOverdriveAllies();
      const maxChain = Math.min(5, this.odUsedCount + 2, availableAllies.length);
      const chainCount = command.chainCount ? Math.min(maxChain, Math.max(2, command.chainCount)) : maxChain;
      const participants = availableAllies.slice(0, chainCount);
      if (participants.length < 2) return;

      let totalDmg = 0;
      const usedSkillLogs = [];
      const usedAttrs = [];

      for (const pActor of participants) {
        const pMem = this.party.find(m => m.id === pActor.id);
        pMem.counterStance = null;

        // 1. 破損していない武器の攻撃技を優先度順（第一武器 → 第二武器）で探索
        const validSkills1 = pMem.weapon1Broken ? [] : pMem.skills.filter(s => s.weaponSlot !== 2 && s.power > 0 && !s.healAll && !s.breaksWeapon);
        const validSkills2 = pMem.weapon2Broken ? [] : pMem.skills.filter(s => s.weaponSlot === 2 && s.power > 0 && !s.healAll && !s.breaksWeapon);
        const candidateSkills = validSkills1.length > 0 ? validSkills1 : validSkills2;

        if (candidateSkills.length > 0) {
          const skill = [...candidateSkills].sort(
            (a, b) => (b.power * (b.count || 1)) - (a.power * (a.count || 1))
          )[0];
          const wp = this.getSkillWeaponParams(pMem, skill);

          pMem.usedTwoHandedAttack = TWO_HANDED_WEAPONS.includes(wp.weaponType);
          const isWeak = this.getWeaknesses().includes(wp.weaponType) || this.getWeaknesses().includes(skill.attr);
          const isCritical = pMem.abilities.includes("critical") && Math.random() < 0.2;

          const dmg = calculateWeaponDamage({
            weaponType: wp.weaponType,
            strength: this.getEffectiveStr(pMem),
            dexterity: pMem.dex,
            speed: this.getEffectiveSpeed(pMem),
            weaponVal: wp.weaponAtk,
            power: skill.power,
            count: skill.count || 1,
            level: wp.skillLevel,
            rnd: skill.rnd ?? 5,
            rndMin: skill.rndMin ?? null,
            enemyDef: this.enemyDef,
            abilities: pMem.abilities,
            isOverdrive: true,
            isWeak,
            isCritical,
            formationAttackBonus: this.getFormationAttackBonus(pMem, skill.range),
            isFullHp: pMem.hp === pMem.maxHp,
            isSpellTech: Boolean(skill.isSpellTech),
            leylineState: this.leyline,
            skillAttr: skill.attr
          });

          if (skill.defDown) this.enemyDef = Math.max(0, this.enemyDef - 5);
          if (skill.nextFirst) {
            this.moveMemberToNextTimelineFront(pMem);
          }

          totalDmg += dmg;
          usedSkillLogs.push(`${pMem.name}(${skill.name})`);
          usedAttrs.push(skill.attr);
        } else {
          // 2. 武器がすべて破損している場合は攻撃術で連携に参加
          pMem.usedTwoHandedAttack = false;
          const attackSpells = (pMem.spells || []).filter(sp => sp.type === "magic_dmg" && sp.power > 0);
          if (attackSpells.length > 0) {
            const spell = [...attackSpells].sort(
              (a, b) => (b.power * (b.count || 1)) - (a.power * (a.count || 1))
            )[0];
            const spellAttrs = Array.isArray(spell.attrs) ? spell.attrs : (spell.attr ? [spell.attr] : []);
            const weaknesses = this.getWeaknesses();
            const isWeak = spellAttrs.some(a => weaknesses.includes(a));
            const isCritical = pMem.abilities.includes("critical") && Math.random() < 0.2;
            const dmg = calculateSpellDamage({
              magic: pMem.mag,
              power: spell.power,
              count: spell.count || 1,
              rnd: spell.rnd || 5,
              rndMin: spell.rndMin ?? null,
              enemyDef: this.enemyDef,
              abilities: pMem.abilities,
              isWeak,
              isOverdrive: true,
              isCritical,
              isFullHp: pMem.hp === pMem.maxHp,
              leylineState: this.leyline,
              spellAttr: spellAttrs.join("・")
            });
            if (spell.clearLeyline) this.leyline = "none";

            totalDmg += dmg;
            usedSkillLogs.push(`${pMem.name}(${spell.name})`);
            usedAttrs.push(spellAttrs.join("・"));
          } else {
            // 攻撃術も未所持の場合は素手パンチ（威力10・Lv10）で参加
            const dmg = calculateWeaponDamage({
              weaponType: "体術",
              strength: this.getEffectiveStr(pMem),
              dexterity: pMem.dex,
              speed: this.getEffectiveSpeed(pMem),
              weaponVal: 0,
              power: 10,
              count: 1,
              level: 10,
              rnd: 5,
              enemyDef: this.enemyDef,
              abilities: pMem.abilities,
              isOverdrive: true,
              isFullHp: pMem.hp === pMem.maxHp
            });
            totalDmg += dmg;
            usedSkillLogs.push(`${pMem.name}(パンチ)`);
            usedAttrs.push("");
          }
        }

        pActor.done = true;
        pMem.actedThisTurn = true;
        this.clearInvisibility(pMem);
      }

      this.applyDamageToEnemy(null, totalDmg, { isOverdrive: true, gainOd: false });
      this.odGauge = 0;
      this.odUsedCount++;
      this.lastPlayerActionLog = `⚡ ${participants.length}連携発動（${usedSkillLogs.join(" → ")}）！`;
      this.log(`⚡ ${participants.length}連携発動（${usedSkillLogs.join(" → ")}）！ 合計 ${totalDmg.toLocaleString()}ダメージ！`);
      for (const attr of usedAttrs) {
        this.updateLeyline(attr, false);
      }
      this.checkVictory();
      return;
    }

    actor.done = true;
    member.actedThisTurn = true;
    this.checkVictory();
  }

  prepareEnemyAction(actor) {
    const heroData = SEVEN_HEROES_DATA.find(h => h.id === actor.id);
    if (!heroData) return null;
    this.appearedHeroIds.add(actor.id);

    if (actor.chainStepIndex != null) {
      const chainAction = SEVEN_HEROES_CHAIN_ACTIONS[actor.chainStepIndex];
      if (chainAction) {
        this.sevenChainTriggered = true;
        const logText = `七英雄の「${chainAction.chainDisplayName}」！`;
        this.log(logText);
        return { heroData, action: chainAction, logText };
      }
    }

    let action;
    if (actor.forcedSkill) {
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

    // ログ前半部（技名宣言）のみ出力
    const logText = `${heroData.name}の「${action.name}」！`;
    this.log(logText);
    return { heroData, action, logText };
  }

  resolveEnemyAction(heroData, action) {
    if (action.isAbyssGate) {
      this.isAbyssGateOpened = true;
      return;
    }
    if (action.dispel) {
      this.dispelAllBuffs();
      this.updateLeyline(action.attr, true);
      return;
    }

    const aliveMembers = this.party.filter(m => !m.isDead && !m.isPetrified);
    if (aliveMembers.length === 0) return;

    // 範囲攻撃・全体攻撃の巻き込み候補（ダメージがある攻撃のみ戦闘不能者も対象に含める）
    const hasDamage = (action.attackPower || 0) > 0;
    const targetableMembers = this.party.filter(
      m => !m.isPetrified && m.lp > 0 && (!m.isDead || hasDamage)
    );

    if (action.status === "marionette") {
      const puppetTarget = this.pickTargetByAggro(aliveMembers);
      const others = aliveMembers.filter(m => m.id !== puppetTarget.id);
      const allTargets = [puppetTarget, ...others];
      this.appendToLastLog(`→ ${allTargets.map(m => m.name).join("、")}！`);
      this.applyEnemyHit(heroData, { ...action, status: "puppet_target" }, puppetTarget, true);
      if (this.checkWipeout()) return;
      for (const m of others) {
        this.applyEnemyHit(heroData, { ...action, aoe: true, status: "marionette_controlled" }, m, true);
        if (this.checkWipeout()) return;
      }
    } else if (action.aoe) {
      this.appendToLastLog(`→ ${targetableMembers.map(m => m.name).join("、")}！`);
      for (const m of targetableMembers) {
        this.applyEnemyHit(heroData, action, m, true);
        if (this.checkWipeout()) return;
      }
    } else if (action.rangeType) {
      const primaryTarget = this.pickTargetByAggro(aliveMembers);
      const targets = this.getAffectedTargets(targetableMembers, primaryTarget, action.rangeType);
      this.appendToLastLog(`→ ${targets.map(m => m.name).join("、")}！`);
      for (const m of targets) {
        this.applyEnemyHit(heroData, action, m, true);
        if (this.checkWipeout()) return;
      }
    } else {
      const target = this.pickTargetByAggro(aliveMembers);
      this.appendToLastLog(`→ ${target.name}！`);
      this.applyEnemyHit(heroData, action, target, false);
      if (this.checkWipeout()) return;
    }
    this.updateLeyline(action.attr, true);
  }

  executeMarionetteAction(attacker) {
    const puppetTarget = this.party.find(m => m.isPuppetTarget && !m.isDead && !m.isPetrified);
    if (!puppetTarget) {
      this.lastPlayerActionLog = `🧵 操られ状態の${attacker.name}は対象がいないため何もしなかった。`;
      this.log(this.lastPlayerActionLog);
      return;
    }
    this.performRandomAllyAttack(attacker, puppetTarget, "操られ");
  }

  executeConfusedAllyAction(attacker) {
    const stateLabel = attacker.isCharmed ? "魅了" : "混乱";
    const otherAliveTargets = this.party.filter(
      m => m.id !== attacker.id && !m.isDead && !m.isPetrified
    );

    if (otherAliveTargets.length > 0) {
      const target = otherAliveTargets[Math.floor(Math.random() * otherAliveTargets.length)];
      this.performRandomAllyAttack(attacker, target, stateLabel);
      return;
    }

    const otherDeadTargets = this.party.filter(
      m => m.id !== attacker.id && m.isDead && !m.isPetrified && m.lp > 0
    );

    if (otherDeadTargets.length > 0) {
      const target = otherDeadTargets[Math.floor(Math.random() * otherDeadTargets.length)];
      this.performRandomAllyAttack(attacker, target, stateLabel);
      return;
    }

    this.lastPlayerActionLog = `💫 ${stateLabel}状態の${attacker.name}は攻撃対象がいないため何もしなかった。`;
    this.log(this.lastPlayerActionLog);
  }

  performRandomAllyAttack(attacker, target, stateLabel) {
    const TWO_HANDED_WEAPONS = ["大剣", "槍", "弓", "体術"];

    // 構え・カウンター技（isCounter / isStance）や回復技（healAll）を除外し、対象を取る攻撃技（power > 0）のみ抽出
    const usableSkills = (attacker.skills || []).filter(s => {
      const isBroken = s.weaponSlot === 2 ? attacker.weapon2Broken : attacker.weapon1Broken;
      return (
        !isBroken &&
        !s.isCounter &&
        !s.isStance &&
        !s.healAll &&
        (s.power || 0) > 0 &&
        attacker.bp >= s.bp
      );
    });
    const usableSpells = (attacker.spells || []).filter(
      s => s.type === "magic_dmg" && (s.power || 0) > 0 && attacker.bp >= s.bp
    );
    const allOptions = [
      ...usableSkills.map(s => ({ kind: "SKILL", data: s })),
      ...usableSpells.map(s => ({ kind: "SPELL", data: s }))
    ];

    let actionName = "通常攻撃";
    let calcHitDamage = () => 0;
    let hits = 1;
    let isPhys = true;
    let attr = "無";
    let drainHp = false;

    const getTargetAllyDef = (baseDef, isShieldActivated = false) => {
      const withShield = isShieldActivated
        ? Math.min(255, baseDef + (target.shieldDefBonus || 0) * 2)
        : baseDef;
      return Math.max(0, withShield);
    };

    if (allOptions.length > 0) {
      const chosen = allOptions[Math.floor(Math.random() * allOptions.length)];
      actionName = chosen.data.name;
      attacker.bp = Math.max(0, attacker.bp - chosen.data.bp);

      if (chosen.kind === "SKILL") {
        const skill = chosen.data;
        const wp = this.getSkillWeaponParams(attacker, skill);

        attacker.usedTwoHandedAttack = TWO_HANDED_WEAPONS.includes(wp.weaponType);
        isPhys = true;
        attr = skill.attr;
        hits = skill.count || 1;
        calcHitDamage = (isShieldActivated = false) => calculateWeaponDamage({
          weaponType: wp.weaponType,
          strength: this.getEffectiveStr(attacker),
          dexterity: attacker.dex,
          speed: this.getEffectiveSpeed(attacker),
          weaponVal: wp.weaponAtk,
          power: skill.power,
          count: 1, // 1ヒットずつ個別計算するため 1 固定
          level: wp.skillLevel,
          rnd: skill.rnd ?? 5,
          rndMin: skill.rndMin ?? null,
          enemyDef: getTargetAllyDef(target.pDef, isShieldActivated),
          abilities: attacker.abilities,
          isWeak: false,
          isCritical: attacker.abilities.includes("critical") && Math.random() < 0.2,
          formationAttackBonus: this.getFormationAttackBonus(attacker, skill.range),
          isFullHp: attacker.hp === attacker.maxHp,
          isSpellTech: Boolean(skill.isSpellTech),
          leylineState: this.leyline,
          skillAttr: skill.attr
        });
      } else {
        const spell = chosen.data;
        const spellAttrs = Array.isArray(spell.attrs) ? spell.attrs : (spell.attr ? [spell.attr] : []);
        attacker.usedTwoHandedAttack = false;
        isPhys = false;
        attr = spellAttrs.join("・");
        drainHp = Boolean(spell.drainHp);
        hits = spell.count || 1;
        calcHitDamage = (isShieldActivated = false) => calculateSpellDamage({
          magic: attacker.mag,
          power: spell.power,
          count: 1, // 1ヒットずつ個別計算するため 1 固定
          rnd: spell.rnd || 5,
          enemyDef: getTargetAllyDef(target.mDef, isShieldActivated),
          abilities: attacker.abilities,
          isWeak: false,
          isCritical: attacker.abilities.includes("critical") && Math.random() < 0.2,
          isFullHp: attacker.hp === attacker.maxHp,
          leylineState: this.leyline,
          spellAttr: attr
        });
      }
    } else {
      attacker.usedTwoHandedAttack = TWO_HANDED_WEAPONS.includes(attacker.weaponType);
      const defaultRange = attacker.weaponType === "弓" ? "遠" : "近";
      hits = 1;
      calcHitDamage = (isShieldActivated = false) => calculateWeaponDamage({
        weaponType: attacker.weaponType,
        strength: this.getEffectiveStr(attacker),
        dexterity: attacker.dex,
        speed: this.getEffectiveSpeed(attacker),
        weaponVal: attacker.weaponAtk,
        power: 10,
        count: 1,
        level: attacker.skillLevel,
        rnd: 5,
        rndMin: null,
        enemyDef: getTargetAllyDef(target.pDef, isShieldActivated),
        formationAttackBonus: this.getFormationAttackBonus(attacker, defaultRange),
        abilities: attacker.abilities,
        isFullHp: attacker.hp === attacker.maxHp
      });
    }

    this.lastPlayerActionLog = `💫 ${stateLabel}状態の${attacker.name}が${target.name}に「${actionName}」！`;
    this.log(this.lastPlayerActionLog);
    this.applyDamageToAlly({
      attacker,
      attackerName: attacker.name,
      actionName,
      attr,
      isPhys,
      calcHitDamage,
      hits,
      target,
      drainHp
    });
    this.clearInvisibility(attacker);
  }

  // 陣形による補正
  getFormationAttackBonus(member, skillRange) {
    if (!this.isFormationActive()) return 0;
    const slot = this.formation?.slots?.[member.slotIndex];
    if (!slot) return 0;
    if (skillRange === "近" && slot.meleeBonus) return slot.meleeBonus;
    if (skillRange === "遠" && slot.rangedBonus) return slot.rangedBonus;
    return 0;
  }

  applyDamageToAlly({ attacker, attackerName, actionName, attr, isPhys, calcHitDamage, hits = 1, target, drainHp = false }) {
    const sampleDmg = typeof calcHitDamage === "function" ? calcHitDamage() : 0;

    if (target.isDead) {
      if (sampleDmg > 0 && target.lp > 0) {
        target.lp = Math.max(0, target.lp - 1);
        if (target.lp === 0) {
          this.log(`🪦 戦闘不能中の${target.name}が「${actionName}」を受けLPが0になり死亡した！（回復不能）`);
        } else {
          this.log(`💔 戦闘不能中の${target.name}が「${actionName}」を受けLPが1減少！（残LP:${target.lp}）`);
        }
      }
      return;
    }

    if (attr && attr.includes("地") && target.abilities.includes("earth_grace")) {
      this.recentDefenses.push({ memberId: target.id, type: "grace", icon: "🌍" });
      this.log(`🌍 ${target.name}は「地神の恩寵」で「${actionName}」を無効化した！`);
      return;
    }
    if (target.magicShield?.id === "fire_wall" && attr && (attr.includes("火") || attr.includes("水"))) {
      this.recentDefenses.push({ memberId: target.id, type: "firewall", icon: "🔥" });
      this.log(`🔥 ${target.name}は炎の壁で「${actionName}」を無効化した！`);
      return;
    }

    // 0. 見切り回避判定
    if (this.canEvade(target) && Array.isArray(target.evasions) && target.evasions.includes(actionName)) {
      this.recentDefenses.push({ memberId: target.id, type: "evade", icon: "👁️" });
      return;
    }

    const slot = this.formation.slots[target.slotIndex];

    // 1. オートパリイ判定（物理攻撃時・40%・カウンター待機中は発動しない）
    if (isPhys && !target.counterStance && target.abilities.includes("auto_parry") && target.hasSword && Math.random() < 0.4) {
      this.recentDefenses.push({ memberId: target.id, type: "parry", icon: "⚔️" });
      this.log(`${attackerName}の「${actionName}」を${target.name}はオートパリイ！`);
      return;
    }

    // 2. 盾・ガーダー判定（物理攻撃時・両手武器攻撃後は不可）
    let shieldNote = "";
    let isGarderBlocked = false;
    let isShieldActivated = false;
    if (isPhys) {
      ({ isGarderBlocked, isShieldActivated } = this.rollShieldBlock(target));
      if (isGarderBlocked) {
        shieldNote = `🛡️ ${target.name}はガーダーで防いだ！`;
      } else if (isShieldActivated) {
        shieldNote = `（盾発動：防御+${target.shieldDefBonus}）`;
      }
    }

    // 3. 1ヒットごとのダメージ計算＆適用
    const lineSegments = [];
    if (sampleDmg > 0 && !isGarderBlocked) {
      let totalDmg = 0;
      let cutCount = 0;
      let survived = false;
      let knockedOutMsg = "";
      const surviveThreshold = Math.ceil(target.maxHp * 0.3);
      const isGuardActive = target.isDefending || (this.isFormationActive() && slot?.postGuard && target.actedThisTurn);
      const hasLightWall = target.magicShield?.id === "light_wall";
      const defBonus = (this.isFormationActive() && slot?.defBonus) ? slot.defBonus : 0;

      for (let i = 0; i < hits; i++) {
        if (!target.isDead && target.abilities.includes("damage_cut") && Math.random() < 0.2) {
          cutCount++;
          continue;
        }

        let hitDmg = calcHitDamage(isShieldActivated);
        if (isGuardActive) {
          hitDmg = Math.floor(hitDmg * 0.5);
        }
        if (hasLightWall) {
          hitDmg = Math.floor(hitDmg * 0.4);
        }
        if (defBonus) {
          hitDmg = Math.floor(hitDmg * (1 - defBonus));
        }
        if (hitDmg <= 0) continue;

        totalDmg += hitDmg;
        const res = this.applySingleHitToMember(target, hitDmg, surviveThreshold);
        survived = res.survived;
        if (res.knockedOutMsg) knockedOutMsg = res.knockedOutMsg;
      }

      if (cutCount > 0) {
        if (hits === 1) {
          this.recentDefenses.push({ memberId: target.id, type: "cut", icon: "✨" });
          this.log(`${attackerName}の「${actionName}」を${target.name}はダメージカットで無効化！`);
          return;
        } else {
          lineSegments.push(`🛡️ ${target.name}は「${actionName}」(${hits}回攻撃)のうち${cutCount}回をダメージカット！`);
        }
      }

      if (totalDmg > 0) {
        this.recentHits.push({ memberId: target.id, damage: totalDmg, shieldMitigated: isShieldActivated });
        lineSegments.push(`${attackerName}の「${actionName}」→ ${target.name}に${totalDmg}ダメージ！${shieldNote}`);
        if (drainHp && attacker && !attacker.isDead) {
          const prevAttackerHp = attacker.hp;
          attacker.hp = Math.min(attacker.maxHp, attacker.hp + totalDmg);
          const healed = attacker.hp - prevAttackerHp;
          if (healed > 0) {
            this.recentHeals.push({ memberId: attacker.id, amount: healed });
            lineSegments.push(`💚 ${attacker.name}は体力を吸収しHPが${healed}回復した！`);
          }
        }
        if (knockedOutMsg) {
          lineSegments.push(knockedOutMsg);
        } else if (survived) {
          lineSegments.push(`🔥 ${target.name}はサヴァイヴでHP1で踏みとどまった！`);
        }
      } else {
        lineSegments.push(`${attackerName}の「${actionName}」→ ${target.name}！`);
        if (shieldNote) lineSegments.push(shieldNote);
      }
    } else {
      lineSegments.push(`${attackerName}の「${actionName}」→ ${target.name}！`);
      if (shieldNote) lineSegments.push(shieldNote);
    }

    if (lineSegments.length > 0) {
      this.log(lineSegments.join(" "));
    }
  }

  getAvailableOverdriveAllies() {
    return this.currentTimeline.filter(a => {
      if (a.side !== "ALLY" || a.done) return false;
      const m = this.party.find(mem => mem.id === a.id);
      return this.canAct(m);
    });
  }

  getMaxOverdriveChain() {
    const unlockedMax = Math.min(5, this.odUsedCount + 2);
    const availableCount = this.getAvailableOverdriveAllies().length;
    return Math.min(unlockedMax, availableCount);
  }

  knockOutMember(member, reason = "", lpLoss = 1, silent = false) {
    member.hp = 0;
    member.isDead = true;
    member.isParalyzed = false;
    member.paralyzeTurns = 0;
    member.isCharmed = false;
    member.isConfused = false;
    member.isMarionette = false;
    member.isPuppetTarget = false;
    member.isPoisoned = false;
    member.isInvisible = false;
    member.magicShield = null;
    member.strMod = { value: 0, turns: 0, skipDecay: false };
    member.spdMod = { value: 0, turns: 0, skipDecay: false };
    member.lp = Math.max(0, member.lp - lpLoss);
    member.counterStance = null;

    // 戦闘不能になった瞬間に現ターンのタイムラインから外し、次ターンのタイムラインも再生成する
    this.currentTimeline.forEach(a => {
      if (a.side === "ALLY" && a.id === member.id) {
        a.done = true;
      }
    });
    this.refreshNextTimeline();

    const msg = member.lp === 0
      ? `🪦 ${member.name}は${reason}LPが0になり死亡した！（回復不能）`
      : `💀 ${member.name}は${reason}戦闘不能になった！（残LP:${member.lp}）`;
    if (!silent) {
      this.log(msg);
    }
    return msg;
  }

  reviveMember(member) {
    if (!member || !member.isDead) return false;
    if (member.lp <= 0 || member.isPetrified || member.hp <= 0) return false;

    member.isDead = false;
    this.refreshNextTimeline();
    return true;
  }

  getAffectedTargets(aliveMembers, primaryTarget, rangeType) {
    const originSlot = this.formation?.slots?.[primaryTarget.slotIndex];
    if (!originSlot) return [primaryTarget];

    return aliveMembers.filter(m => {
      if (m.id === primaryTarget.id) return true;
      const targetSlot = this.formation.slots[m.slotIndex];
      if (!targetSlot) return false;

      const dRow = Math.abs(targetSlot.row - originSlot.row);
      const dCol = Math.abs(targetSlot.col - originSlot.col);

      if (rangeType === "circle") {
        return Math.hypot(dRow, dCol) <= 2.1 + 1e-9;
      }
      if (rangeType === "row") {
        return dRow <= 1.0 + 1e-9;
      }
      if (rangeType === "col") {
        return dCol <= 1.0 + 1e-9;
      }
      return false;
    });
  }

  getEffectiveStr(member) {
    return Math.max(1, member.str + (member.strMod?.value || 0));
  }

  applyStatModifier(member, statType, value, duration = 3, silent = false) {
    const key = statType === "str" ? "strMod" : "spdMod";
    const label = statType === "str" ? "腕力" : "素早さ";
    const prev = member[key]?.value || 0;
    const isBuff = value > 0;
    const wasOpposite = (isBuff && prev < 0) || (!isBuff && prev > 0);

    // 行動済みメンバーにかかった場合は、そのターンの終了時消費をスキップする
    member[key] = {
      value,
      turns: duration,
      skipDecay: Boolean(member.actedThisTurn)
    };

    const actionText = isBuff ? "上がった" : "下がった";
    const overwriteNote = wasOpposite ? `（従来の${label}${prev > 0 ? `+${prev}` : prev}効果を打ち消した）` : "";
    const msg = `${isBuff ? "⬆️" : "⬇️"} ${member.name}の${label}が${actionText}！（${duration}ターン継続）${overwriteNote}`;
    if (!silent) {
      this.log(msg);
    }
    return msg;
  }

  applyMagicShield(member, { id, name, turns = 1 }) {
    if (!member || member.isDead || member.isPetrified) return;
    member.magicShield = {
      id,
      name,
      turns,
      skipDecay: turns > 1 && Boolean(member.actedThisTurn)
    };
  }

  dispelAllBuffs() {
    let dispelledAny = false;
    for (const m of this.party) {
      if (m.magicShield) {
        m.magicShield = null;
        dispelledAny = true;
      }
      if (m.strMod?.value > 0) {
        m.strMod = { value: 0, turns: 0, skipDecay: false };
        dispelledAny = true;
      }
      if (m.spdMod?.value > 0) {
        m.spdMod = { value: 0, turns: 0, skipDecay: false };
        dispelledAny = true;
      }
    }
    if (dispelledAny) {
      this.log("🌪️ ヴォーテクスにより味方のバフ効果がすべて解除された！");
    }
  }

  pickTargetByAggro(aliveMembers) {
    const visibleMembers = aliveMembers.filter(m => !m.isInvisible);
    const pool = visibleMembers.length > 0 ? visibleMembers : aliveMembers;
    const formationActive = this.isFormationActive();
    const baseWeights = pool.map(m => {
      const slot = this.formation.slots[m.slotIndex];
      return (formationActive && slot) ? slot.aggro : 0.2;
    });
    const totalBase = baseWeights.reduce((a, b) => a + b, 0);

    const multipliers = pool.map(m => {
      const hasAggro = m.abilities.includes("aggro_up");
      const hasProvoke = m.abilities.includes("provoke") && (Boolean(m.counterStance) || m.isDefending);
      if (hasAggro && hasProvoke) return 0.5 * 0.8;
      if (hasProvoke) return 0.5;
      if (hasAggro) return 0.8;
      return 1.0;
    });
    const otherScale = multipliers.reduce((acc, v) => acc * v, 1);

    const absorbShares = pool.map(m => {
      const hasAggro = m.abilities.includes("aggro_up");
      const hasProvoke = m.abilities.includes("provoke") && (Boolean(m.counterStance) || m.isDefending);
      if (hasAggro && hasProvoke) return 5 / 9;
      if (hasProvoke) return 0.5;
      if (hasAggro) return 0.2;
      return 0;
    });
    const totalAbsorbShare = absorbShares.reduce((a, b) => a + b, 0);

    const finalWeights = pool.map((m, i) => {
      const normBase = totalBase > 0 ? baseWeights[i] / totalBase : 1 / pool.length;
      if (absorbShares[i] > 0) {
        const otherPool = Math.max(0, 1 - normBase);
        const absorbed = otherPool * (1 - otherScale) * (absorbShares[i] / totalAbsorbShare);
        return normBase + absorbed;
      } else {
        return normBase * otherScale;
      }
    });

    const sum = finalWeights.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum;
    for (let i = 0; i < pool.length; i++) {
      r -= finalWeights[i];
      if (r <= 0) return pool[i];
    }
    return pool[0];
  }

  calculateEnemyDamage(target, skill, isOverdrive = false, isShieldActivated = false) {
    if (!skill.attackPower || skill.attackPower <= 0) return 0;

    // 1. 参照防御力の決定
    let def = 0;
    const defType = skill.defType || (skill.isPhys ? "physical" : "magical");
    if (defType === "physical") {
      def = target.pDef;
    } else if (defType === "magical") {
      def = target.mDef;
    } else if (defType === "composite") {
      def = Math.min(target.pDef, target.mDef);
    }

    // 2. 盾発動時の防御力加算（盾防御力の2倍を加算、上限255）
    if (isShieldActivated && target.shieldDefBonus) {
      def = Math.min(255, def + target.shieldDefBonus * 2);
    }

    // 3. 乱数係数の生成（デフォルト ±10%）
    const minVar = skill.varianceMin ?? 0.90;
    const maxVar = skill.varianceMax ?? 1.10;
    const randomFactor = minVar + Math.random() * (maxVar - minVar);

    // 4. 基本ダメージ計算: (実攻撃力×技威力 × 15) / (防御力 + 15)
    let damage = ((skill.attackPower * 15) / (def + 15)) * randomFactor;

    // 5. 防御コマンド適用（防御選択中・後衛防御陣形はダメージ半減）
    const slot = this.formation?.slots?.[target.slotIndex];
    const isGuardActive = target.isDefending || (this.isFormationActive() && slot?.postGuard && target.actedThisTurn);
    if (isGuardActive) {
      damage *= 0.5;
    }

    // 6. 軽減バフ・陣形補正
    if (target.magicShield?.id === "light_wall") {
      damage *= 0.4; // 光の壁（60%軽減）
    }
    if (this.isFormationActive() && slot?.defBonus) {
      damage *= (1 - slot.defBonus);
    }

    // 7. 連携倍率補正
    if (isOverdrive) {
      damage *= (skill.odMultiplier ?? 1.5);
    }

    // 8. 端数切り捨て・最低ダメージ保証
    return Math.max(1, Math.floor(damage));
  }

  applyEnemyHit(heroData, action, target, isMultiTarget = false, isOverdrive = false) {
    const prefix = isMultiTarget ? "" : "→ ";
    const hasDamage = (action.attackPower || 0) > 0;

    // すでに戦闘不能中の味方が範囲攻撃に巻き込まれた場合（ダメージがある攻撃のみLP-1）
    if (target.isDead) {
      if (hasDamage && target.lp > 0) {
        target.lp = Math.max(0, target.lp - 1);
        if (target.lp === 0) {
          this.log(`🪦 戦闘不能中の${target.name}が巻き込まれLPが0になり死亡した！（回復不能）`);
        } else {
          this.log(`💔 戦闘不能中の${target.name}が巻き込まれLPが1減少！（残LP:${target.lp}）`);
        }
      }
      return;
    }

    if (action.soulSteal) {
      if (!this.soulStealEvadedOnce) {
        this.soulStealEvadedOnce = true;
        this.log(`${heroData.name}の「ソウルスティール」！ しかしうまくきまらなかった！`);
        return;
      }
    }

    // 1. 見切り回避判定
    if (this.canEvade(target) && Array.isArray(target.evasions) && target.evasions.includes(action.name)) {
      this.recentDefenses.push({ memberId: target.id, type: "evade", icon: "👁️" });
      return;
    }

    // 1.5. 見切り閃き判定（行動可能・未所持・最大2つまで・PT内の誰かが初期装備していた技は閃かない）
    if (
      this.canAct(target) &&
      !target.isInvisible &&
      (target.sparkedEvasionCount || 0) < 2 &&
      !target.evasions.includes(action.name)
    ) {
      const evDef = EVASIONS.find(e => e.targetSkill === action.name && e.sparkRate > 0);
      if (evDef && !this.initialEquippedEvasions.has(action.name)) {
        if (Math.random() < evDef.sparkRate) {
          target.evasions.push(action.name);
          if (!Array.isArray(target.sparkedEvasions)) {
            target.sparkedEvasions = [];
          }
          target.sparkedEvasions.push(action.name);
          target.sparkedEvasionCount = (target.sparkedEvasionCount || 0) + 1;
          this.recentDefenses.push({ memberId: target.id, type: "spark", icon: "💡" });
          this.log(`💡 ${target.name}は「${action.name}」の見切りを閃いた！（閃き枠 ${target.sparkedEvasionCount}/2）`);
          return;
        }
      }
    }

    // 1.8. 全体状態異常攻撃の命中判定（ダメージなしの全体状態異常のみ50%の確率でミス＝ログなしで無効）
    if (action.aoe && action.status && !hasDamage) {
      if (Math.random() < 0.5) {
        return;
      }
    }

    // 1.9. ソウルスティール（2回目以降成功時：残りLPを0にして死亡）
    if (action.soulSteal) {
      this.knockOutMember(target, "ソウルスティールでLPをすべて奪われ", target.lp);
      return;
    }

    // 1.95. ライフスティール（現LPから1減少、0になったら死亡）
    if (action.lpDmg) {
      const nextLp = Math.max(0, target.lp - action.lpDmg);
      if (nextLp === 0) {
        this.knockOutMember(target, "ライフスティールで", action.lpDmg);
      } else {
        target.lp = nextLp;
        this.log(`🩸 ${prefix}${target.name}のLPが${action.lpDmg}減少！（残LP:${target.lp}）`);
      }
      return;
    }

    // 2. 恩寵・バリア系判定（炎の壁・地神の恩寵）
    if (target.magicShield?.id === "fire_wall" && action.attr && (action.attr.includes("火") || action.attr.includes("水"))) {
      this.recentDefenses.push({ memberId: target.id, type: "firewall", icon: "🔥" });
      this.log(`🔥 ${target.name}は炎の壁で${isMultiTarget ? `「${action.name}」` : `${heroData.name}の「${action.name}」`}を無効化した！`);
      return;
    }
    if (action.attr && action.attr.includes("地") && target.abilities.includes("earth_grace")) {
      this.recentDefenses.push({ memberId: target.id, type: "grace", icon: "🌍" });
      this.log(`🌍 ${target.name}は「地神の恩寵」で${isMultiTarget ? "攻撃" : `「${action.name}」`}を無効化した！`);
      return;
    }

    const hits = action.hits || 1;

    // 2.5. 構え技（カウンター状態）判定：行動可能・単体攻撃・盾ガード対象（物理攻撃）・連携外
    if (
      target.counterStance &&
      this.canAct(target) &&
      !isMultiTarget &&
      !action.isEnemyChain &&
      action.isPhys
    ) {
      const stance = target.counterStance;
      const rate = stance.skill.counterRate ?? 0.5;
      if (Math.random() < rate) {
        this.recentDefenses.push({ memberId: target.id, type: "counter", icon: "🤺" });
        if (stance.skill.counterAttack && stance.skill.power > 0) {
          const isWeak = this.getWeaknesses().includes(stance.weaponType) || this.getWeaknesses().includes(stance.skill.attr);
          const isCritical = target.abilities.includes("critical") && Math.random() < 0.2;
          const counterDmg = calculateWeaponDamage({
            weaponType: stance.weaponType,
            strength: this.getEffectiveStr(target),
            dexterity: target.dex,
            speed: this.getEffectiveSpeed(target),
            weaponVal: stance.weaponAtk,
            power: stance.skill.power,
            count: stance.skill.count || 1,
            level: stance.skillLevel,
            rnd: stance.skill.rnd ?? 5,
            rndMin: stance.skill.rndMin ?? null,
            enemyDef: this.enemyDef,
            abilities: target.abilities,
            isWeak,
            isCritical,
            isFullHp: target.hp === target.maxHp,
            isSpellTech: Boolean(stance.skill.isSpellTech),
            formationAttackBonus: this.getFormationAttackBonus(target, stance.skill.range),
            leylineState: this.leyline,
            skillAttr: stance.skill.attr
          });
          const tags = [isCritical ? "Critical!" : "", isWeak ? "Weak!" : ""].filter(Boolean).join("・");
          this.applyDamageToEnemy(target, counterDmg, { isWeak, isCritical });
          this.log(`🤺 ${target.name}の「${stance.skill.name}」が発動！ ${heroData.name}の「${action.name}」を無効化し ${counterDmg.toLocaleString()}ダメージの反撃！${tags ? `（${tags}）` : ""}`);
          this.updateLeyline(stance.skill.attr, false);
          this.checkVictory();
        } else {
          this.log(`🛡️ ${target.name}は「${stance.skill.name}」で${heroData.name}の「${action.name}」を無効化した！`);
        }
        return;
      }
    }

    // 3. オートパリイ判定（物理攻撃時・40%・カウンター待機中および連携中は発動しない）
    if (!action.isEnemyChain && action.isPhys && !target.counterStance && target.abilities.includes("auto_parry") && target.hasSword && Math.random() < 0.4) {
      this.recentDefenses.push({ memberId: target.id, type: "parry", icon: "⚔️" });
      this.log(`${isMultiTarget ? "" : `${heroData.name}の「${action.name}」を`}${target.name}はオートパリイ！`);
      return;
    }

    // 4. 盾・ガーダー判定（物理攻撃時・両手武器攻撃後は不可・連携中は発動しない）
    let shieldZeroNote = "";
    let shieldReduceNote = "";
    let isGarderBlocked = false;
    let isShieldActivated = false;

    if (!action.isEnemyChain && hasDamage && action.isPhys) {
      ({ isGarderBlocked, isShieldActivated } = this.rollShieldBlock(target));
      if (isGarderBlocked) {
        shieldZeroNote = `🛡️ ${target.name}はガーダーで防いだ！`;
      } else if (isShieldActivated) {
        shieldReduceNote = `（盾発動：防御+${target.shieldDefBonus}）`;
      }
    }

    // 5. ダメージ計算＆1ヒットごとのダメージ適用（多段攻撃時の乱数・ダメージカット・サヴァイヴ・戦闘不能を逐次判定）
    const lineSegments = [];
    if (hasDamage && !isGarderBlocked) {
      let totalDmg = 0;
      let cutCount = 0;
      let survived = false;
      let knockedOutMsg = "";
      const surviveThreshold = Math.ceil(target.maxHp * 0.3);

      // 途中で戦闘不能になっても残りヒットの軽減倍率が変わらないよう、着弾開始時の軽減状態をスナップショット
      const initialIsDefending = target.isDefending;
      const initialMagicShield = target.magicShield;

      for (let i = 0; i < hits; i++) {
        if (!target.isDead && target.abilities.includes("damage_cut") && Math.random() < 0.2) {
          cutCount++;
          continue;
        }

        const savedDefending = target.isDefending;
        const savedShield = target.magicShield;
        target.isDefending = initialIsDefending;
        target.magicShield = initialMagicShield;
        let hitDmg = this.calculateEnemyDamage(target, action, isOverdrive, isShieldActivated);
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
          this.recentDefenses.push({ memberId: target.id, type: "cut", icon: "✨" });
          this.log(`${isMultiTarget ? "" : `${heroData.name}の「${action.name}」を`}${target.name}はダメージカットで無効化！`);
          return;
        } else {
          lineSegments.push(`🛡️ ${target.name}は${isMultiTarget ? "" : `「${action.name}」`}(${hits}回攻撃)のうち${cutCount}回をダメージカット！`);
        }
      }

      if (totalDmg > 0) {
        this.recentHits.push({ memberId: target.id, damage: totalDmg, shieldMitigated: isShieldActivated });
        lineSegments.push(`${prefix}${target.name}に${totalDmg}ダメージ！${shieldReduceNote}`);

        if (action.drainHp) {
          const prevEnemyHp = this.enemyHp;
          this.enemyHp = Math.min(this.enemyMaxHp, this.enemyHp + totalDmg);
          const healed = this.enemyHp - prevEnemyHp;
          if (healed > 0) {
            this.recentEnemyHeal += healed;
            this.onEnemyHpChanged();
            lineSegments.push(`💜 ${heroData.name}は体力を吸収しHPが${healed.toLocaleString()}回復！`);
          }
        }

        if (knockedOutMsg) {
          lineSegments.push(knockedOutMsg);
        } else if (survived) {
          lineSegments.push(`🔥 ${target.name}はサヴァイヴでHP1で踏みとどまった！`);
        }
      } else {
        if (isShieldActivated) {
          shieldZeroNote = `🛡️ ${target.name}は盾でダメージを0に抑えた！`;
        }
        if (!isMultiTarget) {
          lineSegments.push(`${prefix}${target.name}！`);
        }
      }
    } else if (!isMultiTarget) {
      lineSegments.push(`${prefix}${target.name}！`);
    }

    if (shieldZeroNote) {
      lineSegments.push(shieldZeroNote);
    }

    // 6. 状態異常付与（生存している場合）
    if (!target.isDead && action.status) {
      const STATUS_LABELS = {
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
      };

      if (action.status === "charm_male" && target.female) {
        // 女性には無効
      } else if (this.hasStatusImmunity(target, action.status)) {
        const label = STATUS_LABELS[action.status] || "状態異常";
        lineSegments.push(`🛡️ ${target.name}は装備の耐性で${label}を無効化した！`);
      } else if (action.status === "poison") {
        if (!target.isPoisoned) {
          target.isPoisoned = true;
          lineSegments.push(`🧪 ${target.name}は毒状態になった！`);
        }
      } else if (action.status === "paralyze") {
        target.isParalyzed = true;
        target.paralyzeTurns = 3;
        lineSegments.push(`⚡ ${target.name}は麻痺状態になった！（3ターン継続）`);
      } else if (action.status === "charm_male" || action.status === "charm") {
        if (!target.isCharmed) {
          target.isCharmed = true;
          lineSegments.push(`💕 ${target.name}は魅了状態になった！`);
        }
      } else if (action.status === "confuse") {
        if (!target.isConfused) {
          target.isConfused = true;
          lineSegments.push(`🌀 ${target.name}は混乱状態になった！`);
        }
      } else if (action.status === "puppet_target") {
        this.party.forEach(m => { m.isPuppetTarget = false; });
        target.isPuppetTarget = true;
        lineSegments.push(`🎯 ${target.name}は狙われ状態になった！`);
      } else if (action.status === "marionette_controlled") {
        if (!target.isMarionette) {
          target.isMarionette = true;
          lineSegments.push(`🧵 ${target.name}は操られ状態になった！`);
        }
      }
      if (!this.canAct(target)) {
        target.counterStance = null;
      }
    }

    // 6.2. 追加効果による透明付与（アストラルゲートなど：耐性では防げない補助状態）
    if (!target.isDead && action.addInvisible) {
      if (!target.isInvisible) {
        target.isInvisible = true;
        lineSegments.push(`👻 ${target.name}は透明状態になった！`);
      }
    }

    // 6.5. デバフ付与（生存している場合：流し斬り・活殺獣神衝・骨砕き）
    if (!target.isDead && action.debuff) {
      if (action.debuff === "str") {
        lineSegments.push(this.applyStatModifier(target, "str", -5, 3, true));
      } else if (action.debuff === "str_spd") {
        lineSegments.push(this.applyStatModifier(target, "str", -5, 3, true));
        lineSegments.push(this.applyStatModifier(target, "spd", -5, 3, true));
      }
    }

    // 7. 1キャラ分のログを1行にまとめて出力
    if (lineSegments.length > 0) {
      this.log(lineSegments.join(" "));
    }
  }

  updateLeyline(attr, isEnemy) {
    if (!attr || attr === "無") return;
    if (attr.includes("冥")) {
      if (this.leyline === "none" || this.leyline === "weak") {
        const chance = isEnemy ? 0.2 : this.leylineUpgradeChance;
        if (Math.random() < chance) {
          if (this.leyline === "none") {
            this.leyline = "weak";
            this.log("🌑 冥属性攻撃により地相「冥（弱）」が発生した！");
          } else {
            this.leyline = "strong";
            this.log("🌑 冥属性攻撃により地相が「冥（強）」に変化した！");
          }
          // 一度発生/強化に成功した時点で確率を初期値に戻す
          this.leylineUpgradeChance = 0.2;
        } else if (!isEnemy) {
          // 味方側が失敗した場合のみ成功率を20%上昇（最大100%）
          this.leylineUpgradeChance = Math.min(1.0, Number((this.leylineUpgradeChance + 0.2).toFixed(2)));
        }
      }
    } else if (attr.includes("天") && this.leyline !== "none") {
      if (Math.random() < 0.5) {
        if (this.leyline === "strong") {
          this.leyline = "weak";
          this.log("✨ 天属性攻撃により地相が「冥（弱）」に弱体化した！");
        } else {
          this.leyline = "none";
          this.log("✨ 天属性攻撃により地相が解除された！");
        }
      }
    }
  }

  endTurn() {
    // 地相回復判定
    if (this.leyline === "weak" || this.leyline === "strong") {
      const isWeak = this.leyline === "weak";
      const healAmount = isWeak ? ORIGINAL_BOSS_DATA.weakLeylineHeal : ORIGINAL_BOSS_DATA.strongLeylineHeal;
      const prevEnemyHp = this.enemyHp;
      this.enemyHp = Math.min(this.enemyMaxHp, this.enemyHp + healAmount);
      if (this.enemyHp > prevEnemyHp) {
        this.recentEnemyHeal = this.enemyHp - prevEnemyHp;
        this.onEnemyHpChanged();
      }
      this.log(`🌑 冥地相（${isWeak ? "弱" : "強"}）により七英雄のHPが${healAmount.toLocaleString()}回復！`);
    }
    // 毒ダメージ＆麻痺経過処理
    for (const m of this.party) {
      if (m.isDead || m.isPetrified) continue;
      if (m.isPoisoned) {
        const poisonDmg = Math.floor(m.maxHp * 0.1);
        const prevHp = m.hp;
        m.hp = Math.max(0, prevHp - poisonDmg);
        const actualPoisonDmg = prevHp - m.hp;
        if (actualPoisonDmg > 0) {
          this.recentHits.push({ memberId: m.id, damage: actualPoisonDmg });
        }
        this.log(`🧪 ${m.name}は毒のダメージを受けた！（${poisonDmg}ダメージ）`);
        if (m.hp === 0) {
          this.knockOutMember(m, "毒により");
          if (this.checkWipeout()) return;
          continue;
        }
      }
      if (m.isParalyzed) {
        m.paralyzeTurns = Math.max(0, (m.paralyzeTurns || 0) - 1);
        if (m.paralyzeTurns === 0) {
          m.isParalyzed = false;
          this.log(`✨ ${m.name}の麻痺が治った！`);
        }
      }
      if (m.isDead || m.isPetrified) continue;

      this.tickStatModifier(m, "strMod", "腕力");
      this.tickStatModifier(m, "spdMod", "素早さ");
    }
    for (const m of this.party) {
      if (m.magicShield) {
        if (m.magicShield.skipDecay) {
          m.magicShield.skipDecay = false;
        } else {
          m.magicShield.turns--;
          if (m.magicShield.turns <= 0) {
            m.magicShield = null;
          }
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
    this.turn++;
    this.log(`${this.turn}ターン目`);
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

  checkVictory() {
    if (this.enemyHp <= 0) {
      this.enemyHp = 0;
      this.status = "WIN";
      this.log("🎉 七英雄との戦いにピリオドを打つ！");
    }
  }

  checkWipeout() {
    if (this.status !== "ONGOING") return true;
    if (this.party.every(m => m.isDead || m.isPetrified)) {
      this.status = "LOSE";
      this.log("❌ パーティが全滅した……敗北！");
      return true;
    }
    return false;
  }
}