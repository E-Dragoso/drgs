export const ORIGINAL_BOSS_DATA = {
  maxHp: 344400,
  weakLeylineHeal: 8610,    // 2.5%
  strongLeylineHeal: 13776, // 4.0%
  def: 5,
  weaknesses: {
    turn1to7: ["小剣", "棍棒", "水", "地", "風", "冥"],
    turn8plus: ["剣", "小剣", "槍", "斧", "火", "風"]
  }
};

export const SEVEN_HEROES_DATA = [
  {
    id: "ueno", name: "上野", speed: 15, appearTurn: 1, fixedSkill: "流し斬り",
    actions: [
      { name: "流し斬り", weight: 14, attr: "無", aoe: false, defType: "physical", attackPower: 4680, varianceMin: 0.90, varianceMax: 1.10, isPhys: true, debuff: "str" },
      { name: "月影", weight: 17, attr: "冥", aoe: true, defType: "composite", attackPower: 1950, varianceMin: 0.90, varianceMax: 1.10, isPhys: true },
      { name: "赤竜破", weight: 8, attr: "火", aoe: true, defType: "composite", attackPower: 2704, varianceMin: 0.90, varianceMax: 1.10, isPhys: true },
      { name: "下り飛竜", weight: 10, attr: "無", aoe: false, defType: "physical", attackPower: 7930, varianceMin: 0.93, varianceMax: 1.07, isPhys: true },
      { name: "ヴォーテクス", weight: 5, attr: "冥", aoe: true, defType: "magical", attackPower: 0, isPhys: false, dispel: true }
    ]
  },
  {
    id: "ikebukuro", name: "池袋", speed: 14, appearTurn: 2, fixedSkill: "テンプテーション",
    actions: [
      { name: "テンプテーション", weight: 18, attr: "無", aoe: true, defType: "magical", attackPower: 0, isPhys: false, status: "charm_male" },
      // 召雷：味方術データ(power:30, rnd:20)準拠（ダークノヴァ power:35相当=2996 からの比率換算）
      { name: "召雷", weight: 16, attr: "水・風", aoe: false, rangeType: "circle", defType: "magical", attackPower: 2568, varianceMin: 0.80, varianceMax: 1.20, isPhys: false },
      { name: "体力吸収", weight: 7, attr: "風", aoe: false, defType: "magical", attackPower: 3380, varianceMin: 0.90, varianceMax: 1.10, isPhys: false, drainHp: true },
      { name: "ゴーストライト", weight: 2, attr: "火・冥", aoe: false, defType: "magical", attackPower: 0, isPhys: false, status: "charm" }
    ]
  },
  {
    id: "ebisu", name: "恵比寿", speed: 8, appearTurn: 3, fixedSkill: "メイルシュトローム",
    actions: [
      { name: "メイルシュトローム", weight: 5, attr: "水", aoe: true, defType: "magical", attackPower: 2340, varianceMin: 0.85, varianceMax: 1.15, isPhys: false },
      { name: "乱れ突き", weight: 13, attr: "無", aoe: false, defType: "physical", attackPower: 2210, hits: 4, varianceMin: 0.95, varianceMax: 1.05, isPhys: true },
      { name: "二段突き", weight: 19, attr: "無", aoe: false, defType: "physical", attackPower: 2119, hits: 2, varianceMin: 0.90, varianceMax: 1.10, isPhys: true }
    ]
  },
  {
    id: "gotanda", name: "五反田", speed: 8, appearTurn: 4, fixedSkill: "活殺獣神衝",
    actions: [
      { name: "活殺獣神衝", weight: 16, attr: "無", aoe: false, defType: "physical", attackPower: 4680, varianceMin: 0.90, varianceMax: 1.10, isPhys: true, debuff: "str_spd" },
      { name: "プラズマスラスト", weight: 14, attr: "風", aoe: false, rangeType: "row", defType: "composite", attackPower: 4290, varianceMin: 0.90, varianceMax: 1.10, isPhys: true }
    ]
  },
  {
    id: "okubo", name: "新大久保", speed: 14, appearTurn: 5, fixedSkill: "マリオネット",
    actions: [
      { name: "マリオネット", weight: 8, attr: "無", aoe: false, defType: "magical", attackPower: 0, isPhys: false, status: "marionette" },
      { name: "骨砕き", weight: 5, attr: "無", aoe: false, defType: "physical", attackPower: 4069, varianceMin: 0.90, varianceMax: 1.10, isPhys: true, debuff: "str" },
      // フルフラット：味方技データ(power:26, rnd:5)準拠（骨砕き power:18=4069 からの比率換算）
      { name: "フルフラット", weight: 3, attr: "無", aoe: false, defType: "physical", attackPower: 5877, varianceMin: 0.95, varianceMax: 1.05, isPhys: true },
      // ダブルヒット：味方技データ(power:22, rnd:5)準拠の2段攻撃換算
      { name: "ダブルヒット", weight: 1, attr: "無", aoe: false, defType: "physical", attackPower: 2486, hits: 2, varianceMin: 0.95, varianceMax: 1.05, isPhys: true }
    ]
  },
  {
    id: "shinjuku", name: "新宿", speed: 3, appearTurn: 6, fixedSkill: "ソウルスティール",
    actions: [
      { name: "ソウルスティール", weight: 4, attr: "冥", aoe: false, defType: "magical", attackPower: 0, isPhys: false, soulSteal: true },
      { name: "イルストーム", weight: 3, attr: "火・冥", aoe: true, defType: "magical", attackPower: 0, isPhys: false, status: "poison" },
      { name: "ライフスティール", weight: 5, attr: "無", aoe: false, defType: "magical", attackPower: 0, isPhys: false, lpDmg: 1 },
      { name: "ダークノヴァ", weight: 1, attr: "冥", aoe: true, defType: "magical", attackPower: 2996, varianceMin: 0.90, varianceMax: 1.10, isPhys: false }
    ]
  },
  {
    id: "shinagawa", name: "品川", speed: 15, appearTurn: 7, fixedSkill: "アストラルゲート",
    actions: [
      { name: "アストラルゲート", weight: 1, attr: "冥", aoe: false, defType: "magical", attackPower: 0, isPhys: false, status: "confuse", addInvisible: true },
      { name: "サイコバインド", weight: 6, attr: "天", aoe: false, rangeType: "circle", defType: "magical", attackPower: 3320, varianceMin: 0.90, varianceMax: 1.10, isPhys: false, status: "paralyze" }
    ]
  }
];

export const SEVEN_HEROES_CHAIN_ACTIONS = [
  {
    heroId: "shinagawa",
    name: "サイコバインド",
    chainDisplayName: "サイコバインド",
    attr: "天",
    aoe: false,
    rangeType: "circle",
    defType: "magical",
    attackPower: 3320,
    varianceMin: 0.90,
    varianceMax: 1.10,
    isPhys: false,
    status: "paralyze",
    isEnemyChain: true
  },
  {
    heroId: "gotanda",
    name: "くし刺し",
    chainDisplayName: "サイコ刺し",
    attr: "無",
    aoe: false,
    rangeType: "col",
    defType: "physical",
    attackPower: 4069,
    varianceMin: 0.95,
    varianceMax: 1.05,
    isPhys: true,
    isEnemyChain: true
  },
  {
    heroId: "ikebukuro",
    name: "テンプテーション",
    chainDisplayName: "サイコくしテーション",
    attr: "無",
    aoe: true,
    defType: "magical",
    attackPower: 0,
    isPhys: false,
    status: "charm", // 女性にも有効
    isEnemyChain: true
  },
  {
    heroId: "ebisu",
    name: "ポセイドンシュート",
    chainDisplayName: "サイコくしテンプシュート",
    attr: "水",
    aoe: false,
    rangeType: "col",
    defType: "physical",
    attackPower: 8138,
    varianceMin: 0.95,
    varianceMax: 1.05,
    isPhys: true,
    isEnemyChain: true
  },
  {
    heroId: "okubo",
    name: "マリオネット",
    chainDisplayName: "サイコくしテンプポセイドンネット",
    attr: "無",
    aoe: false,
    defType: "magical",
    attackPower: 0,
    isPhys: false,
    status: "marionette",
    isEnemyChain: true
  },
  {
    heroId: "shinjuku",
    name: "ソウルスティール",
    chainDisplayName: "サイコくしテンプポセイドンマリオスティール",
    attr: "冥",
    aoe: false,
    defType: "magical",
    attackPower: 0,
    isPhys: false,
    soulSteal: true,
    isEnemyChain: true
  },
  {
    heroId: "ueno",
    name: "赤竜波",
    chainDisplayName: "サイコくしテンプポセイドンマリオソウル赤竜波",
    attr: "火",
    aoe: true,
    defType: "composite",
    attackPower: 2704,
    varianceMin: 0.90,
    varianceMax: 1.10,
    isPhys: true,
    isEnemyChain: true
  }
];