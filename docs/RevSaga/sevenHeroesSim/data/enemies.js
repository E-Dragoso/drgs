export const ORIGINAL_BOSS_DATA = {
  maxHp: 344400,
  weakLeylineHeal: 8610,    // 2.5%
  strongLeylineHeal: 13776, // 4.0%
  def: 5,
  skillLevel: 44,
  weaknesses: {
    turn1to7: ["shortsword", "club", "hydrology", "terrology", "aerology", "umbrology"],
    turn8plus: ["sword", "shortsword", "spear", "axe", "pyrology", "aerology"]
  }
};

// 敵専用調整技の威力データ（スキルレベル44換算で現行実測値に一致させた概算値）
export const ENEMY_EXCLUSIVE_SKILLS = {
  hp_absorb_enemy: { name: "体力吸収（敵専用）", power: 25 },
  maelstrom: { name: "メイルシュトローム", power: 19 },
  dark_nova: { name: "ダークノヴァ", power: 30 }
};

export const SEVEN_HEROES_DATA = [
  {
    id: "ueno", name: "上野", speed: 15, appearTurn: 1, baseAttack: 1176, fixedSkill: "流し斬り", fixedSkillId: "flowing_slash",
    actions: [
      { id: "flowing_slash", name: "流し斬り", weight: 14, attr: "none", aoe: false, defType: "physical", power: 23, varianceMin: 0.90, varianceMax: 1.10, isPhys: true, debuff: "str" },
      { id: "lunar_blade", name: "月影", weight: 17, attr: "umbrology", aoe: true, defType: "composite", power: 12, varianceMin: 0.90, varianceMax: 1.10, isPhys: true },
      { id: "red_drake_wave", name: "赤竜破", weight: 8, attr: "pyrology", aoe: true, defType: "composite", power: 19, varianceMin: 0.90, varianceMax: 1.10, isPhys: true },
      { id: "swooping_dragon", name: "下り飛竜", weight: 10, attr: "none", aoe: false, defType: "physical", power: 43, varianceMin: 0.93, varianceMax: 1.07, isPhys: true },
      { id: "vortex", name: "ヴォーテクス", weight: 5, attr: "umbrology", attrs: ["umbrology", "aerology"], aoe: true, defType: "magical", power: 0, isPhys: false, dispel: true }
    ]
  },
  {
    id: "ikebukuro", name: "池袋", speed: 14, appearTurn: 2, baseAttack: 851, fixedSkill: "テンプテーション", fixedSkillId: "temptation",
    actions: [
      { id: "temptation", name: "テンプテーション", weight: 18, attr: "none", aoe: true, defType: "magical", power: 0, isPhys: false, status: "charm_male" },
      { id: "call_lightning", name: "召雷", weight: 16, attr: "aerology", attrs: ["aerology", "hydrology"], aoe: false, rangeType: "circle", defType: "magical", power: 30, varianceMin: 0.80, varianceMax: 1.20, isPhys: false },
      { id: "hp_absorb_enemy", name: "体力吸収", weight: 7, attr: "aerology", aoe: false, defType: "magical", power: ENEMY_EXCLUSIVE_SKILLS.hp_absorb_enemy.power, varianceMin: 0.90, varianceMax: 1.10, isPhys: false, drainHp: true, isEnemyExclusive: true },
      { id: "ghost_light", name: "ゴーストライト", weight: 2, attr: "umbrology", attrs: ["umbrology", "pyrology"], aoe: false, defType: "magical", power: 0, isPhys: false, status: "charm" }
    ]
  },
  {
    id: "ebisu", name: "恵比寿", speed: 8, appearTurn: 3, baseAttack: 1353, fixedSkill: "メイルシュトローム", fixedSkillId: "maelstrom",
    actions: [
      { id: "maelstrom", name: "メイルシュトローム", weight: 5, attr: "hydrology", aoe: true, defType: "magical", power: ENEMY_EXCLUSIVE_SKILLS.maelstrom.power, varianceMin: 0.85, varianceMax: 1.15, isPhys: false, isEnemyExclusive: true },
      { id: "mega_thrust", name: "乱れ突き", weight: 13, attr: "none", aoe: false, defType: "physical", power: 8, hits: 4, varianceMin: 0.95, varianceMax: 1.05, isPhys: true },
      { id: "double_stab", name: "二段突き", weight: 19, attr: "none", aoe: false, defType: "physical", power: 10, hits: 2, varianceMin: 0.90, varianceMax: 1.10, isPhys: true }
    ]
  },
  {
    id: "gotanda", name: "五反田", speed: 8, appearTurn: 4, baseAttack: 1030, fixedSkill: "活殺獣神衝", fixedSkillId: "divine_lancer",
    actions: [
      { id: "divine_lancer", name: "活殺獣神衝", weight: 16, attr: "none", aoe: false, defType: "physical", power: 29, varianceMin: 0.90, varianceMax: 1.10, isPhys: true, debuff: "str_spd" },
      { id: "plasma_thrust", name: "プラズマスラスト", weight: 14, attr: "aerology", aoe: false, rangeType: "row", defType: "composite", power: 15, varianceMin: 0.90, varianceMax: 1.10, isPhys: true }
    ]
  },
  {
    id: "okubo", name: "新大久保", speed: 14, appearTurn: 5, baseAttack: 1443, fixedSkill: "マリオネット", fixedSkillId: "marionette",
    actions: [
      { id: "marionette", name: "マリオネット", weight: 8, attr: "none", aoe: false, defType: "magical", power: 0, isPhys: false, status: "marionette" },
      { id: "bonecrusher", name: "骨砕き", weight: 5, attr: "none", aoe: false, defType: "physical", power: 18, varianceMin: 0.90, varianceMax: 1.10, isPhys: true, debuff: "str" },
      { id: "full_flat", name: "フルフラット", weight: 3, attr: "none", aoe: false, defType: "physical", power: 26, varianceMin: 0.95, varianceMax: 1.05, isPhys: true },
      { id: "twinstrike", name: "ダブルヒット", weight: 1, attr: "none", aoe: false, defType: "physical", power: 11, hits: 2, varianceMin: 0.95, varianceMax: 1.05, isPhys: true }
    ]
  },
  {
    id: "shinjuku", name: "新宿", speed: 3, appearTurn: 6, baseAttack: 851, fixedSkill: "ソウルスティール", fixedSkillId: "soulsteal",
    actions: [
      { id: "soulsteal", name: "ソウルスティール", weight: 4, attr: "umbrology", aoe: false, defType: "magical", power: 0, isPhys: false, soulSteal: true },
      { id: "ill_storm", name: "イルストーム", weight: 3, attr: "umbrology", attrs: ["umbrology", "hydrology"], aoe: true, defType: "magical", power: 0, isPhys: false, status: "poison" },
      { id: "lifesteal", name: "ライフスティール", weight: 5, attr: "none", aoe: false, defType: "magical", power: 0, isPhys: false, lpDmg: 1 },
      { id: "dark_nova", name: "ダークノヴァ", weight: 1, attr: "umbrology", aoe: true, defType: "magical", power: ENEMY_EXCLUSIVE_SKILLS.dark_nova.power, varianceMin: 0.90, varianceMax: 1.10, isPhys: false, isEnemyExclusive: true }
    ]
  },
  {
    id: "shinagawa", name: "品川", speed: 15, appearTurn: 7, baseAttack: 963, fixedSkill: "アビスゲート", fixedSkillId: "abyss_gate",
    actions: [
      { id: "psycho_shot", name: "サイコバインド", weight: 1, attr: "cosmology", aoe: false, rangeType: "circle", defType: "magical", power: 22, varianceMin: 0.90, varianceMax: 1.10, isPhys: false, status: "paralyze" }
    ]
  }
];

export const BOSS_CORE_ACTIONS = {
  abyssGate: { id: "abyss_gate", name: "アビスゲート", attr: "none", aoe: false, defType: "magical", power: 0, isPhys: false, isAbyssGate: true },
};

export const BOSS_CORE_HERO = {
  id: "core",
  name: "七英雄",
  speed: 15,
  baseAttack: 963,
  actions: [
    { id: "astral_gate", name: "アストラルゲート", weight: 1, attr: "umbrology", aoe: false, defType: "magical", power: 0, isPhys: false, status: "confuse", addInvisible: true }
  ]
};

export const SEVEN_HEROES_CHAIN_ACTIONS = [
  {
    heroId: "shinagawa",
    id: "psycho_shot",
    name: "サイコバインド",
    chainDisplayName: "サイコバインド",
    attr: "cosmology",
    aoe: false,
    rangeType: "circle",
    defType: "magical",
    power: 22,
    varianceMin: 0.90,
    varianceMax: 1.10,
    isPhys: false,
    status: "paralyze",
    isEnemyChain: true
  },
  {
    heroId: "gotanda",
    id: "skewer",
    name: "くし刺し",
    chainDisplayName: "サイコ刺し",
    attr: "none",
    aoe: false,
    rangeType: "col",
    defType: "physical",
    power: 17,
    varianceMin: 0.95,
    varianceMax: 1.05,
    isPhys: true,
    isEnemyChain: true
  },
  {
    heroId: "ikebukuro",
    id: "temptation",
    name: "テンプテーション",
    chainDisplayName: "サイコくしテーション",
    attr: "none",
    aoe: true,
    defType: "magical",
    power: 0,
    isPhys: false,
    status: "charm", // 女性にも有効
    isEnemyChain: true
  },
  {
    heroId: "ebisu",
    id: "poseidon_shot",
    name: "ポセイドンシュート",
    chainDisplayName: "サイコくしテンプシュート",
    attr: "hydrology",
    aoe: false,
    rangeType: "col",
    defType: "physical",
    power: 22,
    varianceMin: 0.95,
    varianceMax: 1.05,
    isPhys: true,
    isEnemyChain: true
  },
  {
    heroId: "okubo",
    id: "marionette",
    name: "マリオネット",
    chainDisplayName: "サイコくしテンプポセイドンネット",
    attr: "none",
    aoe: false,
    defType: "magical",
    power: 0,
    isPhys: false,
    status: "marionette",
    isEnemyChain: true
  },
  {
    heroId: "shinjuku",
    id: "soulsteal",
    name: "ソウルスティール",
    chainDisplayName: "サイコくしテンプポセイドンマリオスティール",
    attr: "umbrology",
    aoe: false,
    defType: "magical",
    power: 0,
    isPhys: false,
    soulSteal: true,
    isEnemyChain: true
  },
  {
    heroId: "ueno",
    id: "red_drake_wave",
    name: "赤竜波",
    chainDisplayName: "サイコくしテンプポセイドンマリオソウル赤竜波",
    attr: "pyrology",
    aoe: true,
    defType: "composite",
    power: 19,
    varianceMin: 0.90,
    varianceMax: 1.10,
    isPhys: true,
    isEnemyChain: true
  }
];

// 敵の実効攻撃係数（attackPower相当値）をスキルレベル44と技威力から算出
export function getEnemyAttackPower(heroData, action) {
  if (!action || !action.power || action.power <= 0) return 0;
  const baseAttack = heroData?.baseAttack ?? 1000;
  const skillLevel = ORIGINAL_BOSS_DATA.skillLevel;
  const attack = (baseAttack * (skillLevel + 3)) / 300;
  return attack * action.power;
}
